import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';
import KopraExportModal from '../../Components/KopraExportModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const METHOD_LABELS = {
    bank_transfer: 'Bank Bulk Transfer (CSV/MCM)',
    virtual_account: 'Virtual Account Corporate',
    disbursement_api: 'Disbursement Gateway API',
};

const BATCH_BADGES = {
    pending: { label: 'Menunggu Pencairan', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    processing: { label: 'Sedang Diproses Bank', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    completed: { label: 'Selesai Dicairkan', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    failed: { label: 'Gagal', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export default function PaymentStatus({
    batches = { data: [], links: [] },
    unbatchedRuns = [],
    summary = {},
    filters = {},
    kopraSettings = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = batches.data || [];

    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [completeTarget, setCompleteTarget] = useState(null);
    const [kopraBatch, setKopraBatch] = useState(null);
    const [processing, setProcessing] = useState(false);

    const createForm = useForm({
        payroll_run_id: unbatchedRuns[0]?.id || '',
        payment_method: 'bank_transfer',
    });

    const applyFilter = (nextStatus) => {
        setStatusFilter(nextStatus);
        router.get('/portal/finance/payments', { status: nextStatus }, { preserveState: true, replace: true });
    };

    const submitCreateBatch = (e) => {
        e.preventDefault();
        createForm.post('/portal/finance/payments', {
            preserveScroll: true,
            onSuccess: () => setCreateModalOpen(false),
        });
    };

    const markProcessing = (batch) => {
        router.post(
            `/portal/finance/payments/${batch.id}/status`,
            { status: 'processing', payment_method: batch.payment_method },
            { preserveScroll: true }
        );
    };

    const confirmCompleteBatch = (password) => {
        if (!completeTarget) return;
        setProcessing(true);
        router.post(
            `/portal/finance/payments/${completeTarget.id}/status`,
            {
                status: 'completed',
                payment_method: completeTarget.payment_method,
                password,
            },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => setCompleteTarget(null),
            }
        );
    };

    const tabs = [
        { key: '', label: 'Semua Batch' },
        { key: 'pending', label: 'Pending' },
        { key: 'processing', label: 'Processing' },
        { key: 'completed', label: 'Completed' },
    ];

    return (
        <PortalLayout portal="finance" title="Payment Status & Disbursement" subtitle="Ekspor file transfer bank (CSV) dan penyelesaian pencairan gaji karyawan">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && !completeTarget && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            <KopraExportModal
                open={!!kopraBatch}
                batch={kopraBatch}
                kopraSettings={kopraSettings}
                onClose={() => setKopraBatch(null)}
            />

            <ConfirmModal
                open={!!completeTarget}
                title="Konfirmasi Penyelesaian Pencairan Gaji"
                description={
                    <>
                        Batch pembayaran <strong>{completeTarget?.reference_number}</strong> sebesar{' '}
                        <strong>{rp(completeTarget?.total_amount)}</strong> untuk{' '}
                        <strong>{completeTarget?.recipient_count ?? 0} karyawan</strong> akan ditandai selesai (Completed).
                        Seluruh slip gaji karyawan pada periode ini otomatis berubah menjadi <strong>Paid</strong> dan muncul lunas di aplikasi mobile karyawan. Masukkan kata sandi Anda:
                    </>
                }
                confirmLabel="Konfirmasi Dana Terkirim"
                variant="primary"
                requirePassword={true}
                processing={processing}
                error={pageErrors.password}
                onClose={() => setCompleteTarget(null)}
                onConfirm={confirmCompleteBatch}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Total Payment Batch</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{summary.total_batches ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Menunggu / Proses Pencairan</div>
                    <div className="mt-1 text-xl font-bold text-amber-600 tabular-nums">{rp(summary.pending_amount)}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Total Gaji Telah Dicairkan</div>
                    <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">{rp(summary.completed_amount)}</div>
                </div>
            </div>

            {/* Modal Buat Payment Batch Manual */}
            {createModalOpen && (
                <div onClick={() => setCreateModalOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Buat Payment Batch Baru</h3>
                            <button type="button" onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitCreateBatch} className="p-6 space-y-4 text-xs">
                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Pilih Periode Payroll Terverifikasi *</label>
                                <select
                                    required
                                    value={createForm.data.payroll_run_id}
                                    onChange={(e) => createForm.setData('payroll_run_id', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                >
                                    <option value="">-- Pilih Payroll --</option>
                                    {unbatchedRuns.map((r) => (
                                        <option key={r.id} value={r.id}>
                                            Periode {r.period_month}/{r.period_year} — {rp(r.total_net)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Metode Pembayaran *</label>
                                <select
                                    value={createForm.data.payment_method}
                                    onChange={(e) => createForm.setData('payment_method', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                >
                                    {Object.entries(METHOD_LABELS).map(([k, v]) => (
                                        <option key={k} value={k}>{v}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setCreateModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    Buat Batch
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Table Card */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                        {tabs.map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => applyFilter(t.key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                    statusFilter === t.key
                                        ? 'bg-[#0E3A8F] text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                    {unbatchedRuns.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setCreateModalOpen(true)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73]"
                        >
                            + Buat Payment Batch ({unbatchedRuns.length})
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">No. Referensi</th>
                                <th className="px-4 py-3">Periode &amp; Cabang</th>
                                <th className="px-4 py-3">Metode</th>
                                <th className="px-4 py-3 text-center">Penerima</th>
                                <th className="px-4 py-3 text-right">Total Pencairan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada payment batch pencairan gaji. Verifikasi payroll terlebih dahulu untuk membuat batch otomatis.</td></tr>
                            )}
                            {rows.map((b) => {
                                const badge = BATCH_BADGES[b.status] || { label: b.status, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
                                return (
                                    <tr key={b.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-mono font-semibold text-slate-900">{b.reference_number}</div>
                                            <div className="text-[11px] text-slate-400">
                                                {b.processed_at ? `Selesai ${String(b.processed_at).slice(0, 16)}` : `Dibuat ${String(b.created_at).slice(0, 10)}`}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-900">
                                                {b.period_month && b.period_year ? `Periode ${b.period_month}/${b.period_year}` : '-'}
                                            </div>
                                            <div className="text-[11px] text-slate-400">{b.branch_name || 'Semua Cabang'}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                                            {METHOD_LABELS[b.payment_method] || b.payment_method}
                                        </td>
                                        <td className="px-4 py-3 text-center font-mono">{b.recipient_count} org</td>
                                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">{rp(b.total_amount)}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badge.cls}`}>
                                                {badge.label}
                                            </span>
                                            {b.processed_by_name && (
                                                <div className="text-[10px] text-slate-400 mt-0.5">Oleh: {b.processed_by_name}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                            <button
                                                type="button"
                                                onClick={() => setKopraBatch(b)}
                                                className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 font-semibold"
                                            >
                                                Kopra Mandiri
                                            </button>
                                            {b.status === 'pending' && (
                                                <button
                                                    type="button"
                                                    onClick={() => markProcessing(b)}
                                                    className="px-2.5 py-1 rounded-md border border-slate-300 text-slate-800 hover:bg-slate-100 font-medium"
                                                >
                                                    Proses
                                                </button>
                                            )}
                                            {(b.status === 'pending' || b.status === 'processing') && (
                                                <button
                                                    type="button"
                                                    onClick={() => setCompleteTarget(b)}
                                                    className="px-2.5 py-1 rounded-md bg-[#0E3A8F] text-white hover:bg-[#0A2D73] font-medium"
                                                >
                                                    Tandai Lunas
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {batches.from ?? 1}–{batches.to ?? rows.length} dari {batches.total ?? rows.length} batch</span>
                        {batches.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {batches.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-2.5 py-1 rounded-md border ${
                                            link.active
                                                ? 'bg-[#0E3A8F] text-white border-[#0E3A8F] font-medium'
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
