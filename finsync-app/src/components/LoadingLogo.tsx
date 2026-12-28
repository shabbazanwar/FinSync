"use client";

import { motion } from "motion/react";
import { LogoMark } from "@/components/Logo";

export function LoadingLogo({
  size = "h-12 w-12",
  fullScreen = true,
}: {
  size?: string;
  fullScreen?: boolean;
}) {
  const mark = (
    <motion.div
      animate={{ scale: [1, 1.12, 1], opacity: [1, 0.6, 1] }}
      transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
    >
      <LogoMark className={size} />
    </motion.div>
  );

  if (!fullScreen) return mark;

  return (
    <div role="status" aria-label="Loading page" className="flex min-h-[50vh] w-full items-center justify-center">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-emerald-600/15 border-t-emerald-600 motion-safe:animate-spin" />
        {mark}
      </div>
    </div>
  );
}
