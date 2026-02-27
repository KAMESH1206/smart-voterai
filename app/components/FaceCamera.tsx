"use client";

import { useRef, useState } from "react";

export default function FaceCamera({
  onCapture,
}: {
  onCapture: (img: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      setStarted(true);
    }
  };

  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx?.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/png");
    onCapture(imageData);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {!started && (
        <button
          onClick={startCamera}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg"
        >
          Open Camera
        </button>
      )}

      <video
        ref={videoRef}
        autoPlay
        className="rounded-lg w-75 border"
      />

      <canvas ref={canvasRef} className="hidden" />

      {started && (
        <button
          onClick={captureImage}
          className="bg-green-600 text-white px-6 py-3 rounded-lg"
        >
          Capture Face
        </button>
      )}
    </div>
  );
}
