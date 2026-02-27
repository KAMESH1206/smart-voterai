export default function StepProgress({ step }: { step: number }) {
  const steps = ["Aadhaar OCR", "Details", "OTP", "Face Auth", "Complete"];

  return (
    <div className="flex justify-between mb-10">
      {steps.map((s, i) => (
        <div key={i} className="flex flex-col items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center 
            ${i <= step ? "bg-purple-600 text-white" : "bg-gray-300"}`}
          >
            ✓
          </div>
          <p className="text-xs mt-2">{s}</p>
        </div>
      ))}
    </div>
  );
}
