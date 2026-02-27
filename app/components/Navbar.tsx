"use client";

import Link from "next/link";
import { useState } from "react";
import HowItWorksModal from "@/components/HowItWorksModal";

export default function Navbar() {
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  return (
    <nav className="flex justify-between items-center px-10 py-5 bg-white shadow-sm border-b border-gray-100">
      <Link href="/" className="text-2xl font-black text-purple-600 tracking-tighter">
        Smart Voting System
      </Link>

      <div className="flex gap-8 text-gray-500 font-bold text-sm">
        <Link href="/" className="hover:text-purple-600 transition-colors">Home</Link>
        <Link href="/results" className="hover:text-purple-600 transition-colors">Results</Link>
        <button onClick={() => setShowHowItWorks(true)} className="hover:text-purple-600 transition-colors bg-transparent border-none cursor-pointer p-0 font-bold text-sm text-gray-500">How it Works</button>
        <Link href="#" className="hover:text-purple-600 transition-colors">Contact</Link>
      </div>

      <Link
        href="/register/aadhaar-ocr"
        className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-2.5 rounded-full font-bold text-sm shadow-lg shadow-purple-100 hover:scale-105 transition-all"
      >
        Start Voting
      </Link>

      <HowItWorksModal isOpen={showHowItWorks} onClose={() => setShowHowItWorks(false)} />
    </nav>
  );
}
