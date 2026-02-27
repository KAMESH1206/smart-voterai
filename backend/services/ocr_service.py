import pytesseract
from PIL import Image
import io
import os

# 🔥 ROBUST WINDOWS TESSERACT PATH DETECTION
possible_tesseract_paths = [
    r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    os.path.expanduser(r"~\AppData\Local\Tesseract-OCR\tesseract.exe"),
    "tesseract" 
]

for path in possible_tesseract_paths:
    if os.path.exists(path) or path == "tesseract":
        pytesseract.pytesseract.tesseract_cmd = path
        break

def extract_text(image_bytes):
    try:
        image = Image.open(io.BytesIO(image_bytes))
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        print("OCR ERROR:", e)
        return ""
