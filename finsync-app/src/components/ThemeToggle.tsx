"use client";

import { HiOutlineMoon, HiOutlineSun } from "react-icons/hi";
import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle({
  label = false,
  className,
}: {
  label?: boolean;
  className?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={
        className ??
        "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
      }
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <HiOutlineSun className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:scale-110" />
      ) : (
        <HiOutlineMoon className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:scale-110" />
      )}
      {label && (isDark ? "Light mode" : "Dark mode")}
    </button>
  );
}
