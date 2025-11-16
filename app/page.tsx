// ... existing code ...
"use client"; // make this a client component

import { useMemo, useState } from "react";

// Replace Expense with Transaction (supports income/expense)
type Transaction = {
  id: string;
  date: string; // ISO date (YYYY-MM-DD)
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
};

// Add category sets for income and expense
const incomeCategories = ["Salary", "Business", "Investment", "Gift", "Other Income"];
const expenseCategories = ["Food", "Transport", "Bills", "Entertainment", "Shopping", "Health", "Other"];

// Replace initialExpenses with initialTransactions (include incomes)
const initialTransactions: Transaction[] = [
  { id: "i1", date: "2025-10-01", type: "income", category: "Salary", description: "October Salary", amount: 2500 },
  { id: "e1", date: "2025-10-02", type: "expense", category: "Food", description: "Groceries", amount: 42.75 },
  { id: "e2", date: "2025-10-05", type: "expense", category: "Transport", description: "Bus pass", amount: 15.0 },
  { id: "e3", date: "2025-10-12", type: "expense", category: "Bills", description: "Electricity bill", amount: 68.2 },
  { id: "i2", date: "2025-11-01", type: "income", category: "Business", description: "Side project", amount: 400 },
  { id: "e4", date: "2025-11-01", type: "expense", category: "Entertainment", description: "Movie night", amount: 12.0 },
  { id: "e5", date: "2025-11-03", type: "expense", category: "Food", description: "Lunch out", amount: 9.5 },
  { id: "e6", date: "2025-11-10", type: "expense", category: "Shopping", description: "Clothes", amount: 55.99 },
];

// Demo types and data
type Expense = {
  id: string;
  date: string; // ISO date (YYYY-MM-DD)
  category: string;
  description: string;
  amount: number;
};

const categories = [
  "Food",
  "Transport",
  "Bills",
  "Entertainment",
  "Shopping",
  "Health",
  "Other",
];

const initialExpenses: Expense[] = [
  { id: "1", date: "2025-10-02", category: "Food", description: "Groceries", amount: 42.75 },
  { id: "2", date: "2025-10-05", category: "Transport", description: "Bus pass", amount: 15.0 },
  { id: "3", date: "2025-10-12", category: "Bills", description: "Electricity bill", amount: 68.2 },
  { id: "4", date: "2025-11-01", category: "Entertainment", description: "Movie night", amount: 12.0 },
  { id: "5", date: "2025-11-03", category: "Food", description: "Lunch out", amount: 9.5 },
  { id: "6", date: "2025-11-10", category: "Shopping", description: "Clothes", amount: 55.99 },
];

// ... existing code ...

export default function Home() {
  // ... existing code ...

  // Replace expenses state with transactions and add type filter
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [selectedType, setSelectedType] = useState<"All" | "income" | "expense">("All");
  const [selectedMonth, setSelectedMonth] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Extend form with type
  const [form, setForm] = useState<{
    type: "income" | "expense";
    date: string;
    category: string;
    description: string;
    amount: string;
  }>({
    type: "expense",
    date: "",
    category: expenseCategories[0],
    description: "",
    amount: "",
  });

  // Helpers
  const formatMonthYear = (isoDate: string) =>
    new Date(isoDate).toLocaleString("default", { month: "long", year: "numeric" });

  // Month options from transactions
  const monthOptions = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(formatMonthYear(t.date)));
    return ["All", ...Array.from(set).sort()];
  }, [transactions]);

  // Category options depend on selected type
  const categoryOptions = useMemo(() => {
    if (selectedType === "income") return ["All", ...incomeCategories];
    if (selectedType === "expense") return ["All", ...expenseCategories];
    const all = Array.from(new Set([...incomeCategories, ...expenseCategories]));
    return ["All", ...all];
  }, [selectedType]);

  // Filtered list
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const monthMatch = selectedMonth === "All" || formatMonthYear(t.date) === selectedMonth;
      const typeMatch = selectedType === "All" || t.type === selectedType;
      const categoryMatch = selectedCategory === "All" || t.category === selectedCategory;
      return monthMatch && typeMatch && categoryMatch;
    });
  }, [transactions, selectedMonth, selectedType, selectedCategory]);

  // Totals
  const totalIncome = useMemo(
    () => filtered.reduce((sum, t) => (t.type === "income" ? sum + t.amount : sum), 0),
    [filtered]
  );
  const totalOutcome = useMemo(
    () => filtered.reduce((sum, t) => (t.type === "expense" ? sum + t.amount : sum), 0),
    [filtered]
  );
  const balance = useMemo(() => totalIncome - totalOutcome, [totalIncome, totalOutcome]);
  const usagePercent = useMemo(
    () => (totalIncome > 0 ? Math.min(100, (totalOutcome / totalIncome) * 100) : 0),
    [totalIncome, totalOutcome]
  );

  // Add transaction (income or expense)
  const addTransaction = () => {
    const amountNum = parseFloat(form.amount);
    if (!form.date || !form.description || isNaN(amountNum)) return;

    setTransactions((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        date: form.date,
        type: form.type,
        category: form.category,
        description: form.description,
        amount: amountNum,
      },
    ]);

    // Reset form to expense by default
    setForm({
      type: "expense",
      date: "",
      category: expenseCategories[0],
      description: "",
      amount: "",
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto max-w-4xl p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Expense Tracker
        </h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Track income and expenses with filters, add new items, and see a quick summary.
        </p>

        {/* Summary */}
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

        {/* Filters */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Type</label>
            <select
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              value={selectedType}
              onChange={(e) => {
                const value = e.target.value as "All" | "income" | "expense";
                setSelectedType(value);
                setSelectedCategory("All"); // reset category when type changes
              }}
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
              onChange={(e) => setSelectedMonth(e.target.value)}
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
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Add Transaction */}
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold text-black dark:text-zinc-50">Add Transaction</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-5">
            <select
              className="rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              value={form.type}
              onChange={(e) => {
                const nextType = e.target.value as "income" | "expense";
                setForm((f) => ({
                  ...f,
                  type: nextType,
                  category: nextType === "income" ? incomeCategories[0] : expenseCategories[0],
                }));
              }}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <input
              type="date"
              className="rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            />

            <select
              className="rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              {(form.type === "income" ? incomeCategories : expenseCategories).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Description"
              className="rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />

            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="Amount"
                className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              />
              <button
                onClick={addTransaction}
                className="whitespace-nowrap rounded-lg bg-foreground px-4 py-2 text-sm text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
              >
                Add
              </button>
            </div>
          </div>
        </section>

        {/* Transactions List */}
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold text-black dark:text-zinc-50">Transactions</h2>
          <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
            {filtered.length === 0 ? (
              <li className="py-4 text-zinc-600 dark:text-zinc-400">No transactions found.</li>
            ) : (
              filtered.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-sm font-medium text-black dark:text-zinc-50">{t.description}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {new Date(t.date).toLocaleDateString()} • {t.category} • {t.type}
                    </div>
                  </div>
                  <div
                    className={`text-sm font-semibold ${
                      t.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {t.type === "expense" ? "-" : "+"}₹{t.amount.toFixed(2)}
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>
      </main>
    </div>
  );
  // ... existing code ...
}