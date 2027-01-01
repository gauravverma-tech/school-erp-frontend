'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { CalendarCheck, CheckCircle2, Save } from 'lucide-react';

interface ClassSection {
  _id: string;
  className: string;
  section: string;
}

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LEAVE' | 'HOLIDAY';

interface AttendanceRecord {
  studentId: string;
  admissionNumber: string;
  rollNumber?: string;
  name: string;
  status: AttendanceStatus;
  remarks: string;
}

export default function AttendancePage() {
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [classSectionId, setClassSectionId] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
  }, []);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ classes: ClassSection[] }>('/academics/classes')
      .then((res) => {
        setClasses(res.classes);
        if (res.classes.length > 0) setClassSectionId(res.classes[0]._id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!classSectionId || !date) return;
    setLoading(true);
    setError('');
    setMessage('');
    apiFetch<{ records: AttendanceRecord[] }>(
      `/attendance?classSectionId=${classSectionId}&date=${date}`
    )
      .then((res) => setRecords(res.records))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [classSectionId, date]);

  const updateStatus = (studentId: string, status: AttendanceStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, status } : r))
    );
  };

  const markAllPresent = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, status: 'PRESENT' })));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await apiFetch<{ message: string; total: number; absentCount: number }>(
        '/attendance/bulk',
        {
          method: 'POST',
          body: JSON.stringify({
            classSectionId,
            date,
            records: records.map((r) => ({
              studentId: r.studentId,
              status: r.status,
              remarks: r.remarks,
            })),
          }),
        }
      );
      setMessage(
        `${res.message} (${res.total} students, ${res.absentCount} absent)`
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-indigo-600" />
            Student Attendance
          </h1>
          <p className="text-sm text-slate-500">
            Mark daily class-wise attendance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            defaultValue=""
            disabled={records.length === 0}
            onChange={(e) => {
              if (!e.target.value) return;
              const holidayType = e.target.value;
              setRecords((prev) => prev.map((r) => ({ ...r, status: 'HOLIDAY' as AttendanceStatus })));
              setMessage(`Marked all as ${holidayType}. Click Save Attendance to confirm.`);
              e.target.value = '';
            }}
            className="px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-sm font-medium text-amber-800 disabled:opacity-50"
          >
            <option value="">Mark Holiday...</option>
            <option value="National Holiday">National Holiday</option>
            <option value="State Level Holiday">State Level Holiday</option>
            <option value="School Holiday">School Holiday</option>
            <option value="Other Holiday">Other Holiday</option>
          </select>
          <button
            type="button"
            onClick={markAllPresent}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Mark All Present
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || records.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={classSectionId}
          onChange={(e) => setClassSectionId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        >
          <option value="">Select Class &amp; Section</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              {c.className} - {c.section}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        />
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Attendance Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Adm. No</th>
              <th className="px-4 py-3 font-semibold">Student Name</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                  Loading students...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                  No active students in this class/section.
                </td>
              </tr>
            ) : (
              records.map((r) => (
                <tr key={r.studentId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {r.admissionNumber}
                  </td>
                  <td className="px-4 py-3">{r.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(['PRESENT', 'ABSENT', 'LEAVE', 'HOLIDAY'] as AttendanceStatus[]).map(
                        (st) => {
                          const active = r.status === st;
                          const colors: Record<AttendanceStatus, string> = {
                            PRESENT: active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50',
                            ABSENT: active
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50',
                            LATE: active
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50',
                            LEAVE: active
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50',
                          };
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => updateStatus(r.studentId, st)}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${colors[st]}`}
                            >
                              {st}
                            </button>
                          );
                        }
                      )}
                    </div>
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
