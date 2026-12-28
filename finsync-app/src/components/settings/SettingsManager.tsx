"use client";

import { CopyButton } from "@/components/motion/CopyButton";
import { Button, useFlash } from "@/components/motion/button";
import { Select } from "@/components/motion/select";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import { PasswordInput } from "@/components/PasswordInput";
import { Toggle } from "@/components/Toggle";
import { ThemeToggle } from "@/components/ThemeToggle";

export function SettingsManager({
  initialName,
  initialUsername,
  email,
  initialCurrency,
  initialConvertCurrency,
}: {
  initialName: string | null;
  initialUsername: string;
  email: string;
  initialCurrency: string;
  initialConvertCurrency: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName ?? "");
  const [username, setUsername] = useState(initialUsername);
  const [currency, setCurrency] = useState(initialCurrency);
  const [convertCurrency, setConvertCurrency] = useState(initialConvertCurrency);
  const [pending, setPending] = useState(false);
  const [done, flash] = useFlash();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordPending, setPasswordPending] = useState(false);
  const [passwordDone, flashPassword] = useFlash();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);

    const res = await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, currency, convertCurrency }),
    });
    setPending(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not save settings");
      return;
    }

    flash();
    toast.success("Settings saved");
    router.refresh();
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordPending(true);

    const res = await fetch("/api/user/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    setPasswordPending(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not change password");
      return;
    }

    flashPassword();
    toast.success("Password changed");
    setCurrentPassword("");
    setNewPassword("");
  }

  return (
    <div className="max-w-md space-y-6">
      <form
        onSubmit={handleSubmit}
        className="animate-fade-up space-y-4 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-sm font-semibold">Profile</h2>

        <div>
          <label htmlFor="set-name" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Name
          </label>
          <input id="set-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label htmlFor="set-username" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Username
          </label>
          <CopyButton value={username} label="Copy username" />
          <input id="set-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            minLength={3}
            maxLength={20}
            pattern="[a-zA-Z0-9_]+"
            title="Letters, numbers, and underscores only"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label htmlFor="set-email" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Email
          </label>
          <input id="set-email"
            value={email}
            disabled
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-400 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-500"
          />
        </div>

        <div>
          <label htmlFor="set-currency" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Currency
          </label>
          <Select id="set-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
          <Toggle
            checked={convertCurrency}
            onChange={setConvertCurrency}
            label="Convert amounts using live exchange rates"
          />
          <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">
            FinSync assumes amounts were entered in Nigerian Naira. Turn this
            on to view them converted to your selected currency at today&apos;s
            rate — turn it off to just change the currency symbol.
          </p>
        </div>

        <Button
          type="submit"
          busy={pending}
          saved={done}
          className="w-full ui-primary rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="animate-fade-up space-y-4 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-sm font-semibold">Change password</h2>

        <div>
          <label htmlFor="currentPassword" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Current password
          </label>
          <PasswordInput
            id="currentPassword"
            required
            value={currentPassword}
            onChange={setCurrentPassword}
          />
        </div>

        <div>
          <label htmlFor="newPassword" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            New password
          </label>
          <PasswordInput
            id="newPassword"
            required
            minLength={8}
            value={newPassword}
            onChange={setNewPassword}
          />
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            At least 8 characters, with a letter and a number.
          </p>
        </div>

        <Button
          type="submit"
          busy={passwordPending}
          saved={passwordDone}
          className="w-full rounded-lg bg-gray-900 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-gray-800 disabled:opacity-60 dark:bg-gray-700 dark:hover:bg-gray-600"
        >
          {passwordPending ? "Changing…" : "Change password"}
        </Button>
      </form>

      <div className="animate-fade-up space-y-3 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <ThemeToggle label />
      </div>
    </div>
  );
}
