'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface ChildData {
  student: {
    _id: string;
    firstName: string;
    lastName: string;
    admissionNumber: string;
    classSectionId?: { className: string; section: string };
  };
  attendance: {
    totalDays: number;
    presentDays: number;
    percentage: number;
  };
  homework: Array<{
    _id: string;
    title: string;
    dueDate: string;
    subjectId?: { name: string };
  }>;
  upcomingExams: Array<{
    _id: string;
    name: string;
    examDate: string;
    subjectId?: { name: string };
  }>;
  results: Array<{
    _id: string;
    marksObtained: number;
    examId?: { name: string; maxMarks: number; subjectId?: { name: string } };
  }>;
  fees: Array<{
    _id: string;
    title: string;
    amount: number;
    dueDate: string;
    status: string;
  }>;
}

export default function ParentPortalPage() {
  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ children: ChildData[] }>('/parent-portal/overview')
      .then((res) => setChildren(res.children))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load parent portal')
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;
  if (error) {
    return (
      <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
        {error}
      </div>
    );
  }
  if (children.length === 0) {
    return (
      <div className="p-4 rounded-md bg-white border border-slate-200 text-sm text-slate-600">
        No student profiles are linked to your parent email yet.
      </div>
    );
  }

  const active = children[selectedIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {active.student.firstName} {active.student.lastName}
          </h1>
          <p className="text-xs text-slate-500">
            Adm. No: {active.student.admissionNumber} •{' '}
            {active.student.classSectionId
              ? `${active.student.classSectionId.className} - ${active.student.classSectionId.section}`
              : ''}
          </p>
        </div>

        {children.length > 1 && (
          <select
            value={selectedIdx}
            onChange={(e) => setSelectedIdx(Number(e.target.value))}
            className="px-3 py-1.5 rounded-md border border-slate-300 bg-white text-sm"
          >
            {children.map((c, idx) => (
              <option key={c.student._id} value={idx}>
                {c.student.firstName} {c.student.lastName}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Stats Bar */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Attendance</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            {active.attendance.percentage}%
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Homework</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            {active.homework.length}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Exams</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            {active.upcomingExams.length}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Fees Due</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            {active.fees.filter((f) => f.status !== 'PAID').length}
          </p>
        </div>
      </div>

      {/* Homework & Fees */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-800">
              Homework ({active.homework.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {active.homework.length === 0 ? (
              <p className="px-4 py-4 text-sm text-slate-400">No homework assigned.</p>
            ) : (
              active.homework.map((h) => (
                <div key={h._id} className="px-4 py-3 flex justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{h.title}</p>
                    <p className="text-xs text-slate-500">{h.subjectId?.name}</p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(h.dueDate).toLocaleDateString('en-IN')}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-800">
              Fee Status ({active.fees.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {active.fees.length === 0 ? (
              <p className="px-4 py-4 text-sm text-slate-400">No fee records.</p>
            ) : (
              active.fees.map((f) => (
                <div key={f._id} className="px-4 py-3 flex justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{f.title}</p>
                    <p className="text-xs text-slate-500">
                      Due: {new Date(f.dueDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      ₹{f.amount.toLocaleString('en-IN')}
                    </p>
                    <span className="text-xs font-medium text-slate-600">{f.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
