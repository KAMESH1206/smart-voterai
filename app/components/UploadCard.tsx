"use client";

import { useRef } from "react";

type UploadCardProps = {
  title?: string;
  description?: string;
  onFileSelect?: (file: File) => void;
};

export default function UploadCard({
  title = "Upload Document",
  description = "Click or drag & drop your file here",
  onFileSelect,
}: UploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect?.(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect?.(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="cursor-pointer border-2 border-dashed border-purple-300 rounded-xl p-10 text-center bg-purple-50 hover:bg-purple-100 transition"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />

      {/* ICON */}
      <div className="text-4xl mb-4">📄</div>

      {/* TITLE */}
      <h3 className="text-lg font-semibold text-purple-700">
        {title}
      </h3>

      {/* DESCRIPTION */}
      <p className="text-sm text-gray-600 mt-1">
        {description}
      </p>

      <p className="text-xs text-gray-400 mt-2">
        Supported formats: JPG, PNG (Max 5MB)
      </p>
    </div>
  );
}
