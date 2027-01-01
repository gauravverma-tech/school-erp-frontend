'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Building2, Plus, Trash2 } from 'lucide-react';

interface HostelRoom {
  _id: string;
  hostelName: string;
  hostelType: string;
  roomNumber: string;
  floor: string;
  capacity: number;
  monthlyFee: number;
  occupants: { _id: string; firstName: string; lastName: string }[];
  wardenName?: string;
  status: string;
}

export default function HostelPage() {
  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    hostelName: '',
    hostelType: 'BOYS',
    roomNumber: '',
    floor: 'Ground',
    capacity: '4',
    monthlyFee: '5000',
    wardenName: '',
  });

  const loadRooms = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ rooms: HostelRoom[] }>('/hostel');
      setRooms(res.rooms);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/hostel', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        capacity: Number(form.capacity),
        monthlyFee: Number(form.monthlyFee),
      }),
    });
    setShowAdd(false);
    setForm({ hostelName: '', hostelType: 'BOYS', roomNumber: '', floor: 'Ground', capacity: '4', monthlyFee: '5000', wardenName: '' });
    loadRooms();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/hostel/${id}`, { method: 'DELETE' });
    loadRooms();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hostel Management</h1>
          <p className="text-sm text-slate-500">Manage hostel blocks, rooms, bed capacity, and student allocations</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          <Plus className="h-4 w-4" /> Add Room
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">Loading hostel rooms...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => (
            <div key={r._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{r.hostelName} — Room {r.roomNumber}</h3>
                    <p className="text-xs text-slate-500">{r.hostelType} • {r.floor} Floor</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(r._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="text-sm text-slate-600 space-y-1">
                <p><span className="font-medium">Occupancy:</span> {r.occupants.length} / {r.capacity} beds</p>
                <p><span className="font-medium">Monthly Fee:</span> ₹{r.monthlyFee}</p>
                {r.wardenName && <p><span className="font-medium">Warden:</span> {r.wardenName}</p>}
              </div>
              <div className="pt-2 border-t flex justify-between items-center">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  r.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {r.status}
                </span>
              </div>
            </div>
          ))}
          {rooms.length === 0 && (
            <div className="col-span-full rounded-xl bg-white p-8 text-center text-slate-400 border">No hostel rooms configured yet.</div>
          )}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add Hostel Room</h2>
            <input required placeholder="Hostel Name (e.g. Tagore Bhawan)" value={form.hostelName} onChange={(e) => setForm({ ...form, hostelName: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.hostelType} onChange={(e) => setForm({ ...form, hostelType: e.target.value })} className="w-full rounded-lg border p-2 text-sm">
                <option value="BOYS">Boys</option>
                <option value="GIRLS">Girls</option>
                <option value="STAFF">Staff</option>
              </select>
              <input required placeholder="Room No. (101)" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" required placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input type="number" required placeholder="Monthly Fee (₹)" value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <input placeholder="Warden Name" value={form.wardenName} onChange={(e) => setForm({ ...form, wardenName: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Save Room</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
