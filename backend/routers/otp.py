from fastapi import APIRouter
import random
import time
from services.sms_service import send_otp_sms
from services.mail_service import send_otp_email

router = APIRouter()
otp_store = {}

@router.post("/send")
def send_otp(phone: str, email: str):
    otp = random.randint(100000, 999999)
    otp_store[phone] = {
        "otp": otp,
        "expires_at": time.time() + 60
    }

    print(f"DEBUG: Triggering OTP via SMS for {phone} and Email for {email}")

    # 1. Send SMS
    sent_sms = send_otp_sms(phone, otp)
    
    # 2. Send Email
    sent_email = send_otp_email(email, otp)

    if not sent_sms and not sent_email:
        return {"error": "Failed to send OTP to both mobile and email"}

    # Customize message if SMS failed due to account constraints
    main_msg = f"OTP sent to {email}"
    if sent_sms:
        main_msg += f" and {phone}"
    else:
        main_msg += ". (Mobile SMS failed - Check Fast2SMS balance/verification)"

    return {
        "sent": True, 
        "msg": main_msg,
        "sms_status": "sent" if sent_sms else "failed",
        "email_status": "sent" if sent_email else "failed",
        "otp_debug": otp 
    }

@router.post("/verify")
def verify_otp(phone: str, email: str, otp: int):
    record = otp_store.get(phone)
    
    if not record:
        return {"verified": False, "error": "Invalid OTP"}
        
    if time.time() > record["expires_at"]:
        del otp_store[phone]
        return {"verified": False, "error": "OTP Expired. Please request a new one."}

    if record["otp"] == otp:
        del otp_store[phone]
        return {"verified": True}
        
    return {"verified": False, "error": "Invalid OTP"}
