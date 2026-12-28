"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HiOutlineBell } from "react-icons/hi";

type Notification = { id: string; message: string; read: boolean };

export function NotificationBell() {
  const pathname = usePathname();
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  // Checked on every page change, so new alerts show up without a reload.
  useEffect(() => {
    let current = true;
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (current && data) setItems(data);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [pathname]);

  const unread = items.filter((n) => !n.read);

  async function markRead(ids: string[]) {
    setItems((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)));
    await Promise.all(
      ids.map((id) =>
        fetch(`/api/notifications/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ read: true }),
        }).catch(() => {})
      )
    );
  }

  return (
    <div className="fixed top-2.5 right-16 z-30 lg:top-4 lg:right-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications, ${unread.length} unread`}
        aria-expanded={open}
        className="relative rounded-full border border-gray-200 bg-white p-2 text-gray-600 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
      >
        <HiOutlineBell className="h-5 w-5" />
        {unread.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4 rounded-full bg-red-600 px-1 text-center text-[10px] leading-4 font-semibold text-white">
            {unread.length}
          </span>
        )}
      </button>
      {open && (
        <div className="animate-fade-up absolute right-0 mt-2 w-72 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between px-2 py-1">
            <p className="text-sm font-semibold">Notifications</p>
            {unread.length > 0 && (
              <button type="button" onClick={() => markRead(unread.map((n) => n.id))} className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-2 py-4 text-center text-sm text-gray-400">Nothing yet.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => !n.read && markRead([n.id])}
                    className={`w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${n.read ? "text-gray-400 dark:text-gray-500" : "text-gray-800 dark:text-gray-100"}`}
                  >
                    {n.message}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
