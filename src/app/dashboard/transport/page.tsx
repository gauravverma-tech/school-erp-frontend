'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Bus, MapPin, Plus, Trash2 } from 'lucide-react';

interface TransportRoute {
  _id: string;
  routeName: string;
  routeCode: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  capacity: number;
  trackingStatus: 'NOT_STARTED' | 'ON_ROUTE' | 'DELAYED' | 'COMPLETED';
  currentStop: string;
  stops: { name: string; pickupTime: string; fare: number }[];
}

export default function TransportPage() {
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    routeName: '',
    routeCode: '',
    vehicleNumber: '',
    driverName: '',
    driverPhone: '',
    capacity: '40',
  });

  const loadRoutes = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ routes: TransportRoute[] }>('/transport');
      setRoutes(res.routes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoutes();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/transport', {
      method: 'POST',
      body: JSON.stringify({ ...form, capacity: Number(form.capacity) }),
    });
    setShowAdd(false);
    setForm({ routeName: '', routeCode: '', vehicleNumber: '', driverName: '', driverPhone: '', capacity: '40' });
    loadRoutes();
  };

  const updateTracking = async (id: string, trackingStatus: string, currentStop: string) => {
    await apiFetch(`/transport/${id}/tracking`, {
      method: 'PATCH',
      body: JSON.stringify({ trackingStatus, currentStop }),
    });
    loadRoutes();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/transport/${id}`, { method: 'DELETE' });
    loadRoutes();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transport & Bus Tracking</h1>
          <p className="text-sm text-slate-500">Manage school bus routes, vehicles, drivers, and live trip status</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          <Plus className="h-4 w-4" /> Add Route
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">Loading transport routes...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {routes.map((r) => (
            <div key={r._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                    <Bus className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{r.routeName}</h3>
                    <p className="text-xs text-slate-500">{r.routeCode} • {r.vehicleNumber}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(r._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="text-sm text-slate-600 space-y-1">
                <p><span className="font-medium">Driver:</span> {r.driverName} ({r.driverPhone})</p>
                <p><span className="font-medium">Capacity:</span> {r.capacity} seats</p>
                <p className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-indigo-500" /> <span className="font-medium">Current:</span> {r.currentStop}</p>
              </div>

              <div className="pt-2 border-t flex items-center justify-between gap-2">
                <select
                  value={r.trackingStatus}
                  onChange={(e) => updateTracking(r._id, e.target.value, r.currentStop)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium bg-slate-50"
                >
                  <option value="NOT_STARTED">Not Started</option>
                  <option value="ON_ROUTE">On Route</option>
                  <option value="DELAYED">Delayed</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  r.trackingStatus === 'ON_ROUTE' ? 'bg-emerald-100 text-emerald-700' :
                  r.trackingStatus === 'DELAYED' ? 'bg-rose-100 text-rose-700' :
                  'bg-slate-100 text-slate-700'
                }`}>
                  {r.trackingStatus.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
          {routes.length === 0 && (
            <div className="col-span-full rounded-xl bg-white p-8 text-center text-slate-400 border">No transport routes configured yet.</div>
          )}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add Transport Route</h2>
            <input required placeholder="Route Name (e.g. North City Express)" value={form.routeName} onChange={(e) => setForm({ ...form, routeName: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Route Code (R-01)" value={form.routeCode} onChange={(e) => setForm({ ...form, routeCode: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input required placeholder="Vehicle No." value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Driver Name" value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input required placeholder="Driver Phone" value={form.driverPhone} onChange={(e) => setForm({ ...form, driverPhone: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <input type="number" required placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Save Route</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
