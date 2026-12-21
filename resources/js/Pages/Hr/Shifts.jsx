import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function Shifts({ shifts = [] }) {
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const { data, setData, post, put, processing, reset } = useForm({ name: '', start_time: '08:00', end_time: '17:00' });

    const submit = (e) => {
        e.preventDefault();
        const opts = { onSuccess: () => { reset(); setEditingId(null); setShowForm(false); } };
        editingId ? put(`/portal/hr/shifts/${editingId}`, opts) : post('/portal/hr/shifts', opts);
    };

    const startEdit = (s) => {
        setEditingId(s.id);
        setData({ name: s.name, start_time: s.start_time, end_time: s.end_time });
        setShowForm(true);
    };

    const destroy = (id) => {
        if (confirm('Hapus shift ini?')) router.delete(`/portal/hr/shifts/${id}`);
    };

    return (
        <PortalLayout portal="hr" title="Shift & Work Schedule" subtitle="Master jam kerja karyawan">
            {showForm && (
                <form onSubmit={submit} className="bg-white p-5 rounded-xl border border-slate-200 mb-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input type="text" required placeholder="Nama Shift (misal: Pagi)" value={data.name} onChange={(e) => setData('name', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    <input type="time" required value={data.start_time} onChange={(e) => setData('start_time', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    <input type="time" required value={data.end_time} onChange={(e) => setData('end_time', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    <div className="flex gap-2">
                        <button type="submit" disabled={processing} className="flex-1 bg-emerald-600 text-white rounded-lg px-4 py-2 text-sm font-semibold">{editingId ? 'Update' : 'Simpan'}</button>
                        <button type="button" onClick={() => setShowForm(false)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                    </div>
                </form>
            )}

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">Daftar Shift ({shifts.length})</span>
                    <button onClick={() => { setEditingId(null); reset(); setShowForm(true); }} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg">+ Tambah Shift</button>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr><th className="px-4 py-3">Nama Shift</th><th className="px-4 py-3">Jam Masuk</th><th className="px-4 py-3">Jam Pulang</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {shifts.length === 0 && <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400">Belum ada shift.</td></tr>}
                        {shifts.map((s) => (
                            <tr key={s.id}>
                                <td className="px-4 py-3 font-medium">{s.name}</td>
                                <td className="px-4 py-3">{s.start_time}</td>
                                <td className="px-4 py-3">{s.end_time}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => startEdit(s)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                    <button onClick={() => destroy(s.id)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
