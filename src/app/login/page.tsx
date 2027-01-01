'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import {
  Building2,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Bot,
  ShieldCheck,
  BarChart3,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';

interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    schoolId: string | null;
  };
  school: {
    id: string;
    name: string;
    code: string;
    board: string;
  } | null;
}

const HIGHLIGHTS = [
  {
    icon: BarChart3,
    title: "Principal's Daily Pulse",
    desc: 'Real-time attendance, fee collection, and academic insights.',
  },
  {
    icon: Bot,
    title: 'AI Teacher & Admin Assistant',
    desc: 'Generate question papers, lesson plans, and instant reports.',
  },
  {
    icon: ShieldCheck,
    title: 'Multi-Tenant & DPDP Ready',
    desc: 'Isolated school workspaces with role-based access control.',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Login state
  const [schoolCode, setSchoolCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register school state
  const [schoolName, setSchoolName] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [adminName, setAdminName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint =
        mode === 'login' ? '/auth/login' : '/auth/register-school';
      const payload =
        mode === 'login'
          ? { email, password, schoolCode: schoolCode || undefined }
          : { schoolName, schoolCode, board, adminName, email, password, phone };

      const data = await apiFetch<AuthResponse>(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      localStorage.setItem('erp_token', data.token);
      localStorage.setItem('erp_user', JSON.stringify(data.user));
      if (data.school) {
        localStorage.setItem('erp_school', JSON.stringify(data.school));
      }
      if (data.user.role === 'STUDENT') {
        router.push('/student');
      } else if (data.user.role === 'TEACHER' || data.user.role === 'CLASS_TEACHER') {
        router.push('/teacher');
      } else if (data.user.role === 'PARENT') {
        router.push('/parent');
      } else {
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4FBF9] relative overflow-hidden">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-gradient-to-br from-[#0B3B38] via-[#115E59] to-[#2EC4B6] text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#4FD1C5]/25 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-teal-300/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-emerald-200" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">
              Edvora
            </span>
            <span className="ml-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-emerald-400/20 text-emerald-100 rounded-full border border-emerald-300/30">
              SaaS
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div>
            <h2 className="text-3xl font-bold leading-tight text-white">
              Run your entire school from one calm, intelligent workspace.
            </h2>
            <p className="text-teal-100/85 mt-3 text-sm leading-relaxed">
              Designed for Indian CBSE, ICSE, and State Board schools—connecting
              principals, teachers, parents, and students.
            </p>
          </div>

          {/* Mini Dashboard Preview Card */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Principal&apos;s Daily Pulse
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-400/20 text-emerald-100">
                Live
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                <p className="text-[11px] text-teal-100/80">Today&apos;s Attendance</p>
                <p className="text-xl font-bold text-white mt-0.5">94.2%</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                <p className="text-[11px] text-teal-100/80">Fee Collected</p>
                <p className="text-xl font-bold text-white mt-0.5">₹48,500</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1 text-xs text-teal-100/90">
              <Bot className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>AI Assistant ready for question papers &amp; reports</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-xs text-teal-100/75">
          <span>NEP 2020 Ready</span>
          <span>•</span>
          <span>UPI &amp; WhatsApp</span>
          <span>•</span>
          <span>DPDP Compliant</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-4 sm:p-6 relative">
        <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-[#2EC4B6]/10 blur-3xl pointer-events-none" />
        <div className="w-full max-w-lg bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl shadow-teal-900/5 border border-teal-100 p-5 sm:p-7 relative z-10">
          <div className="mb-4">
            <div className="lg:hidden inline-flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900">Edvora</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {mode === 'login' ? 'Welcome back' : 'Register your school'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login'
                ? 'Sign in to access your school workspace'
                : 'Create your multi-tenant school workspace in seconds'}
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-4">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register School
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-12 gap-2.5">
                  <div className="col-span-12 sm:col-span-6">
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                      School Name
                    </label>
                    <div className="relative">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="Delhi Public School"
                        className="w-full pl-8 pr-2.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                      />
                    </div>
                  </div>
                  <div className="col-span-6 sm:col-span-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                      Code
                    </label>
                    <input
                      type="text"
                      required
                      value={schoolCode}
                      onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                      placeholder="DPS01"
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono font-semibold text-slate-900 uppercase placeholder:text-slate-400 placeholder:font-sans placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                      Board
                    </label>
                    <select
                      value={board}
                      onChange={(e) => setBoard(e.target.value)}
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                    >
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE</option>
                      <option value="STATE">State</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                    Principal / Admin Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Dr. Rajesh Sharma"
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                    />
                  </div>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                  School Code <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={schoolCode}
                    onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                    placeholder="DPS01"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 uppercase placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            <div className={mode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : ''}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="principal@school.edu.in"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#2EC4B6] to-[#1D9A8E] hover:from-[#26B0A3] hover:to-[#178277] text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-teal-500/20 disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In to Workspace'
                : 'Create School Workspace'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
