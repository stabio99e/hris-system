import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function LeavePolicies({ leaveTypes = [] }) {
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const { data, setData, post, put, processing, reset } = useForm({ code: '', name: '', max_days_per_year: 12 });

    const submit = (e) => {
        e.preventDefault();
        const opts = { onSuccess: () => { reset(); setEditingId(null); setShowForm(false); } };
        editingId ? put(`/portal/hr/leave-policies/${editingId}`, opts) : post('/portal/hr/leave-policies', opts);
    };

    const startEdit = (lt) => {
        setEditingId(lt.id);
        setData({ code: lt.code, name: lt.name, max_days_per_year: lt.max_days_per_year });
        setShowForm(true);
    };

    const destroy = (id) => {
        if (confirm('Hapus jenis cuti ini?')) router.delete(`/portal/hr/leave-policies/${id}`);
    };

    return (
        <PortalLayout portal="hr" title="Leave Policy" subtitle="Kelola jenis cuti dan kuota tahunan">
            {showForm && (
                <form onSubmit={submit} className="bg-white p-5 rounded-xl border border-slate-200 mb-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input type="text" required placeholder="Kode (misal: ANNUAL)" value={data.code} onChange={(e) => setData('code', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    <input type="text" required placeholder="Nama Cuti (misal: Cuti Tahunan)" value={data.name} onChange={(e) => setData('name', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    <input type="number" required min="1" placeholder="Kuota / Tahun" value={data.max_days_per_year} onChange={(e) => setData('max_days_per_year', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    <div className="flex gap-2">
                        <button type="submit" disabled={processing} className="flex-1 bg-emerald-600 text-white rounded-lg px-4 py-2 text-sm font-semibold">{editingId ? 'Update' : 'Simpan'}</button>
                        <button type="button" onClick={() => setShowForm(false)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                    </div>
                </form>
            )}

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">Jenis Cuti ({leaveTypes.length})</span>
                    <button onClick={() => { setEditingId(null); reset(); setShowForm(true); }} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg">+ Tambah Jenis Cuti</button>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr><th className="px-4 py-3">Kode</th><th className="px-4 py-3">Nama Cuti</th><th className="px-4 py-3">Kuota/Tahun</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {leaveTypes.length === 0 && <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400">Belum ada kebijakan cuti.</td></tr>}
                        {leaveTypes.map((lt) => (
                            <tr key={lt.id}>
                                <td className="px-4 py-3 font-mono text-xs">{lt.code}</td>
                                <td className="px-4 py-3 font-medium">{lt.name}</td>
                                <td className="px-4 py-3">{lt.max_days_per_year} hari</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => startEdit(lt)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                    <button onClick={() => destroy(lt.id)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
