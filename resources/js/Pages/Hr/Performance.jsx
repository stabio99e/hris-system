import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

export default function Performance({ cycles = [], employees = [], kpis = { data: [], links: [] } }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const kpiRows = kpis.data || [];
    const [showCycleModal, setShowCycleModal] = useState(false);
    const [showKpiModal, setShowKpiModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editingCycleId, setEditingCycleId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const cycleForm = useForm({ name: '', start_date: '', end_date: '', status: 'active' });
    const importForm = useForm({ file: null });
    const kpiForm = useForm({
        kpi_cycle_id: cycles[0]?.id || '',
        employee_id: employees[0]?.id || '',
        title: '',
        weight_percentage: 25,
        target_value: 100,
        actual_value: 0,
    });

    const submitCycle = (e) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: () => { cycleForm.reset(); setEditingCycleId(null); setShowCycleModal(false); } };
        editingCycleId ? cycleForm.put(`/portal/hr/performance/cycles/${editingCycleId}`, opts) : cycleForm.post('/portal/hr/performance/cycles', opts);
    };

    const submitKpi = (e) => {
        e.preventDefault();
        kpiForm.post('/portal/hr/performance/kpis', {
            preserveScroll: true,
            onSuccess: () => { kpiForm.reset('title'); setShowKpiModal(false); },
        });
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/hr/performance/kpis/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { importForm.reset(); setShowImportModal(false); },
        });
    };

    const editCycle = (c) => {
        setEditingCycleId(c.id);
        cycleForm.setData({ name: c.name, start_date: c.start_date, end_date: c.end_date, status: c.status });
        setShowCycleModal(true);
    };

    const confirmDestroyCycle = () => {
        router.delete(`/portal/hr/performance/cycles/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <PortalLayout portal="hr" title="Performance Management" subtitle="Kelola periode penilaian KPI & target KPI karyawan">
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
                title="Hapus Periode KPI"
                description={<>Periode KPI <strong>{deleteTarget?.name}</strong> akan dipindahkan ke Sampah (Trash).</>}
                confirmLabel="Pindahkan ke Sampah"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDestroyCycle}
            />

            {/* Modal Periode KPI */}
            {showCycleModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">{editingCycleId ? 'Edit Periode KPI' : 'Tambah Periode KPI'}</h3>
                            <button type="button" onClick={() => setShowCycleModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitCycle} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Periode *</label>
                                <input type="text" required placeholder="Q1 2026 / Annual 2026" value={cycleForm.data.name} onChange={(e) => cycleForm.setData('name', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Mulai *</label>
                                    <input type="date" required value={cycleForm.data.start_date} onChange={(e) => cycleForm.setData('start_date', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Selesai *</label>
                                    <input type="date" required value={cycleForm.data.end_date} onChange={(e) => cycleForm.setData('end_date', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                                <select value={cycleForm.data.status} onChange={(e) => cycleForm.setData('status', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="draft">Draft</option>
                                    <option value="active">Active</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowCycleModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={cycleForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">{editingCycleId ? 'Update' : 'Simpan'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tambah Target KPI Karyawan */}
            {showKpiModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Tambah Target KPI Karyawan</h3>
                            <button type="button" onClick={() => setShowKpiModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitKpi} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Periode KPI *</label>
                                <select required value={kpiForm.data.kpi_cycle_id} onChange={(e) => kpiForm.setData('kpi_cycle_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="">-- Pilih Periode --</option>
                                    {cycles.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Karyawan *</label>
                                <select required value={kpiForm.data.employee_id} onChange={(e) => kpiForm.setData('employee_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="">-- Pilih Karyawan --</option>
                                    {employees.map((e) => <option key={e.id} value={e.id}>{e.employee_code} — {e.full_name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Judul KPI *</label>
                                <input type="text" required placeholder="Pencapaian Target Penjualan / SLA" value={kpiForm.data.title} onChange={(e) => kpiForm.setData('title', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Bobot (%)</label>
                                    <input type="number" min="1" max="100" required value={kpiForm.data.weight_percentage} onChange={(e) => kpiForm.setData('weight_percentage', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Target</label>
                                    <input type="number" min="0" required value={kpiForm.data.target_value} onChange={(e) => kpiForm.setData('target_value', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Realisasi</label>
                                    <input type="number" min="0" value={kpiForm.data.actual_value} onChange={(e) => kpiForm.setData('actual_value', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowKpiModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={kpiForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">Simpan KPI</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import KPI */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Target KPI (Excel / CSV)</h3>
                            <button type="button" onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                                <span>Template (`employee_code, cycle_name, title, weight, target, actual`)</span>
                                <a href="/portal/hr/performance/kpis/template" className="text-emerald-600 font-semibold hover:underline ml-2 shrink-0">Download</a>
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

            {/* Tabel Periode KPI */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">Periode KPI ({cycles.length})</span>
                    <button onClick={() => { setEditingCycleId(null); cycleForm.reset(); setShowCycleModal(true); }} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700">
                        + Tambah Periode
                    </button>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <tr><th className="px-4 py-3">Periode</th><th className="px-4 py-3">Mulai</th><th className="px-4 py-3">Selesai</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {cycles.length === 0 && <tr><td colSpan="5" className="px-4 py-6 text-center text-slate-400">Belum ada periode KPI.</td></tr>}
                        {cycles.map((c) => (
                            <tr key={c.id}>
                                <td className="px-4 py-3 font-medium">{c.name}</td>
                                <td className="px-4 py-3 font-mono text-xs">{c.start_date}</td>
                                <td className="px-4 py-3 font-mono text-xs">{c.end_date}</td>
                                <td className="px-4 py-3 capitalize">{c.status}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => editCycle(c)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                    <button onClick={() => setDeleteTarget(c)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Tabel Target KPI Karyawan */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-800">Target KPI Karyawan ({kpis.total ?? kpiRows.length})</span>
                    <div className="flex flex-wrap gap-2">
                        <a href="/portal/hr/performance/kpis/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">
                            Download Template
                        </a>
                        <button onClick={() => setShowImportModal(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">
                            Import Excel/CSV
                        </button>
                        <button onClick={() => { kpiForm.setData({ ...kpiForm.data, kpi_cycle_id: cycles[0]?.id || '', employee_id: employees[0]?.id || '' }); setShowKpiModal(true); }} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700">
                            + Tambah Target KPI
                        </button>
                    </div>
                </div>
                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Karyawan</th>
                            <th className="px-4 py-3">Periode</th>
                            <th className="px-4 py-3">Judul KPI</th>
                            <th className="px-4 py-3 text-right">Bobot</th>
                            <th className="px-4 py-3 text-right">Target / Realisasi</th>
                            <th className="px-4 py-3 text-right">Skor</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {kpiRows.length === 0 && <tr><td colSpan="6" className="px-4 py-6 text-center text-slate-400">Belum ada target KPI karyawan.</td></tr>}
                        {kpiRows.map((k) => (
                            <tr key={k.id}>
                                <td className="px-4 py-2.5 font-medium">{k.full_name} <span className="text-slate-400 font-mono">({k.employee_code})</span></td>
                                <td className="px-4 py-2.5">{k.cycle_name}</td>
                                <td className="px-4 py-2.5">{k.title}</td>
                                <td className="px-4 py-2.5 text-right font-mono">{Number(k.weight_percentage)}%</td>
                                <td className="px-4 py-2.5 text-right font-mono">{Number(k.actual_value)} / {Number(k.target_value)}</td>
                                <td className="px-4 py-2.5 text-right font-mono font-semibold text-emerald-700">{Number(k.score)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {kpiRows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {kpis.from ?? 1}–{kpis.to ?? kpiRows.length} dari {kpis.total ?? kpiRows.length} KPI</span>
                        {kpis.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {kpis.links.map((link, idx) => (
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
