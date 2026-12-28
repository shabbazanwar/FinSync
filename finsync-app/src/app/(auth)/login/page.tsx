"use client";

import { startTakeover } from "@/components/motion/sign-in-takeover";


import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import toast from "react-hot-toast";
import { AuthButton, type AuthStage } from "@/components/auth/AuthButton";
import { PasswordInput } from "@/components/PasswordInput";

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [stage, setStage] = useState<AuthStage>("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStage("checking");

    // A network failure counts as a refusal, so the button never spins forever.
    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    }).catch(() => null);

    if (!result || result.error) {
      setStage("refused");
      toast.error(result ? "Invalid credentials" : "Could not reach the server");
      await pause(900);
      setStage("idle");
      return;
    }

    setStage("welcome");
    // The form accepts an email too, so ask for the username to greet them by.
    const username: string = await fetch("/api/user")
      .then((r) => r.json())
      .then((u) => u.username ?? "")
      .catch(() => "");
    await pause(600);
    const button = document.querySelector<HTMLElement>(".ui-login");
    const side = document.querySelector<HTMLElement>("[data-form-side]");
    if (button && side) await startTakeover(side, button, username);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-up space-y-4 ui-card rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <h2 className="text-lg font-semibold">Log in</h2>

      <div>
        <label htmlFor="identifier" className="mb-1 block text-sm font-medium">
          Email or username
        </label>
        <input
          id="identifier"
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          Password
        </label>
        <PasswordInput
          id="password"
          required
          value={password}
          onChange={setPassword}
        />
      </div>

      <AuthButton stage={stage} label="Log in" />

      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-emerald-700 dark:text-emerald-400">
          Sign up
        </Link>
      </p>
    </form>
  );
}
