"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StepProgress from "@/components/StepProgress";
import UploadCard from "@/components/UploadCard";
import { uploadAadhaar } from "@/lib/api";

export default function AadhaarOCR() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleExtract = async () => {
    if (!file) return;

    try {
      setLoading(true);

      const data = await uploadAadhaar(file);
      console.log("OCR RESPONSE:", data);

      if (data.error) {
        alert(data.error);
        return;
      }

      const aadhaar = data.aadhaar;
      const name = data.name;
      const dob = data.dob;

      // Strictly ensure we have an Aadhaar number to proceed
      if (!aadhaar) {
        alert("This is not a valid Aadhaar card. Please try again with a clear image.");
        return;
      }

      // 🔐 STORE DATA FOR NEXT PAGE
      localStorage.setItem("aadhaar", aadhaar);
      localStorage.setItem("name", name);
      localStorage.setItem("dob", dob);
      if (data.gender) localStorage.setItem("gender", data.gender);

      // store extracted cropped face (base64) for later face verification
      if (data.aadhaar_face_b64) {
        localStorage.setItem("aadhaar_face_b64", data.aadhaar_face_b64);
      }

      console.log("STORED:", { aadhaar, name, dob, gender: data.gender });
      console.log("VERIFIED FROM STORAGE:", {
        aadhaar: localStorage.getItem("aadhaar"),
        name: localStorage.getItem("name"),
        dob: localStorage.getItem("dob"),
      });

      router.push("/register/details");
    } catch (error) {
      alert("Failed to extract Aadhaar details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-16 bg-white p-10 rounded-xl shadow">
      <StepProgress step={0} />

      <h2 className="text-xl font-semibold mb-2">
        Step 1: Extract Aadhaar Card Details
      </h2>

      <p className="text-gray-600 mb-6">
        Upload your Aadhaar card to automatically extract voter details
      </p>

      <UploadCard
        title="Upload Aadhaar Card"
        description="Click or drag & drop Aadhaar image"
        onFileSelect={(selectedFile) => setFile(selectedFile)}
      />

      {file && (
        <div className="mt-6 bg-gray-50 p-4 rounded-lg flex items-center gap-4">
          <div className="text-2xl">📎</div>
          <div>
            <p className="text-sm font-medium">{file.name}</p>
            <p className="text-xs text-gray-500">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        </div>
      )}

      <div className="mt-8">
        <button
          onClick={handleExtract}
          disabled={!file || loading}
          className={`w-full py-3 rounded-lg text-white
          ${file && !loading
              ? "bg-purple-600 hover:bg-purple-700"
              : "bg-gray-400 cursor-not-allowed"
            }`}
        >
          {loading ? "Extracting details..." : "Extract Aadhaar Details →"}
        </button>
      </div>
    </div>
  );
}
