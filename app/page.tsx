"use client";

import Link from "next/link";
import { useState } from "react";
import HowItWorksModal from "@/components/HowItWorksModal";
import { CreditCard, ScanFace, CheckCircle2, ArrowRight } from "lucide-react";

export default function Home() {
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 flex flex-col items-center justify-center relative overflow-hidden">
      <HowItWorksModal isOpen={showHowItWorks} onClose={() => setShowHowItWorks(false)} />

      {/* Main Content */}
      <section className="px-6 py-20 flex flex-col items-center text-center relative z-10 w-full max-w-4xl">
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight">
          <span className="text-purple-600">Revolutionary</span> <br />
          Online Voting System
        </h1>

        <p className="mt-6 text-xl text-gray-600 max-w-2xl mx-auto">
          A secure, transparent and AI-powered online voting platform
          with Aadhaar OCR and face recognition.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-5 justify-center mt-8">
          <Link
            href="/register/aadhaar-ocr"
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-full text-lg font-bold shadow-xl shadow-purple-200 transition-all flex items-center justify-center"
          >
            Start Voting Now →
          </Link>

          <button
            onClick={() => setShowHowItWorks(true)}
            className="bg-white border-2 border-purple-600 text-purple-600 hover:bg-purple-50 px-8 py-4 rounded-full text-lg font-bold shadow-lg transition-all"
          >
            How it Works
          </button>
        </div>
      </section>

      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

    </div>
  );
}
