// ... existing code ...
"use client"; // make this a client component

import { useMemo, useState } from "react";
import SummaryCards from "./components/SummaryCards"; // NEW
import Filters from "./components/Filters"; // NEW
import TransactionForm from "./components/TransactionForm"; // NEW
import TransactionList from "./components/TransactionList"; // NEW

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

        {/* Summary (moved into component) */}
        <SummaryCards
          totalIncome={totalIncome}
          totalOutcome={totalOutcome}
          balance={balance}
          usagePercent={usagePercent}
        />

        {/* Filters (moved into component) */}
        <Filters
          selectedType={selectedType}
          selectedMonth={selectedMonth}
          selectedCategory={selectedCategory}
          monthOptions={monthOptions}
          categoryOptions={categoryOptions}
          onTypeChange={(val) => {
            setSelectedType(val);
            setSelectedCategory("All");
          }}
          onMonthChange={setSelectedMonth}
          onCategoryChange={setSelectedCategory}
        />

        {/* Add Transaction (moved into component) */}
        <TransactionForm
          incomeCategories={incomeCategories}
          expenseCategories={expenseCategories}
          form={form}
          setForm={setForm}
          onAdd={addTransaction}
        />

        {/* Transactions List (moved into component) */}
        <TransactionList transactions={filtered} />
      </main>
    </div>
  );
  // ... existing code ...
}