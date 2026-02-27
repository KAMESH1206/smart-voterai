"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StepProgress from "@/components/StepProgress";
import InputField from "@/components/InputField";
import { fetchVoter } from "@/lib/api";

// 🔹 helper: convert dd/mm/yyyy → yyyy-mm-dd
const normalizeDob = (dob: string) => {
  if (!dob) return "";
  if (dob.includes("-")) return dob;
  const parts = dob.split("/");
  if (parts.length === 3) {
    const [dd, mm, yyyy] = parts;
    return `${yyyy}-${mm}-${dd}`;
  }
  return "";
};

type VoterDetails = {
  name: string;
  dob: string;
  address: string;
  constituency: string;
};

export default function DetailsPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    aadhaar: "",
    name: "",
    dob: "",
    gender: "",
    phone: "",
    email: "",
    voterId: "",
    constituency: "",
  });

  const [voterDetails, setVoterDetails] = useState<VoterDetails | null>(null);

  // 🔹 Load Aadhaar OCR data
  useEffect(() => {
    if (typeof window === "undefined") return;

    const aadhaar = localStorage.getItem("aadhaar") || "";
    const name = localStorage.getItem("name") || "";
    const rawDob = localStorage.getItem("dob") || "";
    const rawGender = localStorage.getItem("gender") || "";

    setForm((prev) => ({
      ...prev,
      aadhaar,
      name,
      dob: normalizeDob(rawDob),
      gender: rawGender.toLowerCase(), // Ensure it matches select values
    }));
  }, []);

  // 🔹 Fetch voter details
  const fetchVoterDetails = async () => {
    if (!form.voterId || !form.constituency) {
      alert("Please enter Voter ID and select constituency");
      return;
    }

    try {
      const data = await fetchVoter(form.voterId, form.constituency);

      if (data.found) {
        setVoterDetails({
          name: data.name,
          dob: data.dob,
          address: data.address,
          constituency: data.constituency,
        });

        setForm((prev) => ({
          ...prev,
          // Identity remains from Aadhaar OCR
        }));

        alert("Voter details fetched successfully");
      } else {
        setVoterDetails(null);
        alert("Voter ID not found in selected constituency");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to fetch voter details");
    }
  };

  const handleContinue = () => {
    if (
      !form.aadhaar ||
      !form.name ||
      !form.dob ||
      !form.gender ||
      !form.phone ||
      !form.email ||
      !form.voterId ||
      !form.constituency ||
      !voterDetails
    ) {
      alert("Please complete all fields and fetch voter details");
      return;
    }

    if (form.phone.length !== 10) {
      alert("Please enter a valid 10-digit phone number");
      return;
    }

    Object.entries(form).forEach(([key, value]) => {
      localStorage.setItem(key, value);
    });

    localStorage.setItem("address", voterDetails.address);

    router.push("/register/otp");
  };

  return (
    <div className="max-w-4xl mx-auto mt-16 bg-white p-10 rounded-xl shadow">
      <StepProgress step={1} />

      <h2 className="text-xl font-semibold mb-8">
        Step 2: Voter Registration Details
      </h2>

      <div className="grid grid-cols-2 gap-6">
        <InputField label="Aadhaar Number" value={form.aadhaar} disabled />

        <InputField label="Full Name" value={form.name} disabled />

        <InputField label="Date of Birth" type="date" value={form.dob} disabled />

        {/* Gender */}
        <div className="flex flex-col gap-1">
          <label className="text-sm text-gray-600 font-medium">Gender</label>
          <select
            className="px-4 py-3 rounded-lg border outline-none focus:ring-2 focus:ring-purple-500"
            value={form.gender}
            onChange={(e) =>
              setForm({ ...form, gender: e.target.value })
            }
          >
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <InputField
          label="Phone Number"
          value={form.phone}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
        />

        <InputField
          label="Email Address"
          type="email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <InputField
          label="Voter ID Number"
          value={form.voterId}
          onChange={(e) =>
            setForm({ ...form, voterId: e.target.value })
          }
        />

        {/* Constituency */}
        <div className="flex flex-col gap-1">
          <label className="text-sm text-gray-600 font-medium">
            Assembly Constituency
          </label>
          <select
            className="px-4 py-3 rounded-lg border outline-none focus:ring-2 focus:ring-purple-500"
            value={form.constituency}
            onChange={(e) =>
              setForm({ ...form, constituency: e.target.value })
            }
          >
            <option value="">Select constituency</option>
            <option value="Ponneri">Ponneri</option>
            <option value="Minjur">Minjur</option>
            <option value="Redhills">Redhills</option>
            <option value="Chennai">Chennai</option>
            <option value="Salem">Salem</option>
          </select>
        </div>
      </div>

      {/* Fetch Button */}
      <div className="mt-6">
        <button
          onClick={fetchVoterDetails}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Fetch Voter Details
        </button>
      </div>

      {/* 🔹 FETCHED DETAILS DISPLAY */}
      {voterDetails && (
        <div className="mt-8 p-6 rounded-xl border bg-gray-50">
          <h3 className="text-lg font-semibold mb-4">
            Fetched Voter Details
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <p><b>Name:</b> {voterDetails.name}</p>
            <p><b>Date of Birth:</b> {voterDetails.dob}</p>
            <p><b>Address:</b> {voterDetails.address}</p>
            <p><b>Constituency:</b> {voterDetails.constituency}</p>
          </div>
        </div>
      )}

      {/* Continue */}
      <div className="mt-10 flex justify-end">
        <button
          onClick={handleContinue}
          className="bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
