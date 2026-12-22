import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

export default function LeavePolicies({ leaveTypes = [], leaveBalances = { data: [], links: [] } }) {
    const { flash = {} } = usePage().props;
    const balanceRows = leaveBalances.data || [];
    const [showModal, setShowModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const { data, setData, post, put, processing, reset } = useForm({
        code: '',
        name: '',
        max_days_per_year: 12,
        is_paid: true,
        requires_attachment: false,
    });
    const importForm = useForm({ file: null });

    const submit = (e) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: () => { reset(); setEditingId(null); setShowModal(false); } };
        editingId ? put(`/portal/hr/leave-policies/${editingId}`, opts) : post('/portal/hr/leave-policies', opts);
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/hr/leave-policies/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { importForm.reset(); setShowImportModal(false); },
        });
    };

    const generateBalances = () => {
        router.post('/portal/hr/leave-policies/generate-balances', {}, { preserveScroll: true });
    };

    const startEdit = (lt) => {
        setEditingId(lt.id);
        setData({
            code: lt.code,
            name: lt.name,
            max_days_per_year: lt.max_days_per_year,
            is_paid: !!lt.is_paid,
            requires_attachment: !!lt.requires_attachment,
        });
        setShowModal(true);
    };

    const confirmDestroy = () => {
        router.delete(`/portal/hr/leave-policies/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <PortalLayout portal="hr" title="Leave Policy" subtitle="Kelola jenis cuti, kuota tahunan, dan saldo cuti karyawan">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}

            <ConfirmModal
                open={!!deleteTarget}
                title="Hapus Jenis Cuti"
                description={<>Jenis cuti <strong>{deleteTarget?.name}</strong> ({deleteTarget?.code}) akan dipindahkan ke Sampah (Trash).</>}
                confirmLabel="Pindahkan ke Sampah"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDestroy}
            />

            {/* Modal CRUD */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">{editingId ? 'Edit Jenis Cuti' : 'Tambah Jenis Cuti'}</h3>
                            <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submit} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kode *</label>
                                    <input type="text" required placeholder="ANNUAL" value={data.code} onChange={(e) => setData('code', e.target.value.toUpperCase())} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kuota / Tahun *</label>
                                    <input type="number" required min="1" value={data.max_days_per_year} onChange={(e) => setData('max_days_per_year', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Cuti *</label>
                                <input type="text" required placeholder="Cuti Tahunan" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="flex gap-6 pt-1 text-sm text-slate-700">
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" checked={data.is_paid} onChange={(e) => setData('is_paid', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                                    Cuti Berbayar
                                </label>
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" checked={data.requires_attachment} onChange={(e) => setData('requires_attachment', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                                    Wajib Lampiran
                                </label>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">{editingId ? 'Update' : 'Simpan'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Kebijakan Cuti (Excel / CSV)</h3>
                            <button type="button" onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                                <span>Template (`code, name, max_days_per_year`)</span>
                                <a href="/portal/hr/leave-policies/template" className="text-emerald-600 font-semibold hover:underline ml-2 shrink-0">Download</a>
                            </div>
                            <input type="file" accept=".csv,.txt" required onChange={(e) => importForm.setData('file', e.target.files[0])} className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold" />
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowImportModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={importForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold">Import</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div className="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">Jenis Cuti ({leaveTypes.length})</span>
                    <div className="flex flex-wrap gap-2">
                        <a href="/portal/hr/leave-policies/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">Download Template</a>
                        <button onClick={() => setShowImportModal(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">Import Excel/CSV</button>
                        <button onClick={generateBalances} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700">Generate Saldo Cuti</button>
                        <button onClick={() => { setEditingId(null); reset(); setShowModal(true); }} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700">+ Tambah Jenis Cuti</button>
                    </div>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <tr>
                            <th className="px-4 py-3">Kode</th>
                            <th className="px-4 py-3">Nama Cuti</th>
                            <th className="px-4 py-3">Kuota / Tahun</th>
                            <th className="px-4 py-3">Aturan</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {leaveTypes.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">Belum ada kebijakan cuti.</td></tr>}
                        {leaveTypes.map((lt) => (
                            <tr key={lt.id}>
                                <td className="px-4 py-3 font-mono text-xs">{lt.code}</td>
                                <td className="px-4 py-3 font-medium">{lt.name}</td>
                                <td className="px-4 py-3">{lt.max_days_per_year} hari</td>
                                <td className="px-4 py-3 text-xs space-x-1.5">
                                    <span className={`px-2 py-0.5 rounded-full ${lt.is_paid ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                        {lt.is_paid ? 'Paid' : 'Unpaid'}
                                    </span>
                                    {lt.requires_attachment ? <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">Wajib Lampiran</span> : null}
                                </td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => startEdit(lt)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                    <button onClick={() => setDeleteTarget(lt)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Tabel Saldo Cuti Karyawan */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">Saldo Cuti Karyawan ({leaveBalances.total ?? balanceRows.length})</span>
                </div>
                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Karyawan</th>
                            <th className="px-4 py-3">Jenis Cuti</th>
                            <th className="px-4 py-3">Tahun</th>
                            <th className="px-4 py-3 text-right">Jatah</th>
                            <th className="px-4 py-3 text-right">Terpakai</th>
                            <th className="px-4 py-3 text-right">Sisa</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {balanceRows.length === 0 && (
                            <tr><td colSpan="6" className="px-4 py-6 text-center text-slate-400">Belum ada saldo cuti. Klik Generate Saldo Cuti di atas.</td></tr>
                        )}
                        {balanceRows.map((b) => (
                            <tr key={b.id}>
                                <td className="px-4 py-2.5 font-medium text-slate-900">
                                    {b.full_name} <span className="text-slate-400 font-mono">({b.employee_code})</span>
                                </td>
                                <td className="px-4 py-2.5">{b.leave_type_name}</td>
                                <td className="px-4 py-2.5 font-mono">{b.year}</td>
                                <td className="px-4 py-2.5 text-right font-mono">{Number(b.entitled_days)}</td>
                                <td className="px-4 py-2.5 text-right font-mono text-amber-600">{Number(b.used_days)}</td>
                                <td className="px-4 py-2.5 text-right font-mono font-semibold text-emerald-700">{Number(b.remaining_days)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {balanceRows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {leaveBalances.from ?? 1}–{leaveBalances.to ?? balanceRows.length} dari {leaveBalances.total ?? balanceRows.length} saldo</span>
                        {leaveBalances.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {leaveBalances.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-2.5 py-1 rounded-md border ${
                                            link.active
                                                ? 'bg-emerald-600 text-white border-emerald-600 font-medium'
                                                : link.url
                                                ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                                : 'bg-slate-50 text-slate-300 border-slate-200 pointer-events-none'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
