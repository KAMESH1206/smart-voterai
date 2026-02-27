"use client";

import { useState } from "react";
import StepProgress from "@/components/StepProgress";
import FaceCamera from "@/components/FaceCamera";
import { useRouter } from "next/navigation";

export default function FaceAuthPage() {
  const [faceImage, setFaceImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showFallback, setShowFallback] = useState(false);
  const [isPassportUploaded, setIsPassportUploaded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: "error" | "success" | "info" | null; msg: string | null }>({ type: null, msg: null });
  const router = useRouter();

  const handlePassportUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setStatus({ type: "info", msg: "Updating reference photo..." });

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://127.0.0.1:8000/face/upload-reference", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setIsPassportUploaded(true);
        setStatus({ type: "success", msg: "Passport Photo Uploaded Successfully!" });
        setTimeout(() => {
          setShowFallback(false);
          setFaceImage(null); // Force recapture
        }, 1500);
      } else {
        setStatus({ type: "error", msg: data.message || "Failed to update reference photo." });
      }
    } catch (err) {
      setStatus({ type: "error", msg: "Connection error during upload." });
    } finally {
      setUploading(false);
    }
  };

  const verify = async () => {
    if (!faceImage) return;

    try {
      setLoading(true);
      setStatus({ type: "info", msg: isPassportUploaded ? "Verifying with your new Passport Photo..." : "Verifying with Aadhaar Photo..." });

      const expectedGender = localStorage.getItem("gender") || "";

      const liveBlob = await (await fetch(faceImage)).blob();
      const formData = new FormData();
      formData.append("live_face", liveBlob, "live.png");
      formData.append("expected_gender", expectedGender);
      formData.append("is_fallback", isPassportUploaded ? "true" : "false");

      const res = await fetch("http://127.0.0.1:8000/face/verify", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.match) {
        setStatus({ type: "success", msg: `Identity Verified! Accuracy: ${data.accuracy}%. Proceeding...` });
        setTimeout(() => {
          router.push("/register/success");
        }, 1500);
      } else {
        setShowFallback(true);
        setStatus({
          type: "error",
          msg: `${data.message} (${data.accuracy ?? "N/A"}%). Please use the Passport Photo option below.`
        });
        setFaceImage(null);
      }
    } catch (err: any) {
      setStatus({ type: "error", msg: `Error: ${err.message || "Unknown error occurred"}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-16 bg-white p-10 rounded-2xl shadow-2xl border border-gray-100">
      <StepProgress step={3} />

      <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Security Check</h2>
      <p className="text-gray-500 mb-8 font-medium">Verify your face to complete registration.</p>

      {/* Status Message Display */}
      {status.msg && (
        <div className={`mb-8 p-4 rounded-xl text-sm font-bold border-2 animate-in fade-in slide-in-from-top-2 duration-300 ${status.type === "error" ? "bg-red-50 border-red-100 text-red-600" :
          status.type === "success" ? "bg-green-50 border-green-100 text-green-600" :
            "bg-blue-50 border-blue-100 text-blue-600"
          }`}>
          <div className="flex items-center gap-2">
            {status.type === "success" && <span>✅</span>}
            {status.type === "error" && <span>❌</span>}
            {status.msg}
          </div>
        </div>
      )}

      <div className="space-y-10">
        {!showFallback ? (
          <div className="flex flex-col items-center">
            <div className={`w-full max-w-md bg-gray-50 rounded-3xl p-6 border-4 border-dashed transition-colors duration-500 ${faceImage ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
              {!faceImage ? (
                <div className="flex flex-col items-center py-6">
                  <FaceCamera onCapture={(img) => {
                    setFaceImage(img);
                    setStatus({ type: "info", msg: "Face Captured! Click below to confirm." });
                  }} />
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in zoom-in duration-500">
                  <div className="relative">
                    <img src={faceImage} className="w-80 h-80 object-cover rounded-2xl border-4 border-white shadow-2xl" alt="Captured" />
                    <div className="absolute -top-3 -right-3 bg-green-500 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 border-white">✓</div>
                  </div>
                  <button
                    onClick={() => {
                      setFaceImage(null);
                      setStatus({ type: null, msg: null });
                    }}
                    className="text-sm font-bold text-red-500 hover:text-red-600 transition-colors bg-red-50 px-4 py-2 rounded-lg"
                  >
                    Remove & Retake
                  </button>
                </div>
              )}
            </div>

            <div className="w-full mt-10 flex flex-col gap-5">
              <button
                onClick={verify}
                disabled={!faceImage || loading}
                className={`w-full py-5 rounded-2xl font-black text-xl shadow-xl transition-all active:scale-95
                ${faceImage && !loading
                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-purple-200 scale-[1.02]"
                    : "bg-gray-100 text-gray-300 cursor-not-allowed"
                  }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                    VERIFYING...
                  </div>
                ) : (
                  "VERIFY & CONTINUE →"
                )}
              </button>

              {!isPassportUploaded && (
                <button
                  onClick={() => setShowFallback(true)}
                  className="bg-gray-50 text-gray-500 py-3 rounded-xl text-sm font-bold hover:bg-gray-100 transition-all border border-gray-100"
                  disabled={loading}
                >
                  Face not matching? Upload Recent Photo
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-indigo-50 border-2 border-indigo-100 p-8 rounded-3xl animate-in slide-in-from-bottom-8 duration-500 shadow-inner">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-indigo-600 text-white w-10 h-10 rounded-2xl flex items-center justify-center font-black shadow-lg shadow-indigo-200 rotate-12">!</div>
              <div>
                <h3 className="font-black text-indigo-900 text-xl">Upload Passport Photo</h3>
                <p className="text-indigo-600 text-sm font-bold">Use this if your Aadhaar photo is old.</p>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl border-2 border-indigo-100 shadow-lg">
              <div className="flex flex-col gap-5">
                {isPassportUploaded ? (
                  <div className="flex flex-col items-center py-4 bg-green-50 rounded-xl border border-green-200">
                    <span className="text-4xl mb-2">✅</span>
                    <p className="font-black text-green-700">UPLOADED SUCCESSFULLY</p>
                    <p className="text-xs text-green-600 mt-1">Returning to camera for final verification...</p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-black text-gray-700">Select Image File</label>
                      <div className="relative border-2 border-dashed border-indigo-200 rounded-xl p-4 hover:border-indigo-400 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePassportUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          disabled={uploading}
                        />
                        <div className="flex flex-col items-center gap-2 pointer-events-none text-indigo-400">
                          <span className="text-2xl">📸</span>
                          <p className="text-xs font-bold">CLICK TO SELECT PHOTO</p>
                        </div>
                      </div>
                    </div>
                    {uploading && (
                      <div className="flex items-center justify-center gap-3 py-2 bg-indigo-50 rounded-lg text-indigo-600 font-bold text-sm animate-pulse">
                        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        PROCESSING PHOTO...
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                setShowFallback(false);
                setStatus({ type: null, msg: null });
              }}
              className="mt-8 text-sm text-indigo-600 font-black hover:bg-indigo-100 px-6 py-3 rounded-xl transition-all border border-indigo-200"
              disabled={uploading}
            >
              ← RETURN TO CAMERA
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
