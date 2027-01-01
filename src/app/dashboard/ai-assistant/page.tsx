'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Send, Sparkles } from 'lucide-react';

interface Paper {
  header: string;
  meta: string;
  sections: Array<{ title: string; questions: string[] }>;
}

const QUICK_QUESTIONS = [
  'How many students are absent today?',
  'What is the pending fee amount?',
  'How many admission enquiries are active?',
];

export default function AiAssistantPage() {
  const [tab, setTab] = useState<'admin' | 'teacher'>('admin');

  // Admin AI
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [asking, setAsking] = useState(false);

  // Teacher AI
  const [className, setClassName] = useState('Class 10');
  const [subject, setSubject] = useState('Science');
  const [chapter, setChapter] = useState('Nutrition in Plants');
  const [difficulty, setDifficulty] = useState('Medium');
  const [totalMarks, setTotalMarks] = useState('40');
  const [paper, setPaper] = useState<Paper | null>(null);

  const handleAsk = async (qText: string) => {
    if (!qText.trim()) return;
    setAsking(true);
    try {
      const res = await apiFetch<{ answer: string }>('/ai/ask-admin', {
        method: 'POST',
        body: JSON.stringify({ question: qText }),
      });
      setAnswer(res.answer);
    } finally {
      setAsking(false);
    }
  };

  const handleGeneratePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ paper: Paper }>('/ai/generate-paper', {
      method: 'POST',
      body: JSON.stringify({
        className,
        subject,
        chapter,
        difficulty,
        totalMarks: Number(totalMarks) || 40,
      }),
    });
    setPaper(res.paper);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-600" />
          AI School Assistant
        </h1>
        <p className="text-sm text-slate-500">
          Natural-language school insights for Principals &amp; question paper generator for Teachers.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab('admin')}
          className={`px-4 py-2 rounded-lg text-sm font-medium border ${
            tab === 'admin'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-700 border-slate-200'
          }`}
        >
          Principal AI Query
        </button>
        <button
          onClick={() => setTab('teacher')}
          className={`px-4 py-2 rounded-lg text-sm font-medium border ${
            tab === 'teacher'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-700 border-slate-200'
          }`}
        >
          Teacher Question Paper Generator
        </button>
      </div>

      {tab === 'admin' ? (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => {
                  setQuestion(q);
                  handleAsk(q);
                }}
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs text-slate-700"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(question);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything about attendance, fees, or admissions..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              disabled={asking}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
            >
              <Send className="w-4 h-4" /> Ask
            </button>
          </form>

          {answer && (
            <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-200 text-sm text-slate-800">
              {answer}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <form onSubmit={handleGeneratePaper} className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Class"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="Chapter"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <button
              type="submit"
              className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
            >
              Generate
            </button>
          </form>

          {paper && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
              <div>
                <h3 className="font-bold text-slate-900">{paper.header}</h3>
                <p className="text-xs text-slate-500">{paper.meta}</p>
              </div>
              {paper.sections.map((sec) => (
                <div key={sec.title} className="space-y-1">
                  <p className="text-sm font-semibold text-slate-800">{sec.title}</p>
                  {sec.questions.map((q) => (
                    <p key={q} className="text-sm text-slate-700 pl-2">
                      {q}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
