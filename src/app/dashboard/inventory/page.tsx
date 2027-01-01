'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { AlertTriangle, Package, Plus, Trash2 } from 'lucide-react';

interface InventoryItem {
  _id: string;
  name: string;
  sku?: string;
  category: string;
  quantity: number;
  unit: string;
  minStockLevel: number;
  unitCost: number;
  location: string;
  condition: string;
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'FURNITURE',
    quantity: '10',
    unit: 'pcs',
    minStockLevel: '5',
    unitCost: '0',
    location: 'Main Store',
  });

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: InventoryItem[] }>('/inventory');
      setItems(res.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/inventory', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        quantity: Number(form.quantity),
        minStockLevel: Number(form.minStockLevel),
        unitCost: Number(form.unitCost),
      }),
    });
    setShowAdd(false);
    setForm({ name: '', sku: '', category: 'FURNITURE', quantity: '10', unit: 'pcs', minStockLevel: '5', unitCost: '0', location: 'Main Store' });
    loadItems();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/inventory/${id}`, { method: 'DELETE' });
    loadItems();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory & Assets</h1>
          <p className="text-sm text-slate-500">Track school furniture, lab equipment, IT assets, and stock levels</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">Loading inventory...</div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Unit Cost</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Condition</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const lowStock = item.quantity <= item.minStockLevel;
                return (
                  <tr key={item._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900 flex items-center gap-2">
                      <Package className="h-4 w-4 text-slate-400" />
                      {item.name}
                    </td>
                    <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium">{item.category}</span></td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 font-semibold ${lowStock ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {lowStock && <AlertTriangle className="h-3.5 w-3.5" />}
                        {item.quantity} {item.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">₹{item.unitCost}</td>
                    <td className="px-4 py-3 text-slate-500">{item.location}</td>
                    <td className="px-4 py-3 text-slate-600">{item.condition}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleDelete(item._id)} className="text-rose-600 hover:text-rose-800"><Trash2 className="h-4 w-4 inline" /></button>
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No inventory items yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add Inventory Item</h2>
            <input required placeholder="Item Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border p-2 text-sm">
                <option value="FURNITURE">Furniture</option>
                <option value="LAB_EQUIPMENT">Lab Equipment</option>
                <option value="IT_ASSET">IT Asset</option>
                <option value="SPORTS">Sports</option>
                <option value="STATIONERY">Stationery</option>
                <option value="OTHER">Other</option>
              </select>
              <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input type="number" required placeholder="Qty" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input placeholder="Unit (pcs)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
              <input type="number" placeholder="Cost (₹)" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} className="w-full rounded-lg border p-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Save Item</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
