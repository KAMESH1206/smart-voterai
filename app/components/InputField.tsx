"use client";

type Props = {
  label: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
};

export default function InputField({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
  disabled = false,
}: Props) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-gray-600 font-medium">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        value={value ?? ""}
        onChange={onChange}
        disabled={disabled}
        className={`px-4 py-3 rounded-lg border outline-none
        ${
          disabled
            ? "bg-gray-100 cursor-not-allowed"
            : "bg-white focus:ring-2 focus:ring-purple-500"
        }`}
      />
    </div>
  );
}
