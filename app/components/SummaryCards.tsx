"use client";

type Props = {
  totalIncome: number;
  totalOutcome: number;
  balance: number;
  usagePercent: number;
};

export default function SummaryCards({ totalIncome, totalOutcome, balance, usagePercent }: Props) {
  return (
    <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="text-zinc-500 dark:text-zinc-400">Total Income</div>
        <div className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">₹{totalIncome.toFixed(2)}</div>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="text-zinc-500 dark:text-zinc-400">Total Outcome</div>
        <div className="mt-1 text-2xl font-bold text-red-600 dark:text-red-400">₹{totalOutcome.toFixed(2)}</div>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="text-zinc-500 dark:text-zinc-400">Balance</div>
        <div className="mt-1 text-2xl font-bold text-black dark:text-zinc-50">₹{balance.toFixed(2)}</div>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="text-zinc-500 dark:text-zinc-400">Usage</div>
        <div className="mt-1 text-2xl font-bold text-black dark:text-zinc-50">{usagePercent.toFixed(0)}%</div>
      </div>
    </section>
  );
}