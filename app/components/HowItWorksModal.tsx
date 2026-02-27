"use client";

import { CreditCard, ScanFace, CheckCircle2, ArrowRight } from "lucide-react";

export default function HowItWorksModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl mt-12 p-8 max-w-5xl w-full shadow-2xl relative overflow-y-auto max-h-[90vh]">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-6 text-gray-400 hover:text-red-500 text-3xl font-bold transition-colors"
                >
                    ×
                </button>

                <h2 className="text-3xl font-extrabold text-center mb-2">How It Works</h2>
                <p className="text-center text-gray-500 mb-10 font-medium">Simple 3-step process. Easy for everyone!</p>

                <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative">
                    {/* Step 1 */}
                    <div className="bg-blue-50 w-full md:w-1/3 p-6 rounded-2xl flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow">
                        <div className="bg-blue-600 w-20 h-20 rounded-full flex items-center justify-center mb-4 text-white shadow-lg">
                            <CreditCard size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">1. Scan Aadhaar</h3>
                        <p className="text-gray-600 mt-2 text-sm font-medium">Show your Aadhaar card to the camera to verify who you are.</p>
                    </div>

                    {/* Arrow */}
                    <div className="hidden md:flex text-gray-300">
                        <ArrowRight size={40} />
                    </div>

                    {/* Step 2 */}
                    <div className="bg-purple-50 w-full md:w-1/3 p-6 rounded-2xl flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow">
                        <div className="bg-purple-600 w-20 h-20 rounded-full flex items-center justify-center mb-4 text-white shadow-lg">
                            <ScanFace size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">2. Face Verification</h3>
                        <p className="text-gray-600 mt-2 text-sm font-medium">Look at the camera. We make sure it is really you.</p>
                    </div>

                    {/* Arrow */}
                    <div className="hidden md:flex text-gray-300">
                        <ArrowRight size={40} />
                    </div>

                    {/* Step 3 */}
                    <div className="bg-green-50 w-full md:w-1/3 p-6 rounded-2xl flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow">
                        <div className="bg-green-600 w-20 h-20 rounded-full flex items-center justify-center mb-4 text-white shadow-lg">
                            <CheckCircle2 size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">3. Cast Vote</h3>
                        <p className="text-gray-600 mt-2 text-sm font-medium">Choose your candidate by clicking their symbol and vote!</p>
                    </div>
                </div>

                <div className="mt-10 text-center">
                    <button
                        onClick={onClose}
                        className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-full text-lg font-bold shadow-lg shadow-purple-200 transition-all flex mx-auto justify-center w-48"
                    >
                        Got it!
                    </button>
                </div>
            </div>
        </div>
    );
}
