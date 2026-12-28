"use client";

import { useState } from "react";
import { CheckMark } from "@/components/motion/button";

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard API unavailable (e.g. insecure context) - nothing to fall back to.
        }
      }}
      className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
    >
      <span key={String(copied)} className={copied ? "ui-swap-in" : undefined}>
        {copied ? <><CheckMark /> Copied</> : label}
      </span>
    </button>
  );
}
