import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="relative hidden w-[45%] flex-col justify-center overflow-hidden bg-linear-to-br from-emerald-600 to-teal-800 px-14 text-white lg:flex">
        <div className="ui-blob -top-10 -left-10 h-72 w-72 bg-emerald-300/40" />
        <div className="ui-blob right-0 bottom-10 h-80 w-80 bg-teal-300/30" style={{ animationDelay: "-7s" }} />
        <div className="relative">
          <h1 className="animate-fade-up text-4xl font-bold tracking-tight">
            Every naira,
            <br />
            accounted for.
          </h1>
          <ul className="mt-8 space-y-3 text-emerald-50">
            {["Budgets that warn you early", "Savings goals you can watch fill", "A 12-month forecast from your own data"].map((line, i) => (
              <li key={line} className="animate-fade-up flex items-center gap-3" style={{ animationDelay: `${150 + i * 100}ms` }}>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="relative flex flex-1 items-center justify-center px-4 py-10">
        <ThemeToggle className="absolute top-5 right-5 rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300" />
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex justify-center">
            <Logo textClassName="text-xl font-bold text-emerald-700 dark:text-emerald-400" />
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
