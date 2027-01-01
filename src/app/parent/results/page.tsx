'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface ExamItem {
  _id: string;
  name: string;
  examDate: string;
  maxMarks: number;
  subjectId?: { name: string };
}

interface ResultItem {
  _id: string;
  marksObtained: number;
  examId?: { name: string; maxMarks: number; passingMarks: number; subjectId?: { name: string } };
}

export default function ParentResultsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ children: Array<{ upcomingExams: ExamItem[]; results: ResultItem[] }> }>(
      '/parent-portal/overview'
    )
      .then((res) => {
        setExams(res.children[0]?.upcomingExams || []);
        setResults(res.children[0]?.results || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading exams &amp; results...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Exams &amp; Results</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-800">
              Exam Schedule ({exams.length})
            </h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Exam</th>
                <th className="px-4 py-2.5">Subject</th>
                <th className="px-4 py-2.5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {exams.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-4 text-center text-slate-400">
                    No exams scheduled.
                  </td>
                </tr>
              ) : (
                exams.map((ex) => (
                  <tr key={ex._id}>
                    <td className="px-4 py-2.5 font-medium text-slate-800">{ex.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{ex.subjectId?.name || '—'}</td>
                    <td className="px-4 py-2.5 text-right text-slate-600">
                      {new Date(ex.examDate).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-800">
              Published Results ({results.length})
            </h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Exam</th>
                <th className="px-4 py-2.5">Subject</th>
                <th className="px-4 py-2.5 text-right">Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-4 text-center text-slate-400">
                    No results published.
                  </td>
                </tr>
              ) : (
                results.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-2.5 font-medium text-slate-800">
                      {r.examId?.name || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {r.examId?.subjectId?.name || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                      {r.marksObtained} / {r.examId?.maxMarks || 100}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
