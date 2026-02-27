import sys
try:
    import deepface
    print("DEEPFACE_PRESENT")
except ImportError:
    print("DEEPFACE_MISSING")
