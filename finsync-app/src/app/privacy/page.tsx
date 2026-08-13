import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata = {
  title: "Privacy Policy — FinSync",
};

const sections = [
  {
    title: "1. Data We Collect",
    body: "We collect the following data: Name, Email, IP Address, Cookies.",
  },
  {
    title: "2. Use of Data",
    body: "Collected data is used to provide services, improve the website, and for analytics purposes.",
  },
  {
    title: "3. Data Protection",
    body: "We implement technical and organizational measures to protect your data.",
  },
  {
    title: "4. Sharing Data with Third Parties",
    body: "We do not share your data with third parties, except as required by law.",
  },
  {
    title: "5. Your Rights",
    body: "You may request access, correction, or deletion of your data by contacting us at: shabbaz.dev@gmail.com.",
  },
  {
    title: "6. Contact Us",
    body: "If you have any questions, please contact us at: shabbaz.dev@gmail.com.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="relative mx-auto max-w-2xl px-6 py-12 sm:px-10">
      <ThemeToggle className="absolute top-8 right-6 rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 sm:right-10 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300" />
      <Link href="/" className="mb-10 inline-flex">
        <Logo textClassName="text-xl font-bold text-emerald-700 dark:text-emerald-400" />
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-gray-50">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">
        Last updated: June 9, 2025
      </p>

      <p className="mt-6 text-gray-600 dark:text-gray-300">
        This Privacy Policy describes how FinSync (&quot;we&quot;) collects,
        uses, and protects your data on our website{" "}
        <a
          href="https://finsync-few1.onrender.com"
          className="text-emerald-700 hover:underline dark:text-emerald-400"
        >
          https://finsync-few1.onrender.com
        </a>
        .
      </p>

      <div className="mt-8 space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-50">
              {section.title}
            </h2>
            <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-300">
              {section.body}
            </p>
          </div>
        ))}
      </div>

      <Link
        href="/"
        className="mt-10 inline-block text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
      >
        ← Back to home
      </Link>
    </div>
  );
}
