from fastapi import APIRouter, UploadFile, File
from services.ocr_service import extract_text
from services.face_service import extract_face_from_bytes, train_on_reference
import re, cv2, os, numpy as np
import time

router = APIRouter()
os.makedirs("uploads/history", exist_ok=True)

@router.post("/aadhaar")
async def aadhaar_ocr(file: UploadFile = File(...)):
    # ✅ Only allow image files for Aadhar extraction
    allowed_image_types = {"image/jpeg", "image/png", "image/jpg", "image/gif", "image/webp"}
    
    if file.content_type not in allowed_image_types:
        return {
            "error": "Only image files are supported (JPEG, PNG, GIF, WebP). PDFs and other formats are not allowed.",
            "aadhaar": "",
            "name": "",
            "dob": "",
            "face_saved": False,
            "raw_text": ""
        }
    
    image_bytes = await file.read()

    text = extract_text(image_bytes)
    
    # ✅ STRICT VALIDATION: Check for Aadhaar-specific keywords
    aadhaar_keywords = ["government", "india", "unique", "identification", "authority", "aadhaar", "dob"]
    found_keywords = [k for k in aadhaar_keywords if k in text.lower()]
    aadhaar_match = re.search(r"\d{4}\s\d{4}\s\d{4}", text)
    
    # If no keywords AND no aadhaar number found, reject
    if not aadhaar_match or len(found_keywords) < 2:
        return {
            "error": "This is not an Aadhaar card. Please upload a valid Aadhaar card image (JPG or PNG).",
            "aadhaar": "",
            "name": "",
            "dob": "",
            "face_saved": False,
            "raw_text": text
        }
    dob_match = re.search(r"\d{2}/\d{2}/\d{4}", text)

    aadhaar = aadhaar_match.group(0) if aadhaar_match else ""
    dob = dob_match.group(0) if dob_match else ""

    lines = [l.strip() for l in text.split("\n") if len(l.strip()) > 3]
    blacklist = ["government","india","unique","identification","authority","address","dob","year","male","female"]

    name = ""
    # Filter 1: Look for pure English Name format (Starts with Capital, has letters/spaces/dots)
    for line in lines:
        cleaned_line = line.strip()
        
        # Skip empty lines, lines with numbers, or blacklisted words
        if not cleaned_line or any(b in cleaned_line.lower() for b in blacklist) or re.search(r"\d", cleaned_line):
            continue
            
        # ^[A-Z][a-zA-Z\s\.]+$ matches standard English names with spaces or dots for initials
        if re.match(r"^[A-Z][a-zA-Z\s\.]+$", cleaned_line) and len(cleaned_line) > 2:
            name = cleaned_line
            break
            
    # Filter 2: Fallback if pure English regex failed (Tesseract often adds a rogue symbol like | or * to a real name)
    if not name:
        for line in lines:
            cleaned_line = line.strip()
            
            if not cleaned_line or any(b in cleaned_line.lower() for b in blacklist) or re.search(r"\d", cleaned_line):
                continue
                
            # Count standard English letters
            letters = sum(1 for c in cleaned_line if c.isalpha() and ord(c) < 128)
            
            # If line is mostly English letters (ignoring Tamil gibberish) and > 3 letters
            if letters >= 3 and letters > (len(cleaned_line) * 0.6):
                # Clean out any non-alphabetic/space characters to present a clean name
                clean_name = re.sub(r'[^a-zA-Z\s\.]', '', cleaned_line).strip()
                if clean_name:
                    name = clean_name
                    break

    # 🔥 FACE SAVE LOGIC (IMPROVED)
    face = extract_face_from_bytes(image_bytes)
    face_saved = False
    ts = int(time.time())

    if face is not None:
        try:
            # face is already 200x200 and grayscale from service
            written = cv2.imwrite("uploads/reference_face.jpg", face)
            if written:
                # 📂 Save to HISTORY
                cv2.imwrite(f"uploads/history/aadhaar_{ts}.jpg", face)
                
                face_saved = True
                train_on_reference(face)
                print("✅ Aadhaar face detected, cropped, saved and trained")
            else:
                print("⚠️ Failed to write Aadhaar face file")
        except Exception as e:
            print(f"⚠️ Face save error: {e}")
    else:
        print("⚠️ Face not detected automatically – using manual center-crop fallback")
        img_array = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(img_array, cv2.IMREAD_GRAYSCALE)
        if img is not None:
            try:
                # If detector fails, we take the top-right/center region where photos usually are
                h, w = img.shape
                # Aadhaar photos are usually in the top-right or center-right
                crop = img[int(h*0.1):int(h*0.5), int(w*0.5):int(w*0.9)]
                crop = cv2.resize(crop, (200, 200))
                crop = cv2.equalizeHist(crop)
                cv2.imwrite("uploads/reference_face.jpg", crop)
                
                # 📂 Save to HISTORY
                cv2.imwrite(f"uploads/history/aadhaar_fallback_{ts}.jpg", crop)
                
                train_on_reference(crop)
                face_saved = True
            except Exception as e:
                print(f"⚠️ Fallback crop error: {e}")

    # ✅ Extract Gender
    gender = ""
    if "female" in text.lower():
        gender = "Female"
    elif "male" in text.lower():
        gender = "Male"

    return {
        "aadhaar": aadhaar,
        "name": name,
        "dob": dob,
        "gender": gender,
        "face_saved": face_saved,
        "raw_text": text
    }
