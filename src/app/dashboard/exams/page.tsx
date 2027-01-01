'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { FileSpreadsheet, Plus, Save, Trash2 } from 'lucide-react';

interface ClassSection {
  _id: string;
  className: string;
  section: string;
}

interface Subject {
  _id: string;
  name: string;
}

interface ExamItem {
  _id: string;
  name: string;
  examDate: string;
  maxMarks: number;
  classSectionId?: ClassSection;
  subjectId?: Subject;
}

interface MarkRecord {
  studentId: string;
  admissionNumber: string;
  name: string;
  marksObtained: number | string;
}

export default function ExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Create form
  const [name, setName] = useState('');
  const [classSectionId, setClassSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [examDate, setExamDate] = useState('');

  useEffect(() => {
    setExamDate(new Date().toISOString().slice(0, 10));
  }, []);
  const [maxMarks, setMaxMarks] = useState('100');

  const loadExams = async () => {
    try {
      const res = await apiFetch<{ exams: ExamItem[] }>('/exams');
      setExams(res.exams);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load exams');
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
    loadExams();
  }, []);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/exams', {
        method: 'POST',
        body: JSON.stringify({
          name,
          classSectionId,
          subjectId,
          examDate,
          maxMarks: Number(maxMarks) || 100,
        }),
      });
      setName('');
      await loadExams();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create exam');
    }
  };

  const handleSelectExam = async (exam: ExamItem) => {
    setSelectedExam(exam);
    setMessage('');
    setError('');
    try {
      const res = await apiFetch<{ records: MarkRecord[] }>(`/exams/${exam._id}/marks`);
      setMarks(res.records);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load marks');
    }
  };

  const handleSaveMarks = async () => {
    if (!selectedExam) return;
    setMessage('');
    setError('');
    try {
      const res = await apiFetch<{ message: string }>(`/exams/${selectedExam._id}/marks`, {
        method: 'POST',
        body: JSON.stringify({ records: marks }),
      });
      setMessage(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save marks');
    }
  };

  const handleDeleteExam = async (id: string) => {
    try {
      await apiFetch(`/exams/${id}`, { method: 'DELETE' });
      setExams((prev) => prev.filter((e) => e._id !== id));
      if (selectedExam?._id === id) setSelectedExam(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete exam');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="w-6 h-6 text-indigo-600" />
          Examinations &amp; Marks
        </h1>
        <p className="text-sm text-slate-500">
          Schedule examinations and enter student marks.
        </p>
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

      {/* Create Exam Form */}
      <form
        onSubmit={handleCreateExam}
        className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-2 sm:grid-cols-6 gap-2"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Exam Name (e.g. Unit Test 1)"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <select
          required
          value={classSectionId}
          onChange={(e) => setClassSectionId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">Class</option>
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
          <option value="">Subject</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          required
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="number"
          value={maxMarks}
          onChange={(e) => setMaxMarks(e.target.value)}
          placeholder="Max Marks"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Create
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Exam List */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Scheduled Exams ({exams.length})
          </h2>
          {exams.length === 0 ? (
            <p className="text-sm text-slate-400">No exams created yet.</p>
          ) : (
            <div className="space-y-2">
              {exams.map((ex) => (
                <div
                  key={ex._id}
                  onClick={() => handleSelectExam(ex)}
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition ${
                    selectedExam?._id === ex._id
                      ? 'bg-indigo-50 border-indigo-300'
                      : 'bg-slate-50 border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {ex.name} — {ex.subjectId?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ex.classSectionId?.className} - {ex.classSectionId?.section} •{' '}
                      {new Date(ex.examDate).toLocaleDateString('en-IN')} • Max:{' '}
                      {ex.maxMarks}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteExam(ex._id);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Marks Entry */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {selectedExam ? `Marks: ${selectedExam.name}` : 'Select an Exam'}
            </h2>
            {selectedExam && marks.length > 0 && (
              <button
                onClick={handleSaveMarks}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
              >
                <Save className="w-3.5 h-3.5" /> Save Marks
              </button>
            )}
          </div>

          {!selectedExam ? (
            <p className="text-sm text-slate-400">
              Click any exam on the left to enter student marks.
            </p>
          ) : marks.length === 0 ? (
            <p className="text-sm text-slate-400">No active students in this class.</p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
              {marks.map((m) => (
                <div
                  key={m.studentId}
                  className="flex items-center justify-between px-3 py-2 text-sm"
                >
                  <div>
                    <span className="font-medium text-slate-800">{m.name}</span>
                    <span className="ml-2 text-xs text-slate-400">
                      {m.admissionNumber}
                    </span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={selectedExam.maxMarks}
                    value={m.marksObtained}
                    onChange={(e) =>
                      setMarks((prev) =>
                        prev.map((item) =>
                          item.studentId === m.studentId
                            ? { ...item, marksObtained: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder={`/ ${selectedExam.maxMarks}`}
                    className="w-24 px-2.5 py-1 rounded-md border border-slate-300 text-sm text-right"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
