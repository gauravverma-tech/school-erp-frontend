'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import {
  Users,
  CalendarCheck,
  IndianRupee,
  UserPlus,
  GraduationCap,
  AlertCircle,
  Clock,
  FileSpreadsheet,
} from 'lucide-react';

interface PulseData {
  totalStudents: number;
  totalTeachers: number;
  attendance: { presentToday: number; totalMarked: number; percentage: number };
  fees: { totalCollected: number; totalPending: number };
  newAdmissions: number;
  upcomingExams: Array<{
    _id: string;
    name: string;
    examDate: string;
    classSectionId?: { className: string; section: string };
    subjectId?: { name: string };
  }>;
  recentNotices: Array<{
    _id: string;
    title: string;
    audience: string;
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const [pulse, setPulse] = useState<PulseData | null>(null);

  useEffect(() => {
    apiFetch<PulseData>('/dashboard/pulse')
      .then(setPulse)
      .catch(() => {});
  }, []);

  const cards = [
    {
      label: 'Total Students',
      value: pulse ? String(pulse.totalStudents) : '—',
      sub: 'Active enrolled',
      icon: GraduationCap,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Total Teachers & Staff',
      value: pulse ? String(pulse.totalTeachers) : '—',
      sub: 'Active staff',
      icon: Users,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: "Today's Attendance",
      value: pulse ? `${pulse.attendance.percentage}%` : '—',
      sub: pulse
        ? `${pulse.attendance.presentToday} / ${pulse.attendance.totalMarked} marked`
        : '—',
      icon: CalendarCheck,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Fees Collected',
      value: pulse ? `₹${pulse.fees.totalCollected.toLocaleString('en-IN')}` : '—',
      sub: 'Total received',
      icon: IndianRupee,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Pending Fees',
      value: pulse ? `₹${pulse.fees.totalPending.toLocaleString('en-IN')}` : '—',
      sub: 'Outstanding balance',
      icon: AlertCircle,
      color: 'text-rose-600 bg-rose-50',
    },
    {
      label: 'Active Enquiries',
      value: pulse ? String(pulse.newAdmissions) : '—',
      sub: 'In admission pipeline',
      icon: UserPlus,
      color: 'text-purple-600 bg-purple-50',
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Principal&apos;s Daily School Pulse
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Live overview of attendance, fees, admissions, and academics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/admissions"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <UserPlus className="w-4 h-4" /> New Admission
          </Link>
          <Link
            href="/dashboard/fees"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-medium"
          >
            <IndianRupee className="w-4 h-4" /> Collect Fee
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
              </div>
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-Column Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
              Upcoming Examinations
            </h2>
            <Link href="/dashboard/exams" className="text-xs font-medium text-indigo-600">
              View all
            </Link>
          </div>
          {!pulse || pulse.upcomingExams.length === 0 ? (
            <p className="text-sm text-slate-400">No exams scheduled.</p>
          ) : (
            <div className="space-y-2.5">
              {pulse.upcomingExams.map((exam) => (
                <div
                  key={exam._id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {exam.name} — {exam.subjectId?.name}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />{' '}
                      {new Date(exam.examDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span className="text-xs text-slate-600">
                    {exam.classSectionId?.className} - {exam.classSectionId?.section}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Notices</h2>
            <Link
              href="/dashboard/communication"
              className="text-xs font-medium text-indigo-600"
            >
              Manage
            </Link>
          </div>
          {!pulse || pulse.recentNotices.length === 0 ? (
            <p className="text-sm text-slate-400">No notices published yet.</p>
          ) : (
            <div className="space-y-2.5">
              {pulse.recentNotices.map((n) => (
                <div
                  key={n._id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 text-sm"
                >
                  <span className="font-medium text-slate-800">{n.title}</span>
                  <span className="text-xs text-slate-500">{n.audience}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
