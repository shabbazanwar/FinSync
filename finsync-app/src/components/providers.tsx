"use client";

import { SignInArrival } from "@/components/motion/SignInArrival";
import { MotionConfig } from "motion/react";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/components/ThemeProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SessionProvider>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <SignInArrival />
        <Toaster position="top-right" />
      </SessionProvider>
    </ThemeProvider>
  );
}
