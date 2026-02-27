import os
import shutil

path = r"d:\smart-voterai\backend\uploads\aadhaar_face.jpg"
if os.path.exists(path):
    if os.path.isdir(path):
        print(f"Deleting directory: {path}")
        shutil.rmtree(path)
    else:
        print(f"Deleting file: {path}")
        os.remove(path)
else:
    print(f"Path does not exist: {path}")

# Recreate uploads folder just in case
uploads_dir = r"d:\smart-voterai\backend\uploads"
if not os.path.exists(uploads_dir):
    os.makedirs(uploads_dir)
    print(f"Created directory: {uploads_dir}")
