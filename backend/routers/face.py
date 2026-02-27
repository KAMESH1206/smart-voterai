from fastapi import APIRouter, UploadFile, File, Form
from services.face_service import extract_face_from_bytes, compare_faces, detect_gender, train_on_reference
import cv2
import os

router = APIRouter()

@router.post("/upload-reference")
async def upload_reference(file: UploadFile = File(...)):
    """
    Fallback endpoint to upload a clear passport photo if Aadhaar photo is bad.
    """
    try:
        os.makedirs("uploads/history", exist_ok=True)
        image_bytes = await file.read()
        face = extract_face_from_bytes(image_bytes)
        
        if face is None:
            return {"success": False, "message": "Face not detected in the uploaded photo."}
        
        # Overwrite current reference
        cv2.imwrite("uploads/reference_face.jpg", face)
        
        # 📂 Save to HISTORY
        import time
        ts = int(time.time())
        cv2.imwrite(f"uploads/history/ref_{ts}.jpg", face)
        
        train_on_reference(face)
        return {"success": True, "message": "Reference photo updated successfully and trained."}
    except Exception as e:
        return {"success": False, "message": str(e)}

@router.post("/verify")
async def verify_face(live_face: UploadFile = File(...), expected_gender: str = Form(""), is_fallback: bool = Form(False)):
    reference_path = "uploads/reference_face.jpg"

    # 🔴 Reference face must exist
    if not os.path.exists(reference_path):
        return {
            "match": False,
            "accuracy": 0,
            "message": "Reference face not found. Please upload Aadhaar or Passport photo."
        }

    # 🔹 Read live face
    live_bytes = await live_face.read()
    
    # 🔹 Extract faces (Color for gender, Gray for comparison)
    live_img_gray = extract_face_from_bytes(live_bytes, return_color=False)
    live_img_color = extract_face_from_bytes(live_bytes, return_color=True)

    if live_img_gray is None:
        return {
            "match": False,
            "accuracy": 0,
            "message": "Live face not detected. Please try again."
        }
    
    # 📂 Save to HISTORY
    import time
    ts = int(time.time())
    os.makedirs("uploads/history", exist_ok=True)
    cv2.imwrite(f"uploads/history/live_{ts}.jpg", live_img_gray)

    # 🔹 Gender Check (Only if model is available)
    detected_gender = detect_gender(live_img_color)
    gender_match = True
    
    if expected_gender:
        if detected_gender != "Unknown":
            # If we detected something, it MUST match
            if expected_gender.lower() != detected_gender.lower():
                gender_match = False
                message = f"Gender mismatch! Detected: {detected_gender}, Expected: {expected_gender}"
        else:
            # If we couldn't detect (e.g. model missing), we log a warning but don't fail identity
            print("WARN: Gender detection skipped (Model missing or face unclear)")

    # 🔹 Load Reference face
    reference_img = cv2.imread(reference_path, 0)
    if reference_img is None or reference_img.size == 0:
        return {
            "match": False,
            "accuracy": 0,
            "message": "Stored reference face unreadable. Please upload again."
        }

    # 🔹 Compare faces
    is_match, accuracy = compare_faces(live_img_gray, reference_img, lenient=is_fallback)
    
    # 🔴 Final decision: Both face match AND gender match must be True
    final_success = is_match and gender_match

    if final_success:
        message = "Face verified successfully"
    elif not is_match:
        message = "Face identity does not match. (Different person detected)"
    # message is already set if gender_match is False above

    return {
        "match": final_success,
        "accuracy": accuracy,
        "detected_gender": detected_gender,
        "gender_match": gender_match,
        "message": message
    }
