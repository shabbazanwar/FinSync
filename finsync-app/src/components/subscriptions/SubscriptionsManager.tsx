"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "motion/react";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/format";
import { toMonthlyCost } from "@/lib/subscriptions";
import { Toggle } from "@/components/Toggle";

export type Subscription = {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  billingCycle: "WEEKLY" | "MONTHLY" | "YEARLY";
  nextBillingDate: string;
  category: string;
  active: boolean;
};

const CYCLE_LABEL: Record<Subscription["billingCycle"], string> = {
  WEEKLY: "week",
  MONTHLY: "month",
  YEARLY: "year",
};

export function SubscriptionsManager({
  initialSubscriptions,
  currency,
  rate,
}: {
  initialSubscriptions: Subscription[];
  currency: string;
  rate: number;
}) {
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [showCancelled, setShowCancelled] = useState(false);
  const [type, setType] = useState<Subscription["type"]>("EXPENSE");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] =
    useState<Subscription["billingCycle"]>("MONTHLY");
  const [nextBillingDate, setNextBillingDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [pending, setPending] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const categories = type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const visible = subscriptions.filter((s) => showCancelled || s.active);

  const totalMonthlyCost = useMemo(
    () =>
      subscriptions
        .filter((s) => s.active && s.type === "EXPENSE")
        .reduce((sum, s) => sum + toMonthlyCost(s.amount, s.billingCycle), 0),
    [subscriptions]
  );
  const totalMonthlyIncome = useMemo(
    () =>
      subscriptions
        .filter((s) => s.active && s.type === "INCOME")
        .reduce((sum, s) => sum + toMonthlyCost(s.amount, s.billingCycle), 0),
    [subscriptions]
  );

  function startEdit(s: Subscription) {
    setEditingId(s.id);
    setType(s.type);
    setName(s.name);
    setAmount(String(s.amount / 100));
    setBillingCycle(s.billingCycle);
    setNextBillingDate(s.nextBillingDate.slice(0, 10));
    setCategory(s.category);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setAmount("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!name.trim() || !value || value <= 0) {
      toast.error("Enter a name and a valid amount");
      return;
    }

    setPending(true);
    const res = await fetch(editingId ? `/api/subscriptions/${editingId}` : "/api/subscriptions", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        type,
        amount: Math.round(value * 100),
        billingCycle,
        nextBillingDate,
        category,
      }),
    });
    setPending(false);

    if (!res.ok) {
      toast.error("Could not save subscription");
      return;
    }

    const saved = await res.json();
    setSubscriptions((prev) =>
      [...prev.filter((s) => s.id !== saved.id), saved].sort((a, b) =>
        a.nextBillingDate.localeCompare(b.nextBillingDate)
      )
    );
    toast.success(
      editingId ? "Changes saved" : type === "INCOME" ? "Recurring income added" : "Subscription added"
    );
    resetForm();
  }

  async function handleCancel(id: string) {
    const res = await fetch(`/api/subscriptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: false }),
    });
    if (!res.ok) {
      toast.error("Could not cancel");
      return;
    }
    const saved = await res.json();
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? saved : s)));
    if (editingId === id) resetForm();
    toast.success("Cancelled");
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/subscriptions/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete");
      return;
    }
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
    if (editingId === id) resetForm();
    toast.success("Deleted");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <form
        onSubmit={handleSubmit}
        className="animate-fade-up h-fit space-y-3 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-sm font-semibold">
          {editingId ? "Edit subscription" : "Add a subscription"}
        </h2>

        <div className="flex gap-2">
          {(["EXPENSE", "INCOME"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() =>
                setType((prev) => {
                  if (prev === t) return prev;
                  setCategory(t === "INCOME" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
                  return t;
                })
              }
              className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition-colors duration-150 ${
                type === t
                  ? t === "INCOME"
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-900 text-white dark:bg-gray-700"
                  : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {t === "INCOME" ? "Recurring income" : "Subscription"}
            </button>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Name
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={type === "INCOME" ? "e.g. Salary" : "e.g. Netflix"}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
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
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Billing cycle
          </label>
          <select
            value={billingCycle}
            onChange={(e) =>
              setBillingCycle(e.target.value as Subscription["billingCycle"])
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
            Next {type === "INCOME" ? "payment" : "billing"} date
          </label>
          <input
            type="date"
            required
            value={nextBillingDate}
            onChange={(e) => setNextBillingDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full ui-primary rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 disabled:opacity-60"
        >
          {editingId ? "Save changes" : type === "INCOME" ? "Add recurring income" : "Add subscription"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            className="w-full rounded-lg py-1.5 text-sm font-medium text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            Cancel editing
          </button>
        )}
      </form>

      <div className="space-y-4">
        <div className="animate-fade-up grid gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total recurring cost</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums dark:text-gray-50">
                {formatCurrency(totalMonthlyCost, currency, rate)}
                <span className="text-sm font-normal text-gray-400 dark:text-gray-500"> /month</span>
              </p>
            </div>
            <Toggle
              checked={showCancelled}
              onChange={setShowCancelled}
              label="Show cancelled"
            />
          </div>
          <div className="ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total recurring income</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatCurrency(totalMonthlyIncome, currency, rate)}
              <span className="text-sm font-normal text-gray-400 dark:text-gray-500"> /month</span>
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {visible.length === 0 && (
            <p className="ui-card rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-400 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500">
              No subscriptions yet.
            </p>
          )}
          <AnimatePresence initial={false}>
            {visible.map((s, i) => (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{
                  opacity: s.active ? 1 : 0.5,
                  y: 0,
                  transition: { delay: i * 0.05 },
                }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="flex items-center justify-between ui-card rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
              >
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-50">
                    {s.name}
                    {s.type === "INCOME" && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                        Recurring
                      </span>
                    )}
                    {!s.active && (
                      <span className="text-xs font-normal text-gray-400 dark:text-gray-500">
                        (cancelled)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {s.category} · Next {s.type === "INCOME" ? "paid" : "billed"} {formatDate(s.nextBillingDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm font-medium tabular-nums whitespace-nowrap ${
                      s.type === "INCOME"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-gray-900 dark:text-gray-50"
                    }`}
                  >
                    {s.type === "INCOME" ? "+" : "-"}
                    {formatCurrency(s.amount, currency, rate)}
                    <span className="text-xs font-normal text-gray-400 dark:text-gray-500">
                      /{CYCLE_LABEL[s.billingCycle]}
                    </span>
                  </span>
                  <button
                    onClick={() => startEdit(s)}
                    className="text-gray-400 transition-colors hover:text-emerald-600 dark:text-gray-500"
                    aria-label={`Edit ${s.name}`}
                  >
                    <HiOutlinePencil className="h-4 w-4" />
                  </button>
                  {s.active ? (
                    <button
                      onClick={() => handleCancel(s.id)}
                      className="rounded-lg border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="text-gray-400 transition-colors hover:text-red-600 dark:text-gray-500"
                      aria-label="Delete"
                    >
                      <HiOutlineTrash className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
