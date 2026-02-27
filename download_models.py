import os
import requests

MODEL_DIR = "backend/models"
os.makedirs(MODEL_DIR, exist_ok=True)

files = {
    "gender_deploy.prototxt": "https://raw.githubusercontent.com/spmallick/learnopencv/master/Gender-Age/gender_deploy.prototxt",
    "gender_net.caffemodel": "https://github.com/spmallick/learnopencv/raw/master/Gender-Age/gender_net.caffemodel"
}

for name, url in files.items():
    path = os.path.join(MODEL_DIR, name)
    if not os.path.exists(path) or os.path.getsize(path) < 1000:
        print(f"Downloading {name}...")
        try:
            r = requests.get(url, stream=True)
            with open(path, 'wb') as f:
                for chunk in r.iter_content(chunk_size=8192):
                    f.write(chunk)
            print(f"✅ {name} downloaded")
        except Exception as e:
            print(f"❌ Failed to download {name}: {e}")
    else:
        print(f"✅ {name} already exists")
