const API_BASE = "http://127.0.0.1:8000";

export async function uploadAadhaar(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/ocr/aadhaar`, {
    method: "POST",
    body: formData,
  });

  return res.json();
}

export async function verifyFace(
  aadhaarFace: File,
  liveFace: Blob
) {
  const formData = new FormData();
  formData.append("aadhaar_face", aadhaarFace);
  formData.append("live_face", liveFace);

  const res = await fetch(`${API_BASE}/face/verify`, {
    method: "POST",
    body: formData,
  });

  return res.json();
}

export async function castVote(aadhaar: string, candidateId: number) {
  const res = await fetch(
    `${API_BASE}/vote/cast?aadhaar=${aadhaar}&candidate_id=${candidateId}`,
    { method: "POST" }
  );
  return res.json();
}

export async function fetchVoter(voterId: string, constituency: string) {
  const res = await fetch(
    `${API_BASE}/voter/fetch?voter_id=${voterId}&constituency=${constituency}`
  );
  return res.json();
}
