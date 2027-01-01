'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { BookOpen, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';

interface Book {
  _id: string;
  title: string;
  author: string;
  isbn?: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation?: string;
}

interface Issue {
  _id: string;
  bookId: { _id: string; title: string; author: string } | null;
  borrowerName: string;
  borrowerType: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  fineAmount: number;
  status: 'ISSUED' | 'RETURNED' | 'OVERDUE';
}

export default function LibraryPage() {
  const [tab, setTab] = useState<'books' | 'issues'>('books');
  const [books, setBooks] = useState<Book[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddBook, setShowAddBook] = useState(false);
  const [showIssue, setShowIssue] = useState(false);

  const [bookForm, setBookForm] = useState({ title: '', author: '', isbn: '', category: 'General', totalCopies: '5', shelfLocation: '' });
  const [issueForm, setIssueForm] = useState({ bookId: '', borrowerName: '', borrowerType: 'STUDENT', dueDate: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [bRes, iRes] = await Promise.all([
        apiFetch<{ books: Book[] }>(`/library/books?search=${encodeURIComponent(search)}`),
        apiFetch<{ issues: Issue[] }>('/library/issues'),
      ]);
      setBooks(bRes.books);
      setIssues(iRes.issues);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/library/books', {
      method: 'POST',
      body: JSON.stringify({ ...bookForm, totalCopies: Number(bookForm.totalCopies) }),
    });
    setShowAddBook(false);
    setBookForm({ title: '', author: '', isbn: '', category: 'General', totalCopies: '5', shelfLocation: '' });
    loadData();
  };

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/library/issues', { method: 'POST', body: JSON.stringify(issueForm) });
    setShowIssue(false);
    setIssueForm({ bookId: '', borrowerName: '', borrowerType: 'STUDENT', dueDate: '' });
    loadData();
  };

  const handleReturn = async (id: string) => {
    await apiFetch(`/library/issues/${id}/return`, { method: 'PATCH', body: JSON.stringify({}) });
    loadData();
  };

  const handleDeleteBook = async (id: string) => {
    await apiFetch(`/library/books/${id}`, { method: 'DELETE' });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Library Management</h1>
          <p className="text-sm text-slate-500">Manage book catalog, issue/return logs, and overdue fines</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowIssue(true)} className="flex items-center gap-2 rounded-lg border border-indigo-600 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50">
            <BookOpen className="h-4 w-4" /> Issue Book
          </button>
          <button onClick={() => setShowAddBook(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            <Plus className="h-4 w-4" /> Add Book
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <button onClick={() => setTab('books')} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'books' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border'}`}>
            Books Catalog ({books.length})
          </button>
          <button onClick={() => setTab('issues')} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'issues' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border'}`}>
            Issued & Returns ({issues.length})
          </button>
        </div>
        {tab === 'books' && (
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search title, author, ISBN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 pl-9 pr-4 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">Loading library data...</div>
      ) : tab === 'books' ? (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Author</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">ISBN</th>
                <th className="px-4 py-3 font-semibold">Availability</th>
                <th className="px-4 py-3 font-semibold">Shelf</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {books.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{b.title}</td>
                  <td className="px-4 py-3 text-slate-600">{b.author}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">{b.category}</span></td>
                  <td className="px-4 py-3 text-slate-500">{b.isbn || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${b.availableCopies > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {b.availableCopies} / {b.totalCopies}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{b.shelfLocation || '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDeleteBook(b._id)} className="text-rose-600 hover:text-rose-800"><Trash2 className="h-4 w-4 inline" /></button>
                  </td>
                </tr>
              ))}
              {books.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No books found.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Book</th>
                <th className="px-4 py-3 font-semibold">Borrower</th>
                <th className="px-4 py-3 font-semibold">Issue Date</th>
                <th className="px-4 py-3 font-semibold">Due Date</th>
                <th className="px-4 py-3 font-semibold">Fine</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issues.map((i) => (
                <tr key={i._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{i.bookId?.title || 'Unknown Book'}</td>
                  <td className="px-4 py-3 text-slate-600">{i.borrowerName} ({i.borrowerType})</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(i.issueDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(i.dueDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">₹{i.fineAmount}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${i.status === 'RETURNED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {i.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {i.status !== 'RETURNED' && (
                      <button onClick={() => handleReturn(i._id)} className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-100">
                        <RotateCcw className="h-3 w-3" /> Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {issues.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No issue records yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showAddBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddBook} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add New Book</h2>
            <input required placeholder="Book Title" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <input required placeholder="Author" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="ISBN" value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input placeholder="Category" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min="1" required placeholder="Total Copies" value={bookForm.totalCopies} onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input placeholder="Shelf Location" value={bookForm.shelfLocation} onChange={(e) => setBookForm({ ...bookForm, shelfLocation: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddBook(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Save Book</button>
            </div>
          </form>
        </div>
      )}

      {showIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleIssueBook} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Issue Book</h2>
            <select required value={issueForm.bookId} onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })} className="w-full rounded-lg border p-2 text-sm">
              <option value="">Select Book</option>
              {books.filter((b) => b.availableCopies > 0).map((b) => (
                <option key={b._id} value={b._id}>{b.title} ({b.availableCopies} avail)</option>
              ))}
            </select>
            <input required placeholder="Borrower Name" value={issueForm.borrowerName} onChange={(e) => setIssueForm({ ...issueForm, borrowerName: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <select value={issueForm.borrowerType} onChange={(e) => setIssueForm({ ...issueForm, borrowerType: e.target.value })} className="w-full rounded-lg border p-2 text-sm">
              <option value="STUDENT">Student</option>
              <option value="STAFF">Staff</option>
            </select>
            <input type="date" required value={issueForm.dueDate} onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowIssue(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Issue</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
