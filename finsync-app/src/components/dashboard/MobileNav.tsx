"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { HiOutlineMenu } from "react-icons/hi";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { placeGlide } from "@/components/motion/glide";

type NavLink = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

/** Phones get a bottom bar, with the rest in a sheet that can be dragged shut. */
export function MobileNav({ links, userName }: { links: NavLink[]; userName?: string | null }) {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ id: number; y: number; at: number } | null>(null);
  const tabs = links.slice(0, 4);
  const onBar = tabs.some((tab) => tab.href === pathname);

  useEffect(() => {
    sheet.current?.close();
    const place = (instant: boolean) => {
      const target = bar.current?.querySelector<HTMLElement>("[data-active]");
      if (target?.offsetParent && pill.current) placeGlide(pill.current, target, instant);
    };
    place(false);
    const onResize = () => place(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [pathname]);

  const close = () => sheet.current?.close();

  function endDrag(event: React.PointerEvent) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId || !sheet.current) return;
    drag.current = null;
    const distance = event.clientY - start.y;
    const velocity = distance / Math.max(1, event.timeStamp - start.at);
    sheet.current.removeAttribute("data-dragging");
    sheet.current.style.transform = "";
    if (distance > 120 || (distance > 12 && velocity > 0.4)) close();
  }

  const item = "ui-nav-link min-h-12 flex-col justify-center gap-0.5 px-1 text-[0.6875rem] font-medium";

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-20 flex h-14 items-center border-b border-gray-200 bg-white px-4 lg:hidden dark:border-gray-800 dark:bg-gray-900">
        <Logo iconClassName="h-7 w-7" textClassName="text-lg font-bold text-emerald-700 dark:text-emerald-400" />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-emerald-800 px-2 pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div ref={bar} className="ui-glide-group relative grid grid-cols-5 py-1.5">
          <span ref={pill} aria-hidden className="ui-glide rounded-xl !bg-emerald-600" />
          {tabs.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} data-active={href === pathname || undefined} aria-current={href === pathname ? "page" : undefined} className={item}>
              <Icon className="relative h-5 w-5" />
              <span className="relative max-w-full truncate">{label}</span>
            </Link>
          ))}
          <button type="button" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()} data-active={!onBar || undefined} className={item}>
            <HiOutlineMenu className="relative h-5 w-5" />
            <span className="relative">Menu</span>
          </button>
        </div>
      </div>

      <dialog ref={sheet} aria-label="Menu" className="ui-sheet !bg-emerald-800 lg:hidden" onClick={(e) => e.target === sheet.current && close()}>
        <div
          className="flex-none cursor-grab touch-none px-5 pt-2.5 pb-3"
          onPointerDown={(event) => {
            if (drag.current || (event.target as HTMLElement).closest("button")) return;
            drag.current = { id: event.pointerId, y: event.clientY, at: event.timeStamp };
            event.currentTarget.setPointerCapture(event.pointerId);
            sheet.current?.setAttribute("data-dragging", "");
          }}
          onPointerMove={(event) => {
            if (drag.current?.id !== event.pointerId || !sheet.current) return;
            sheet.current.style.transform = `translateY(${Math.max(0, event.clientY - drag.current.y)}px)`;
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span aria-hidden className="mx-auto block h-1 w-10 rounded-full bg-white/40" />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm font-semibold">{userName ?? "Account"}</p>
            <button type="button" onClick={close} className="ui-nav-link border border-white/30 text-sm font-medium">Close</button>
          </div>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={close} data-active={href === pathname || undefined} className="ui-nav-link text-sm font-medium">
              <Icon className="h-5 w-5" /> {label}
            </Link>
          ))}
        </nav>
        <div className="grid flex-none grid-cols-2 gap-2 border-t border-white/15 p-4 text-sm font-medium">
          <ThemeToggle label className="ui-nav-link justify-center border border-white/30" />
          <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="ui-nav-link justify-center border border-white/30">Sign out</button>
        </div>
      </dialog>
    </>
  );
}
