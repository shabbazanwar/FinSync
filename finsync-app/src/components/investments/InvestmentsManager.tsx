"use client";

import { Button, HoldButton, useFlash } from "@/components/motion/button";
import { Select } from "@/components/motion/select";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "motion/react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { chartInk, colorForInvestmentType } from "@/lib/chartColors";
import { formatCurrency } from "@/lib/format";
import { StatCard } from "@/components/dashboard/StatCard";
import { useTheme } from "@/components/ThemeProvider";

export type Investment = {
  id: string;
  name: string;
  type: "STOCK" | "ETF" | "MUTUAL_FUND" | "CRYPTO" | "REAL_ESTATE" | "OTHER";
  costBasis: number;
  currentValue: number;
  symbol: string | null;
  quantity: number | null;
  priceUpdatedAt: string | null;
};

const TYPE_LABEL: Record<Investment["type"], string> = {
  STOCK: "Stock",
  ETF: "ETF",
  MUTUAL_FUND: "Mutual fund",
  CRYPTO: "Crypto",
  REAL_ESTATE: "Real estate",
  OTHER: "Other",
};

export function InvestmentsManager({
  initialInvestments,
  currency,
  rate,
}: {
  initialInvestments: Investment[];
  currency: string;
  rate: number;
}) {
  const { theme } = useTheme();
  const ink = chartInk(theme);
  const [investments, setInvestments] = useState(initialInvestments);
  const [name, setName] = useState("");
  const [type, setType] = useState<Investment["type"]>("STOCK");
  const [costBasis, setCostBasis] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [pending, setPending] = useState(false);
  const [done, flash] = useFlash();
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");

  const canTrack = type === "STOCK" || type === "ETF" || type === "CRYPTO";
  const tracking = canTrack && symbol.trim() !== "";

  const totalValue = investments.reduce((sum, i) => sum + i.currentValue, 0);
  const totalCost = investments.reduce((sum, i) => sum + i.costBasis, 0);
  const totalGain = totalValue - totalCost;

  const allocation = useMemo(() => {
    const totals = new Map<string, number>();
    for (const i of investments) {
      totals.set(i.type, (totals.get(i.type) ?? 0) + i.currentValue);
    }
    return Array.from(totals, ([type, value]) => ({ type, value }));
  }, [investments]);

  const [editingId, setEditingId] = useState<string | null>(null);

  function startEdit(i: Investment) {
    setEditingId(i.id);
    setName(i.name);
    setType(i.type);
    setCostBasis(String(i.costBasis / 100));
    setCurrentValue(String(i.currentValue / 100));
    setSymbol(i.symbol ?? "");
    setQuantity(i.quantity ? String(i.quantity) : "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setCostBasis("");
    setCurrentValue("");
    setSymbol("");
    setQuantity("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cost = Number(costBasis);
    const value = Number(currentValue);
    if (tracking && !(Number(quantity) > 0)) {
      toast.error("Enter how many you hold");
      return;
    }
    if (!name.trim() || !cost || cost <= 0 || value < 0) {
      toast.error("Enter a name, cost basis, and current value");
      return;
    }

    setPending(true);
    const res = await fetch(editingId ? `/api/investments/${editingId}` : "/api/investments", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        type,
        costBasis: Math.round(cost * 100),
        currentValue: tracking ? 0 : Math.round(value * 100),
        ...(tracking && { symbol: symbol.trim(), quantity: Number(quantity) }),
      }),
    });
    setPending(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not save investment");
      return;
    }

    const saved = await res.json();
    flash();
    setInvestments((prev) =>
      editingId ? prev.map((i) => (i.id === editingId ? saved : i)) : [saved, ...prev]
    );
    toast.success(editingId ? "Holding updated" : "Investment added");
    resetForm();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/investments/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete investment");
      return;
    }
    setInvestments((prev) => prev.filter((i) => i.id !== id));
    if (editingId === id) resetForm();
    toast.success("Investment deleted");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Portfolio value" value={totalValue} currency={currency} rate={rate} className="stagger-1" />
        <StatCard label="Cost basis" value={totalCost} currency={currency} rate={rate} className="stagger-2" />
        <StatCard
          label="Total gain/loss"
          value={totalGain}
          currency={currency}
          rate={rate}
          tone={totalGain >= 0 ? "positive" : "negative"}
          className="stagger-3"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <form
          onSubmit={handleSubmit}
          className="animate-fade-up stagger-4 h-fit space-y-3 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="text-sm font-semibold">{editingId ? "Edit holding" : "Add a holding"}</h2>

          <div>
            <label htmlFor="holding-name" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Name
            </label>
            <input id="holding-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vanguard S&P 500 ETF"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div>
            <label htmlFor="holding-type" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Type
            </label>
            <Select id="holding-type"
              value={type}
              onChange={(e) => setType(e.target.value as Investment["type"])}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            >
              {(Object.keys(TYPE_LABEL) as Investment["type"][]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="holding-cost-basis" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Cost basis
            </label>
            <input id="holding-cost-basis"
              type="number"
              min="0"
              step="0.01"
              required
              value={costBasis}
              onChange={(e) => setCostBasis(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          {canTrack && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="symbol" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                  Symbol (for live price)
                </label>
                <input
                  id="symbol"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  placeholder={type === "CRYPTO" ? "e.g. BTC" : "e.g. AAPL"}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="quantity" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                  Quantity
                </label>
                <input
                  id="quantity"
                  type="number"
                  min="0"
                  step="any"
                  required={tracking}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
            </div>
          )}

          {!tracking && (
            <div>
              <label htmlFor="holding-current-value" className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                Current value
              </label>
              <input id="holding-current-value"
                type="number"
                min="0"
                step="0.01"
                required
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
          )}

          <Button
            type="submit"
            busy={pending}
          saved={done}
            className="w-full ui-primary rounded-lg bg-emerald-600 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 disabled:opacity-60"
          >
            {editingId ? "Save changes" : <><span aria-hidden className="ui-plus">+</span> {"Add holding"}</>}
          </Button>
          {editingId && (
            <button type="button" onClick={resetForm} className="w-full py-1 text-sm font-medium text-gray-500 dark:text-gray-400">
              Cancel editing
            </button>
          )}
        </form>

        <div className="space-y-6">
          {allocation.length > 0 && (
            <div className="animate-fade-up stagger-5 ui-card rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h2 className="mb-4 text-sm font-semibold">Allocation</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={allocation}
                    dataKey="value"
                    nameKey="type"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke={ink.surface}
                    strokeWidth={2}
                  >
                    {allocation.map((a) => (
                      <Cell key={a.type} fill={colorForInvestmentType(a.type, theme)} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [
                      formatCurrency(Number(value), currency, rate),
                      TYPE_LABEL[name as Investment["type"]] ?? String(name),
                    ]}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      borderColor: ink.gridline,
                      backgroundColor: ink.surface,
                      color: ink.primary,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="space-y-3">
            {investments.length === 0 && (
              <p className="ui-card rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-400 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500">
                No holdings yet.
              </p>
            )}
            <AnimatePresence initial={false}>
              {investments.map((inv, i) => {
                const gain = inv.currentValue - inv.costBasis;
                return (
                  <motion.div
                    key={inv.id}
                    layout
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
                    exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="flex items-center justify-between ui-card rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: colorForInvestmentType(inv.type) }}
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                          {inv.name}
                        </p>
                        <p suppressHydrationWarning className="text-xs text-gray-400 dark:text-gray-500">
                          {TYPE_LABEL[inv.type]}
                          {inv.symbol && ` · ${inv.quantity} ${inv.symbol}`}
                          {inv.priceUpdatedAt &&
                            ` · price as of ${new Date(inv.priceUpdatedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right tabular-nums">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                          {formatCurrency(inv.currentValue, currency, rate)}
                        </p>
                        <p
                          className={`text-xs ${gain >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
                        >
                          {gain >= 0 ? "+" : ""}
                          {formatCurrency(gain, currency, rate)}
                        </p>
                      </div>
                      <button
                    type="button"
                    onClick={() => startEdit(inv)}
                    className="text-gray-400 transition-colors hover:text-emerald-600 dark:text-gray-500"
                    aria-label={`Edit ${inv.name}`}
                  >
                    <HiOutlinePencil className="h-4 w-4" />
                  </button>
                      <HoldButton compact label="Delete (press and hold)" onConfirm={() => handleDelete(inv.id)}
                        className="px-2 text-gray-400 transition-colors hover:text-red-600 dark:text-gray-500"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </HoldButton>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
