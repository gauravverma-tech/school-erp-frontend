'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';

const TEACHER_NAV = [
  { label: 'Dashboard', href: '/teacher', icon: LayoutDashboard },
  { label: 'Mark Attendance', href: '/teacher/attendance', icon: CalendarCheck },
  { label: 'Homework', href: '/teacher/homework', icon: BookOpen },
  { label: 'Exam Marks', href: '/teacher/exams', icon: FileSpreadsheet },
];

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [teacherName, setTeacherName] = useState('Teacher');
  const [teacherRole, setTeacherRole] = useState('TEACHER');

  useEffect(() => {
    const token = localStorage.getItem('erp_token');
    if (!token) {
      router.push('/login');
      return;
    }
    const storedUser = localStorage.getItem('erp_user');
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setTeacherName(u.name || 'Teacher');
        setTeacherRole(u.role || 'TEACHER');
      } catch {}
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_user');
    localStorage.removeItem('erp_school');
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] text-slate-900">
      <aside className="hidden md:flex w-60 bg-[#EEF2F6] border-r border-slate-200 flex-col shrink-0">
        <div className="h-14 px-5 flex items-center gap-2.5 border-b border-slate-200">
          <div className="w-7 h-7 rounded-md bg-indigo-600 text-white flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-900 text-sm">Teacher Portal</span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {TEACHER_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition ${
                  active
                    ? 'bg-white text-indigo-700 font-semibold border border-slate-200/80'
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-700 truncate">
            {teacherName}
          </span>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md text-slate-500 hover:text-red-600"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <span className="font-semibold text-sm text-slate-900">
            {teacherName} ({teacherRole})
          </span>
          <button
            onClick={handleLogout}
            className="md:hidden text-xs text-slate-600 hover:text-red-600"
          >
            Logout
          </button>
        </header>

        <main className="max-w-7xl w-full mx-auto p-6">{children}</main>
      </div>
    </div>
  );
}
