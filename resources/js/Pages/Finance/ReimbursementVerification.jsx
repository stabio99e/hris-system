import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const STATUS_BADGES = {
    pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    approved_manager: { label: 'Disetujui Manager', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    verified_finance: { label: 'Siap Cair (Verified)', cls: 'bg-slate-900 text-white border-slate-900' },
    paid: { label: 'Sudah Dibayar', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    rejected: { label: 'Ditolak', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export default function ReimbursementVerification({
    reimbursements = { data: [], links: [] },
    categories = [],
    summary = {},
    employees = [],
    filters = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = reimbursements.data || [];

    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category_id || '');
    const [search, setSearch] = useState(filters.search || '');

    const [detailClaim, setDetailClaim] = useState(null);
    const [showCatModal, setShowCatModal] = useState(false);
    const [showClaimModal, setShowClaimModal] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null); // { type: 'approve'|'reject'|'pay'|'deleteCat', target }
    const [processingAction, setProcessingAction] = useState(false);

    const catForm = useForm({
        name: '',
        max_limit_per_claim: '',
        requires_receipt: true,
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    const claimForm = useForm({
        employee_id: employees[0]?.id || '',
        category_id: categories[0]?.id || '',
        title: '',
        claim_date: todayStr,
        items: [{ description: '', expense_date: todayStr, amount: '' }],
    });

    const applyFilters = (nextStatus, nextCat, nextSearch) => {
        router.get(
            '/portal/finance/reimbursements',
            { status: nextStatus, category_id: nextCat, search: nextSearch },
            { preserveState: true, replace: true }
        );
    };

    const addItemRow = () => {
        claimForm.setData('items', [
            ...claimForm.data.items,
            { description: '', expense_date: todayStr, amount: '' },
        ]);
    };

    const updateItemRow = (idx, field, val) => {
        const next = claimForm.data.items.map((it, i) => (i === idx ? { ...it, [field]: val } : it));
        claimForm.setData('items', next);
    };

    const removeItemRow = (idx) => {
        if (claimForm.data.items.length <= 1) return;
        claimForm.setData('items', claimForm.data.items.filter((_, i) => i !== idx));
    };

    const submitClaim = (e) => {
        e.preventDefault();
        claimForm.post('/portal/finance/reimbursements', {
            preserveScroll: true,
            onSuccess: () => {
                setShowClaimModal(false);
                claimForm.reset('title');
                claimForm.setData('items', [{ description: '', expense_date: todayStr, amount: '' }]);
            },
        });
    };

    const submitCategory = (e) => {
        e.preventDefault();
        catForm.post('/portal/finance/reimbursements/categories', {
            preserveScroll: true,
            onSuccess: () => catForm.reset(),
        });
    };

    const executeConfirm = () => {
        if (!confirmAction) return;
        setProcessingAction(true);

        const done = {
            preserveScroll: true,
            onFinish: () => setProcessingAction(false),
            onSuccess: () => {
                setConfirmAction(null);
                setDetailClaim(null);
            },
        };

        if (confirmAction.type === 'approve' || confirmAction.type === 'reject') {
            router.post(
                `/portal/finance/reimbursements/${confirmAction.target.id}/verify`,
                { decision: confirmAction.type },
                done
            );
        } else if (confirmAction.type === 'pay') {
            router.post(`/portal/finance/reimbursements/${confirmAction.target.id}/pay`, {}, done);
        } else if (confirmAction.type === 'deleteCat') {
            router.delete(`/portal/finance/reimbursements/categories/${confirmAction.target.id}`, done);
        }
    };

    const claimTotalDraft = claimForm.data.items.reduce((acc, it) => acc + Number(it.amount || 0), 0);
    const selectedCategoryObj = categories.find((c) => Number(c.id) === Number(claimForm.data.category_id));

    const tabs = [
        { key: '', label: 'Semua Klaim' },
        { key: 'awaiting', label: `Menunggu Verifikasi (${summary.awaiting_count ?? 0})` },
        { key: 'verified_finance', label: `Siap Cair (${summary.verified_count ?? 0})` },
        { key: 'paid', label: `Sudah Dibayar (${summary.paid_count ?? 0})` },
        { key: 'rejected', label: `Ditolak (${summary.rejected_count ?? 0})` },
    ];

    return (
        <PortalLayout portal="finance" title="Reimbursement Verification" subtitle="Verifikasi bukti struk klaim karyawan, plafon kategori, dan pencairan dana">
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
                title={
                    confirmAction?.type === 'approve'
                        ? 'Setujui Klaim Reimbursement'
                        : confirmAction?.type === 'reject'
                        ? 'Tolak Klaim Reimbursement'
                        : confirmAction?.type === 'pay'
                        ? 'Konfirmasi Pencairan Klaim'
                        : 'Hapus Kategori Reimbursement'
                }
                description={
                    confirmAction?.type === 'deleteCat' ? (
                        <>Kategori <strong>{confirmAction?.target?.name}</strong> akan dihapus dari daftar kategori klaim.</>
                    ) : (
                        <>
                            Klaim <strong>{confirmAction?.target?.claim_number}</strong> milik{' '}
                            <strong>{confirmAction?.target?.employee?.full_name}</strong> sebesar{' '}
                            <strong>{rp(confirmAction?.target?.total_amount)}</strong> akan{' '}
                            {confirmAction?.type === 'approve'
                                ? 'diverifikasi Finance dan masuk antrean pencairan.'
                                : confirmAction?.type === 'reject'
                                ? 'ditolak.'
                                : 'ditandai sudah ditransfer (Paid).'}
                        </>
                    )
                }
                confirmLabel={
                    confirmAction?.type === 'approve'
                        ? 'Verifikasi & Setujui'
                        : confirmAction?.type === 'reject'
                        ? 'Tolak Klaim'
                        : confirmAction?.type === 'pay'
                        ? 'Tandai Sudah Dibayar'
                        : 'Hapus'
                }
                variant={confirmAction?.type === 'reject' || confirmAction?.type === 'deleteCat' ? 'danger' : 'primary'}
                processing={processingAction}
                onClose={() => setConfirmAction(null)}
                onConfirm={executeConfirm}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Menunggu Verifikasi ({summary.awaiting_count ?? 0} klaim)</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{rp(summary.awaiting_amount)}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Siap Dicairkan ({summary.verified_count ?? 0} klaim)</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{rp(summary.verified_amount)}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Total Sudah Dibayar ({summary.paid_count ?? 0} klaim)</div>
                    <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">{rp(summary.paid_amount)}</div>
                </div>
            </div>

            {/* Modal Kelola Kategori */}
            {showCatModal && (
                <div onClick={() => setShowCatModal(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Plafon &amp; Kategori Reimbursement</h3>
                            <button type="button" onClick={() => setShowCatModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <form onSubmit={submitCategory} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end pb-4 border-b border-slate-100">
                                <div className="sm:col-span-2">
                                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Nama Kategori *</label>
                                    <input
                                        type="text"
                                        required
                                        value={catForm.data.name}
                                        onChange={(e) => catForm.setData('name', e.target.value)}
                                        placeholder="Mis. Parkir & Tol"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Plafon Maks / Klaim (Rp)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={catForm.data.max_limit_per_claim}
                                        onChange={(e) => catForm.setData('max_limit_per_claim', e.target.value)}
                                        placeholder="Kosong = Tanpa batas"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={catForm.processing}
                                    className="px-3 py-1.5 bg-[#0B0F17] text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
                                >
                                    + Tambah
                                </button>
                            </form>

                            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs">
                                {categories.map((c) => (
                                    <div key={c.id} className="py-2.5 flex items-center justify-between">
                                        <div>
                                            <div className="font-semibold text-slate-900">{c.name}</div>
                                            <div className="text-[11px] text-slate-400 font-mono">
                                                Maks: {c.max_limit_per_claim ? rp(c.max_limit_per_claim) : 'Tanpa Batas'}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmAction({ type: 'deleteCat', target: c })}
                                            className="px-2.5 py-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px]"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Catat Klaim Baru */}
            {showClaimModal && (
                <div onClick={() => setShowClaimModal(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Catat Klaim Reimbursement Karyawan</h3>
                            <button type="button" onClick={() => setShowClaimModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitClaim} className="p-6 space-y-4 overflow-y-auto text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Karyawan *</label>
                                    <select
                                        required
                                        value={claimForm.data.employee_id}
                                        onChange={(e) => claimForm.setData('employee_id', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                    >
                                        <option value="">-- Pilih Karyawan --</option>
                                        {employees.map((emp) => (
                                            <option key={emp.id} value={emp.id}>
                                                {emp.employee_code} — {emp.full_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Kategori *</label>
                                    <select
                                        required
                                        value={claimForm.data.category_id}
                                        onChange={(e) => claimForm.setData('category_id', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                    >
                                        <option value="">-- Pilih Kategori --</option>
                                        {categories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} {c.max_limit_per_claim ? `(Maks ${rp(c.max_limit_per_claim)})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                    <label className="block font-medium text-slate-600 mb-1">Judul Pengajuan *</label>
                                    <input
                                        type="text"
                                        required
                                        value={claimForm.data.title}
                                        onChange={(e) => claimForm.setData('title', e.target.value)}
                                        placeholder="Mis. Klaim Transport Kunjungan Klien Desember"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Tanggal Pengajuan *</label>
                                    <input
                                        type="date"
                                        required
                                        value={claimForm.data.claim_date}
                                        onChange={(e) => claimForm.setData('claim_date', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                            </div>

                            <div className="border border-slate-200 rounded-xl p-3 space-y-2.5 bg-slate-50/60">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-slate-800">Rincian Item Struk</span>
                                    <button type="button" onClick={addItemRow} className="text-xs font-semibold text-slate-900 hover:underline">
                                        + Tambah Baris Item
                                    </button>
                                </div>
                                {claimForm.data.items.map((it, idx) => (
                                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                                        <input
                                            type="text"
                                            required
                                            placeholder="Deskripsi biaya..."
                                            value={it.description}
                                            onChange={(e) => updateItemRow(idx, 'description', e.target.value)}
                                            className="col-span-5 border border-slate-300 bg-white rounded-lg px-2.5 py-1.5"
                                        />
                                        <input
                                            type="date"
                                            required
                                            value={it.expense_date}
                                            onChange={(e) => updateItemRow(idx, 'expense_date', e.target.value)}
                                            className="col-span-3 border border-slate-300 bg-white rounded-lg px-2.5 py-1.5"
                                        />
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            placeholder="Nominal Rp"
                                            value={it.amount}
                                            onChange={(e) => updateItemRow(idx, 'amount', e.target.value)}
                                            className="col-span-3 border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 font-mono"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeItemRow(idx)}
                                            disabled={claimForm.data.items.length <= 1}
                                            className="col-span-1 text-center text-slate-400 hover:text-rose-600 disabled:opacity-30 text-base"
                                        >
                                            &times;
                                        </button>
                                    </div>
                                ))}
                                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                                    <span className="text-slate-500">
                                        {selectedCategoryObj?.max_limit_per_claim
                                            ? `Batas kategori: ${rp(selectedCategoryObj.max_limit_per_claim)}`
                                            : 'Tanpa batas plafon'}
                                    </span>
                                    <span className="font-mono font-bold text-sm text-slate-900">Total: {rp(claimTotalDraft)}</span>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowClaimModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={claimForm.processing}
                                    className="px-4 py-2 bg-[#0B0F17] text-white rounded-lg font-semibold hover:bg-slate-800 disabled:opacity-50"
                                >
                                    {claimForm.processing ? 'Menyimpan...' : 'Simpan Klaim'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Detail Klaim & Rekening Pencairan */}
            {detailClaim && (
                <div onClick={() => setDetailClaim(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">{detailClaim.claim_number} — {detailClaim.title}</h3>
                                <p className="text-xs text-slate-500">{detailClaim.category_name} &bull; Tanggal Klaim: {detailClaim.claim_date}</p>
                            </div>
                            <button type="button" onClick={() => setDetailClaim(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <div className="p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                                <div>
                                    <div className="text-[11px] text-slate-400 uppercase font-medium">Pengaju Klaim</div>
                                    <div className="font-semibold text-slate-900 mt-0.5">{detailClaim.employee?.full_name}</div>
                                    <div className="text-slate-500 font-mono">{detailClaim.employee?.employee_code} &bull; {detailClaim.branch_name}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400 uppercase font-medium">Rekening Pencairan Karyawan</div>
                                    <div className="font-semibold text-slate-900 mt-0.5">
                                        {detailClaim.employee?.bank_name || 'Bank belum diisi'} —{' '}
                                        <span className="font-mono">{detailClaim.employee?.bank_account_number || '-'}</span>
                                    </div>
                                    <div className="text-slate-500">a.n. {detailClaim.employee?.bank_account_holder || detailClaim.employee?.full_name || '-'}</div>
                                </div>
                            </div>

                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="px-3 py-2">Tanggal Biaya</th>
                                            <th className="px-3 py-2">Deskripsi</th>
                                            <th className="px-3 py-2">Bukti</th>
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

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                                <span className="text-slate-500">
                                    Status saat ini: <strong className="text-slate-900">{STATUS_BADGES[detailClaim.status]?.label || detailClaim.status}</strong>
                                </span>
                                <div className="flex gap-2">
                                    {(detailClaim.status === 'pending' || detailClaim.status === 'approved_manager') && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setConfirmAction({ type: 'reject', target: detailClaim })}
                                                className="px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold"
                                            >
                                                Tolak
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setConfirmAction({ type: 'approve', target: detailClaim })}
                                                className="px-3.5 py-2 rounded-lg bg-[#0B0F17] text-white hover:bg-slate-800 font-semibold"
                                            >
                                                Verifikasi &amp; Setujui
                                            </button>
                                        </>
                                    )}
                                    {detailClaim.status === 'verified_finance' && (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmAction({ type: 'pay', target: detailClaim })}
                                            className="px-3.5 py-2 rounded-lg bg-[#0B0F17] text-white hover:bg-slate-800 font-semibold"
                                        >
                                            Tandai Sudah Ditransfer (Paid)
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Table Card */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                            <button
                                type="button"
                                onClick={() => setShowCatModal(true)}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Plafon Kategori ({categories.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowClaimModal(true)}
                                className="px-3.5 py-1.5 rounded-lg bg-[#0B0F17] text-white text-xs font-semibold hover:bg-slate-800"
                            >
                                + Catat Klaim
                            </button>
                        </div>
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
                            placeholder="Cari No. Klaim, judul, atau nama karyawan..."
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-64"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">No. Klaim</th>
                                <th className="px-4 py-3">Karyawan</th>
                                <th className="px-4 py-3">Judul &amp; Kategori</th>
                                <th className="px-4 py-3">Rekening Tujuan</th>
                                <th className="px-4 py-3 text-right">Total Klaim</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada data klaim reimbursement sesuai filter.</td></tr>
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
                                            <div className="font-semibold text-slate-900">{r.employee?.full_name || '-'}</div>
                                            <div className="text-[11px] text-slate-400 font-mono">{r.employee?.employee_code} &bull; {r.branch_name}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-slate-900">{r.title}</div>
                                            <div className="text-[11px] text-slate-500">{r.category_name} ({(r.items || []).length} item)</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-slate-600">
                                            {r.employee?.bank_name ? `${r.employee.bank_name} • ${r.employee.bank_account_number || '-'}` : '-'}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                                            {rp(r.total_amount)}
                                        </td>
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
                                                Detail
                                            </button>
                                            {(r.status === 'pending' || r.status === 'approved_manager') && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ type: 'approve', target: r })}
                                                        className="px-2.5 py-1 rounded-md bg-[#0B0F17] text-white hover:bg-slate-800 font-medium"
                                                    >
                                                        Setujui
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ type: 'reject', target: r })}
                                                        className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                                                    >
                                                        Tolak
                                                    </button>
                                                </>
                                            )}
                                            {r.status === 'verified_finance' && (
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmAction({ type: 'pay', target: r })}
                                                    className="px-2.5 py-1 rounded-md bg-[#0B0F17] text-white hover:bg-slate-800 font-medium"
                                                >
                                                    Tandai Paid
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
