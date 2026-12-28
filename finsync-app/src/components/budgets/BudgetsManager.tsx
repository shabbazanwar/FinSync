"use client";

import { Button, HoldButton, useFlash } from "@/components/motion/button";
import { Select } from "@/components/motion/select";
import { useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "motion/react";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { EXPENSE_CATEGORIES } from "@/lib/categories";
import { formatCurrency } from "@/lib/format";

export type Budget = {
  id: string;
  category: string;
  monthlyLimit: number;
  spent: number;
};

const now = new Date();

export function BudgetsManager({
  initialBudgets,
  currency,
  rate,
}: {
  initialBudgets: Budget[];
  currency: string;
  rate: number;
}) {
  const [budgets, setBudgets] = useState(initialBudgets);
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [monthlyLimit, setMonthlyLimit] = useState("");
  const [pending, setPending] = useState(false);
  const [done, flash] = useFlash();
  const [editing, setEditing] = useState<{ id: string; value: string } | null>(null);

  async function handleSaveLimit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const limit = Number(editing.value);
    if (!limit || limit <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    const monthlyLimit = Math.round(limit * 100);
    const res = await fetch(`/api/budgets/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monthlyLimit }),
    });
    if (!res.ok) {
      toast.error("Could not update budget");
      return;
    }
    setBudgets((prev) => prev.map((b) => (b.id === editing.id ? { ...b, monthlyLimit } : b)));
    setEditing(null);
    toast.success("Budget updated");
  }

  const availableCategories = EXPENSE_CATEGORIES.filter(
    (c) => !budgets.some((b) => b.category === c)
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const limit = Number(monthlyLimit);
    if (!limit || limit <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setPending(true);
    const res = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        monthlyLimit: Math.round(limit * 100),
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      }),
    });
    setPending(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not save budget");
      return;
    }

    const saved = await res.json();
    flash();
    setBudgets((prev) => [...prev, { ...saved, spent: 0 }]);
    setMonthlyLimit("");
    toast.success("Budget added");
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/budgets/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete budget");
      return;
    }
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    toast.success("Budget deleted");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <form
        onSubmit={handleSubmit}
        className="animate-fade-up h-fit space-y-3 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-sm font-semibold">Set a monthly budget</h2>

        <div>
          <label htmlFor="budget-category" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Category
          </label>
          <Select id="budget-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            {availableCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="budget-monthly-limit" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Monthly limit
          </label>
          <input id="budget-monthly-limit"
            type="number"
            min="0"
            step="0.01"
            required
            value={monthlyLimit}
            onChange={(e) => setMonthlyLimit(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <Button
          type="submit"
          busy={pending}
          saved={done}
          disabled={availableCategories.length === 0}
          className="w-full ui-primary rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 disabled:opacity-60"
        >
          {availableCategories.length === 0
            ? "All categories budgeted"
            : <><span aria-hidden className="ui-plus">+</span> Add budget</>}
        </Button>
      </form>

      <div className="space-y-3">
        {budgets.length === 0 && (
          <p className="ui-card rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-400 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500">
            No budgets set for this month yet.
          </p>
        )}
        <AnimatePresence initial={false}>
          {budgets.map((b, i) => {
            const pct = Math.min(100, Math.round((b.spent / b.monthlyLimit) * 100));
            const over = b.spent > b.monthlyLimit;
            return (
              <motion.div
                key={b.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">{b.category}</span>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm tabular-nums ${over ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}
                    >
                      {formatCurrency(b.spent, currency, rate)} / {formatCurrency(b.monthlyLimit, currency, rate)}
                    </span>
                    <button
                    type="button"
                    onClick={() => setEditing({ id: b.id, value: String(b.monthlyLimit / 100) })}
                    className="text-gray-400 transition-colors hover:text-emerald-600 dark:text-gray-500"
                    aria-label={`Edit ${b.category} budget`}
                  >
                    <HiOutlinePencil className="h-4 w-4" />
                  </button>
                    <HoldButton compact label="Delete (press and hold)" onConfirm={() => handleDelete(b.id)}
                      className="px-2 text-gray-400 transition-colors hover:text-red-600 dark:text-gray-500"
                    >
                      <HiOutlineTrash className="h-4 w-4" />
                    </HoldButton>
                  </div>
                </div>
                {editing?.id === b.id && (
                  <form onSubmit={handleSaveLimit} className="ui-open mb-3 flex gap-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      autoFocus
                      aria-label="New monthly limit"
                      value={editing.value}
                      onChange={(e) => setEditing({ id: b.id, value: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                    <Button type="submit" className="shrink-0 rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white">Save</Button>
                    <button type="button" onClick={() => setEditing(null)} className="shrink-0 px-2 text-sm text-gray-500">Cancel</button>
                  </form>
                )}
                <div className="ui-meter">
                  <span className={over ? "!bg-red-500" : undefined} style={{ width: `${pct}%` }} />
                  <i aria-hidden title="90% warning" style={{ left: "90%" }} />
                </div>
                {over && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    Over budget by {formatCurrency(b.spent - b.monthlyLimit, currency, rate)}
                  </p>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
