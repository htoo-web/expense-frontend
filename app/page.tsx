// ... existing code ...
"use client"; // make this a client component

import { useMemo, useState, useEffect } from "react";
import SummaryCards from "./components/SummaryCards"; // NEW
import Filters from "./components/Filters"; // NEW
import TransactionForm from "./components/TransactionForm"; // NEW
import TransactionList from "./components/TransactionList"; // NEW
// NEW: Clerk UI & hooks
import { SignedIn, SignedOut, UserButton, SignInButton, SignUpButton, useAuth } from "@clerk/nextjs";

// NEW: backend API helpers
import { getTransactions, createTransaction, getCategories } from "./lib/api";

// Replace Expense with Transaction (supports income/expense)
type Transaction = {
  id: number;               // CHANGED: align with backend (Int id)
  date: string;             // ISO date (YYYY-MM-DD)
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
};

// Add category sets for income and expense
const incomeCategories = ["Salary", "Business", "Investment", "Gift", "Other Income"];
const expenseCategories = ["Food", "Transport", "Bills", "Entertainment", "Shopping", "Health", "Other"];

// Replace initialExpenses with initialTransactions (include incomes)
// const initialTransactions: Transaction[] = [ ... ]  // REMOVED: now fetched from backend
const initialTransactions: Transaction[] = [];        // NEW: start empty, load from API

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

export default function Home() {
  // FIX: ensure local state exists (no globalThis)
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [incomeCats, setIncomeCats] = useState<string[]>(incomeCategories);
  const [expenseCats, setExpenseCats] = useState<string[]>(expenseCategories);

  // NEW: add missing selection and form state + debug helpers
  const [selectedType, setSelectedType] = useState<"All" | "income" | "expense">("All");
  const [selectedMonth, setSelectedMonth] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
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

  // NEW: loading/error for easier debugging
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // NEW: get Clerk token for backend calls
  const { isSignedIn, getToken } = useAuth();

  // NEW: clear token and data when signed out (avoid stale state)
  useEffect(() => {
    if (!isSignedIn) {
      console.debug("[auth] signed out → clearing token and in-memory state");
      window.localStorage.removeItem("apiToken");
      setTransactions([]);
      setIncomeCats(incomeCategories);
      setExpenseCats(expenseCategories);
      setError(null);
    }
  }, [isSignedIn]);

  // FIX: combine token retrieval + data fetch (already present), add a small loaded banner
  useEffect(() => {
    let mounted = true;
    if (!isSignedIn) return;

    (async () => {
      setIsLoading(true);
      setError(null);

      try {
        const token = await getToken({ template: "default" });
        console.debug("[auth] token acquired?", Boolean(token));
        if (token) window.localStorage.setItem("apiToken", token);

        console.debug("[api] fetching transactions and categories…");
        const [txs, incCats, expCats] = await Promise.all([
          getTransactions(),
          getCategories("income"),
          getCategories("expense"),
        ]);
        if (!mounted) return;

        console.debug("[api] fetched:", {
          transactions: txs.length,
          incomeCats: incCats.length,
          expenseCats: expCats.length,
        });

        setTransactions(txs);
        if (incCats.length) setIncomeCats(incCats);
        if (expCats.length) setExpenseCats(expCats);
      } catch (err: any) {
        console.error("Failed to load backend data:", err);
        setError(err?.message ?? String(err));
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isSignedIn, getToken]);

  // Helpers
  const formatMonthYear = (isoDate: string) =>
    new Date(isoDate).toLocaleString("default", { month: "long", year: "numeric" });

  // FIX: use local transactions state instead of globalThis
  const monthOptions = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(formatMonthYear(t.date)));
    return ["All", ...Array.from(set).sort()];
  }, [transactions]);

  // Category options depend on selected type
  const categoryOptions = useMemo(() => {
    if (selectedType === "income") return ["All", ...incomeCats];
    if (selectedType === "expense") return ["All", ...expenseCats];
    const all = Array.from(new Set([...incomeCats, ...expenseCats]));
    return ["All", ...all];
  }, [selectedType, incomeCats, expenseCats]);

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

  // Add transaction (income or expense) — NEW: persist to backend
  const addTransaction = async () => {
    const amountNum = parseFloat(form.amount);
    if (!form.date || !form.description || isNaN(amountNum)) {
      console.debug("[form] invalid input", form);
      return;
    }

    try {
      console.debug("[api] creating transaction…");
      const created = await createTransaction({
        type: form.type,
        date: form.date,
        category: form.category,
        description: form.description,
        amount: amountNum,
      });
      console.debug("[api] created:", created);
      // Append created item to local state
      setTransactions((prev) => [...prev, created]);
    } catch (err: any) {
      console.error("Failed to create transaction:", err);
      setError(err?.message ?? String(err));
      return;
    }

    // Reset form to expense by default
    setForm({
      type: "expense",
      date: "",
      category: expenseCats[0] ?? expenseCategories[0],
      description: "",
      amount: "",
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      {/* NEW: top-right auth controls */}
      <div className="mx-auto max-w-4xl p-6 sm:p-10 flex justify-end gap-3">
        <SignedIn>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
        <SignedOut>
          <SignInButton mode="modal" />
          <SignUpButton mode="modal" />
        </SignedOut>
      </div>

      <main className="mx-auto max-w-4xl p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Expense Tracker
        </h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Track income and expenses with filters, add new items, and see a quick summary.
        </p>

        {/* NEW: show app only when signed in; otherwise a prompt */}
        <SignedOut>
          <div className="mt-6 rounded-lg border p-6 text-center">
            <p className="mb-4 text-zinc-700 dark:text-zinc-300">Please sign in to continue.</p>
            <div className="flex justify-center gap-3">
              <SignInButton />
              <SignUpButton />
            </div>
          </div>
        </SignedOut>

        <SignedIn>
          {/* NEW: show counts to confirm real data arrived */}
          {!isLoading && !error && (
            <div className="mb-4 rounded-lg border p-3 text-sm text-zinc-700 dark:text-zinc-300">
              Loaded {transactions.length} transactions, {incomeCats.length} income categories, {expenseCats.length} expense categories.
            </div>
          )}

          {isLoading && (
            <div className="mb-4 rounded-lg border p-3 text-sm text-zinc-700 dark:text-zinc-300">
              Loading data…
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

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
            incomeCategories={incomeCats}
            expenseCategories={expenseCats}
            form={form}
            setForm={setForm}
            onAdd={addTransaction}
          />

          {/* Transactions List (moved into component) */}
          <TransactionList transactions={filtered} />
        </SignedIn>
      </main>
    </div>
  );
}