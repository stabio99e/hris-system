import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const formatFileSize = (bytes) => {
    const n = Number(bytes || 0);
    if (n <= 0) return '-';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDate = (raw) => {
    if (!raw) return '-';
    return String(raw).split('T')[0].split(' ')[0];
};

const STATUS_BADGE = {
    pending: { label: 'Menunggu', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    processing: { label: 'Diproses', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
    completed: { label: 'Selesai / Terbit', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    rejected: { label: 'Ditolak', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export default function DocumentManagement({
    documents,
    requests,
    categories = [],
    employees = [],
    summary = {},
    filters = {},
}) {
    const { props } = usePage();
    const flashSuccess = props.flash?.success;

    const [activeTab, setActiveTab] = useState('archive'); // archive | requests | categories
    const [searchText, setSearchText] = useState(filters.search || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || '');
    const [scopeFilter, setScopeFilter] = useState(filters.scope || '');
    const [reqStatusFilter, setReqStatusFilter] = useState(filters.request_status || '');

    // Upload Document Modal
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const docForm = useForm({
        title: '',
        category: categories[0]?.name || '',
        description: '',
        is_company_wide: true,
        employee_id: '',
        file: null,
    });

    // Category Modal
    const [catModalOpen, setCatModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const catForm = useForm({
        name: '',
        code: '',
        description: '',
        allow_employee_request: false,
        requires_note: true,
        is_active: true,
    });

    // Request Processing Modal (complete or reject)
    const [processTarget, setProcessTarget] = useState(null); // { req, mode: 'complete' | 'reject' }
    const reqProcessForm = useForm({
        action: 'complete',
        title: '',
        hr_notes: '',
        file: null,
    });

    // Confirm Delete Modal
    const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'doc' | 'cat', id, label }
    const [deleting, setDeleting] = useState(false);

    const applyFilters = (overrides = {}) => {
        router.get(
            '/portal/hr/documents',
            {
                search: overrides.search !== undefined ? overrides.search : searchText,
                category: overrides.category !== undefined ? overrides.category : categoryFilter,
                scope: overrides.scope !== undefined ? overrides.scope : scopeFilter,
                request_status:
                    overrides.request_status !== undefined ? overrides.request_status : reqStatusFilter,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openUploadModal = () => {
        docForm.reset();
        docForm.clearErrors();
        docForm.setData('category', categories[0]?.name || '');
        setUploadModalOpen(true);
    };

    const submitDocument = (e) => {
        e.preventDefault();
        docForm.post('/portal/hr/documents', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setUploadModalOpen(false);
                docForm.reset();
            },
        });
    };

    const openCreateCategory = () => {
        setEditingCategory(null);
        catForm.reset();
        catForm.clearErrors();
        catForm.setData({
            name: '',
            code: '',
            description: '',
            allow_employee_request: false,
            requires_note: true,
            is_active: true,
        });
        setCatModalOpen(true);
    };

    const openEditCategory = (cat) => {
        setEditingCategory(cat);
        catForm.clearErrors();
        catForm.setData({
            name: cat.name,
            code: cat.code,
            description: cat.description || '',
            allow_employee_request: !!cat.allow_employee_request,
            requires_note: !!cat.requires_note,
            is_active: !!cat.is_active,
        });
        setCatModalOpen(true);
    };

    const submitCategory = (e) => {
        e.preventDefault();
        if (editingCategory) {
            catForm.put(`/portal/hr/documents/categories/${editingCategory.id}`, {
                preserveScroll: true,
                onSuccess: () => setCatModalOpen(false),
            });
        } else {
            catForm.post('/portal/hr/documents/categories', {
                preserveScroll: true,
                onSuccess: () => setCatModalOpen(false),
            });
        }
    };

    const openProcessModal = (req, mode) => {
        setProcessTarget({ req, mode });
        reqProcessForm.clearErrors();
        reqProcessForm.setData({
            action: mode,
            title: req.title || req.category_name || '',
            hr_notes: '',
            file: null,
        });
    };

    const submitProcessRequest = (e) => {
        e.preventDefault();
        if (!processTarget) return;
        reqProcessForm.post(`/portal/hr/documents/requests/${processTarget.req.id}/process`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setProcessTarget(null);
                reqProcessForm.reset();
            },
        });
    };

    const markProcessing = (reqId) => {
        router.post(
            `/portal/hr/documents/requests/${reqId}/process`,
            { action: 'processing' },
            { preserveScroll: true }
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        const url =
            deleteTarget.type === 'doc'
                ? `/portal/hr/documents/${deleteTarget.id}`
                : `/portal/hr/documents/categories/${deleteTarget.id}`;

        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const docRows = documents?.data || [];
    const reqRows = requests?.data || [];
    const docLinks = documents?.links || [];
    const reqLinks = requests?.links || [];

    return (
        <PortalLayout
            portal="hr"
            title="Document Management"
            subtitle="Kelola kategori dokumen, arsip kontrak/kebijakan, dan pengajuan surat karyawan"
        >
            <div className="space-y-5">
                {flashSuccess && (
                    <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                        {flashSuccess}
                    </div>
                )}

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                        <div className="text-xs text-slate-500 font-medium">Total Dokumen</div>
                        <div className="mt-1.5 text-2xl font-bold text-slate-900">
                            {summary.total_documents ?? 0}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400">Aktif di arsip HR</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                        <div className="text-xs text-slate-500 font-medium">Dokumen Perusahaan</div>
                        <div className="mt-1.5 text-2xl font-bold text-slate-900">
                            {summary.company_documents ?? 0}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400">Terlihat semua karyawan</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                        <div className="text-xs text-slate-500 font-medium">Pengajuan Aktif</div>
                        <div className="mt-1.5 text-2xl font-bold text-amber-600">
                            {summary.pending_requests ?? 0}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400">Menunggu / diproses</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                        <div className="text-xs text-slate-500 font-medium">Surat Diterbitkan</div>
                        <div className="mt-1.5 text-2xl font-bold text-emerald-600">
                            {summary.completed_requests ?? 0}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400">Tersedia untuk diunduh</div>
                    </div>
                </div>

                {/* Tabs & Primary Actions */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
                            <button
                                type="button"
                                onClick={() => setActiveTab('archive')}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                                    activeTab === 'archive'
                                        ? 'bg-[#0E3A8F] text-white'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Arsip Dokumen ({documents?.total ?? docRows.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('requests')}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition flex items-center gap-1.5 ${
                                    activeTab === 'requests'
                                        ? 'bg-[#0E3A8F] text-white'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <span>Pengajuan Surat</span>
                                {(summary.pending_requests ?? 0) > 0 && (
                                    <span
                                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                            activeTab === 'requests'
                                                ? 'bg-white text-[#0A1E46]'
                                                : 'bg-amber-100 text-amber-800'
                                        }`}
                                    >
                                        {summary.pending_requests}
                                    </span>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('categories')}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                                    activeTab === 'categories'
                                        ? 'bg-[#0E3A8F] text-white'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Kategori Dokumen ({categories.length})
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={openCreateCategory}
                                className="px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                            >
                                + Tambah Kategori
                            </button>
                            <button
                                type="button"
                                onClick={openUploadModal}
                                className="px-3.5 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] transition"
                            >
                                + Upload Dokumen
                            </button>
                        </div>
                    </div>

                    {/* TAB 1: ARSIP DOKUMEN */}
                    {activeTab === 'archive' && (
                        <div>
                            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-2.5">
                                <input
                                    type="text"
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                    placeholder="Cari judul dokumen atau karyawan..."
                                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white w-64 focus:outline-none focus:border-slate-500"
                                />
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => {
                                        setCategoryFilter(e.target.value);
                                        applyFilters({ category: e.target.value });
                                    }}
                                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:outline-none"
                                >
                                    <option value="">Semua Kategori</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.name}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={scopeFilter}
                                    onChange={(e) => {
                                        setScopeFilter(e.target.value);
                                        applyFilters({ scope: e.target.value });
                                    }}
                                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:outline-none"
                                >
                                    <option value="">Semua Cakupan</option>
                                    <option value="company">Perusahaan (Umum)</option>
                                    <option value="employee">Khusus Karyawan</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() => applyFilters()}
                                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
                                >
                                    Terapkan
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                            <th className="px-5 py-3">Judul Dokumen</th>
                                            <th className="px-5 py-3">Kategori</th>
                                            <th className="px-5 py-3">Penerima / Cakupan</th>
                                            <th className="px-5 py-3">Ukuran</th>
                                            <th className="px-5 py-3">Tanggal</th>
                                            <th className="px-5 py-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {docRows.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                                                    Belum ada dokumen yang diunggah. Klik <strong>+ Upload Dokumen</strong> untuk menambahkan.
                                                </td>
                                            </tr>
                                        ) : (
                                            docRows.map((doc) => (
                                                <tr key={doc.id} className="hover:bg-slate-50/60">
                                                    <td className="px-5 py-3.5">
                                                        <div className="font-semibold text-slate-900">{doc.title}</div>
                                                        {doc.description && (
                                                            <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                                                                {doc.description}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px]">
                                                            {doc.category}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        {doc.is_company_wide ? (
                                                            <span className="inline-flex px-2 py-0.5 rounded-md bg-[#0E3A8F] text-white text-[11px] font-medium">
                                                                Seluruh Perusahaan
                                                            </span>
                                                        ) : (
                                                            <div>
                                                                <div className="font-medium text-slate-800">{doc.employee_name || '-'}</div>
                                                                <div className="text-[11px] text-slate-400">
                                                                    {doc.employee_code || ''} {doc.branch_name ? `• ${doc.branch_name}` : ''}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-600">{formatFileSize(doc.file_size)}</td>
                                                    <td className="px-5 py-3.5 text-slate-500">{formatDate(doc.created_at)}</td>
                                                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                                                        <a
                                                            href={`/portal/hr/documents/${doc.id}/download`}
                                                            className="inline-flex items-center px-2.5 py-1 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium text-[11px]"
                                                        >
                                                            Download
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setDeleteTarget({ type: 'doc', id: doc.id, label: doc.title })
                                                            }
                                                            className="text-rose-600 hover:text-rose-800 font-medium text-[11px]"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {docLinks.length > 3 && (
                                <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-end gap-1">
                                    {docLinks.map((lnk, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={!lnk.url}
                                            onClick={() => lnk.url && router.get(lnk.url, {}, { preserveState: true })}
                                            className={`px-2.5 py-1 rounded text-xs border ${
                                                lnk.active
                                                    ? 'bg-[#0E3A8F] text-white border-[#0E3A8F]'
                                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 disabled:opacity-40'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: lnk.label }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 2: PENGAJUAN SURAT KARYAWAN */}
                    {activeTab === 'requests' && (
                        <div>
                            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-2">
                                {['', 'pending', 'processing', 'completed', 'rejected'].map((st) => {
                                    const label =
                                        st === ''
                                            ? 'Semua Status'
                                            : STATUS_BADGE[st]?.label || st;
                                    const active = reqStatusFilter === st;
                                    return (
                                        <button
                                            key={st || 'all'}
                                            type="button"
                                            onClick={() => {
                                                setReqStatusFilter(st);
                                                applyFilters({ request_status: st });
                                            }}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                                                active
                                                    ? 'bg-[#0E3A8F] text-white border-[#0E3A8F]'
                                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                            <th className="px-5 py-3">No. / Karyawan</th>
                                            <th className="px-5 py-3">Jenis Surat</th>
                                            <th className="px-5 py-3">Keperluan</th>
                                            <th className="px-5 py-3">Status</th>
                                            <th className="px-5 py-3">Catatan HR</th>
                                            <th className="px-5 py-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {reqRows.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                                                    Belum ada pengajuan surat dari karyawan. Pastikan ada kategori dengan opsi <strong>Izinkan Pengajuan Karyawan</strong> aktif.
                                                </td>
                                            </tr>
                                        ) : (
                                            reqRows.map((r) => {
                                                const st = STATUS_BADGE[r.status] || STATUS_BADGE.pending;
                                                return (
                                                    <tr key={r.id} className="hover:bg-slate-50/60 align-top">
                                                        <td className="px-5 py-3.5">
                                                            <div className="font-mono text-[11px] text-slate-400">{r.request_number}</div>
                                                            <div className="font-semibold text-slate-900 mt-0.5">{r.employee_name}</div>
                                                            <div className="text-[11px] text-slate-400">
                                                                {r.employee_code} {r.branch_name ? `• ${r.branch_name}` : ''}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-3.5">
                                                            <div className="font-semibold text-slate-800">{r.title}</div>
                                                            {r.category_name && (
                                                                <div className="text-[11px] text-slate-400">{r.category_name}</div>
                                                            )}
                                                            <div className="text-[11px] text-slate-400 mt-0.5">{formatDate(r.created_at)}</div>
                                                        </td>
                                                        <td className="px-5 py-3.5 max-w-xs text-slate-600">
                                                            {r.purpose || '-'}
                                                        </td>
                                                        <td className="px-5 py-3.5">
                                                            <span className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${st.cls}`}>
                                                                {st.label}
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-3.5 max-w-xs text-slate-500">
                                                            {r.hr_notes || '-'}
                                                        </td>
                                                        <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                                                            {r.status === 'pending' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => markProcessing(r.id)}
                                                                    className="px-2.5 py-1 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 text-[11px] font-medium"
                                                                >
                                                                    Proses
                                                                </button>
                                                            )}
                                                            {['pending', 'processing'].includes(r.status) && (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openProcessModal(r, 'complete')}
                                                                        className="px-2.5 py-1 rounded-md bg-[#0E3A8F] text-white hover:bg-[#0A2D73] text-[11px] font-semibold"
                                                                    >
                                                                        Terbitkan
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openProcessModal(r, 'reject')}
                                                                        className="text-rose-600 hover:text-rose-800 text-[11px] font-medium"
                                                                    >
                                                                        Tolak
                                                                    </button>
                                                                </>
                                                            )}
                                                            {r.status === 'completed' && r.document_id && (
                                                                <a
                                                                    href={`/portal/hr/documents/${r.document_id}/download`}
                                                                    className="inline-flex px-2.5 py-1 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 text-[11px] font-medium"
                                                                >
                                                                    Download Surat
                                                                </a>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {reqLinks.length > 3 && (
                                <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-end gap-1">
                                    {reqLinks.map((lnk, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={!lnk.url}
                                            onClick={() => lnk.url && router.get(lnk.url, {}, { preserveState: true })}
                                            className={`px-2.5 py-1 rounded text-xs border ${
                                                lnk.active
                                                    ? 'bg-[#0E3A8F] text-white border-[#0E3A8F]'
                                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 disabled:opacity-40'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: lnk.label }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 3: KATEGORI DOKUMEN */}
                    {activeTab === 'categories' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        <th className="px-5 py-3">Kode</th>
                                        <th className="px-5 py-3">Nama Kategori</th>
                                        <th className="px-5 py-3">Pengajuan Karyawan</th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                    {categories.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                                                Belum ada kategori dokumen. Contoh: <em>Surat Keterangan Kerja</em>, <em>Kontrak PKWT</em>, <em>Paklaring</em>, <em>Peraturan Perusahaan</em>.
                                            </td>
                                        </tr>
                                    ) : (
                                        categories.map((cat) => (
                                            <tr key={cat.id} className="hover:bg-slate-50/60">
                                                <td className="px-5 py-3.5 font-mono text-[11px] font-semibold text-slate-600">
                                                    {cat.code}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="font-semibold text-slate-900">{cat.name}</div>
                                                    {cat.description && (
                                                        <div className="text-[11px] text-slate-400 mt-0.5">{cat.description}</div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    {cat.allow_employee_request ? (
                                                        <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                                                            Bisa Diajukan Mobile
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-medium">
                                                            Arsip HR Saja
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <span
                                                        className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                                            cat.is_active
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        {cat.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 text-right space-x-3 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditCategory(cat)}
                                                        className="text-slate-700 hover:text-slate-950 font-semibold text-[11px]"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleteTarget({ type: 'cat', id: cat.id, label: cat.name })
                                                        }
                                                        className="text-rose-600 hover:text-rose-800 font-medium text-[11px]"
                                                    >
                                                        Hapus
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL: Upload Dokumen */}
            {uploadModalOpen && (
                <div
                    onClick={() => setUploadModalOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden"
                    >
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900">Upload Dokumen Baru</h3>
                            <button
                                type="button"
                                onClick={() => setUploadModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 text-xl leading-none"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={submitDocument} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Judul Dokumen *</label>
                                <input
                                    type="text"
                                    required
                                    value={docForm.data.title}
                                    onChange={(e) => docForm.setData('title', e.target.value)}
                                    placeholder="Contoh: Peraturan Perusahaan 2026 / PKWT Ryo"
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                                {docForm.errors.title && (
                                    <p className="text-xs text-rose-600 mt-1">{docForm.errors.title}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Kategori *</label>
                                {categories.length > 0 ? (
                                    <select
                                        required
                                        value={docForm.data.category}
                                        onChange={(e) => docForm.setData('category', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                                    >
                                        <option value="">-- Pilih Kategori --</option>
                                        {categories.map((c) => (
                                            <option key={c.id} value={c.name}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        required
                                        value={docForm.data.category}
                                        onChange={(e) => docForm.setData('category', e.target.value)}
                                        placeholder="Contoh: Kontrak Kerja / Kebijakan"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                    />
                                )}
                                {docForm.errors.category && (
                                    <p className="text-xs text-rose-600 mt-1">{docForm.errors.category}</p>
                                )}
                            </div>

                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                                <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={docForm.data.is_company_wide}
                                        onChange={(e) => docForm.setData('is_company_wide', e.target.checked)}
                                        className="rounded border-slate-300"
                                    />
                                    <span>Berlaku untuk seluruh karyawan perusahaan</span>
                                </label>
                                {!docForm.data.is_company_wide && (
                                    <div>
                                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                                            Pilih Karyawan Penerima *
                                        </label>
                                        <select
                                            required
                                            value={docForm.data.employee_id}
                                            onChange={(e) => docForm.setData('employee_id', e.target.value)}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                                        >
                                            <option value="">-- Pilih Karyawan --</option>
                                            {employees.map((emp) => (
                                                <option key={emp.id} value={emp.id}>
                                                    {emp.employee_code} — {emp.full_name}
                                                </option>
                                            ))}
                                        </select>
                                        {docForm.errors.employee_id && (
                                            <p className="text-xs text-rose-600 mt-1">{docForm.errors.employee_id}</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Keterangan (Opsional)</label>
                                <textarea
                                    rows={2}
                                    value={docForm.data.description}
                                    onChange={(e) => docForm.setData('description', e.target.value)}
                                    placeholder="Catatan singkat mengenai dokumen ini..."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">
                                    File Dokumen (PDF, JPG, PNG, DOC, DOCX • Maks. 10 MB) *
                                </label>
                                <input
                                    type="file"
                                    required
                                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                    onChange={(e) => docForm.setData('file', e.target.files?.[0] || null)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                                />
                                {docForm.errors.file && (
                                    <p className="text-xs text-rose-600 mt-1">{docForm.errors.file}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setUploadModalOpen(false)}
                                    className="px-4 py-2 border border-slate-300 rounded-lg text-xs"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={docForm.processing}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    {docForm.processing ? 'Mengunggah...' : 'Simpan & Upload'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: Tambah / Edit Kategori Dokumen */}
            {catModalOpen && (
                <div
                    onClick={() => setCatModalOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden"
                    >
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900">
                                {editingCategory ? 'Edit Kategori Dokumen' : 'Tambah Kategori Dokumen'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setCatModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 text-xl leading-none"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={submitCategory} className="p-6 space-y-4">
                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Nama Kategori *</label>
                                    <input
                                        type="text"
                                        required
                                        value={catForm.data.name}
                                        onChange={(e) => catForm.setData('name', e.target.value)}
                                        placeholder="Surat Keterangan Kerja"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kode *</label>
                                    <input
                                        type="text"
                                        required
                                        value={catForm.data.code}
                                        onChange={(e) => catForm.setData('code', e.target.value.toUpperCase())}
                                        placeholder="SKK"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Deskripsi (Opsional)</label>
                                <textarea
                                    rows={2}
                                    value={catForm.data.description}
                                    onChange={(e) => catForm.setData('description', e.target.value)}
                                    placeholder="Contoh: Untuk pengajuan visa, KPR, atau pembukaan rekening."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                />
                            </div>
                            <div className="space-y-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
                                <label className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={catForm.data.allow_employee_request}
                                        onChange={(e) => catForm.setData('allow_employee_request', e.target.checked)}
                                        className="rounded border-slate-300"
                                    />
                                    <span>Izinkan karyawan mengajukan surat ini dari aplikasi</span>
                                </label>
                                <label className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={catForm.data.requires_note}
                                        onChange={(e) => catForm.setData('requires_note', e.target.checked)}
                                        className="rounded border-slate-300"
                                    />
                                    <span>Wajibkan karyawan mengisi keperluan pengajuan</span>
                                </label>
                                <label className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={catForm.data.is_active}
                                        onChange={(e) => catForm.setData('is_active', e.target.checked)}
                                        className="rounded border-slate-300"
                                    />
                                    <span>Status Aktif</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setCatModalOpen(false)}
                                    className="px-4 py-2 border border-slate-300 rounded-lg text-xs"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={catForm.processing}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    {catForm.processing ? 'Menyimpan...' : 'Simpan Kategori'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: Terbitkan / Tolak Pengajuan Surat */}
            {processTarget && (
                <div
                    onClick={() => setProcessTarget(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden"
                    >
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className={`text-sm font-bold ${processTarget.mode === 'reject' ? 'text-rose-700' : 'text-slate-900'}`}>
                                {processTarget.mode === 'reject'
                                    ? 'Tolak Pengajuan Surat'
                                    : 'Upload & Terbitkan Surat'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setProcessTarget(null)}
                                className="text-slate-400 hover:text-slate-600 text-xl leading-none"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={submitProcessRequest} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                                <div className="font-mono text-[10.5px] text-slate-400">{processTarget.req.request_number}</div>
                                <div className="font-semibold text-slate-900 mt-0.5">{processTarget.req.employee_name}</div>
                                <div className="text-slate-600 mt-0.5">{processTarget.req.title}</div>
                            </div>

                            {processTarget.mode === 'complete' && (
                                <>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Judul Dokumen Terbit *</label>
                                        <input
                                            type="text"
                                            required
                                            value={reqProcessForm.data.title}
                                            onChange={(e) => reqProcessForm.setData('title', e.target.value)}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">
                                            File Surat Jadi (PDF, JPG, PNG, DOC, DOCX • Maks. 10 MB) *
                                        </label>
                                        <input
                                            type="file"
                                            required
                                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                            onChange={(e) => reqProcessForm.setData('file', e.target.files?.[0] || null)}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                                        />
                                        {reqProcessForm.errors.file && (
                                            <p className="text-xs text-rose-600 mt-1">{reqProcessForm.errors.file}</p>
                                        )}
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">
                                    {processTarget.mode === 'reject' ? 'Alasan Penolakan *' : 'Catatan HR (Opsional)'}
                                </label>
                                <textarea
                                    rows={3}
                                    required={processTarget.mode === 'reject'}
                                    value={reqProcessForm.data.hr_notes}
                                    onChange={(e) => reqProcessForm.setData('hr_notes', e.target.value)}
                                    placeholder={
                                        processTarget.mode === 'reject'
                                            ? 'Jelaskan alasan pengajuan ditolak...'
                                            : 'Catatan tambahan untuk karyawan...'
                                    }
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                />
                                {reqProcessForm.errors.hr_notes && (
                                    <p className="text-xs text-rose-600 mt-1">{reqProcessForm.errors.hr_notes}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setProcessTarget(null)}
                                    className="px-4 py-2 border border-slate-300 rounded-lg text-xs"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={reqProcessForm.processing}
                                    className={`px-4 py-2 text-white rounded-lg text-xs font-semibold disabled:opacity-50 ${
                                        processTarget.mode === 'reject'
                                            ? 'bg-rose-600 hover:bg-rose-700'
                                            : 'bg-[#0E3A8F] hover:bg-[#0A2D73]'
                                    }`}
                                >
                                    {reqProcessForm.processing
                                        ? 'Memproses...'
                                        : processTarget.mode === 'reject'
                                            ? 'Tolak Pengajuan'
                                            : 'Terbitkan & Kirim ke Karyawan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={!!deleteTarget}
                title={deleteTarget?.type === 'cat' ? 'Hapus Kategori Dokumen' : 'Hapus Dokumen'}
                description={`Yakin ingin menghapus "${deleteTarget?.label}"? Data akan dinonaktifkan dari daftar aktif.`}
                confirmLabel="Hapus"
                processing={deleting}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
            />
        </PortalLayout>
    );
}
