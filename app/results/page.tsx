"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ResultData = {
    [key: string]: number;
};

type Candidates = {
    id: number;
    name: string;
    party: string;
    symbol: string;
};

type Transaction = {
    id: number;
    voter_hash: string;
    candidate_id: number;
    timestamp: string;
    block_hash: string;
};

const candidates: Candidates[] = [
    { id: 1, name: "Vijay (TVK)", party: "Tamizhaga Vettri Kazhagam", symbol: "哨" },
    { id: 2, name: "Stalin (DMK)", party: "Dravida Munnetra Kazhagam", symbol: "☀️" },
    { id: 3, name: "Edappadi (ADMK)", party: "All India Anna Dravida Munnetra Kazhagam", symbol: "🍃" },
    { id: 4, name: "Seeman (NTK)", party: "Naam Tamilar Katchi", symbol: "👨‍🌾" },
    { id: 5, name: "Kamal Haasan (MNM)", party: "Makkal Needhi Maiam", symbol: "🔦" },
];

export default function ResultsPage() {
    const [results, setResults] = useState<ResultData>({});
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [integrity, setIntegrity] = useState(true);
    const [loading, setLoading] = useState(true);
    const [myVote, setMyVote] = useState<{ candidateName: string; symbol: string } | null>(null);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await fetch("http://127.0.0.1:8000/vote/results");
                const data = await res.json();
                setResults(data.results);
                setTransactions(data.transactions || []);
                setIntegrity(data.integrity);
                setLoading(false);

                // Find user's vote
                const aadhaar = localStorage.getItem("aadhaar");
                if (aadhaar && data.transactions) {
                    const msgBuffer = new TextEncoder().encode(aadhaar);
                    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
                    const hashArray = Array.from(new Uint8Array(hashBuffer));
                    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

                    const shortHash = hashHex.slice(0, 12) + "...";
                    const fullHash = hashHex;

                    const myTx = data.transactions.find((tx: any) => tx.voter_hash === shortHash || tx.voter_hash === fullHash);

                    if (myTx) {
                        const candidate = candidates.find(c => c.id === myTx.candidate_id);
                        if (candidate) {
                            setMyVote({ candidateName: candidate.name, symbol: candidate.symbol });
                        }
                    }
                }
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };

        fetchResults();
    }, []);

    const totalVotes = Object.values(results).reduce((a, b) => a + b, 0);

    if (loading) return <div className="p-10 text-center text-purple-600 font-bold">Verifying Blockchain...</div>;

    return (
        <div className="max-w-4xl mx-auto mt-16 px-6">

            {myVote && (
                <div className="bg-gradient-to-r from-purple-100 to-indigo-100 border-l-4 border-purple-600 p-4 mb-8 rounded-r-xl shadow-sm">
                    <p className="text-purple-800 font-bold text-lg flex items-center gap-3">
                        <span className="text-2xl">{myVote.symbol === "哨" ? "😙💨" : myVote.symbol}</span>
                        You securely voted for: <span className="text-black font-black">{myVote.candidateName}</span>
                    </p>
                </div>
            )}

            <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">State Election Results 2026</h1>
                    <p className="text-gray-500 mt-1">Immutable Ledger Verification Active</p>
                </div>
                <div className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest ${integrity ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700 animate-pulse'}`}>
                    {integrity ? "BlockChain Verified ✓" : "Integrity Failure !"}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {candidates.map((c) => {
                    const voteCount = results[c.id.toString()] || 0;
                    const percentage = totalVotes > 0 ? ((voteCount / totalVotes) * 100).toFixed(1) : 0;

                    return (
                        <div key={c.id} className="bg-white p-8 rounded-3xl shadow-md border border-gray-50 text-center transition-all hover:shadow-xl">
                            <div className="text-7xl mb-6 drop-shadow-sm">
                                {c.symbol === "哨" ? <span className="text-6xl" role="img" aria-label="whistle">😙💨</span> : c.symbol}
                            </div>
                            <h3 className="font-black text-xl text-gray-800">{c.name}</h3>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1 mb-6">{c.party}</p>

                            <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-purple-600 to-indigo-700 mb-1">{voteCount}</div>
                            <div className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Total Votes</div>

                            <div className="mt-8 w-full bg-gray-50 h-3 rounded-full overflow-hidden border border-gray-100 p-[2px]">
                                <div
                                    className="bg-gradient-to-r from-purple-500 to-indigo-600 h-full rounded-full transition-all duration-1000"
                                    style={{ width: `${percentage}%` }}
                                ></div>
                            </div>
                            <div className="mt-3 text-sm font-black text-purple-600">{percentage}% Shared</div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-3xl shadow-2xl text-white h-fit">
                    <h2 className="font-bold text-lg mb-6 flex items-center gap-3">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        Blockchain Audit Log
                    </h2>
                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <div className="text-[10px] text-gray-400 uppercase font-black mb-1">Total Blocks</div>
                            <div className="text-xl font-mono font-bold">{transactions.length}</div>
                        </div>
                        <div>
                            <div className="text-[10px] text-gray-400 uppercase font-black mb-1">Status</div>
                            <div className="text-xl font-bold text-green-400">SYNCED</div>
                        </div>
                        <div>
                            <div className="text-[10px] text-gray-400 uppercase font-black mb-1">Layer</div>
                            <div className="text-xl font-bold text-blue-400">L1 SECURE</div>
                        </div>
                        <div>
                            <div className="text-[10px] text-gray-400 uppercase font-black mb-1">Hashing</div>
                            <div className="text-xl font-mono font-bold">SHA-256</div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <h2 className="font-bold text-lg mb-6 text-gray-800 flex items-center justify-between">
                        Recent Audit Blocks
                        <span className="text-[10px] bg-purple-100 text-purple-600 px-2 py-1 rounded">Live Feed</span>
                    </h2>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {transactions.length === 0 ? (
                            <p className="text-gray-400 text-sm text-center py-10 italic">No votes cast yet</p>
                        ) : (
                            transactions.map((tx) => (
                                <div key={tx.id} className="border-b border-gray-50 pb-3 last:border-0 hover:bg-gray-50 transition-colors rounded p-2">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-xs font-mono font-black text-purple-600">{tx.voter_hash}</span>
                                        <span className="text-[10px] text-gray-400">#{tx.id}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-gray-700">
                                            Voted for: {candidates.find(c => c.id === tx.candidate_id)?.name || "Unknown"}
                                        </span>
                                        <span className="text-[10px] font-mono text-gray-400 truncate max-w-[100px]">{tx.block_hash}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-12 text-center pb-12">
                <Link href="/" className="bg-white px-8 py-3 rounded-full shadow-sm border border-gray-100 text-purple-600 hover:bg-purple-50 transition-colors font-bold text-sm">
                    ← Back to Voting Portal
                </Link>
            </div>
        </div>
    );
}
