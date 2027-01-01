'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { MessageSquare, Plus, Trash2 } from 'lucide-react';

interface NoticeItem {
  _id: string;
  title: string;
  content: string;
  audience: string;
  priority: string;
  createdAt: string;
  publishedBy?: { name: string; role: string };
}

export default function CommunicationPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState('ALL');
  const [priority, setPriority] = useState('NORMAL');

  const loadNotices = async () => {
    try {
      setLoading(true);
      const res = await apiFetch<{ notices: NoticeItem[] }>('/notices');
      setNotices(res.notices);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/notices', {
        method: 'POST',
        body: JSON.stringify({ title, content, audience, priority }),
      });
      setTitle('');
      setContent('');
      await loadNotices();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to publish notice');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/notices/${id}`, { method: 'DELETE' });
      setNotices((prev) => prev.filter((n) => n._id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete notice');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-indigo-600" />
          Communication &amp; Notice Board
        </h1>
        <p className="text-sm text-slate-500">
          Publish school circulars, holiday notices, and announcements.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Publish Notice Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-lg border border-slate-200 p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Notice Title (e.g. Winter Vacation)"
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="ALL">All</option>
            <option value="PARENTS">Parents Only</option>
            <option value="STUDENTS">Students Only</option>
            <option value="TEACHERS">Teachers Only</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="NORMAL">Normal</option>
            <option value="IMPORTANT">Important</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>

        <textarea
          rows={3}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your announcement or circular..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Publish Notice
          </button>
        </div>
      </form>

      {/* Notices List */}
      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {loading ? (
          <p className="p-4 text-sm text-slate-400">Loading notices...</p>
        ) : notices.length === 0 ? (
          <p className="p-4 text-sm text-slate-400">No notices published yet.</p>
        ) : (
          notices.map((n) => (
            <div key={n._id} className="p-4 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-indigo-600">{n.audience}</span>
                  <span className="text-slate-400">•</span>
                  <span
                    className={
                      n.priority === 'URGENT'
                        ? 'text-rose-600 font-semibold'
                        : n.priority === 'IMPORTANT'
                        ? 'text-amber-600 font-semibold'
                        : 'text-slate-500'
                    }
                  >
                    {n.priority}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-400">
                    {new Date(n.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mt-1">{n.title}</h3>
                <p className="text-sm text-slate-600 mt-0.5">{n.content}</p>
              </div>
              <button
                onClick={() => handleDelete(n._id)}
                className="p-1 text-slate-400 hover:text-rose-600"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
