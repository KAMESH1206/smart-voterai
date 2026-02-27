import smtplib
from email.mime.text import MIMEText

SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587

EMAIL_ADDRESS = "mrkamesh6@gmail.com"
EMAIL_PASSWORD = "luioksaralfpytsm"  # ✅ NO SPACES

def send_otp_email(to_email: str, otp: int) -> bool:
    try:
        msg = MIMEText(
            f"Hello,\n\nYour SmartVote AI OTP is:\n\n{otp}\n\nValid for 5 minutes.\n\nRegards,\nSmartVote AI Team"
        )
        msg["Subject"] = "SmartVote AI - OTP Verification"
        msg["From"] = EMAIL_ADDRESS
        msg["To"] = to_email

        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
        server.sendmail(EMAIL_ADDRESS, to_email, msg.as_string())
        server.quit()

        print("OTP email sent successfully")
        return True   # ✅ IMPORTANT

    except Exception as e:
        print("EMAIL SEND ERROR:", e)
        return False
