import urllib.request
import os

def download():
    model_dir = os.path.join("backend", "models")
    os.makedirs(model_dir, exist_ok=True)
    
    urls = {
        "gender_deploy.prototxt": "https://raw.githubusercontent.com/spmallick/learnopencv/master/Gender-Age/gender_deploy.prototxt",
        "gender_net.caffemodel": "https://github.com/spmallick/learnopencv/raw/master/Gender-Age/gender_net.caffemodel"
    }
    
    for name, url in urls.items():
        dest = os.path.join(model_dir, name)
        print(f"Downloading {name} from {url}...")
        try:
            urllib.request.urlretrieve(url, dest)
            print(f"Successfully downloaded {name} ({os.path.getsize(dest)} bytes)")
        except Exception as e:
            print(f"Failed to download {name}: {e}")

if __name__ == "__main__":
    download()
