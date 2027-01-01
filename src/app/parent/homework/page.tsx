'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface HomeworkItem {
  _id: string;
  title: string;
  description?: string;
  dueDate: string;
  subjectId?: { name: string };
}

export default function ParentHomeworkPage() {
  const [homework, setHomework] = useState<HomeworkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ children: Array<{ homework: HomeworkItem[] }> }>('/parent-portal/overview')
      .then((res) => setHomework(res.children[0]?.homework || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading homework...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Homework &amp; Assignments</h1>
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-2.5">Subject</th>
              <th className="px-4 py-2.5">Title</th>
              <th className="px-4 py-2.5">Details</th>
              <th className="px-4 py-2.5 text-right">Due Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {homework.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-slate-400">
                  No homework assigned.
                </td>
              </tr>
            ) : (
              homework.map((h) => (
                <tr key={h._id}>
                  <td className="px-4 py-2.5 font-medium text-slate-800">
                    {h.subjectId?.name || '—'}
                  </td>
                  <td className="px-4 py-2.5 text-slate-800">{h.title}</td>
                  <td className="px-4 py-2.5 text-slate-500">{h.description || '—'}</td>
                  <td className="px-4 py-2.5 text-right text-slate-600">
                    {new Date(h.dueDate).toLocaleDateString('en-IN')}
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
