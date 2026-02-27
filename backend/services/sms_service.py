import requests

# 🔹 Fast2SMS API Key
FAST2SMS_API_KEY = "jZiHRT3ENOuQ2eVMa6sIqdB9pKDWxkLgb7mhFcfY48Cr0zG5PtEO7xcnAtjo3rqSm0BWXFiTGUaIM49b"

def send_otp_sms(phone: str, otp: int) -> bool:
    # 1. Clean the API key and Phone
    api_key = FAST2SMS_API_KEY.strip()
    clean_phone = "".join(filter(str.isdigit, phone))[-10:]
    
    print("\n" + "="*40)
    print(f"PROCESS: Sending SMS OTP to {clean_phone}")
    print("="*40)

    try:
        url = "https://www.fast2sms.com/dev/bulkV2"
        
        # 🟢 TRY OTP ROUTE
        params = {
            "authorization": api_key,
            "variables_values": str(otp),
            "route": "otp",
            "numbers": clean_phone
        }
        
        print(f"DEBUG: Calling Fast2SMS OTP Route...")
        response = requests.get(url, params=params, timeout=10)
        result = response.json()
        print(f"RESPONSE: {result}")

        if result.get("return"):
            print("✅ SUCCESS: Mobile SMS Sent!")
            return True
        
        # 🟠 Handle Specific Account Errors
        status = result.get("status_code")
        if status == 996:
            print("⚠️ ACCOUNT ISSUE: Website verification required by Fast2SMS. Visit their dashboard.")
        elif status == 999:
            print("⚠️ ACCOUNT ISSUE: ₹100 minimum transaction required by Fast2SMS.")
        else:
            print(f"❌ FAILED: {result.get('message')}")

        # 🟡 TRY QUICK SMS FALLBACK
        print("DEBUG: Trying Quick SMS Route...")
        params["route"] = "q"
        params["message"] = f"Your SmartVote AI OTP is {otp}"
        if "variables_values" in params:
            del params["variables_values"]
        
        fb_response = requests.get(url, params=params, timeout=10)
        fb_result = fb_response.json()
        print(f"FALLBACK RESPONSE: {fb_result}")
        
        if fb_result.get("return"):
            print("✅ SUCCESS: Sent via Quick SMS!")
            return True
        
        return False

    except Exception as e:
        print(f"❌ ERROR: SMS Gateway Connection Failed: {e}")
        return False
    finally:
        print("="*40 + "\n")
