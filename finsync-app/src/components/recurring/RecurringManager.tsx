"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "motion/react";
import { HiOutlineTrash } from "react-icons/hi";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/format";
import { Toggle } from "@/components/Toggle";

export type RecurringRule = {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  category: string;
  note: string | null;
  frequency: "WEEKLY" | "MONTHLY" | "YEARLY";
  nextRunDate: string;
  active: boolean;
};

const FREQUENCY_LABEL: Record<RecurringRule["frequency"], string> = {
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  YEARLY: "Yearly",
};

type FormState = {
  type: "INCOME" | "EXPENSE";
  amount: string;
  category: string;
  note: string;
  frequency: RecurringRule["frequency"];
  nextRunDate: string;
};

const emptyForm: FormState = {
  type: "EXPENSE",
  amount: "",
  category: EXPENSE_CATEGORIES[0],
  note: "",
  frequency: "MONTHLY",
  nextRunDate: new Date().toISOString().slice(0, 10),
};

export function RecurringManager({
  initialRules,
  currency,
  rate,
}: {
  initialRules: RecurringRule[];
  currency: string;
  rate: number;
}) {
  const [rules, setRules] = useState(initialRules);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [pending, setPending] = useState(false);

  const categories = form.type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!amount || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setPending(true);
    const res = await fetch("/api/recurring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: form.type,
        amount: Math.round(amount * 100),
        category: form.category,
        note: form.note || undefined,
        frequency: form.frequency,
        nextRunDate: form.nextRunDate,
      }),
    });
    setPending(false);

    if (!res.ok) {
      toast.error("Could not create recurring transaction");
      return;
    }

    const saved = await res.json();
    setRules((prev) =>
      [...prev, saved].sort((a, b) => a.nextRunDate.localeCompare(b.nextRunDate))
    );
    setForm(emptyForm);
    toast.success("Recurring transaction created");
  }

  async function handleToggleActive(rule: RecurringRule) {
    const res = await fetch(`/api/recurring/${rule.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !rule.active }),
    });
    if (!res.ok) {
      toast.error("Could not update recurring transaction");
      return;
    }
    const saved = await res.json();
    setRules((prev) => prev.map((r) => (r.id === rule.id ? saved : r)));
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/recurring/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete recurring transaction");
      return;
    }
    setRules((prev) => prev.filter((r) => r.id !== id));
    toast.success("Recurring transaction deleted");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <form
        onSubmit={handleSubmit}
        className="animate-fade-up h-fit space-y-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-sm font-semibold">New recurring transaction</h2>

        <div className="flex gap-2">
          {(["EXPENSE", "INCOME"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() =>
                setForm((f) => ({
                  ...f,
                  type,
                  category:
                    type === "INCOME" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
                }))
              }
              className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition-colors duration-150 ${
                form.type === type
                  ? type === "INCOME"
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-900 text-white dark:bg-gray-700"
                  : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {type === "INCOME" ? "Income" : "Expense"}
            </button>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Amount
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Category
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Frequency
          </label>
          <select
            value={form.frequency}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                frequency: e.target.value as RecurringRule["frequency"],
              }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            <option value="WEEKLY">Weekly</option>
            <option value="MONTHLY">Monthly</option>
            <option value="YEARLY">Yearly</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Next occurrence
          </label>
          <input
            type="date"
            required
            value={form.nextRunDate}
            onChange={(e) => setForm((f) => ({ ...f, nextRunDate: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Note (optional)
          </label>
          <input
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            placeholder="e.g. Rent, Salary"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 disabled:opacity-60"
        >
          Create
        </button>
      </form>

      <div className="space-y-3">
        {rules.length === 0 && (
          <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-400 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500">
            No recurring transactions yet. Rent, salary, or any other regular
            in-or-out goes here — it&apos;ll auto-log to your transactions on
            schedule.
          </p>
        )}
        <AnimatePresence initial={false}>
          {rules.map((r, i) => (
            <motion.div
              key={r.id}
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{
                opacity: r.active ? 1 : 0.5,
                y: 0,
                transition: { delay: i * 0.05 },
              }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                  {r.note || r.category}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {r.category} · {FREQUENCY_LABEL[r.frequency]} · Next{" "}
                  {formatDate(r.nextRunDate)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-sm font-medium tabular-nums ${
                    r.type === "INCOME"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-gray-900 dark:text-gray-50"
                  }`}
                >
                  {r.type === "INCOME" ? "+" : "-"}
                  {formatCurrency(r.amount, currency, rate)}
                </span>
                <Toggle checked={r.active} onChange={() => handleToggleActive(r)} />
                <button
                  onClick={() => handleDelete(r.id)}
                  className="text-gray-400 transition-colors hover:text-red-600 dark:text-gray-500"
                  aria-label="Delete"
                >
                  <HiOutlineTrash className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
