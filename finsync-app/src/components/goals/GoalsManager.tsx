"use client";

import { GoalCelebration } from "@/components/motion/GoalCelebration";
import { Ring } from "@/components/motion/Ring";
import { Button, HoldButton, useFlash } from "@/components/motion/button";
import { useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "motion/react";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { formatCurrency, formatDate } from "@/lib/format";

export type Goal = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
};

export function GoalsManager({
  initialGoals,
  currency,
  rate,
}: {
  initialGoals: Goal[];
  currency: string;
  rate: number;
}) {
  const [goals, setGoals] = useState(initialGoals);
  const [celebrating, setCelebrating] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [pending, setPending] = useState(false);
  const [done, flash] = useFlash();
  const [contribution, setContribution] = useState<Record<string, string>>({});

  const [editingId, setEditingId] = useState<string | null>(null);

  function startEdit(g: Goal) {
    setEditingId(g.id);
    setTitle(g.title);
    setTargetAmount(String(g.targetAmount / 100));
    setDeadline(g.deadline?.slice(0, 10) ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setTargetAmount("");
    setDeadline("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = Number(targetAmount);
    if (!title.trim() || !target || target <= 0) {
      toast.error("Enter a title and a valid target amount");
      return;
    }

    setPending(true);
    const res = await fetch(editingId ? `/api/goals/${editingId}` : "/api/goals", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        targetAmount: Math.round(target * 100),
        deadline: deadline || (editingId ? null : undefined),
      }),
    });
    setPending(false);

    if (!res.ok) {
      toast.error("Could not save goal");
      return;
    }

    const saved = await res.json();
    flash();
    setGoals((prev) =>
      editingId ? prev.map((g) => (g.id === editingId ? saved : g)) : [saved, ...prev]
    );
    toast.success(editingId ? "Goal updated" : "Goal created");
    resetForm();
  }

  async function handleContribute(goal: Goal, direction: 1 | -1 = 1) {
    const amount = Number(contribution[goal.id]);
    if (!amount || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    const next = goal.currentAmount + direction * Math.round(amount * 100);
    if (next < 0) {
      toast.error("That's more than this goal holds");
      return;
    }

    const res = await fetch(`/api/goals/${goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentAmount: next,
      }),
    });

    if (!res.ok) {
      toast.error("Could not update goal");
      return;
    }

    const saved = await res.json();
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? saved : g)));
    setContribution((prev) => ({ ...prev, [goal.id]: "" }));

    if (direction === 1 && saved.currentAmount >= saved.targetAmount) {
      setCelebrating(saved.title);
    } else {
      toast.success(direction === 1 ? "Contribution added" : "Money withdrawn");
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete goal");
      return;
    }
    setGoals((prev) => prev.filter((g) => g.id !== id));
    if (editingId === id) resetForm();
    toast.success("Goal deleted");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <GoalCelebration title={celebrating} onClose={() => setCelebrating(null)} />
      <form
        onSubmit={handleSubmit}
        className="animate-fade-up h-fit space-y-3 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <h2 className="text-sm font-semibold">{editingId ? "Edit goal" : "New savings goal"}</h2>

        <div>
          <label htmlFor="goal-title" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Title
          </label>
          <input id="goal-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Emergency fund"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label htmlFor="goal-target-amount" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Target amount
          </label>
          <input id="goal-target-amount"
            type="number"
            min="0"
            step="0.01"
            required
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label htmlFor="goal-deadline-optional" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Deadline (optional)
          </label>
          <input id="goal-deadline-optional"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        <Button
          type="submit"
          busy={pending}
          saved={done}
          className="w-full ui-primary rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 disabled:opacity-60"
        >
          {editingId ? "Save changes" : <><span aria-hidden className="ui-plus">+</span> {"Create goal"}</>}
        </Button>
        {editingId && (
          <button type="button" onClick={resetForm} className="w-full py-1 text-sm font-medium text-gray-500 dark:text-gray-400">
            Cancel editing
          </button>
        )}
      </form>

      <div className="space-y-3">
        {goals.length === 0 && (
          <p className="ui-card rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-400 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500">
            No savings goals yet.
          </p>
        )}
        <AnimatePresence initial={false}>
          {goals.map((g, i) => {
            const pct = Math.min(
              100,
              Math.round((g.currentAmount / g.targetAmount) * 100)
            );
            const achieved = g.currentAmount >= g.targetAmount;
            return (
              <motion.div
                key={g.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{g.title}</p>
                    {g.deadline && (
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        Due {formatDate(g.deadline)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startEdit(g)}
                    className="text-gray-400 transition-colors hover:text-emerald-600 dark:text-gray-500"
                    aria-label={`Edit ${g.title}`}
                  >
                    <HiOutlinePencil className="h-4 w-4" />
                  </button>
                  <HoldButton compact label="Delete (press and hold)" onConfirm={() => handleDelete(g.id)}
                    className="px-2 text-gray-400 transition-colors hover:text-red-600 dark:text-gray-500"
                  >
                    <HiOutlineTrash className="h-4 w-4" />
                  </HoldButton>
                  </div>
                </div>

                <div className="my-3 flex justify-center">
                  <Ring pct={pct} label={g.title} size="h-28 w-28" />
                </div>
                <p className="mt-1.5 text-xs text-gray-500 tabular-nums dark:text-gray-400">
                  {formatCurrency(g.currentAmount, currency, rate)} of{" "}
                  {formatCurrency(g.targetAmount, currency, rate)} ({pct}%)
                  {achieved && " — goal reached!"}
                </p>

                {(
                  <div className="mt-3 flex gap-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Amount"
                      aria-label={`Amount for ${g.title}`}
                      value={contribution[g.id] ?? ""}
                      onChange={(e) =>
                        setContribution((prev) => ({
                          ...prev,
                          [g.id]: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                    <button
                      onClick={() => handleContribute(g)}
                      className="shrink-0 rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => handleContribute(g, -1)}
                      disabled={g.currentAmount === 0}
                      className="ui-btn shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
                    >
                      <span aria-hidden className="ui-drop">↓</span> Withdraw
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
