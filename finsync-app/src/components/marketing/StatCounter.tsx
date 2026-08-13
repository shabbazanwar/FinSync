"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import { useCountUp } from "@/hooks/useCountUp";

// Counts up only once the number scrolls into view, rather than on page
// load — reusing the same easing as the dashboard's StatCard, but gated by
// visibility instead of mount.
export function StatCounter({
  target,
  suffix = "",
}: {
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const value = useCountUp(inView ? target : 0);

  return (
    <span ref={ref}>
      {Math.round(value)}
      {suffix}
    </span>
  );
}
