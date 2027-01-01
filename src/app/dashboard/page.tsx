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
  TrendingUp,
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

  const topCards = [
    {
      label: 'Total Students',
      value: pulse ? String(pulse.totalStudents) : '—',
      sub: 'Active enrolled',
      icon: GraduationCap,
    },
    {
      label: 'Teachers & Staff',
      value: pulse ? String(pulse.totalTeachers) : '—',
      sub: 'Active staff',
      icon: Users,
    },
    {
      label: "Today's Attendance",
      value: pulse ? `${pulse.attendance.percentage}%` : '—',
      sub: pulse
        ? `${pulse.attendance.presentToday} / ${pulse.attendance.totalMarked} marked`
        : '—',
      icon: CalendarCheck,
    },
    {
      label: 'Active Enquiries',
      value: pulse ? String(pulse.newAdmissions) : '—',
      sub: 'Admission pipeline',
      icon: UserPlus,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Principal&apos;s Daily School Pulse
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Live overview of attendance, fees, admissions, and academics.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/admissions"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2EC4B6] to-[#1D9A8E] text-white text-sm font-semibold hover:from-[#26B0A3] hover:to-[#178277] transition shadow-sm shadow-teal-500/20"
          >
            <UserPlus className="w-4 h-4" />
            New Admission
          </Link>
          <Link
            href="/dashboard/fees"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-teal-200 text-[#1D9A8E] text-sm font-semibold hover:bg-[#E8F8F5] transition"
          >
            <IndianRupee className="w-4 h-4" />
            Collect Fee
          </Link>
        </div>
      </div>

      {/* Top Mint-Teal Gradient KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-gradient-to-br from-[#148F84] to-[#2EC4B6] p-5 text-white shadow-md shadow-teal-500/15 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-white text-[#1D9A8E] flex items-center justify-center shrink-0 shadow-xs">
                <Icon className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-teal-50 truncate">{c.label}</p>
                <p className="text-2xl font-extrabold tracking-tight mt-0.5">{c.value}</p>
                <p className="text-[11px] text-teal-50/90 mt-0.5 truncate">{c.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Row: Attendance Overview Chart + Fee Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-teal-100 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#2EC4B6]" />
                Attendance Overview
              </h2>
              <p className="text-xs text-slate-500">Monthly student attendance trend</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8F5] text-[#1D9A8E]">
              Students
            </span>
          </div>
          <div className="w-full h-44">
            <svg viewBox="0 0 600 160" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="mintArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2EC4B6" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#2EC4B6" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M0,115 C60,90 100,130 150,105 C200,80 250,95 300,55 C350,20 400,75 450,60 C500,45 550,35 600,45 L600,160 L0,160 Z"
                fill="url(#mintArea)"
              />
              <path
                d="M0,115 C60,90 100,130 150,105 C200,80 250,95 300,55 C350,20 400,75 450,60 C500,45 550,35 600,45"
                fill="none"
                stroke="#1D9A8E"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div className="flex justify-between text-[11px] text-slate-400 px-2 -mt-4">
              <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-teal-100 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Fees Collected</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {pulse ? `₹${pulse.fees.totalCollected.toLocaleString('en-IN')}` : '—'}
              </p>
              <p className="text-xs text-[#1D9A8E] mt-1">Total received</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#E8F8F5] text-[#1D9A8E] flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-teal-100 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Pending Fees</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {pulse ? `₹${pulse.fees.totalPending.toLocaleString('en-IN')}` : '—'}
              </p>
              <p className="text-xs text-rose-500 mt-1">Outstanding balance</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Upcoming Exams & Recent Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-teal-100 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#2EC4B6]" />
              Upcoming Examinations
            </h2>
            <Link
              href="/dashboard/exams"
              className="text-xs font-semibold text-[#1D9A8E] hover:underline"
            >
              View all
            </Link>
          </div>
          {!pulse || pulse.upcomingExams.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No upcoming exams scheduled yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {pulse.upcomingExams.map((exam) => (
                <div
                  key={exam._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F4FBF9] border border-teal-100/80"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {exam.name} {exam.subjectId ? `— ${exam.subjectId.name}` : ''}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-[#2EC4B6]" />
                      {new Date(exam.examDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  {exam.classSectionId && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white border border-teal-200 text-[#1D9A8E]">
                      Class {exam.classSectionId.className} - {exam.classSectionId.section}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-teal-100 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Notices</h2>
            <Link
              href="/dashboard/communication"
              className="text-xs font-semibold text-[#1D9A8E] hover:underline"
            >
              Manage
            </Link>
          </div>
          {!pulse || pulse.recentNotices.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No notices published yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {pulse.recentNotices.map((notice) => (
                <div
                  key={notice._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F4FBF9] border border-teal-100/80"
                >
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {notice.title}
                  </p>
                  <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-[#E8F8F5] text-[#1D9A8E] shrink-0">
                    {notice.audience}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
