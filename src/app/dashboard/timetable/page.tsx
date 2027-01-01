'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Clock, Plus, Trash2 } from 'lucide-react';

interface ClassSection {
  _id: string;
  className: string;
  section: string;
}

interface Subject {
  _id: string;
  name: string;
  code: string;
}

interface TimetableSlot {
  _id: string;
  dayOfWeek: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subjectId?: Subject;
  teacherName?: string;
  roomNumber?: string;
}

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export default function TimetablePage() {
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classSectionId, setClassSectionId] = useState('');
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [error, setError] = useState('');

  // Form
  const [dayOfWeek, setDayOfWeek] = useState('MON');
  const [periodNumber, setPeriodNumber] = useState('1');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:45');
  const [subjectId, setSubjectId] = useState('');
  const [teacherName, setTeacherName] = useState('');

  const loadSlots = async (clsId: string) => {
    if (!clsId) return;
    try {
      const res = await apiFetch<{ slots: TimetableSlot[] }>(
        `/timetable?classSectionId=${clsId}`
      );
      setSlots(res.slots);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load timetable');
    }
  };

  useEffect(() => {
    Promise.all([
      apiFetch<{ classes: ClassSection[] }>('/academics/classes'),
      apiFetch<{ subjects: Subject[] }>('/academics/subjects'),
    ])
      .then(([cls, sub]) => {
        setClasses(cls.classes);
        setSubjects(sub.subjects);
        if (cls.classes.length > 0) setClassSectionId(cls.classes[0]._id);
        if (sub.subjects.length > 0) setSubjectId(sub.subjects[0]._id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSlots(classSectionId);
  }, [classSectionId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/timetable', {
        method: 'POST',
        body: JSON.stringify({
          classSectionId,
          dayOfWeek,
          periodNumber: Number(periodNumber),
          startTime,
          endTime,
          subjectId,
          teacherName: teacherName || undefined,
        }),
      });
      setTeacherName('');
      await loadSlots(classSectionId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add period');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/timetable/${id}`, { method: 'DELETE' });
      setSlots((prev) => prev.filter((s) => s._id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete period');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-6 h-6 text-indigo-600" />
            Timetable Management
          </h1>
          <p className="text-sm text-slate-500">
            Configure class-wise weekly period schedules.
          </p>
        </div>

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
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Add Period Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-2 sm:grid-cols-7 gap-2"
      >
        <select
          value={dayOfWeek}
          onChange={(e) => setDayOfWeek(e.target.value)}
          className="px-2.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          required
          value={periodNumber}
          onChange={(e) => setPeriodNumber(e.target.value)}
          placeholder="Period #"
          className="px-2.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="time"
          required
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          className="px-2.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="time"
          required
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className="px-2.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <select
          required
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="px-2.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">Subject</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={teacherName}
          onChange={(e) => setTeacherName(e.target.value)}
          placeholder="Teacher (opt)"
          className="px-2.5 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {/* Weekly Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DAYS.map((day) => {
          const daySlots = slots.filter((s) => s.dayOfWeek === day);
          return (
            <div
              key={day}
              className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
                {day}
              </h3>
              {daySlots.length === 0 ? (
                <p className="text-xs text-slate-400">No periods scheduled</p>
              ) : (
                <div className="space-y-2">
                  {daySlots.map((slot) => (
                    <div
                      key={slot._id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">
                          P{slot.periodNumber}: {slot.subjectId?.name || 'Subject'}
                        </p>
                        <p className="text-slate-500">
                          {slot.startTime} - {slot.endTime}
                          {slot.teacherName ? ` • ${slot.teacherName}` : ''}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(slot._id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
