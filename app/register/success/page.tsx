"use client";

import Link from "next/link";

export default function SuccessPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#f7f8fc]">
      <div className="bg-white p-12 rounded-2xl shadow-lg max-w-md text-center">
        
        {/* ICON */}
        <div className="text-6xl mb-4">✅</div>

        {/* TITLE */}
        <h1 className="text-2xl font-bold text-green-600">
          Verification Successful
        </h1>

        {/* MESSAGE */}
        <p className="text-gray-600 mt-4">
          Your Aadhaar details, email OTP and face authentication have been
          successfully verified.
        </p>

        <p className="text-gray-500 text-sm mt-2">
          You are now eligible to cast your vote.
        </p>

        {/* ACTION */}
        <Link
          href="/vote"
          className="inline-block mt-8 bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700"
        >
          Proceed to Vote →
        </Link>

      </div>
    </div>
  );
}
