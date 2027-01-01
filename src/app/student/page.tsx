'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import {
  BookOpen,
  CalendarCheck,
  Clock,
  GraduationCap,
  LogOut,
  FileSpreadsheet,
  LayoutDashboard,
  IndianRupee,
} from 'lucide-react';

interface OverviewResponse {
  student: {
    firstName: string;
    lastName: string;
    admissionNumber: string;
    classSectionId?: { className: string; section: string };
  };
  attendance: {
    totalDays: number;
    presentDays: number;
    absentDays: number;
    percentage: number;
    records?: Array<{
      _id: string;
      date: string;
      status: string;
    }>;
  };
  homework: Array<{
    _id: string;
    title: string;
    description?: string;
    dueDate: string;
    subjectId?: { name: string };
  }>;
  timetable: Array<{
    _id: string;
    dayOfWeek: string;
    periodNumber: number;
    startTime: string;
    endTime: string;
    subjectId?: { name: string };
    teacherName?: string;
  }>;
  upcomingExams?: Array<{
    _id: string;
    name: string;
    examDate: string;
    maxMarks: number;
    subjectId?: { name: string };
  }>;
  results?: Array<{
    _id: string;
    marksObtained: number;
    examId?: {
      name: string;
      maxMarks: number;
      passingMarks: number;
      subjectId?: { name: string };
    };
  }>;
  fees?: Array<{
    _id: string;
    title: string;
    amount: number;
    paidAmount: number;
    dueDate: string;
    status: string;
    receiptNumber?: string;
  }>;
}

type TabKey = 'overview' | 'attendance' | 'homework' | 'timetable' | 'results' | 'fees';

export default function StudentPortalPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [selectedMonth, setSelectedMonth] = useState('');

  useEffect(() => {
    setSelectedMonth(new Date().toISOString().slice(0, 7));
    const token = localStorage.getItem('erp_token');
    if (!token) {
      router.push('/login');
      return;
    }

    apiFetch<OverviewResponse>('/student-portal/overview')
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load portal')
      )
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_user');
    localStorage.removeItem('erp_school');
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] text-slate-900">
      {/* Soft Tinted Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#EEF2F6] border-r border-slate-200 flex-col shrink-0">
        <div className="h-14 px-5 flex items-center gap-2.5 border-b border-slate-200/80">
          <div className="w-7 h-7 rounded-md bg-blue-600 text-white flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-900 text-sm tracking-tight">
            Student Portal
          </span>
        </div>

        <div className="px-4 pt-4 pb-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {[
            { key: 'overview', label: 'Overview', icon: LayoutDashboard },
            { key: 'attendance', label: 'Attendance', icon: CalendarCheck },
            { key: 'homework', label: 'Homework', icon: BookOpen },
            { key: 'timetable', label: 'Timetable', icon: Clock },
            { key: 'results', label: 'Exams & Results', icon: FileSpreadsheet },
            { key: 'fees', label: 'Fees', icon: IndianRupee },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key as TabKey)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  active
                    ? 'bg-white text-blue-700 font-semibold shadow-xs border border-slate-200/90 border-l-4 border-l-blue-600'
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-3 m-3 rounded-lg bg-white border border-slate-200/80 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">
              {data ? `${data.student.firstName} ${data.student.lastName}` : 'Student'}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {data?.student.admissionNumber || ''}
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-red-600 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="md:hidden font-semibold text-sm">Student Portal</span>
            {data && (
              <div className="text-sm">
                <span className="font-semibold text-slate-900">
                  {data.student.firstName} {data.student.lastName}
                </span>
                <span className="text-slate-400 mx-2">|</span>
                <span className="text-slate-600">
                  {data.student.admissionNumber}
                </span>
                {data.student.classSectionId && (
                  <>
                    <span className="text-slate-400 mx-2">|</span>
                    <span className="text-slate-600">
                      {data.student.classSectionId.className} - {data.student.classSectionId.section}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            {data && (
              <span className="text-xs font-medium px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Attendance: {data.attendance.percentage}% ({data.attendance.presentDays}/{data.attendance.totalDays})
              </span>
            )}
            <button
              onClick={handleLogout}
              className="md:hidden text-xs text-slate-600 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="max-w-7xl w-full mx-auto p-6 space-y-6">
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : error ? (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          ) : data ? (
            <>
              {/* Unified Horizontal Stats Bar (No Cards) */}
              <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Attendance</p>
                    <p className="text-xl font-bold text-slate-900 mt-0.5">
                      {data.attendance.percentage}%
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {data.attendance.presentDays}/{data.attendance.totalDays} days
                  </span>
                </div>

                <div className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Homework</p>
                    <p className="text-xl font-bold text-slate-900 mt-0.5">
                      {data.homework.length}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">Active</span>
                </div>

                <div className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Exams</p>
                    <p className="text-xl font-bold text-slate-900 mt-0.5">
                      {data.upcomingExams?.length || 0}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {data.results?.length || 0} results
                  </span>
                </div>

                <div className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Fees Due</p>
                    <p className="text-xl font-bold text-slate-900 mt-0.5">
                      {data.fees?.filter((f) => f.status !== 'PAID').length || 0}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {data.fees?.length || 0} total
                  </span>
                </div>
              </div>
              {/* Homework Table */}
              {(activeTab === 'overview' || activeTab === 'homework') && (
                <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-800">
                      Homework &amp; Assignments ({data.homework.length})
                    </h2>
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-white">
                      <tr>
                        <th className="px-4 py-2.5">Subject</th>
                        <th className="px-4 py-2.5">Title</th>
                        <th className="px-4 py-2.5">Details</th>
                        <th className="px-4 py-2.5 text-right">Due Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.homework.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-4 text-center text-slate-400">
                            No homework assigned.
                          </td>
                        </tr>
                      ) : (
                        data.homework.map((h) => (
                          <tr key={h._id}>
                            <td className="px-4 py-2.5 font-medium text-slate-800">
                              {h.subjectId?.name || '—'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-800">{h.title}</td>
                            <td className="px-4 py-2.5 text-slate-500">
                              {h.description || '—'}
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-600">
                              {new Date(h.dueDate).toLocaleDateString('en-IN')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </section>
              )}

              {/* Timetable Table */}
              {(activeTab === 'overview' || activeTab === 'timetable') && (
                <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-sm font-semibold text-slate-800">
                      Class Timetable ({data.timetable.length} periods)
                    </h2>
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-white">
                      <tr>
                        <th className="px-4 py-2.5">Day</th>
                        <th className="px-4 py-2.5">Period</th>
                        <th className="px-4 py-2.5">Subject</th>
                        <th className="px-4 py-2.5 text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.timetable.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-4 text-center text-slate-400">
                            No timetable scheduled.
                          </td>
                        </tr>
                      ) : (
                        data.timetable.map((t) => (
                          <tr key={t._id}>
                            <td className="px-4 py-2.5 font-medium text-slate-800">
                              {t.dayOfWeek}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600">
                              Period {t.periodNumber}
                            </td>
                            <td className="px-4 py-2.5 text-slate-800">
                              {t.subjectId?.name || '—'}
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-600">
                              {t.startTime} - {t.endTime}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </section>
              )}

              {/* Daily & Monthly Attendance */}
              {(activeTab === 'overview' || activeTab === 'attendance') && (() => {
                const allRecords = data.attendance.records || [];
                const monthRecords = allRecords.filter((r) =>
                  r.date.startsWith(selectedMonth)
                );
                const monthPresent = monthRecords.filter(
                  (r) => r.status === 'PRESENT' || r.status === 'LATE'
                ).length;
                const monthPct =
                  monthRecords.length > 0
                    ? Math.round((monthPresent / monthRecords.length) * 100)
                    : 100;

                return (
                  <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <h2 className="text-sm font-semibold text-slate-800">
                          Attendance Log ({monthRecords.length} days)
                        </h2>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {selectedMonth}: {monthPct}% ({monthPresent}/{monthRecords.length})
                        </span>
                      </div>
                      <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs text-slate-700"
                      />
                    </div>
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-white">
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
                          monthRecords.map((rec) => (
                            <tr key={rec._id}>
                              <td className="px-4 py-2.5 text-slate-800">{rec.date}</td>
                              <td className="px-4 py-2.5 text-right font-medium">
                                <span
                                  className={
                                    rec.status === 'PRESENT'
                                      ? 'text-emerald-700'
                                      : rec.status === 'ABSENT'
                                      ? 'text-red-600'
                                      : 'text-amber-600'
                                  }
                                >
                                  {rec.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </section>
                );
              })()}

              {/* Exams & Results */}
              {(activeTab === 'overview' || activeTab === 'results') && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                      <h2 className="text-sm font-semibold text-slate-800">
                        Exam Schedule ({data.upcomingExams?.length || 0})
                      </h2>
                    </div>
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-white">
                        <tr>
                          <th className="px-4 py-2.5">Exam</th>
                          <th className="px-4 py-2.5">Subject</th>
                          <th className="px-4 py-2.5 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {!data.upcomingExams || data.upcomingExams.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-4 py-4 text-center text-slate-400">
                              No exams scheduled.
                            </td>
                          </tr>
                        ) : (
                          data.upcomingExams.map((ex) => (
                            <tr key={ex._id}>
                              <td className="px-4 py-2.5 font-medium text-slate-800">
                                {ex.name}
                              </td>
                              <td className="px-4 py-2.5 text-slate-600">
                                {ex.subjectId?.name || '—'}
                              </td>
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
                        Exam Results ({data.results?.length || 0})
                      </h2>
                    </div>
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-white">
                        <tr>
                          <th className="px-4 py-2.5">Exam</th>
                          <th className="px-4 py-2.5">Subject</th>
                          <th className="px-4 py-2.5 text-right">Marks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {!data.results || data.results.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-4 py-4 text-center text-slate-400">
                              No results published.
                            </td>
                          </tr>
                        ) : (
                          data.results.map((r) => (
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
              )}

              {/* Fees Table */}
              {(activeTab === 'overview' || activeTab === 'fees') && (
                <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-sm font-semibold text-slate-800">
                      Fee Status ({data.fees?.length || 0})
                    </h2>
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-white">
                      <tr>
                        <th className="px-4 py-2.5">Fee Title</th>
                        <th className="px-4 py-2.5">Due Date</th>
                        <th className="px-4 py-2.5">Amount</th>
                        <th className="px-4 py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {!data.fees || data.fees.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-4 text-center text-slate-400">
                            No fee records found.
                          </td>
                        </tr>
                      ) : (
                        data.fees.map((f) => (
                          <tr key={f._id}>
                            <td className="px-4 py-2.5 font-medium text-slate-800">
                              {f.title}
                            </td>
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
                </section>
              )}
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
}
