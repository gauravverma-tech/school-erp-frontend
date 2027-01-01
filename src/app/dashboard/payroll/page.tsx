'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Banknote, CheckCircle2, Plus } from 'lucide-react';

interface Staff {
  _id: string;
  firstName: string;
  lastName: string;
  employeeId?: string;
  designation?: string;
}

interface PayrollRecord {
  _id: string;
  staffId: Staff | null;
  month: string;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: 'PENDING' | 'PAID';
  paidAt?: string;
}

export default function PayrollPage() {
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    staffId: '',
    month: new Date().toISOString().slice(0, 7),
    basicSalary: '30000',
    allowances: '5000',
    deductions: '2000',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([
        apiFetch<{ records: PayrollRecord[] }>('/payroll'),
        apiFetch<{ staff: Staff[] }>('/staff'),
      ]);
      setRecords(pRes.records);
      setStaffList(sRes.staff || []);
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
    await apiFetch('/payroll', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        basicSalary: Number(form.basicSalary),
        allowances: Number(form.allowances),
        deductions: Number(form.deductions),
      }),
    });
    setShowAdd(false);
    loadData();
  };

  const handlePay = async (id: string) => {
    await apiFetch(`/payroll/${id}/pay`, { method: 'PATCH', body: JSON.stringify({ paymentMode: 'BANK_TRANSFER' }) });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Payroll</h1>
          <p className="text-sm text-slate-500">Generate monthly payslips, manage allowances/deductions, and mark salaries paid</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          <Plus className="h-4 w-4" /> Generate Payslip
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">Loading payroll records...</div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Staff</th>
                <th className="px-4 py-3 font-semibold">Month</th>
                <th className="px-4 py-3 font-semibold">Basic</th>
                <th className="px-4 py-3 font-semibold">Allowances</th>
                <th className="px-4 py-3 font-semibold">Deductions</th>
                <th className="px-4 py-3 font-semibold">Net Salary</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900 flex items-center gap-2">
                    <Banknote className="h-4 w-4 text-slate-400" />
                    {r.staffId ? `${r.staffId.firstName} ${r.staffId.lastName}` : 'Staff'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.month}</td>
                  <td className="px-4 py-3 text-slate-600">₹{r.basicSalary.toLocaleString()}</td>
                  <td className="px-4 py-3 text-emerald-600">+₹{r.allowances.toLocaleString()}</td>
                  <td className="px-4 py-3 text-rose-600">-₹{r.deductions.toLocaleString()}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">₹{r.netSalary.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${r.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {r.status === 'PENDING' && (
                      <button onClick={() => handlePay(r._id)} className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {records.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">No payroll records yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Generate Payslip</h2>
            <select required value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} className="w-full rounded-lg border p-2 text-sm">
              <option value="">Select Staff Member</option>
              {staffList.map((s) => (
                <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.designation || 'Staff'})</option>
              ))}
            </select>
            <input type="month" required value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="grid grid-cols-3 gap-3">
              <input type="number" required placeholder="Basic" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input type="number" placeholder="Allowances" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input type="number" placeholder="Deductions" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Generate</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
