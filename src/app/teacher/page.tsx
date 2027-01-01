'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import {
  BookOpen,
  CalendarCheck,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  UserCheck,
} from 'lucide-react';

interface TeacherOverview {
  teacher: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  classes: Array<{ _id: string; className: string; section: string; capacity: number }>;
  subjects: Array<{ _id: string; name: string; code: string }>;
  pendingStudents: Array<{ _id: string; name: string; email: string }>;
  homework: Array<{
    _id: string;
    title: string;
    dueDate: string;
    classSectionId?: { className: string; section: string };
    subjectId?: { name: string };
  }>;
  exams: Array<{
    _id: string;
    name: string;
    examDate: string;
    classSectionId?: { className: string; section: string };
    subjectId?: { name: string };
  }>;
  lessonPlans?: Array<{
    _id: string;
    chapterTitle: string;
    status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED';
    classSectionId?: { className: string; section: string };
    subjectId?: { name: string };
  }>;
}

export default function TeacherPortalPage() {
  const router = useRouter();
  const [data, setData] = useState<TeacherOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [lpClassId, setLpClassId] = useState('');
  const [lpSubjectId, setLpSubjectId] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('erp_token');
    if (!token) {
      router.push('/login');
      return;
    }

    apiFetch<TeacherOverview>('/teacher-portal/overview')
      .then((res) => {
        setData(res);
        if (res.classes.length > 0) setLpClassId(res.classes[0]._id);
        if (res.subjects.length > 0) setLpSubjectId(res.subjects[0]._id);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load teacher portal')
      )
      .finally(() => setLoading(false));
  }, [router]);

  const handleApproval = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await apiFetch(`/auth/approve-student/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              pendingStudents: prev.pendingStudents.filter((s) => s._id !== id),
            }
          : prev
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update approval');
    }
  };

  const handleAddLessonPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterTitle || !lpClassId || !lpSubjectId) return;
    try {
      const res = await apiFetch<{
        lessonPlan: NonNullable<TeacherOverview['lessonPlans']>[number];
      }>('/teacher-portal/lesson-plans', {
        method: 'POST',
        body: JSON.stringify({
          chapterTitle,
          classSectionId: lpClassId,
          subjectId: lpSubjectId,
        }),
      });
      setChapterTitle('');
      setData((prev) =>
        prev
          ? { ...prev, lessonPlans: [res.lessonPlan, ...(prev.lessonPlans || [])] }
          : prev
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add lesson plan');
    }
  };

  const handleToggleLessonStatus = async (
    id: string,
    status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED'
  ) => {
    try {
      await apiFetch(`/teacher-portal/lesson-plans/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              lessonPlans: (prev.lessonPlans || []).map((lp) =>
                lp._id === id ? { ...lp, status } : lp
              ),
            }
          : prev
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_user');
    localStorage.removeItem('erp_school');
    router.push('/login');
  };

  return (
    <div className="space-y-6">
          {loading ? (
            <p className="text-sm text-slate-500">Loading teacher workspace...</p>
          ) : error ? (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          ) : data ? (
            <>
              {/* Stats Bar */}
              <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="px-5 py-4">
                  <p className="text-xs text-slate-500">Classes</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">
                    {data.classes.length}
                  </p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-xs text-slate-500">Subjects</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">
                    {data.subjects.length}
                  </p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-xs text-slate-500">Pending Student Approvals</p>
                  <p className="text-xl font-bold text-amber-600 mt-0.5">
                    {data.pendingStudents.length}
                  </p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-xs text-slate-500">Upcoming Exams</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">
                    {data.exams.length}
                  </p>
                </div>
              </div>

              {/* Pending Student Approvals */}
              {data.pendingStudents.length > 0 && (
                <section className="bg-white border border-amber-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 border-b border-amber-200 bg-amber-50 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-amber-700" />
                    <h2 className="text-sm font-semibold text-amber-900">
                      Pending Student Account Approvals ({data.pendingStudents.length})
                    </h2>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.pendingStudents.map((s) => (
                      <div
                        key={s._id}
                        className="px-4 py-3 flex items-center justify-between text-sm"
                      >
                        <div>
                          <span className="font-medium text-slate-900">{s.name}</span>
                          <span className="text-slate-500 ml-2">{s.email}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApproval(s._id, 'APPROVED')}
                            className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleApproval(s._id, 'REJECTED')}
                            className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-medium"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Homework & Exams */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-800">
                      Recent Homework ({data.homework.length})
                    </h2>
                    <Link
                      href="/teacher/homework"
                      className="text-xs text-indigo-600 font-medium"
                    >
                      Manage
                    </Link>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.homework.length === 0 ? (
                      <p className="px-4 py-4 text-sm text-slate-400">No homework assigned.</p>
                    ) : (
                      data.homework.map((h) => (
                        <div key={h._id} className="px-4 py-3 text-sm flex justify-between">
                          <div>
                            <p className="font-medium text-slate-800">{h.title}</p>
                            <p className="text-xs text-slate-500">
                              {h.classSectionId?.className} - {h.classSectionId?.section} •{' '}
                              {h.subjectId?.name}
                            </p>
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
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-800">
                      Scheduled Exams ({data.exams.length})
                    </h2>
                    <Link
                      href="/teacher/exams"
                      className="text-xs text-indigo-600 font-medium"
                    >
                      Manage
                    </Link>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.exams.length === 0 ? (
                      <p className="px-4 py-4 text-sm text-slate-400">No exams scheduled.</p>
                    ) : (
                      data.exams.map((ex) => (
                        <div key={ex._id} className="px-4 py-3 text-sm flex justify-between">
                          <div>
                            <p className="font-medium text-slate-800">{ex.name}</p>
                            <p className="text-xs text-slate-500">
                              {ex.classSectionId?.className} - {ex.classSectionId?.section} •{' '}
                              {ex.subjectId?.name}
                            </p>
                          </div>
                          <span className="text-xs text-slate-500">
                            {new Date(ex.examDate).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>

              {/* Lesson Plans & Syllabus Progress */}
              <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-800">
                    Lesson Plans &amp; Syllabus Progress ({data.lessonPlans?.length || 0})
                  </h2>
                  <form onSubmit={handleAddLessonPlan} className="flex flex-wrap gap-2">
                    <select
                      value={lpClassId}
                      onChange={(e) => setLpClassId(e.target.value)}
                      className="px-2 py-1 rounded border border-slate-300 text-xs bg-white"
                    >
                      {data.classes.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.className} - {c.section}
                        </option>
                      ))}
                    </select>
                    <select
                      value={lpSubjectId}
                      onChange={(e) => setLpSubjectId(e.target.value)}
                      className="px-2 py-1 rounded border border-slate-300 text-xs bg-white"
                    >
                      {data.subjects.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={chapterTitle}
                      onChange={(e) => setChapterTitle(e.target.value)}
                      placeholder="Chapter / Topic"
                      className="px-2.5 py-1 rounded border border-slate-300 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium"
                    >
                      Add
                    </button>
                  </form>
                </div>
                <div className="divide-y divide-slate-100">
                  {!data.lessonPlans || data.lessonPlans.length === 0 ? (
                    <p className="px-4 py-4 text-sm text-slate-400">
                      No lesson plans added yet.
                    </p>
                  ) : (
                    data.lessonPlans.map((lp) => (
                      <div
                        key={lp._id}
                        className="px-4 py-3 flex items-center justify-between text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-800">{lp.chapterTitle}</p>
                          <p className="text-xs text-slate-500">
                            {lp.classSectionId?.className} - {lp.classSectionId?.section} •{' '}
                            {lp.subjectId?.name}
                          </p>
                        </div>
                        <select
                          value={lp.status}
                          onChange={(e) =>
                            handleToggleLessonStatus(
                              lp._id,
                              e.target.value as 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED'
                            )
                          }
                          className="px-2 py-1 rounded border border-slate-300 text-xs bg-white"
                        >
                          <option value="PLANNED">PLANNED</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="COMPLETED">COMPLETED</option>
                        </select>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </>
          ) : null}
    </div>
  );
}
