'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface FeeItem {
  _id: string;
  title: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: string;
  receiptNumber?: string;
}

export default function ParentFeesPage() {
  const [fees, setFees] = useState<FeeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ children: Array<{ fees: FeeItem[] }> }>('/parent-portal/overview')
      .then((res) => setFees(res.children[0]?.fees || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading fees...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Fees &amp; Payments</h1>
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-2.5">Fee Title</th>
              <th className="px-4 py-2.5">Due Date</th>
              <th className="px-4 py-2.5">Amount</th>
              <th className="px-4 py-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fees.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-slate-400">
                  No fee records found.
                </td>
              </tr>
            ) : (
              fees.map((f) => (
                <tr key={f._id}>
                  <td className="px-4 py-2.5 font-medium text-slate-800">{f.title}</td>
                  <td className="px-4 py-2.5 text-slate-600">
                    {new Date(f.dueDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-2.5 text-slate-800">
                    ₹{f.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold">
                    <span
                      className={
                        f.status === 'PAID'
                          ? 'text-emerald-700'
                          : f.status === 'PARTIAL'
                          ? 'text-amber-600'
                          : 'text-red-600'
                      }
                    >
                      {f.status}
                    </span>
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
