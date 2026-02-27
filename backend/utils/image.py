import base64
import uuid
from pathlib import Path

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

def save_base64_image(base64_str: str, folder: str):
    folder_path = UPLOAD_DIR / folder
    folder_path.mkdir(parents=True, exist_ok=True)

    img_data = base64.b64decode(base64_str.split(",")[1])
    filename = f"{uuid.uuid4()}.png"
    file_path = folder_path / filename

    with open(file_path, "wb") as f:
        f.write(img_data)

    return str(file_path)
