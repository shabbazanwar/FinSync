"use client";

import { motion } from "motion/react";

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
}) {
  const track = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
        checked ? "bg-emerald-600" : "bg-gray-300 dark:bg-gray-700"
      }`}
    >
      <motion.span
        className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm"
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      />
    </button>
  );

  if (!label) return track;

  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
      {track}
      <span>{label}</span>
    </label>
  );
}
