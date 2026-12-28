import Link from "next/link";
import { AuthSplit } from "@/components/auth/AuthSplit";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthSplit>
      <ThemeToggle className="fixed top-5 right-5 z-20 rounded-full bg-white/80 p-2 text-gray-500 shadow-sm dark:bg-gray-900/80 dark:text-gray-400" />
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center">
          <Logo textClassName="text-xl font-bold text-emerald-700 dark:text-emerald-400" />
        </Link>
        {children}
      </div>
    </AuthSplit>
  );
}
