"use client";

type Props = {
  selectedType: "All" | "income" | "expense";
  selectedMonth: string;
  selectedCategory: string;
  monthOptions: string[];
  categoryOptions: string[];
  onTypeChange: (value: "All" | "income" | "expense") => void;
  onMonthChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
};

export default function Filters({
  selectedType,
  selectedMonth,
  selectedCategory,
  monthOptions,
  categoryOptions,
  onTypeChange,
  onMonthChange,
  onCategoryChange,
}: Props) {
  return (
    <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Type</label>
        <select
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value as "All" | "income" | "expense")}
        >
          {["All", "income", "expense"].map((t) => (
            <option key={t} value={t}>
              {t[0].toUpperCase() + t.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Month</label>
        <select
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value)}
        >
          {monthOptions.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Category</label>
        <select
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          {categoryOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}