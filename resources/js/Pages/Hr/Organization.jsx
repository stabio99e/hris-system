import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

export default function Organization({ departments = [] }) {
    const [showModal, setShowModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const { data, setData, post, put, processing, reset } = useForm({ code: '', name: '' });
    const importForm = useForm({ file: null });

    const submit = (e) => {
        e.preventDefault();
        const opts = { onSuccess: () => { reset(); setEditingId(null); setShowModal(false); } };
        editingId ? put(`/portal/hr/organization/${editingId}`, opts) : post('/portal/hr/organization', opts);
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/hr/organization/import', {
            forceFormData: true,
            onSuccess: () => {
                importForm.reset();
                setShowImportModal(false);
            },
        });
    };

    const startCreate = () => {
        setEditingId(null);
        reset();
        setShowModal(true);
    };

    const startEdit = (dept) => {
        setEditingId(dept.id);
        setData({ code: dept.code || '', name: dept.name });
        setShowModal(true);
    };

    const confirmDestroy = () => {
        router.delete(`/portal/hr/organization/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <PortalLayout portal="hr" title="Organization Structure" subtitle="Kelola departemen & divisi">
            <ConfirmModal
                open={!!deleteTarget}
                title="Hapus Departemen"
                description={<>Departemen <strong>{deleteTarget?.name}</strong> akan dipindahkan ke Sampah (Trash) dan dapat dipulihkan kembali.</>}
                confirmLabel="Pindahkan ke Sampah"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDestroy}
            />

            {/* Modal CRUD */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingId ? 'Edit Departemen' : 'Tambah Departemen'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                        </div>
                        <form onSubmit={submit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Kode Departemen</label>
                                <input
                                    type="text"
                                    placeholder="IT, HR, FIN"
                                    value={data.code}
                                    onChange={(e) => setData('code', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono uppercase"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Departemen</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Information Technology"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
                                    {editingId ? 'Update' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Excel/CSV */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Departemen (CSV / Excel)</h3>
                            <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                                <span>Gunakan template standar (`code, name`)</span>
                                <a href="/portal/hr/organization/template" className="text-emerald-600 font-semibold hover:underline">
                                    Download Template
                                </a>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Pilih File CSV</label>
                                <input
                                    type="file"
                                    accept=".csv,.txt"
                                    required
                                    onChange={(e) => importForm.setData('file', e.target.files[0])}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold"
                                />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowImportModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={importForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
                                    {importForm.processing ? 'Mengimpor...' : 'Import Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
                    <span className="text-sm font-medium text-slate-700">Departemen ({departments.length})</span>
                    <div className="flex gap-2">
                        <a href="/portal/hr/organization/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">
                            Download Template
                        </a>
                        <button onClick={() => setShowImportModal(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">
                            Import Excel/CSV
                        </button>
                        <button onClick={startCreate} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700">
                            + Tambah Departemen
                        </button>
                    </div>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr><th className="px-4 py-3">Kode</th><th className="px-4 py-3">Nama Departemen</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {departments.length === 0 && <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">Belum ada departemen.</td></tr>}
                        {departments.map((d) => (
                            <tr key={d.id}>
                                <td className="px-4 py-3 font-mono text-xs">{d.code || '-'}</td>
                                <td className="px-4 py-3 font-medium">{d.name}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => startEdit(d)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                    <button onClick={() => setDeleteTarget(d)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
