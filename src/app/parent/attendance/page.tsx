'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface AttendanceRecord {
  _id: string;
  date: string;
  status: string;
}

interface ChildAttendance {
  student: { firstName: string; lastName: string; admissionNumber: string };
  attendance: {
    totalDays: number;
    presentDays: number;
    percentage: number;
    records: AttendanceRecord[];
  };
}

export default function ParentAttendancePage() {
  const [child, setChild] = useState<ChildAttendance | null>(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedMonth(new Date().toISOString().slice(0, 7));
    apiFetch<{ children: ChildAttendance[] }>('/parent-portal/overview')
      .then((res) => setChild(res.children[0] || null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading attendance...</p>;
  if (!child) return <p className="text-sm text-slate-500">No child linked.</p>;

  const monthRecords = child.attendance.records.filter((r) =>
    selectedMonth ? r.date.startsWith(selectedMonth) : true
  );
  const monthPresent = monthRecords.filter(
    (r) => r.status === 'PRESENT' || r.status === 'LATE'
  ).length;
  const monthPct =
    monthRecords.length > 0 ? Math.round((monthPresent / monthRecords.length) * 100) : 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Attendance — {child.student.firstName} {child.student.lastName}
          </h1>
          <p className="text-xs text-slate-500">
            Overall: {child.attendance.percentage}% ({child.attendance.presentDays}/
            {child.attendance.totalDays} days)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            {selectedMonth}: {monthPct}% ({monthPresent}/{monthRecords.length})
          </span>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {monthRecords.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-4 py-4 text-center text-slate-400">
                  No attendance marked for {selectedMonth}.
                </td>
              </tr>
            ) : (
              monthRecords.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-2.5 text-slate-800">{r.date}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">
                    <span
                      className={
                        r.status === 'PRESENT'
                          ? 'text-emerald-700'
                          : r.status === 'ABSENT'
                          ? 'text-red-600'
                          : 'text-amber-600'
                      }
                    >
                      {r.status}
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
