"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const SLIDES = [
  ["Every naira, accounted for.", "Budgets warn you before you overspend."],
  ["Watch your goals fill up.", "Set a target and follow every contribution."],
  ["See where you're headed.", "A 12-month forecast built from your own data."],
];

/** The green panel turns like a page to the other side between log in and sign up. */
export function AuthSplit({ children }: { children: React.ReactNode }) {
  const onSignup = usePathname() === "/signup";
  const [first] = useState(onSignup);
  const [moved, setMoved] = useState(false);
  const [slide, setSlide] = useState(0);
  if (!moved && onSignup !== first) setMoved(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 4500);
    return () => window.clearInterval(timer);
  }, []);

  // Sign up keeps the panel on the left; log in keeps it on the right.
  const turn = moved ? (onSignup ? "turn-left" : "turn-right") : "";
  return (
    <div className="auth-card relative flex min-h-screen overflow-hidden">
      <div data-form-side className={`flex w-full items-center justify-center px-4 py-10 lg:w-1/2 ${onSignup ? "lg:ml-auto" : ""}`}>
        {children}
      </div>
      <aside
        key={turn}
        className={`auth-overlay absolute inset-y-0 hidden w-1/2 overflow-hidden bg-linear-to-br from-emerald-600 to-teal-800 text-white lg:block ${
          moved ? (onSignup ? "right-0" : "left-0") : onSignup ? "left-0" : "right-0"
        } ${turn}`}
      >
        <div className="ui-blob -top-10 -left-10 h-72 w-72 bg-emerald-300/40" />
        <div className="ui-blob right-0 bottom-10 h-80 w-80 bg-teal-300/30" style={{ animationDelay: "-7s" }} />
        {SLIDES.map(([title, text], i) => (
          <div
            key={title}
            aria-hidden={i !== slide}
            className={`absolute inset-0 flex flex-col justify-center px-14 transition-opacity duration-700 ease-in-out ${i === slide ? "opacity-100" : "opacity-0"}`}
          >
            <p key={`${i}-${i === slide}`} className="animate-fade-up text-4xl font-bold tracking-tight">{title}</p>
            <p className="animate-fade-up stagger-3 mt-4 text-lg text-emerald-50">{text}</p>
          </div>
        ))}
        <div className="absolute bottom-10 left-14 flex gap-2" aria-hidden="true">
          {SLIDES.map((s, i) => (
            <span key={s[0]} className={`h-1.5 rounded-full bg-white transition-all duration-500 ${i === slide ? "w-8" : "w-1.5 opacity-50"}`} />
          ))}
        </div>
      </aside>
    </div>
  );
}
