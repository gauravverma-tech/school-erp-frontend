'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Layers, BookOpen, Plus, Trash2 } from 'lucide-react';

interface ClassSection {
  _id: string;
  className: string;
  section: string;
  capacity: number;
  roomNumber?: string;
}

interface Subject {
  _id: string;
  name: string;
  code: string;
  type: 'THEORY' | 'PRACTICAL' | 'BOTH';
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Class form
  const [className, setClassName] = useState('');
  const [section, setSection] = useState('A');
  const [capacity, setCapacity] = useState('40');
  const [roomNumber, setRoomNumber] = useState('');

  // Subject form
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectType, setSubjectType] = useState<'THEORY' | 'PRACTICAL' | 'BOTH'>('THEORY');

  const loadData = async () => {
    try {
      setLoading(true);
      const [clsRes, subRes] = await Promise.all([
        apiFetch<{ classes: ClassSection[] }>('/academics/classes'),
        apiFetch<{ subjects: Subject[] }>('/academics/subjects'),
      ]);
      setClasses(clsRes.classes);
      setSubjects(subRes.subjects);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load academic data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/academics/classes', {
        method: 'POST',
        body: JSON.stringify({
          className,
          section,
          capacity: Number(capacity) || 40,
          roomNumber: roomNumber || undefined,
        }),
      });
      setClassName('');
      setRoomNumber('');
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add class');
    }
  };

  const handleDeleteClass = async (id: string) => {
    try {
      await apiFetch(`/academics/classes/${id}`, { method: 'DELETE' });
      setClasses((prev) => prev.filter((c) => c._id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete class');
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/academics/subjects', {
        method: 'POST',
        body: JSON.stringify({
          name: subjectName,
          code: subjectCode,
          type: subjectType,
        }),
      });
      setSubjectName('');
      setSubjectCode('');
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add subject');
    }
  };

  const handleDeleteSubject = async (id: string) => {
    try {
      await apiFetch(`/academics/subjects/${id}`, { method: 'DELETE' });
      setSubjects((prev) => prev.filter((s) => s._id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete subject');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Classes, Sections &amp; Subjects
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure your school&apos;s academic structure for the current session.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Classes & Sections Panel */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Classes &amp; Sections ({classes.length})
            </h2>
          </div>

          <form onSubmit={handleAddClass} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input
              type="text"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Class 10"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="text"
              required
              value={section}
              onChange={(e) => setSection(e.target.value.toUpperCase())}
              placeholder="Sec (A)"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="Cap"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          {loading ? (
            <p className="text-sm text-slate-400">Loading classes...</p>
          ) : classes.length === 0 ? (
            <p className="text-sm text-slate-400">No classes added yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
              {classes.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-medium text-slate-800">
                      {c.className} - {c.section}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                      Capacity: {c.capacity}
                      {c.roomNumber ? ` • Room ${c.roomNumber}` : ''}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteClass(c._id)}
                    className="p-1 text-slate-400 hover:text-rose-600 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subjects Panel */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Subjects ({subjects.length})
            </h2>
          </div>

          <form onSubmit={handleAddSubject} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input
              type="text"
              required
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="Mathematics"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="text"
              required
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value.toUpperCase())}
              placeholder="MATH101"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <select
              value={subjectType}
              onChange={(e) =>
                setSubjectType(e.target.value as 'THEORY' | 'PRACTICAL' | 'BOTH')
              }
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="THEORY">Theory</option>
              <option value="PRACTICAL">Practical</option>
              <option value="BOTH">Both</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          {loading ? (
            <p className="text-sm text-slate-400">Loading subjects...</p>
          ) : subjects.length === 0 ? (
            <p className="text-sm text-slate-400">No subjects added yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
              {subjects.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800">{s.name}</span>
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-slate-100 text-slate-600">
                      {s.code}
                    </span>
                    <span className="text-xs text-slate-400">{s.type}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteSubject(s._id)}
                    className="p-1 text-slate-400 hover:text-rose-600 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
