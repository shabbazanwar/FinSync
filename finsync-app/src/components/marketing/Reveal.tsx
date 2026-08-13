"use client";

import { motion } from "motion/react";

const TAGS = { div: motion.div, li: motion.li } as const;

// Unlike .animate-fade-up (plays once on initial page load, so anything
// below the fold has already finished animating by the time it's scrolled
// to), this replays the entrance the moment each element enters the
// viewport — the effect is actually visible on a long landing page.
export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: keyof typeof TAGS;
}) {
  const MotionTag = TAGS[as];

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </MotionTag>
  );
}
