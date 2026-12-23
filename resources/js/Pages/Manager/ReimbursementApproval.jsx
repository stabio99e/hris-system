import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const STATUS_BADGES = {
    pending: { label: 'Menunggu Approval Manager', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    approved_manager: { label: 'Diteruskan ke Finance', cls: 'bg-slate-900 text-white border-slate-900' },
    verified_finance: { label: 'Terverifikasi Finance', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    paid: { label: 'Sudah Dicairkan', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    rejected: { label: 'Ditolak', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export default function ReimbursementApproval({
    reimbursements = { data: [], links: [] },
    categories = [],
    summary = {},
    filters = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = reimbursements.data || [];

    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category_id || '');
    const [search, setSearch] = useState(filters.search || '');

    const [detailClaim, setDetailClaim] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null); // { decision: 'approve'|'reject', claim }
    const [processing, setProcessing] = useState(false);

    const applyFilters = (nextStatus, nextCat, nextSearch) => {
        router.get(
            '/portal/manager/reimbursements',
            { status: nextStatus, category_id: nextCat, search: nextSearch },
            { preserveState: true, replace: true }
        );
    };

    const executeDecision = () => {
        if (!confirmAction) return;
        setProcessing(true);
        router.post(
            `/portal/manager/reimbursements/${confirmAction.claim.id}/decide`,
            { decision: confirmAction.decision },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setConfirmAction(null);
                    setDetailClaim(null);
                },
            }
        );
    };

    const tabs = [
        { key: '', label: 'Semua Klaim Tim' },
        { key: 'pending', label: `Menunggu Approval (${summary.pending_count ?? 0})` },
        { key: 'forwarded', label: `Di Finance (${summary.forwarded_count ?? 0})` },
        { key: 'paid', label: `Sudah Cair (${summary.paid_count ?? 0})` },
        { key: 'rejected', label: 'Ditolak' },
    ];

    return (
        <PortalLayout portal="manager" title="Reimbursement Approval" subtitle="Persetujuan tahap 1 klaim biaya operasional anggota tim sebelum diverifikasi Finance">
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
                title={confirmAction?.decision === 'approve' ? 'Setujui & Teruskan ke Finance' : 'Tolak Klaim Anggota Tim'}
                description={
                    <>
                        Klaim <strong>{confirmAction?.claim?.claim_number}</strong> dari{' '}
                        <strong>{confirmAction?.claim?.employee?.full_name}</strong> sebesar{' '}
                        <strong>{rp(confirmAction?.claim?.total_amount)}</strong> akan{' '}
                        {confirmAction?.decision === 'approve'
                            ? 'disetujui oleh Manager dan diteruskan ke Finance Portal untuk pencairan.'
                            : 'ditolak.'}
                    </>
                }
                confirmLabel={confirmAction?.decision === 'approve' ? 'Setujui Klaim' : 'Tolak Klaim'}
                variant={confirmAction?.decision === 'approve' ? 'primary' : 'danger'}
                processing={processing}
                onClose={() => setConfirmAction(null)}
                onConfirm={executeDecision}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Menunggu Approval Manager ({summary.pending_count ?? 0})</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{rp(summary.pending_amount)}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Sedang Diproses Finance</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{summary.forwarded_count ?? 0} klaim</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Selesai Dicairkan ({summary.paid_count ?? 0})</div>
                    <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">{rp(summary.paid_amount)}</div>
                </div>
            </div>

            {/* Detail Modal */}
            {detailClaim && (
                <div onClick={() => setDetailClaim(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">{detailClaim.claim_number} — {detailClaim.title}</h3>
                                <p className="text-xs text-slate-500">
                                    {detailClaim.employee?.full_name} ({detailClaim.employee?.employee_code}) &bull; {detailClaim.category_name}
                                </p>
                            </div>
                            <button type="button" onClick={() => setDetailClaim(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <div className="p-6 space-y-4 text-xs">
                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="px-3 py-2">Tanggal</th>
                                            <th className="px-3 py-2">Deskripsi Biaya</th>
                                            <th className="px-3 py-2">Struk</th>
                                            <th className="px-3 py-2 text-right">Nominal</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {(detailClaim.items || []).length === 0 && (
                                            <tr><td colSpan="4" className="px-3 py-4 text-center text-slate-400">Tidak ada rincian item.</td></tr>
                                        )}
                                        {(detailClaim.items || []).map((it) => (
                                            <tr key={it.id}>
                                                <td className="px-3 py-2 font-mono text-slate-600">{String(it.expense_date).slice(0, 10)}</td>
                                                <td className="px-3 py-2 text-slate-900">{it.description}</td>
                                                <td className="px-3 py-2">
                                                    {it.receipt_url ? (
                                                        <a href={it.receipt_url} target="_blank" rel="noreferrer" className="text-slate-900 underline font-medium">
                                                            Lihat Struk
                                                        </a>
                                                    ) : (
                                                        <span className="text-slate-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2 text-right font-mono font-medium">{rp(it.amount)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-slate-50 border-t border-slate-200 font-semibold">
                                        <tr>
                                            <td colSpan="3" className="px-3 py-2.5 text-right">Total Klaim</td>
                                            <td className="px-3 py-2.5 text-right font-mono text-slate-900">{rp(detailClaim.total_amount)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>

                            {detailClaim.status === 'pending' && (
                                <div className="flex justify-end gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setConfirmAction({ decision: 'reject', claim: detailClaim })}
                                        className="px-4 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold"
                                    >
                                        Tolak Klaim
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmAction({ decision: 'approve', claim: detailClaim })}
                                        className="px-4 py-2 rounded-lg bg-[#0B0F17] text-white hover:bg-slate-800 font-semibold"
                                    >
                                        Setujui &amp; Teruskan ke Finance
                                    </button>
                                </div>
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
                                    applyFilters(t.key, categoryFilter, search);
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
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                applyFilters(statusFilter, e.target.value, search);
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters(statusFilter, categoryFilter, e.target.value);
                            }}
                            placeholder="Cari No. Klaim, judul, atau anggota tim..."
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-64"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">No. Klaim</th>
                                <th className="px-4 py-3">Anggota Tim</th>
                                <th className="px-4 py-3">Judul &amp; Kategori</th>
                                <th className="px-4 py-3 text-right">Nominal</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="6" className="px-4 py-10 text-center text-slate-400">Belum ada klaim reimbursement anggota tim pada filter ini.</td></tr>
                            )}
                            {rows.map((r) => {
                                const badge = STATUS_BADGES[r.status] || { label: r.status, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
                                return (
                                    <tr key={r.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-mono font-semibold text-slate-900">{r.claim_number}</div>
                                            <div className="text-[11px] text-slate-400">{r.claim_date}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-900">{r.employee?.full_name}</div>
                                            <div className="text-[11px] text-slate-400 font-mono">{r.employee?.employee_code}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-slate-900">{r.title}</div>
                                            <div className="text-[11px] text-slate-500">{r.category_name} ({(r.items || []).length} item)</div>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">{rp(r.total_amount)}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badge.cls}`}>
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                            <button
                                                type="button"
                                                onClick={() => setDetailClaim(r)}
                                                className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                            >
                                                Rincian
                                            </button>
                                            {r.status === 'pending' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ decision: 'approve', claim: r })}
                                                        className="px-2.5 py-1 rounded-md bg-[#0B0F17] text-white hover:bg-slate-800 font-medium"
                                                    >
                                                        Setujui
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ decision: 'reject', claim: r })}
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

                {rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {reimbursements.from ?? 1}–{reimbursements.to ?? rows.length} dari {reimbursements.total ?? rows.length} klaim</span>
                        {reimbursements.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {reimbursements.links.map((link, idx) => (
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
