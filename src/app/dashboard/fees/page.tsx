'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { CheckCircle2, IndianRupee, Plus } from 'lucide-react';

interface StudentOption {
  _id: string;
  firstName: string;
  lastName: string;
  admissionNumber: string;
}

interface FeeRecord {
  _id: string;
  title: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: 'PENDING' | 'PARTIAL' | 'PAID';
  paymentMode?: string;
  receiptNumber?: string;
  studentId?: StudentOption;
}

export default function FeesPage() {
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form
  const [studentId, setStudentId] = useState('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [feeRes, stuRes] = await Promise.all([
        apiFetch<{ fees: FeeRecord[] }>('/fees'),
        apiFetch<{ students: StudentOption[] }>('/students'),
      ]);
      setFees(feeRes.fees);
      setStudents(stuRes.students);
      if (stuRes.students.length > 0 && !studentId) {
        setStudentId(stuRes.students[0]._id);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load fees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setDueDate(new Date().toISOString().slice(0, 10));
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/fees', {
        method: 'POST',
        body: JSON.stringify({
          studentId,
          title,
          amount: Number(amount),
          dueDate,
        }),
      });
      setTitle('');
      setAmount('');
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create fee invoice');
    }
  };

  const handleMarkPaid = async (fee: FeeRecord, mode: 'UPI' | 'CASH') => {
    try {
      await apiFetch(`/fees/${fee._id}/pay`, {
        method: 'PATCH',
        body: JSON.stringify({ paidAmount: fee.amount, paymentMode: mode }),
      });
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to record payment');
    }
  };

  const totalBilled = fees.reduce((acc, f) => acc + f.amount, 0);
  const totalCollected = fees.reduce((acc, f) => acc + (f.paidAmount || 0), 0);
  const totalPending = totalBilled - totalCollected;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <IndianRupee className="w-6 h-6 text-indigo-600" />
          Fees &amp; Payments
        </h1>
        <p className="text-sm text-slate-500">
          Create student fee invoices and record UPI or Cash payments.
        </p>
      </div>

      {/* Summary Bar */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Total Billed</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            ₹{totalBilled.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Collected</p>
          <p className="text-xl font-bold text-emerald-600 mt-0.5">
            ₹{totalCollected.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Pending</p>
          <p className="text-xl font-bold text-rose-600 mt-0.5">
            ₹{totalPending.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Create Invoice Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-lg border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-2"
      >
        <select
          required
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">Select Student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.firstName} {s.lastName} ({s.admissionNumber})
            </option>
          ))}
        </select>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Fee Title (e.g. Q3 Tuition)"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="number"
          required
          min={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount (₹)"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="date"
          required
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Create Invoice
        </button>
      </form>

      {/* Fee Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Fee Title</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action / Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Loading fee records...
                </td>
              </tr>
            ) : fees.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  No fee invoices created yet.
                </td>
              </tr>
            ) : (
              fees.map((f) => (
                <tr key={f._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {f.studentId
                      ? `${f.studentId.firstName} ${f.studentId.lastName} (${f.studentId.admissionNumber})`
                      : '—'}
                  </td>
                  <td className="px-4 py-3">{f.title}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(f.dueDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ₹{f.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold ${
                        f.status === 'PAID'
                          ? 'text-emerald-700'
                          : f.status === 'PARTIAL'
                          ? 'text-amber-600'
                          : 'text-rose-600'
                      }`}
                    >
                      {f.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {f.status === 'PAID' ? (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {f.receiptNumber} ({f.paymentMode})
                      </span>
                    ) : (
                      <div className="inline-flex gap-1.5">
                        <button
                          onClick={() => handleMarkPaid(f, 'UPI')}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                        >
                          Pay UPI
                        </button>
                        <button
                          onClick={() => handleMarkPaid(f, 'CASH')}
                          className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-800 text-white text-xs font-medium"
                        >
                          Pay Cash
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
