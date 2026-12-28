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

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stage, setStage] = useState<AuthStage>("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStage("checking");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, email, password }),
    }).catch(() => null);

    if (!res?.ok) {
      const data = await res?.json().catch(() => null);
      setStage("refused");
      toast.error(data?.error ?? "Something went wrong");
      await pause(900);
      setStage("idle");
      return;
    }

    const result = await signIn("credentials", {
      identifier: email,
      password,
      redirect: false,
    }).catch(() => null);

    if (!result || result.error) {
      toast.error("Account created — please log in");
      router.push("/login");
      return;
    }

    setStage("welcome");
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
      <h2 className="text-lg font-semibold">Create your account</h2>

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        />
      </div>

      <div>
        <label htmlFor="username" className="mb-1 block text-sm font-medium">
          Username
        </label>
        <input
          id="username"
          required
          minLength={3}
          maxLength={20}
          pattern="[a-zA-Z0-9_]+"
          title="Letters, numbers, and underscores only"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
          minLength={8}
          value={password}
          onChange={setPassword}
        />
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          At least 8 characters, with a letter and a number.
        </p>
      </div>

      <AuthButton stage={stage} label="Sign up" />

      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-emerald-700 dark:text-emerald-400">
          Log in
        </Link>
      </p>
    </form>
  );
}
