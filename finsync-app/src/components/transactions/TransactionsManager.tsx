"use client";

import { PillBar } from "@/components/motion/pill-tabs";
import { Button, HoldButton, useFlash } from "@/components/motion/button";
import { Select } from "@/components/motion/select";
import { useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "motion/react";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/format";

export type Transaction = {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  category: string;
  note: string | null;
  date: string;
  subscriptionId?: string | null;
};

type FormState = {
  type: "INCOME" | "EXPENSE";
  amount: string;
  category: string;
  note: string;
  date: string;
};

const emptyForm: FormState = {
  type: "EXPENSE",
  amount: "",
  category: EXPENSE_CATEGORIES[0],
  date: new Date().toISOString().slice(0, 10),
  note: "",
};

export function TransactionsManager({
  initialTransactions,
  currency,
  rate,
}: {
  initialTransactions: Transaction[];
  currency: string;
  rate: number;
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, flash] = useFlash();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");

  const needle = query.trim().toLowerCase();
  const visible = transactions.filter(
    (t) =>
      (filter === "ALL" || t.type === filter) &&
      (!needle ||
        [t.category, t.note ?? "", formatDate(t.date), String(t.amount / 100)]
          .join(" ")
          .toLowerCase()
          .includes(needle))
  );

  const categories =
    form.type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function startEdit(t: Transaction) {
    setEditingId(t.id);
    setForm({
      type: t.type,
      amount: String(t.amount / 100),
      category: t.category,
      note: t.note ?? "",
      date: t.date.slice(0, 10),
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!amount || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setPending(true);
    const payload = {
      type: form.type,
      amount: Math.round(amount * 100),
      category: form.category,
      note: form.note || undefined,
      date: form.date,
    };

    const res = await fetch(
      editingId ? `/api/transactions/${editingId}` : "/api/transactions",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    setPending(false);

    if (!res.ok) {
      toast.error("Could not save transaction");
      return;
    }

    const saved: Transaction = await res.json();
    flash();
    setTransactions((prev) =>
      editingId
        ? prev.map((t) => (t.id === editingId ? saved : t))
        : [saved, ...prev]
    );
    toast.success(editingId ? "Transaction updated" : "Transaction added");
    resetForm();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete transaction");
      return;
    }
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    toast.success("Transaction deleted");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <form
        onSubmit={handleSubmit}
        className="animate-fade-up h-fit space-y-3 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-sm font-semibold">
          {editingId ? "Edit transaction" : "Add transaction"}
        </h2>

        <PillBar
          label="Type of entry"
          active={form.type}
          items={[{ id: "EXPENSE", label: "Expense" }, { id: "INCOME", label: "Income" }]}
          onSelect={(id) => {
            const type = id as FormState["type"];
            if (type === form.type) return;
            setForm((f) => ({ ...f, type, category: type === "INCOME" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0] }));
          }}
        />

        <div>
          <label htmlFor="tx-amount" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Amount
          </label>
          <input id="tx-amount"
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
          <label htmlFor="tx-category" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Category
          </label>
          <Select id="tx-category"
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({ ...f, category: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="tx-date" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Date
          </label>
          <input id="tx-date"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label htmlFor="tx-note-optional" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Note (optional)
          </label>
          <input id="tx-note-optional"
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            type="submit"
            busy={pending}
          saved={done}
            className="flex-1 ui-primary rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 disabled:opacity-60"
          >
            {editingId ? "Save changes" : <><span aria-hidden className="ui-plus">+</span> {"Add"}</>}
          </Button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 transition-colors duration-150 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search category, note, date or amount"
            aria-label="Search transactions"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
          <div className="shrink-0">
          <PillBar
            label="Filter by type"
            active={filter}
            items={[{ id: "ALL", label: "All" }, { id: "INCOME", label: "Income" }, { id: "EXPENSE", label: "Expenses" }]}
            onSelect={(id) => setFilter(id as typeof filter)}
          />
          </div>
        </div>
        <div className="animate-fade-up overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Note</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
                  {transactions.length === 0 ? "No transactions yet." : "Nothing matches your search."}
                </td>
              </tr>
            )}
            <AnimatePresence initial={false}>
              {visible.map((t) => (
                <motion.tr
                  key={t.id}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600 dark:text-gray-300">
                    {formatDate(t.date)}
                  </td>
                  <td className="px-4 py-3">{t.category}
                    {t.subscriptionId && (
                      <a href="/subscriptions" className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                        Auto
                      </a>
                    )}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{t.note || "—"}</td>
                  <td
                    className={`px-4 py-3 text-right font-medium whitespace-nowrap tabular-nums ${
                      t.type === "INCOME" ? "text-emerald-600" : "text-gray-900 dark:text-gray-50"
                    }`}
                  >
                    {t.type === "INCOME" ? "+" : "-"}
                    {formatCurrency(t.amount, currency, rate)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => startEdit(t)}
                        className="text-gray-400 transition-colors hover:text-emerald-600 dark:text-gray-500"
                        aria-label="Edit"
                      >
                        <HiOutlinePencil className="h-4 w-4" />
                      </button>
                      <HoldButton compact label="Delete (press and hold)" onConfirm={() => handleDelete(t.id)}
                        className="px-2 text-gray-400 transition-colors hover:text-red-600 dark:text-gray-500"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </HoldButton>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}
