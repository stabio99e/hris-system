import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

export default function Recruitment({ jobs = [] }) {
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const { data, setData, post, put, processing, reset } = useForm({
        title: '',
        employment_type: 'full_time',
        status: 'open',
    });

    const submit = (e) => {
        e.preventDefault();
        const opts = { onSuccess: () => { reset(); setEditingId(null); setShowForm(false); } };
        editingId ? put(`/portal/hr/recruitment/${editingId}`, opts) : post('/portal/hr/recruitment', opts);
    };

    const startEdit = (job) => {
        setEditingId(job.id);
        setData({ title: job.title, employment_type: job.employment_type, status: job.status });
        setShowForm(true);
    };

    const confirmDestroy = () => {
        router.delete(`/portal/hr/recruitment/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <PortalLayout portal="hr" title="Recruitment" subtitle="Kelola lowongan pekerjaan">
            <ConfirmModal
                open={!!deleteTarget}
                title="Hapus Lowongan"
                description={<>Lowongan <strong>{deleteTarget?.title}</strong> akan dipindahkan ke Sampah (Trash).</>}
                confirmLabel="Pindahkan ke Sampah"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDestroy}
            />
            {showForm && (
                <form onSubmit={submit} className="bg-white p-5 rounded-xl border border-slate-200 mb-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input type="text" required placeholder="Judul Posisi" value={data.title} onChange={(e) => setData('title', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                    <select value={data.employment_type} onChange={(e) => setData('employment_type', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                        <option value="full_time">Full Time</option>
                        <option value="part_time">Part Time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                        <option value="freelance">Freelance</option>
                    </select>
                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                        <option value="draft">Draft</option>
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                    </select>
                    <div className="flex gap-2">
                        <button type="submit" disabled={processing} className="flex-1 bg-emerald-600 text-white rounded-lg px-4 py-2 text-sm font-semibold">{editingId ? 'Update' : 'Simpan'}</button>
                        <button type="button" onClick={() => setShowForm(false)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                    </div>
                </form>
            )}

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">Lowongan ({jobs.length})</span>
                    <button onClick={() => { setEditingId(null); reset(); setShowForm(true); }} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg">+ Buat Lowongan</button>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr><th className="px-4 py-3">Posisi</th><th className="px-4 py-3">Tipe</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {jobs.length === 0 && <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400">Belum ada lowongan.</td></tr>}
                        {jobs.map((j) => (
                            <tr key={j.id}>
                                <td className="px-4 py-3 font-medium">{j.title}</td>
                                <td className="px-4 py-3 capitalize">{j.employment_type}</td>
                                <td className="px-4 py-3 capitalize">{j.status}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => startEdit(j)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                    <button onClick={() => setDeleteTarget(j)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
