"use client";

type Props = {
  incomeCategories: string[];
  expenseCategories: string[];
  form: {
    type: "income" | "expense";
    date: string;
    category: string;
    description: string;
    amount: string;
  };
  setForm: React.Dispatch<
    React.SetStateAction<{
      type: "income" | "expense";
      date: string;
      category: string;
      description: string;
      amount: string;
    }>
  >;
  onAdd: () => void;
};

export default function TransactionForm({
  incomeCategories,
  expenseCategories,
  form,
  setForm,
  onAdd,
}: Props) {
  return (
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
            onClick={onAdd}
            className="whitespace-nowrap rounded-lg bg-foreground px-4 py-2 text-sm text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            Add
          </button>
        </div>
      </div>
    </section>
  );
}