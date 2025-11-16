"use client";

type Transaction = {
  id: string;
  date: string;
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
};

type Props = {
  transactions: Transaction[];
};

export default function TransactionList({ transactions }: Props) {
  // ... existing code ...

  // NEW: compute totals for the current list
  const totalIncome = transactions.reduce(
    (sum, t) => (t.type === "income" ? sum + t.amount : sum),
    0
  );
  const totalExpense = transactions.reduce(
    (sum, t) => (t.type === "expense" ? sum + t.amount : sum),
    0
  );
  const balance = totalIncome - totalExpense;

  return (
    <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold text-black dark:text-zinc-50">Transactions</h2>

      {/* NEW: Summary totals for income, expense, and balance */}
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-zinc-500 dark:text-zinc-400">Total Income</div>
          <div className="font-semibold text-green-600 dark:text-green-400">₹{totalIncome.toFixed(2)}</div>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-zinc-500 dark:text-zinc-400">Total Expense</div>
          <div className="font-semibold text-red-600 dark:text-red-400">₹{totalExpense.toFixed(2)}</div>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-zinc-500 dark:text-zinc-400">Balance</div>
          <div className="font-semibold text-black dark:text-zinc-50">₹{balance.toFixed(2)}</div>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
        {transactions.length === 0 ? (
          <li className="py-4 text-zinc-600 dark:text-zinc-400">No transactions found.</li>
        ) : (
          transactions.map((t) => (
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
  );
}