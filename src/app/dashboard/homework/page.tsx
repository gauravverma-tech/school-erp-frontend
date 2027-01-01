'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { BookOpen, Plus, Trash2, X } from 'lucide-react';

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

interface HomeworkItem {
  _id: string;
  title: string;
  description?: string;
  dueDate: string;
  classSectionId?: ClassSection;
  subjectId?: Subject;
}

export default function HomeworkPage() {
  const [homework, setHomework] = useState<HomeworkItem[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filterClass, setFilterClass] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form
  const [classSectionId, setClassSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    setDueDate(new Date().toISOString().slice(0, 10));
  }, []);

  const loadHomework = async () => {
    try {
      setLoading(true);
      const q = filterClass ? `?classSectionId=${filterClass}` : '';
      const res = await apiFetch<{ homework: HomeworkItem[] }>(`/homework${q}`);
      setHomework(res.homework);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load homework');
    } finally {
      setLoading(false);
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
    loadHomework();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterClass]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/homework', {
        method: 'POST',
        body: JSON.stringify({
          classSectionId,
          subjectId,
          title,
          description,
          dueDate,
        }),
      });
      setShowModal(false);
      setTitle('');
      setDescription('');
      await loadHomework();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to assign homework');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/homework/${id}`, { method: 'DELETE' });
      setHomework((prev) => prev.filter((h) => h._id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete homework');
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            Homework &amp; Assignments
          </h1>
          <p className="text-sm text-slate-500">
            Assign and track class-wise homework and deadlines.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Assign Homework
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div>
        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        >
          <option value="">All Classes</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              {c.className} - {c.section}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <p className="text-sm text-slate-400">Loading homework...</p>
        ) : homework.length === 0 ? (
          <p className="text-sm text-slate-400">No homework assigned yet.</p>
        ) : (
          homework.map((h) => (
            <div
              key={h._id}
              className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-indigo-600">
                    {h.classSectionId
                      ? `${h.classSectionId.className} - ${h.classSectionId.section}`
                      : 'Class'}{' '}
                    • {h.subjectId?.name || 'Subject'}
                  </span>
                  <h3 className="text-base font-semibold text-slate-900 mt-1">
                    {h.title}
                  </h3>
                  {h.description && (
                    <p className="text-sm text-slate-600 mt-1">{h.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(h._id)}
                  className="p-1 text-slate-400 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                Due: {new Date(h.dueDate).toLocaleDateString('en-IN')}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Assign Homework</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  required
                  value={classSectionId}
                  onChange={(e) => setClassSectionId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Select Class</option>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.className} - {c.section}
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Select Subject</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Homework Title (e.g. Chapter 3 Exercises)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />

              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Instructions / details..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
                >
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
