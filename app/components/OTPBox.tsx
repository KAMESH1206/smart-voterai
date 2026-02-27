"use client";

import { useRef } from "react";

export default function OTPBox({
  otp,
  setOtp,
}: {
  otp: string[];
  setOtp: (otp: string[]) => void;
}) {
  const inputs = useRef<HTMLInputElement[]>([]);

  const handleChange = (value: string, index: number) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  return (
    <div className="flex gap-3 justify-center mt-4">
      {otp.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            if (el) inputs.current[i] = el;
          }}
          type="text"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(e.target.value, i)}
          className="w-12 h-12 text-center text-lg border rounded-lg
          focus:ring-2 focus:ring-purple-600 outline-none"
        />
      ))}
    </div>
  );
}
