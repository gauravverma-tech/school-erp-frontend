'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  GraduationCap,
  Layers,
  CalendarCheck,
  IndianRupee,
  FileSpreadsheet,
  BookOpen,
  Clock,
  Bus,
  Library,
  Package,
  Building2,
  Wallet,
  Banknote,
  MessageSquare,
  BarChart3,
  Bot,
  Settings,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Admission Management', href: '/dashboard/admissions', icon: UserPlus },
  { label: 'Students', href: '/dashboard/students', icon: GraduationCap },
  { label: 'Teachers & Staff', href: '/dashboard/staff', icon: Users },
  { label: 'Classes & Sections', href: '/dashboard/classes', icon: Layers },
  { label: 'Attendance', href: '/dashboard/attendance', icon: CalendarCheck },
  { label: 'Fees & Payments', href: '/dashboard/fees', icon: IndianRupee },
  { label: 'Examinations', href: '/dashboard/exams', icon: FileSpreadsheet },
  { label: 'Homework & Assignments', href: '/dashboard/homework', icon: BookOpen },
  { label: 'Timetable', href: '/dashboard/timetable', icon: Clock },
  { label: 'Transport', href: '/dashboard/transport', icon: Bus },
  { label: 'Library', href: '/dashboard/library', icon: Library },
  { label: 'Inventory', href: '/dashboard/inventory', icon: Package },
  { label: 'Hostel', href: '/dashboard/hostel', icon: Building2 },
  { label: 'Accounts & Expenses', href: '/dashboard/accounts', icon: Wallet },
  { label: 'Payroll', href: '/dashboard/payroll', icon: Banknote },
  { label: 'Communication', href: '/dashboard/communication', icon: MessageSquare },
  { label: 'Reports & Analytics', href: '/dashboard/reports', icon: BarChart3 },
  { label: 'AI Assistant', href: '/dashboard/ai-assistant', icon: Bot },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [schoolName, setSchoolName] = useState('Edvora');
  const [schoolBoard, setSchoolBoard] = useState('CBSE');
  const [userName, setUserName] = useState('Principal');
  const [userRole, setUserRole] = useState('PRINCIPAL');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('erp_token');
    if (!token) {
      router.push('/login');
      return;
    }
    const storedSchool = localStorage.getItem('erp_school');
    const storedUser = localStorage.getItem('erp_user');
    if (storedSchool) {
      try {
        const s = JSON.parse(storedSchool);
        setSchoolName(s.name || 'Edvora');
        setSchoolBoard(s.board || 'CBSE');
      } catch {}
    }
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setUserName(u.name || 'Principal');
        setUserRole(u.role || 'PRINCIPAL');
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
    <div className="min-h-screen flex bg-slate-100 text-slate-900">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-teal-100 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2EC4B6] to-[#4FD1C5] text-white flex items-center justify-center font-extrabold shadow-sm shrink-0">
              {schoolName.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-sm font-bold truncate text-slate-800 tracking-tight">
                {schoolName}
              </p>
              <p className="text-[11px] font-medium text-[#2EC4B6]">
                {schoolBoard} • Admin Portal
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1 bg-white border-r border-teal-100/80">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-gradient-to-r from-[#2EC4B6] to-[#4FD1C5] text-white shadow-sm shadow-teal-500/20'
                    : 'text-slate-600 hover:bg-[#E8F8F5] hover:text-[#1D9A8E]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-white' : 'text-[#2EC4B6]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-teal-100 border-r flex items-center justify-between gap-2 bg-[#F4FBF9]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#D9F4EF] border border-[#2EC4B6]/30 text-[#1D9A8E] flex items-center justify-center text-xs font-bold shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-800 truncate">
                {userName}
              </p>
              <p className="text-[10px] text-[#2EC4B6] uppercase tracking-wider font-semibold">
                {userRole}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F4FBF9]">
        {/* Top Header */}
        <header className="h-16 bg-white/90 backdrop-blur-md border-b border-teal-100 px-4 md:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-[#E8F8F5]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1 hidden sm:block">
              <Search className="w-4 h-4 text-[#2EC4B6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search students, staff, or receipts..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-[#F4FBF9] border border-teal-100 rounded-full focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] focus:bg-white transition"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8F5] text-[#1D9A8E] border border-[#2EC4B6]/30">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2EC4B6] animate-pulse" />
              AY 2026-27
            </span>
            <button
              title="Notifications"
              className="relative p-2 rounded-full text-slate-500 hover:bg-[#E8F8F5] hover:text-[#1D9A8E] transition"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
