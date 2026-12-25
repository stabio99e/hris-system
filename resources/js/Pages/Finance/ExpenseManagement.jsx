import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const EXPENSE_CATEGORIES = [
    'Operasional Kantor',
    'Utilitas & Internet',
    'Sewa & Gedung',
    'Software & SaaS',
    'Pemasaran & Iklan',
    'Perjalanan & Transport',
    'Pajak & Legal',
    'Lainnya',
];

export default function ExpenseManagement({
    expenses = { data: [], links: [] },
    summary = {},
    branches = [],
    filters = {},
    supportsTrash = true,
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = expenses.data || [];

    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || '');
    const [monthFilter, setMonthFilter] = useState(filters.month || '');
    const [yearFilter, setYearFilter] = useState(filters.year || '');
    const [search, setSearch] = useState(filters.search || '');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [importOpen, setImportOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null); // { item, force: bool }
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    const todayStr = new Date().toISOString().slice(0, 10);
    const form = useForm({
        branch_id: branches[0]?.id || '',
        category: EXPENSE_CATEGORIES[0],
        title: '',
        amount: '',
        expense_date: todayStr,
        vendor_name: '',
        status: 'recorded',
        receipt: null,
    });

    const importForm = useForm({ file: null });

    const applyFilters = (next = {}) => {
        const params = {
            status: next.status !== undefined ? next.status : statusFilter,
            category: next.category !== undefined ? next.category : categoryFilter,
            month: next.month !== undefined ? next.month : monthFilter,
            year: next.year !== undefined ? next.year : yearFilter,
            search: next.search !== undefined ? next.search : search,
        };
        router.get('/portal/finance/expenses', params, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        form.setData({
            branch_id: branches[0]?.id || '',
            category: EXPENSE_CATEGORIES[0],
            title: '',
            amount: '',
            expense_date: todayStr,
            vendor_name: '',
            status: 'recorded',
            receipt: null,
        });
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        form.setData({
            branch_id: item.branch_id || '',
            category: item.category || EXPENSE_CATEGORIES[0],
            title: item.title || '',
            amount: item.amount || '',
            expense_date: String(item.expense_date || todayStr).slice(0, 10),
            vendor_name: item.vendor_name || '',
            status: item.status || 'recorded',
            receipt: null,
        });
        setModalOpen(true);
    };

    const submitExpense = (e) => {
        e.preventDefault();
        const url = editingItem
            ? `/portal/finance/expenses/${editingItem.id}/update`
            : '/portal/finance/expenses';

        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/finance/expenses/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setImportOpen(false);
                importForm.reset();
            },
        });
    };

    const handleConfirmDelete = (password) => {
        if (!deleteTarget) return;
        setDeleteProcessing(true);
        const url = deleteTarget.force
            ? `/portal/finance/expenses/${deleteTarget.item.id}/force`
            : `/portal/finance/expenses/${deleteTarget.item.id}`;

        router.delete(url, {
            data: { password },
            preserveScroll: true,
            onFinish: () => setDeleteProcessing(false),
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const statusTabs = [
        { key: '', label: 'Semua Aktif' },
        { key: 'recorded', label: 'Tercatat (Recorded)' },
        { key: 'reconciled', label: 'Terekonsiliasi' },
        ...(supportsTrash ? [{ key: 'trashed', label: `Sampah (${summary.trashed_count ?? 0})` }] : []),
    ];

    return (
        <PortalLayout portal="finance" title="Expense Management" subtitle="Pencatatan pengeluaran operasional perusahaan, bukti transaksi, dan rekonsiliasi bank">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && !deleteTarget && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            <ConfirmModal
                open={!!deleteTarget}
                title={deleteTarget?.force ? 'Hapus Permanen Pengeluaran' : 'Pindahkan Pengeluaran ke Sampah'}
                description={
                    <>
                        Pengeluaran <strong>{deleteTarget?.item?.title}</strong> senilai{' '}
                        <strong>{rp(deleteTarget?.item?.amount)}</strong>{' '}
                        {deleteTarget?.force
                            ? 'akan dihapus permanen dari database dan tidak dapat dikembalikan.'
                            : 'akan dipindahkan ke tab Sampah. Masukkan kata sandi akun Anda untuk melanjutkan:'}
                    </>
                }
                confirmLabel={deleteTarget?.force ? 'Hapus Permanen' : 'Hapus Pengeluaran'}
                variant="danger"
                requirePassword={true}
                processing={deleteProcessing}
                error={pageErrors.password}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Total Pengeluaran ({summary.total_count ?? 0} transaksi)</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{rp(summary.total_amount)}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Sudah Direkonsiliasi</div>
                    <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">{rp(summary.reconciled_amount)}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Belum Direkonsiliasi</div>
                    <div className="mt-1 text-xl font-bold text-amber-600 tabular-nums">{rp(summary.recorded_amount)}</div>
                </div>
            </div>

            {/* Modal Create / Edit Expense */}
            {modalOpen && (
                <div onClick={() => setModalOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingItem ? 'Edit Pengeluaran Operasional' : 'Catat Pengeluaran Baru'}
                            </h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitExpense} className="p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Tanggal Transaksi *</label>
                                    <input
                                        type="date"
                                        required
                                        value={form.data.expense_date}
                                        onChange={(e) => form.setData('expense_date', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Kategori *</label>
                                    <select
                                        value={form.data.category}
                                        onChange={(e) => form.setData('category', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                    >
                                        {EXPENSE_CATEGORIES.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Judul / Keterangan Pengeluaran *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.title}
                                    onChange={(e) => form.setData('title', e.target.value)}
                                    placeholder="Mis. Pembayaran Tagihan Listrik & Internet Kantor"
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Nominal (Rp) *</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={form.data.amount}
                                        onChange={(e) => form.setData('amount', e.target.value)}
                                        placeholder="1500000"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Nama Vendor / Penerima</label>
                                    <input
                                        type="text"
                                        value={form.data.vendor_name}
                                        onChange={(e) => form.setData('vendor_name', e.target.value)}
                                        placeholder="PT PLN / Telkom / Toko..."
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Cabang</label>
                                    <select
                                        value={form.data.branch_id}
                                        onChange={(e) => form.setData('branch_id', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                    >
                                        {branches.length > 1 && <option value="">Umum / Semua Cabang</option>}
                                        {branches.map((b) => (
                                            <option key={b.id} value={b.id}>{b.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Status Rekonsiliasi</label>
                                    <select
                                        value={form.data.status}
                                        onChange={(e) => form.setData('status', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                    >
                                        <option value="recorded">Tercatat (Recorded)</option>
                                        <option value="reconciled">Terekonsiliasi (Reconciled)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Upload Bukti / Invoice (Opsional — JPG, PNG, PDF maks 4MB)</label>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                                    onChange={(e) => form.setData('receipt', e.target.files[0] || null)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs file:mr-3 file:px-2.5 file:py-1 file:rounded file:border-0 file:bg-slate-100 file:text-slate-700 file:font-medium"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    {form.processing ? 'Menyimpan...' : 'Simpan Pengeluaran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import CSV */}
            {importOpen && (
                <div onClick={() => setImportOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Pengeluaran via CSV/Excel</h3>
                            <button type="button" onClick={() => setImportOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4 text-xs">
                            <p className="text-slate-500 leading-relaxed">
                                Unduh template terlebih dahulu, isi kolom <code className="bg-slate-100 px-1 rounded">expense_date, category, title, amount, vendor_name, branch_code</code>, lalu unggah file CSV.
                            </p>
                            <input
                                type="file"
                                required
                                accept=".csv,.txt"
                                onChange={(e) => importForm.setData('file', e.target.files[0] || null)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                            />
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setImportOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={importForm.processing}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    {importForm.processing ? 'Mengimpor...' : 'Mulai Import'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Main Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                            {statusTabs.map((t) => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter(t.key);
                                        applyFilters({ status: t.key });
                                    }}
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

                        <div className="flex flex-wrap gap-2">
                            <a
                                href="/portal/finance/expenses/template"
                                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Download Template
                            </a>
                            <button
                                type="button"
                                onClick={() => setImportOpen(true)}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Import CSV
                            </button>
                            <button
                                type="button"
                                onClick={openCreate}
                                className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73]"
                            >
                                + Catat Pengeluaran
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <select
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                applyFilters({ category: e.target.value });
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Kategori</option>
                            {EXPENSE_CATEGORIES.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        <select
                            value={monthFilter}
                            onChange={(e) => {
                                setMonthFilter(e.target.value);
                                applyFilters({ month: e.target.value });
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Bulan</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                                <option key={m} value={m}>Bulan {m}</option>
                            ))}
                        </select>
                        <input
                            type="number"
                            value={yearFilter}
                            onChange={(e) => {
                                setYearFilter(e.target.value);
                                applyFilters({ year: e.target.value });
                            }}
                            placeholder="Tahun (mis. 2026)"
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-36"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters({ search: e.target.value });
                            }}
                            placeholder="Cari judul atau vendor..."
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-56"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Tanggal</th>
                                <th className="px-4 py-3">Keterangan &amp; Vendor</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Cabang</th>
                                <th className="px-4 py-3">Bukti</th>
                                <th className="px-4 py-3 text-right">Nominal</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="8" className="px-4 py-10 text-center text-slate-400">Belum ada data pengeluaran pada filter ini.</td></tr>
                            )}
                            {rows.map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3 font-mono whitespace-nowrap text-slate-600">{String(r.expense_date).slice(0, 10)}</td>
                                    <td className="px-4 py-3">
                                        <div className="font-semibold text-slate-900">{r.title}</div>
                                        <div className="text-[11px] text-slate-400">
                                            {r.vendor_name || 'Tanpa vendor'} {r.recorded_by_name ? `• Dicatat ${r.recorded_by_name}` : ''}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-slate-700">{r.category}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{r.branch_name || 'Semua Cabang'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {r.receipt_url ? (
                                            <a href={r.receipt_url} target="_blank" rel="noreferrer" className="text-slate-900 underline font-medium">
                                                Lihat File
                                            </a>
                                        ) : (
                                            <span className="text-slate-400">-</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">{rp(r.amount)}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                            r.status === 'reconciled'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-slate-100 text-slate-700 border-slate-200'
                                        }`}>
                                            {r.status === 'reconciled' ? 'Reconciled' : 'Recorded'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                        {statusFilter === 'trashed' ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/portal/finance/expenses/${r.id}/restore`, {}, { preserveScroll: true })}
                                                    className="px-2.5 py-1 rounded-md border border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-medium"
                                                >
                                                    Pulihkan
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget({ item: r, force: true })}
                                                    className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                                                >
                                                    Hapus Permanen
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/portal/finance/expenses/${r.id}/reconcile`, {}, { preserveScroll: true })}
                                                    className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                                >
                                                    {r.status === 'reconciled' ? 'Batal Rekon' : 'Rekonsiliasi'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(r)}
                                                    className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget({ item: r, force: false })}
                                                    className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                                                >
                                                    Hapus
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {expenses.from ?? 1}–{expenses.to ?? rows.length} dari {expenses.total ?? rows.length} pengeluaran</span>
                        {expenses.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {expenses.links.map((link, idx) => (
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
