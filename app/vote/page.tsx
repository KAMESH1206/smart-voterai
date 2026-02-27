"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { castVote } from "@/lib/api";

type Candidate = {
  id: number;
  name: string;
  party: string;
  symbol: string;
};

const candidates: Candidate[] = [
  {
    id: 1,
    name: "Vijay (TVK)",
    party: "Tamizhaga Vettri Kazhagam",
    symbol: "哨", // There isn't a perfect whistle emoji, using this or text placeholder
  },
  {
    id: 2,
    name: "Stalin (DMK)",
    party: "Dravida Munnetra Kazhagam",
    symbol: "☀️",
  },
  {
    id: 3,
    name: "Edappadi (ADMK)",
    party: "All India Anna Dravida Munnetra Kazhagam",
    symbol: "🍃",
  },
  {
    id: 4,
    name: "Seeman (NTK)",
    party: "Naam Tamilar Katchi",
    symbol: "👨‍🌾",
  },
  {
    id: 5,
    name: "Kamal Haasan (MNM)",
    party: "Makkal Needhi Maiam",
    symbol: "🔦",
  },
];

export default function VotePage() {
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const router = useRouter();

  useEffect(() => {
    if (timeLeft <= 0) {
      alert("Voting session expired. Please verify again.");
      router.push("/");
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, router]);

  const submitVote = async () => {
    if (!selected) return;

    const aadhaar =
      typeof window !== "undefined"
        ? localStorage.getItem("aadhaar")
        : null;

    if (!aadhaar) {
      alert("Aadhaar not found. Please restart the process.");
      return;
    }

    try {
      setLoading(true);

      const res = await castVote(aadhaar, selected);

      if (res.success) {
        alert("Vote Submitted Successfully 🎉");
        router.push("/");
      } else {
        alert(res.error || "Vote failed");
      }
    } catch (err) {
      console.error(err);
      alert("Server error while submitting vote");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-16 bg-white p-10 rounded-xl shadow">
      {/* Home Link */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => router.push("/")}
          className="text-purple-600 hover:text-purple-800 font-medium flex items-center gap-2"
        >
          ← Home
        </button>
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-3 py-1 rounded-full">Blockchain Active</span>
      </div>

      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-semibold text-gray-800">
          Tamil Nadu General Election 2026
        </h2>
        <div className="text-red-500 font-bold bg-red-100 px-4 py-2 rounded-lg">
          Time Left: {timeLeft}s
        </div>
      </div>

      <p className="text-gray-500 mb-8">
        Securely cast your vote for the future of the state. Your identity is anonymized.
      </p>

      {/* Candidates */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {candidates.map((c) => (
          <div
            key={c.id}
            onClick={() => setSelected(c.id)}
            className={`cursor-pointer overflow-hidden border-2 rounded-2xl transition-all duration-300
            ${selected === c.id
                ? "border-purple-600 bg-purple-50 shadow-lg scale-105"
                : "border-gray-100 hover:border-purple-300 hover:shadow-md"
              }`}
          >
            <div className="h-32 bg-gray-200 flex items-center justify-center text-6xl">
              {c.symbol === "哨" ? <span className="text-5xl" role="img" aria-label="whistle">😙💨</span> : c.symbol}
            </div>
            <div className="p-4 text-center">
              <h3 className="font-bold text-lg text-gray-800">{c.name}</h3>
              <p className="text-xs text-gray-500 mt-1">{c.party}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Submit */}
      <div className="mt-12 flex justify-center">
        <button
          onClick={submitVote}
          disabled={!selected || loading}
          className={`flex items-center gap-3 px-12 py-4 rounded-full text-white font-bold text-lg shadow-xl transition-all
          ${selected && !loading
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-200"
              : "bg-gray-400 cursor-not-allowed shadow-none"
            }`}
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing...
            </>
          ) : (
            "Cast My Vote Securely"
          )}
        </button>
      </div>
    </div>
  );
}
