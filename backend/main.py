from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import ocr, otp, vote, face, voter

app = FastAPI(title="SmartVote AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ocr.router, prefix="/ocr")
app.include_router(face.router, prefix="/face")
app.include_router(otp.router, prefix="/otp")
app.include_router(vote.router, prefix="/vote")
app.include_router(voter.router, prefix="/voter")

@app.get("/")
def root():
    return {"status": "Backend running"}
