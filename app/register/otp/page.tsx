"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StepProgress from "@/components/StepProgress";
import OTPBox from "@/components/OTPBox";

const API_BASE = "http://127.0.0.1:8000";

export default function OTPPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const router = useRouter();

  const phone =
    typeof window !== "undefined"
      ? localStorage.getItem("phone")
      : null;
  const email =
    typeof window !== "undefined"
      ? localStorage.getItem("email")
      : null;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (sent && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [sent, timeLeft]);

  const sendOtp = async () => {
    if (!phone || !email) {
      alert("Registration details missing. Please go back.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/otp/send?phone=${phone}&email=${email}`, {
        method: "POST",
      });
      const data = await res.json();

      if (data.sent) {
        setSent(true);
        setTimeLeft(60); // Reset timer whenever OTP is sent
        alert(data.msg); // This will now show the specific message from backend
      } else {
        alert(data.error || "Failed to send OTP");
      }
    } catch (err) {
      alert("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      alert("Enter valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${API_BASE}/otp/verify?phone=${phone}&email=${email}&otp=${otpValue}`,
        { method: "POST" }
      );
      const data = await res.json();

      if (data.verified) {
        alert("OTP verified successfully");
        router.push("/register/face");
      } else {
        alert(data.error || "Invalid OTP");
      }
    } catch (err) {
      alert("OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-16 bg-white p-10 rounded-xl shadow">
      <StepProgress step={2} />

      <h2 className="text-xl font-semibold mb-2">
        Step 3: Mobile OTP Verification
      </h2>

      <p className="text-gray-600 mb-6">
        A 6-digit OTP will be sent to your registered mobile number: <b>{phone}</b>
      </p>

      {!sent ? (
        <button
          onClick={sendOtp}
          disabled={loading}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700"
        >
          {loading ? "Sending OTP..." : "Send OTP"}
        </button>
      ) : (
        <>
          <OTPBox otp={otp} setOtp={setOtp} />

          <button
            onClick={verifyOtp}
            disabled={loading}
            className="mt-6 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

          <div className="mt-6 flex items-center justify-center">
            {timeLeft > 0 ? (
              <p className="text-gray-500">
                Resend OTP in <span className="font-semibold text-purple-600">{timeLeft}s</span>
              </p>
            ) : (
              <button
                onClick={sendOtp}
                disabled={loading}
                className="text-purple-600 font-semibold hover:underline bg-transparent border-none cursor-pointer"
              >
                {loading ? "Sending..." : "Resend OTP"}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
