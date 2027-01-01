'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Plus, Trash2, UserPlus } from 'lucide-react';

interface Enquiry {
  _id: string;
  studentName: string;
  parentName: string;
  phone: string;
  appliedClass: string;
  source: string;
  status: 'NEW' | 'CONTACTED' | 'VISIT_SCHEDULED' | 'APPROVED' | 'REJECTED';
}

export default function AdmissionsPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [appliedClass, setAppliedClass] = useState('');
  const [source, setSource] = useState('WALK_IN');

  const loadEnquiries = async () => {
    try {
      setLoading(true);
      const res = await apiFetch<{ enquiries: Enquiry[] }>('/admissions');
      setEnquiries(res.enquiries);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/admissions', {
        method: 'POST',
        body: JSON.stringify({ studentName, parentName, phone, appliedClass, source }),
      });
      setStudentName('');
      setParentName('');
      setPhone('');
      setAppliedClass('');
      await loadEnquiries();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add enquiry');
    }
  };

  const handleStatusChange = async (id: string, status: Enquiry['status']) => {
    try {
      await apiFetch(`/admissions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setEnquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/admissions/${id}`, { method: 'DELETE' });
      setEnquiries((prev) => prev.filter((item) => item._id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete enquiry');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <UserPlus className="w-6 h-6 text-indigo-600" />
          Admission &amp; Enquiry CRM
        </h1>
        <p className="text-sm text-slate-500">
          Track admission leads, school visits, and approvals.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Add Enquiry Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-lg border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-6 gap-2"
      >
        <input
          type="text"
          required
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Student Name"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="text"
          required
          value={parentName}
          onChange={(e) => setParentName(e.target.value)}
          placeholder="Parent Name"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <input
          type="text"
          required
          value={appliedClass}
          onChange={(e) => setAppliedClass(e.target.value)}
          placeholder="Class (e.g. Class 1)"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="WALK_IN">Walk-in</option>
          <option value="WEBSITE">Website</option>
          <option value="REFERRAL">Referral</option>
          <option value="SOCIAL">Social Media</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Lead
        </button>
      </form>

      {/* Enquiries Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Parent</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Stage</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  Loading enquiries...
                </td>
              </tr>
            ) : enquiries.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  No admission enquiries yet.
                </td>
              </tr>
            ) : (
              enquiries.map((enq) => (
                <tr key={enq._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {enq.studentName}
                  </td>
                  <td className="px-4 py-3">{enq.parentName}</td>
                  <td className="px-4 py-3">{enq.phone}</td>
                  <td className="px-4 py-3">{enq.appliedClass}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{enq.source}</td>
                  <td className="px-4 py-3">
                    <select
                      value={enq.status}
                      onChange={(e) =>
                        handleStatusChange(enq._id, e.target.value as Enquiry['status'])
                      }
                      className="px-2 py-1 rounded border border-slate-300 text-xs bg-white"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="VISIT_SCHEDULED">VISIT_SCHEDULED</option>
                      <option value="APPROVED">APPROVED</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(enq._id)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
