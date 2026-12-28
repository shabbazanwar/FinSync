"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { HiOutlineLogout, HiOutlineX, HiViewGrid } from "react-icons/hi";
import { Logo, LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

type NavLink = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

// The bar holds the four most used pages, two each side of the menu button.
// Everything else is in the "All Menu" card.
const BAR = [
  { href: "/dashboard", label: "Home" },
  { href: "/subscriptions", label: "Subs" },
  { href: "/transactions", label: "Transactions" },
  { href: "/settings", label: "Profile" },
];

const TINTS: Record<string, string> = {
  "/budgets": "text-violet-500",
  "/goals": "text-fuchsia-500",
  "/analytics": "text-sky-500",
  "/investments": "text-emerald-500",
  "/forecast": "text-amber-500",
  "/subscriptions": "text-orange-500",
  "/transactions": "text-teal-500",
  "/settings": "text-lime-500",
};

export function MobileNav({ links, userName }: { links: NavLink[]; userName?: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  const drag = useRef<{ id: number; y: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);

  // Any page change closes the menu.
  if (pathname !== openedOn) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function endDrag(e: React.PointerEvent) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId || !card.current) return;
    drag.current = null;
    card.current.style.translate = "";
    if (e.clientY - start.y > 80) setOpen(false);
  }

  const icons = new Map(links.map((l) => [l.href, l.icon]));
  const tiles = links.filter((l) => l.href !== "/dashboard");

  const barItem = ({ href, label }: (typeof BAR)[number]) => {
    const Icon = icons.get(href)!;
    const active = href === pathname;
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`flex min-w-0 flex-1 flex-col items-center gap-1 pt-3 pb-1 text-[10px] tracking-tight font-semibold transition-colors ${
          active ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-gray-500"
        }`}
      >
        <Icon className="h-5 w-5" />
        {label}
        <span className={`h-1.5 w-1.5 rounded-full bg-emerald-500 transition-transform duration-300 ${active ? "scale-100" : "scale-0"}`} />
      </Link>
    );
  };

  return (
    <div className="lg:hidden">
      <div className="fixed inset-x-0 top-0 z-20 flex h-14 items-center border-b border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-900">
        <Logo iconClassName="h-7 w-7" textClassName="text-lg font-bold text-emerald-700 dark:text-emerald-400" />
      </div>

      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-md transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <div
        ref={card}
        id="all-menu"
        role="dialog"
        aria-label="All menu"
        inert={!open}
        className={`fixed inset-x-3 bottom-28 z-40 max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-[2rem] bg-white p-4 shadow-2xl transition-[translate,scale,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] dark:bg-gray-900 ${
          open ? "opacity-100" : "pointer-events-none translate-y-10 scale-95 opacity-0"
        }`}
      >
        <div
          className="-mt-1 flex touch-none items-center justify-between pb-3"
          onPointerDown={(e) => {
            drag.current = { id: e.pointerId, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current?.id === e.pointerId && card.current) {
              card.current.style.translate = `0 ${Math.max(0, e.clientY - drag.current.y)}px`;
            }
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <p className="flex items-center gap-3 rounded-full bg-gray-100 py-1.5 pr-5 pl-1.5 text-sm font-semibold dark:bg-gray-800">
            <span className="rounded-full bg-white p-2 text-emerald-500 dark:bg-gray-900">
              <HiViewGrid className="h-4 w-4" />
            </span>
            All Menu
          </p>
          <p className="min-w-0 truncate pl-3 text-xs text-gray-400">{userName}</p>
        </div>

        <nav className="grid grid-cols-4 gap-2">
          {tiles.map(({ href, label, icon: Icon }, i) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={href === pathname ? "page" : undefined}
              style={{ transitionDelay: open ? `${60 + i * 30}ms` : "0ms" }}
              className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl px-0.5 py-4 transition-[translate,opacity,scale] duration-300 active:scale-95 ${
                href === pathname ? "bg-emerald-50 dark:bg-emerald-950" : "bg-gray-100 dark:bg-gray-800"
              } ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
            >
              <span className={`rounded-full bg-white p-2.5 dark:bg-gray-900 ${TINTS[href]}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="max-w-full truncate text-[10px] font-semibold tracking-tight">{label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
          <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="flex flex-1 items-center gap-3 rounded-full bg-gray-100 px-4 py-3 dark:bg-gray-800">
            <HiOutlineLogout className="h-5 w-5 text-emerald-500" /> Sign out
          </button>
          <ThemeToggle className="rounded-full bg-gray-100 p-3 dark:bg-gray-800" />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)]">
        <div className="flex border-t border-gray-200 bg-white px-2 dark:border-gray-800 dark:bg-gray-950">
          {BAR.slice(0, 2).map(barItem)}
          <div className="w-20 shrink-0" />
          {BAR.slice(2).map(barItem)}
        </div>
        {/* The dip in the bar that the menu button sits in. */}
        <div aria-hidden="true" className="absolute -top-px left-1/2 h-11 w-24 -translate-x-1/2 rounded-b-[3rem] bg-gray-50 dark:bg-black" />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="all-menu"
          className="absolute -top-7 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
        >
          {/* The logo, which turns into a close mark while the menu is open. */}
          <LogoMark className={`absolute h-10 w-10 transition-[rotate,scale,opacity] duration-300 ${open ? "rotate-90 scale-50 opacity-0" : ""}`} />
          <HiOutlineX className={`h-7 w-7 transition-[rotate,scale,opacity] duration-300 ${open ? "" : "-rotate-90 scale-50 opacity-0"}`} />
        </button>
      </div>
    </div>
  );
}
