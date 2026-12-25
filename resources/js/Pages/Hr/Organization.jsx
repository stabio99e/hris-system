import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

export default function Organization({ departments = [], positions = [] }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [activeTab, setActiveTab] = useState('departments');

    // Department state
    const [showModal, setShowModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    // Position state
    const [showPosModal, setShowPosModal] = useState(false);
    const [showPosImportModal, setShowPosImportModal] = useState(false);
    const [editingPosId, setEditingPosId] = useState(null);
    const [deletePosTarget, setDeletePosTarget] = useState(null);

    const { data, setData, post, put, processing, reset } = useForm({ code: '', name: '' });
    const importForm = useForm({ file: null });

    const posForm = useForm({ code: '', title: '', department_id: '' });
    const posImportForm = useForm({ file: null });

    // Department handlers
    const submit = (e) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: () => { reset(); setEditingId(null); setShowModal(false); } };
        editingId ? put(`/portal/hr/organization/${editingId}`, opts) : post('/portal/hr/organization', opts);
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/hr/organization/import', {
            forceFormData: true,
            preserveScroll: true,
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

    // Position handlers
    const submitPos = (e) => {
        e.preventDefault();
        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                posForm.reset();
                setEditingPosId(null);
                setShowPosModal(false);
            },
        };
        editingPosId
            ? posForm.put(`/portal/hr/organization/positions/${editingPosId}`, opts)
            : posForm.post('/portal/hr/organization/positions', opts);
    };

    const submitPosImport = (e) => {
        e.preventDefault();
        posImportForm.post('/portal/hr/organization/positions/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                posImportForm.reset();
                setShowPosImportModal(false);
            },
        });
    };

    const startCreatePos = () => {
        setEditingPosId(null);
        posForm.reset();
        posForm.setData({ code: '', title: '', department_id: '' });
        setShowPosModal(true);
    };

    const startEditPos = (pos) => {
        setEditingPosId(pos.id);
        posForm.setData({
            code: pos.code || '',
            title: pos.title || '',
            department_id: pos.department_id ? String(pos.department_id) : '',
        });
        setShowPosModal(true);
    };

    const confirmDestroyPos = () => {
        router.delete(`/portal/hr/organization/positions/${deletePosTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletePosTarget(null),
        });
    };

    return (
        <PortalLayout portal="hr" title="Organization Structure" subtitle="Kelola departemen, divisi, dan master jabatan / posisi karyawan">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            <ConfirmModal
                open={!!deleteTarget}
                title="Hapus Departemen"
                description={<>Departemen <strong>{deleteTarget?.name}</strong> akan dipindahkan ke Sampah (Trash) dan dapat dipulihkan kembali.</>}
                confirmLabel="Pindahkan ke Sampah"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDestroy}
            />

            <ConfirmModal
                open={!!deletePosTarget}
                title="Hapus Jabatan / Posisi"
                description={<>Jabatan <strong>{deletePosTarget?.title}</strong> akan dihapus dari daftar pilihan posisi karyawan.</>}
                confirmLabel="Hapus Jabatan"
                onClose={() => setDeletePosTarget(null)}
                onConfirm={confirmDestroyPos}
            />

            {/* Tab Switcher */}
            <div className="mb-5 inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                    type="button"
                    onClick={() => setActiveTab('departments')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                        activeTab === 'departments' ? 'bg-[#0E3A8F] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                    Departemen ({departments.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('positions')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                        activeTab === 'positions' ? 'bg-[#0E3A8F] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                    Jabatan / Posisi ({positions.length})
                </button>
            </div>

            {/* Modal CRUD Departemen */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingId ? 'Edit Departemen' : 'Tambah Departemen'}
                            </h3>
                            <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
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
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Departemen *</label>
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
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {editingId ? 'Update' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Departemen */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Departemen (CSV / Excel)</h3>
                            <button type="button" onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                                <span>Gunakan template standar (code, name)</span>
                                <a href="/portal/hr/organization/template" className="text-slate-900 font-semibold hover:underline">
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
                                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-800 file:font-semibold"
                                />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowImportModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={importForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {importForm.processing ? 'Mengimpor...' : 'Import Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal CRUD Jabatan / Posisi */}
            {showPosModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingPosId ? 'Edit Jabatan / Posisi' : 'Tambah Jabatan / Posisi'}
                            </h3>
                            <button type="button" onClick={() => setShowPosModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                        </div>
                        <form onSubmit={submitPos} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Kode Jabatan (Opsional)</label>
                                <input
                                    type="text"
                                    placeholder="MGR-FIN, STF-IT, HR-SPV"
                                    value={posForm.data.code}
                                    onChange={(e) => posForm.setData('code', e.target.value.toUpperCase())}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono uppercase"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Jabatan / Posisi *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Staff Finance / Branch Manager / Software Engineer"
                                    value={posForm.data.title}
                                    onChange={(e) => posForm.setData('title', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                                {posForm.errors.title && <p className="mt-1 text-[11px] text-rose-600">{posForm.errors.title}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Departemen (Opsional)</label>
                                <select
                                    value={posForm.data.department_id}
                                    onChange={(e) => posForm.setData('department_id', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                                >
                                    <option value="">— Semua / Umum —</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>{d.name} {d.code ? `(${d.code})` : ''}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowPosModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={posForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {editingPosId ? 'Update' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Jabatan */}
            {showPosImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Jabatan / Posisi (CSV)</h3>
                            <button type="button" onClick={() => setShowPosImportModal(false)} className="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                        </div>
                        <form onSubmit={submitPosImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                                <span>Format: code, title, department_code</span>
                                <a href="/portal/hr/organization/positions/template" className="text-slate-900 font-semibold hover:underline">
                                    Download Template
                                </a>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Pilih File CSV</label>
                                <input
                                    type="file"
                                    accept=".csv,.txt"
                                    required
                                    onChange={(e) => posImportForm.setData('file', e.target.files[0])}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-800 file:font-semibold"
                                />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowPosImportModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={posImportForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {posImportForm.processing ? 'Mengimpor...' : 'Import Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabel Departemen */}
            {activeTab === 'departments' && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800">Departemen ({departments.length})</span>
                        <div className="flex flex-wrap gap-2">
                            <a href="/portal/hr/organization/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">
                                Download Template
                            </a>
                            <button type="button" onClick={() => setShowImportModal(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">
                                Import Excel/CSV
                            </button>
                            <button type="button" onClick={startCreate} className="px-3 py-1.5 bg-[#0E3A8F] text-white text-xs font-medium rounded-lg hover:bg-[#0A2D73]">
                                + Tambah Departemen
                            </button>
                        </div>
                    </div>
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                            <tr><th className="px-4 py-3">Kode</th><th className="px-4 py-3">Nama Departemen</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {departments.length === 0 && <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">Belum ada departemen.</td></tr>}
                            {departments.map((d) => (
                                <tr key={d.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3 font-mono text-xs">{d.code || '-'}</td>
                                    <td className="px-4 py-3 font-medium">{d.name}</td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <button type="button" onClick={() => startEdit(d)} className="text-xs text-slate-700 font-medium hover:underline">Edit</button>
                                        <button type="button" onClick={() => setDeleteTarget(d)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Tabel Jabatan / Posisi */}
            {activeTab === 'positions' && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
                        <div>
                            <span className="text-sm font-semibold text-slate-800">Jabatan / Posisi ({positions.length})</span>
                            <p className="text-xs text-slate-500">Digunakan sebagai pilihan Jabatan pada form Employee Database.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <a href="/portal/hr/organization/positions/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">
                                Download Template
                            </a>
                            <button type="button" onClick={() => setShowPosImportModal(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">
                                Import Excel/CSV
                            </button>
                            <button type="button" onClick={startCreatePos} className="px-3 py-1.5 bg-[#0E3A8F] text-white text-xs font-medium rounded-lg hover:bg-[#0A2D73]">
                                + Tambah Jabatan
                            </button>
                        </div>
                    </div>
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                            <tr>
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Nama Jabatan / Posisi</th>
                                <th className="px-4 py-3">Departemen</th>
                                <th className="px-4 py-3 text-center">Karyawan</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {positions.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-4 py-8 text-center text-slate-400">
                                        Belum ada jabatan. Klik &ldquo;+ Tambah Jabatan&rdquo; atau import CSV.
                                    </td>
                                </tr>
                            )}
                            {positions.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3 font-mono text-xs">{p.code || '-'}</td>
                                    <td className="px-4 py-3 font-medium text-slate-900">{p.title}</td>
                                    <td className="px-4 py-3 text-xs text-slate-600">{p.department_name || 'Umum / Semua'}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="inline-flex px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold tabular-nums">
                                            {p.employees_count ?? 0}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <button type="button" onClick={() => startEditPos(p)} className="text-xs text-slate-700 font-medium hover:underline">Edit</button>
                                        <button type="button" onClick={() => setDeletePosTarget(p)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PortalLayout>
    );
}
