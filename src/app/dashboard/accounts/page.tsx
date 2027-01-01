'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { ArrowDownCircle, ArrowUpCircle, Plus, Trash2, Wallet } from 'lucide-react';

interface Transaction {
  _id: string;
  title: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  amount: number;
  date: string;
  paymentMode: string;
  referenceNumber?: string;
}

export default function AccountsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netBalance: 0 });
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'EXPENSE',
    category: 'Utilities',
    amount: '',
    paymentMode: 'BANK_TRANSFER',
    referenceNumber: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ transactions: Transaction[]; summary: typeof summary }>('/accounts');
      setTransactions(res.transactions);
      setSummary(res.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/accounts', {
      method: 'POST',
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    setShowAdd(false);
    setForm({ title: '', type: 'EXPENSE', category: 'Utilities', amount: '', paymentMode: 'BANK_TRANSFER', referenceNumber: '' });
    loadData();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/accounts/${id}`, { method: 'DELETE' });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Accounts & Expenses</h1>
          <p className="text-sm text-slate-500">Track school income, operational expenses, and net balance</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          <Plus className="h-4 w-4" /> Record Transaction
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4">
          <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600"><ArrowUpCircle className="h-6 w-6" /></div>
          <div><p className="text-xs text-slate-500">Total Income</p><p className="text-xl font-bold text-emerald-600">₹{summary.totalIncome.toLocaleString()}</p></div>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4">
          <div className="rounded-lg bg-rose-50 p-3 text-rose-600"><ArrowDownCircle className="h-6 w-6" /></div>
          <div><p className="text-xs text-slate-500">Total Expenses</p><p className="text-xl font-bold text-rose-600">₹{summary.totalExpense.toLocaleString()}</p></div>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4">
          <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600"><Wallet className="h-6 w-6" /></div>
          <div><p className="text-xs text-slate-500">Net Balance</p><p className="text-xl font-bold text-slate-900">₹{summary.netBalance.toLocaleString()}</p></div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">Loading ledger...</div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Mode</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{t.title}</td>
                  <td className="px-4 py-3 text-slate-600">{t.category}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${t.type === 'INCOME' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td className={`px-4 py-3 font-semibold ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {t.type === 'INCOME' ? '+' : '-'}₹{t.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{t.paymentMode}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(t._id)} className="text-rose-600 hover:text-rose-800"><Trash2 className="h-4 w-4 inline" /></button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No transactions recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Record Transaction</h2>
            <input required placeholder="Title (e.g. Electricity Bill)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-lg border p-2 text-sm">
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
              <input required placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" required placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })} className="w-full rounded-lg border p-2 text-sm">
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="CHEQUE">Cheque</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
