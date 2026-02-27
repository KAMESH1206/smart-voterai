import os

paths = [
    r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    os.path.expanduser(r"~\AppData\Local\Tesseract-OCR\tesseract.exe")
]

for p in paths:
    if os.path.exists(p):
        print(f"FOUND: {p}")
    else:
        print(f"NOT FOUND: {p}")
