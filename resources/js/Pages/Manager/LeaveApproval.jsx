import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const STATUS_BADGES = {
    pending: { label: 'Menunggu Approval', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    approved_manager: { label: 'Disetujui Manager', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    approved_hr: { label: 'Disetujui HR', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    rejected: { label: 'Ditolak', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    cancelled: { label: 'Dibatalkan', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export default function LeaveApproval({
    requests = { data: [], links: [] },
    leaveTypes = [],
    summary = {},
    filters = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = Array.isArray(requests) ? requests : (requests.data || []);

    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [typeFilter, setTypeFilter] = useState(filters.leave_type_id || '');
    const [search, setSearch] = useState(filters.search || '');

    const [detailItem, setDetailItem] = useState(null);
    const [approvalNotes, setApprovalNotes] = useState('');
    const [confirmAction, setConfirmAction] = useState(null); // { decision: 'approve'|'reject', item, notes }
    const [processing, setProcessing] = useState(false);

    const applyFilters = (nextStatus, nextType, nextSearch) => {
        router.get(
            '/portal/manager/leave-approvals',
            { status: nextStatus, leave_type_id: nextType, search: nextSearch },
            { preserveState: true, replace: true }
        );
    };

    const executeDecision = () => {
        if (!confirmAction) return;
        setProcessing(true);
        router.post(
            `/portal/manager/leave-approvals/${confirmAction.item.id}`,
            {
                decision: confirmAction.decision,
                notes: confirmAction.notes || null,
            },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setConfirmAction(null);
                    setDetailItem(null);
                    setApprovalNotes('');
                },
            }
        );
    };

    const tabs = [
        { key: '', label: 'Semua Pengajuan' },
        { key: 'pending', label: `Menunggu Approval (${summary.pending ?? 0})` },
        { key: 'approved', label: 'Disetujui' },
        { key: 'rejected', label: 'Ditolak' },
    ];

    return (
        <PortalLayout portal="manager" title="Leave Approval" subtitle="Tinjau pengajuan cuti anggota tim, cek sisa saldo cuti, dan berikan keputusan">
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
                open={!!confirmAction}
                title={confirmAction?.decision === 'approve' ? 'Setujui Pengajuan Cuti' : 'Tolak Pengajuan Cuti'}
                description={
                    <>
                        Pengajuan <strong>{confirmAction?.item?.leave_type_name}</strong> selama{' '}
                        <strong>{confirmAction?.item?.total_days} hari</strong> oleh{' '}
                        <strong>{confirmAction?.item?.full_name}</strong> akan{' '}
                        {confirmAction?.decision === 'approve'
                            ? 'disetujui dan otomatis memotong sisa saldo cuti karyawan.'
                            : 'ditolak.'}
                    </>
                }
                confirmLabel={confirmAction?.decision === 'approve' ? 'Setujui Cuti' : 'Tolak Cuti'}
                variant={confirmAction?.decision === 'approve' ? 'primary' : 'danger'}
                processing={processing}
                onClose={() => setConfirmAction(null)}
                onConfirm={executeDecision}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Menunggu Keputusan Manager</div>
                    <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{summary.pending ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Disetujui Bulan Ini</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">{summary.approved_month ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Anggota Sedang Cuti Hari Ini</div>
                    <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{summary.on_leave_today ?? 0}</div>
                </div>
            </div>

            {/* Modal Detail Pengajuan Cuti */}
            {detailItem && (
                <div onClick={() => setDetailItem(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">Detail Pengajuan Cuti</h3>
                                <p className="text-xs text-slate-500">{detailItem.full_name} ({detailItem.employee_code})</p>
                            </div>
                            <button type="button" onClick={() => setDetailItem(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <div className="p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                                <div>
                                    <div className="text-[11px] text-slate-400">Jenis Cuti</div>
                                    <div className="font-semibold text-slate-900 mt-0.5">{detailItem.leave_type_name}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">Durasi Pengajuan</div>
                                    <div className="font-bold text-slate-900 mt-0.5 font-mono">{detailItem.total_days} Hari</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">Rentang Tanggal</div>
                                    <div className="font-mono text-slate-800 mt-0.5">
                                        {String(detailItem.start_date).slice(0, 10)} s/d {String(detailItem.end_date).slice(0, 10)}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">Sisa Saldo Cuti Saat Ini</div>
                                    <div className="font-mono font-semibold text-slate-900 mt-0.5">
                                        {detailItem.remaining_balance !== null
                                            ? `${detailItem.remaining_balance} / ${detailItem.entitled_balance} hari`
                                            : 'Auto-kuota aktif'}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="font-medium text-slate-600 mb-1">Alasan Cuti</div>
                                <div className="p-3 rounded-lg border border-slate-200 bg-white text-slate-800 leading-relaxed">
                                    {detailItem.reason || '-'}
                                </div>
                            </div>

                            {detailItem.attachment_url && (
                                <div>
                                    <a href={detailItem.attachment_url} target="_blank" rel="noreferrer" className="text-slate-900 underline font-semibold">
                                        Lihat Dokumen Lampiran / Surat Dokter &rarr;
                                    </a>
                                </div>
                            )}

                            {detailItem.status === 'pending' ? (
                                <div className="space-y-3 pt-2 border-t border-slate-100">
                                    <div>
                                        <label className="block font-medium text-slate-600 mb-1">Catatan Manager (Opsional)</label>
                                        <input
                                            type="text"
                                            value={approvalNotes}
                                            onChange={(e) => setApprovalNotes(e.target.value)}
                                            placeholder="Mis. Pastikan handover tugas sebelum cuti..."
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setConfirmAction({ decision: 'reject', item: detailItem, notes: approvalNotes })}
                                            className="px-4 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold"
                                        >
                                            Tolak
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmAction({ decision: 'approve', item: detailItem, notes: approvalNotes })}
                                            className="px-4 py-2 rounded-lg bg-[#0B0F17] text-white hover:bg-slate-800 font-semibold"
                                        >
                                            Setujui Pengajuan
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                detailItem.approval_notes && (
                                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
                                        <strong>Catatan Keputusan:</strong> {detailItem.approval_notes}
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Main Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                        {tabs.map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => {
                                    setStatusFilter(t.key);
                                    applyFilters(t.key, typeFilter, search);
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                    statusFilter === t.key
                                        ? 'bg-[#0B0F17] text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <select
                            value={typeFilter}
                            onChange={(e) => {
                                setTypeFilter(e.target.value);
                                applyFilters(statusFilter, e.target.value, search);
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Jenis Cuti</option>
                            {leaveTypes.map((lt) => (
                                <option key={lt.id} value={lt.id}>{lt.name}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters(statusFilter, typeFilter, e.target.value);
                            }}
                            placeholder="Cari nama karyawan atau alasan..."
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-60"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Anggota Tim</th>
                                <th className="px-4 py-3">Jenis Cuti</th>
                                <th className="px-4 py-3">Tanggal &amp; Durasi</th>
                                <th className="px-4 py-3">Sisa Saldo</th>
                                <th className="px-4 py-3">Alasan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada pengajuan cuti anggota tim pada filter ini.</td></tr>
                            )}
                            {rows.map((req) => {
                                const badge = STATUS_BADGES[req.status] || { label: req.status, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
                                return (
                                    <tr key={req.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-900">{req.full_name || req.employee?.full_name}</div>
                                            <div className="text-[11px] text-slate-400 font-mono">{req.employee_code} &bull; {req.department_name || 'Tim'}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-800">
                                            {req.leave_type_name || '-'}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap font-mono">
                                            <div className="text-slate-900 font-semibold">{req.total_days} hari</div>
                                            <div className="text-[11px] text-slate-400">
                                                {String(req.start_date).slice(0, 10)} s/d {String(req.end_date).slice(0, 10)}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-700">
                                            {req.remaining_balance !== null && req.remaining_balance !== undefined
                                                ? `${req.remaining_balance} hr`
                                                : '-'}
                                        </td>
                                        <td className="px-4 py-3 max-w-xs truncate text-slate-600">{req.reason}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badge.cls}`}>
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setApprovalNotes('');
                                                    setDetailItem(req);
                                                }}
                                                className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                            >
                                                Detail
                                            </button>
                                            {req.status === 'pending' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ decision: 'approve', item: req, notes: '' })}
                                                        className="px-2.5 py-1 rounded-md bg-[#0B0F17] text-white hover:bg-slate-800 font-medium"
                                                    >
                                                        Setujui
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ decision: 'reject', item: req, notes: '' })}
                                                        className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                                                    >
                                                        Tolak
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {!Array.isArray(requests) && rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {requests.from ?? 1}–{requests.to ?? rows.length} dari {requests.total ?? rows.length} pengajuan cuti</span>
                        {requests.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {requests.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-2.5 py-1 rounded-md border ${
                                            link.active
                                                ? 'bg-[#0B0F17] text-white border-[#0B0F17] font-medium'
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
