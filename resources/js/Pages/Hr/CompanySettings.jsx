import React, { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const TEMPLATE_OPTIONS = [
    {
        id: 'classic',
        name: 'Classic Corporate',
        desc: 'Hero split dengan kartu ringkasan perusahaan & grid 2 kolom.',
    },
    {
        id: 'modern',
        name: 'Modern Job Board',
        desc: 'Header profil perusahaan lembut, search kapsul & kartu ringkas.',
    },
    {
        id: 'minimal',
        name: 'Minimalist Editorial',
        desc: 'Tipografi bersih dengan daftar lowongan memanjang.',
    },
];

const COLOR_PRESETS = [
    { hex: '#0E3A8F', label: 'TepatHR Blue' },
    { hex: '#0F766E', label: 'Emerald Teal' },
    { hex: '#4338CA', label: 'Indigo' },
    { hex: '#B91C1C', label: 'Crimson' },
    { hex: '#0369A1', label: 'Ocean' },
    { hex: '#1E293B', label: 'Slate' },
];

function TemplateWireframe({ id, primary }) {
    if (id === 'modern') {
        return (
            <div className="h-16 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden flex flex-col">
                <div className="h-6 px-2 flex items-center justify-between" style={{ backgroundColor: `${primary}18` }}>
                    <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primary }} />
                        <span className="w-8 h-1.5 rounded bg-slate-400/60" />
                    </div>
                    <span className="w-5 h-1.5 rounded-full bg-white" />
                </div>
                <div className="flex-1 bg-white rounded-t-md -mt-1 p-2 grid grid-cols-2 gap-1.5">
                    <div className="rounded border border-slate-200 bg-slate-50/70" />
                    <div className="rounded border border-slate-200 bg-slate-50/70" />
                </div>
            </div>
        );
    }
    if (id === 'minimal') {
        return (
            <div className="h-16 rounded-lg border border-slate-200 bg-white p-2 flex flex-col justify-between">
                <div className="flex flex-col items-center gap-1">
                    <span className="w-10 h-1.5 rounded" style={{ backgroundColor: primary }} />
                    <span className="w-14 h-1 rounded bg-slate-200" />
                </div>
                <div className="space-y-1">
                    <div className="h-2.5 rounded border border-slate-200 bg-slate-50" />
                    <div className="h-2.5 rounded border border-slate-200 bg-slate-50" />
                </div>
            </div>
        );
    }
    return (
        <div className="h-16 rounded-lg border border-slate-200 bg-slate-50 p-2 flex flex-col justify-between">
            <div className="grid grid-cols-12 gap-1.5 items-center">
                <div className="col-span-7 space-y-1">
                    <span className="block w-12 h-1.5 rounded bg-slate-700/70" />
                    <span className="block w-8 h-2 rounded" style={{ backgroundColor: primary }} />
                </div>
                <div className="col-span-5 h-5 rounded border border-slate-200 bg-white" />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
                <div className="h-4 rounded border border-slate-200 bg-white" />
                <div className="h-4 rounded border border-slate-200 bg-white" />
            </div>
        </div>
    );
}

export default function CompanySettings({
    company,
    branches = [],
    limits = {},
    activeEmployees = 0,
    nextRenewalAmount = 0,
    canRenew = true,
    careerConfig = {},
}) {
    const { flash = {}, workspaces = [], errors: pageErrors = {} } = usePage().props;
    const [activeTab, setActiveTab] = useState(() =>
        typeof window !== 'undefined' && window.location.hash === '#portal-karir' ? 'career' : 'general'
    );
    const [showCompanyModal, setShowCompanyModal] = useState(false);
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [logoPreview, setLogoPreview] = useState(careerConfig.logo_url || '');
    const [logoBroken, setLogoBroken] = useState(false);

    const companyForm = useForm({ name: '', industry: '' });
    const importForm = useForm({ file: null });
    const careerForm = useForm({
        slug: careerConfig.slug || '',
        enabled: careerConfig.enabled ?? true,
        template: careerConfig.template || 'classic',
        primary_color: careerConfig.primary_color || '#0E3A8F',
        accent_color: careerConfig.accent_color || '#10B981',
        hero_title: careerConfig.hero_title || '',
        hero_subtitle: careerConfig.hero_subtitle || '',
        about_company: careerConfig.about_company || '',
        logo: null,
    });

    const branchForm = useForm({
        name: '',
        code: '',
        city: '',
        address: '',
        latitude: '',
        longitude: '',
        radius_meters: 100,
    });

    const submitCareerConfig = (e) => {
        e.preventDefault();
        careerForm.post('/portal/hr/recruitment/career-config', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => careerForm.setData('logo', null),
        });
    };

    const handleLogoPick = (file) => {
        careerForm.setData('logo', file || null);
        if (file) {
            setLogoBroken(false);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const submitCompany = (e) => {
        e.preventDefault();
        companyForm.post('/portal/hr/workspaces', {
            preserveScroll: true,
            onSuccess: () => {
                companyForm.reset();
                setShowCompanyModal(false);
            },
        });
    };

    const submitBranch = (e) => {
        e.preventDefault();
        branchForm.post('/portal/hr/branches', {
            preserveScroll: true,
            onSuccess: () => {
                branchForm.reset();
                setShowBranchModal(false);
            },
        });
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/hr/branches/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                importForm.reset();
                setShowImportModal(false);
            },
        });
    };

    const companyInitials = String(company?.name || 'HR')
        .replace(/^PT\.?\s*/i, '')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <PortalLayout
            portal="hr"
            title="Pengaturan Perusahaan"
            subtitle={`Kelola cabang, workspace, dan portal karir ${company?.name || ''}`}
        >
            {flash.success && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            {/* Clean Underline Settings Tabs */}
            <div className="border-b border-slate-200 mb-6 flex items-center gap-6">
                <button
                    type="button"
                    onClick={() => setActiveTab('general')}
                    className={`pb-3 text-xs font-bold border-b-2 transition ${
                        activeTab === 'general'
                            ? 'border-[#0E3A8F] text-[#0E3A8F]'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    Perusahaan &amp; Cabang ({branches.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('career')}
                    className={`pb-3 text-xs font-bold border-b-2 transition flex items-center gap-2 ${
                        activeTab === 'career'
                            ? 'border-[#0E3A8F] text-[#0E3A8F]'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                    <span>Portal Karir &amp; Branding</span>
                    <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            careerForm.data.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                    >
                        {careerForm.data.enabled ? 'Aktif' : 'Nonaktif'}
                    </span>
                </button>
            </div>

            {/* TAB 1: PERUSAHAAN & CABANG */}
            {activeTab === 'general' && (
                <div className="space-y-6">
                    {/* Compact Horizontal Subscription & Capacity Strip */}
                    <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="flex flex-wrap items-center gap-6">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Paket Aktif</span>
                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                                        {company?.billing_type === 'flat' ? 'Flat Bulanan' : 'Per Karyawan'}
                                    </span>
                                </div>
                                <div className="text-lg font-extrabold text-[#0A1E46] capitalize mt-0.5">
                                    {company?.subscription_plan}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                    Masa aktif: {company?.subscription_starts_at ? String(company.subscription_starts_at).slice(0, 10) : '-'} s/d{' '}
                                    <strong className="text-slate-800">{company?.subscription_ends_at ? String(company.subscription_ends_at).slice(0, 10) : '-'}</strong>
                                </div>
                            </div>

                            <div className="hidden sm:block h-10 w-px bg-slate-200" />

                            <div className="flex flex-wrap gap-6 text-xs">
                                <div>
                                    <div className="text-[11px] text-slate-400">Karyawan Aktif</div>
                                    <div className="font-bold text-slate-900 mt-0.5">
                                        {activeEmployees} / {limits.max_employees ?? 'Unlimited'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">Workspace</div>
                                    <div className="font-bold text-slate-900 mt-0.5">
                                        {workspaces.length} / {limits.max_companies ?? 'Unlimited'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">Perpanjangan</div>
                                    <div className="font-bold text-emerald-700 mt-0.5">
                                        {Number(nextRenewalAmount) > 0
                                            ? `Rp ${Number(nextRenewalAmount).toLocaleString('id-ID')}/bln`
                                            : 'Hubungi Sales'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Link
                                href="/portal/hr/billing"
                                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                            >
                                Kelola Billing &amp; Tagihan &rarr;
                            </Link>
                            <button
                                type="button"
                                onClick={() => setShowCompanyModal(true)}
                                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                            >
                                + Workspace
                            </button>
                        </div>
                    </div>

                    {/* Branches Table */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-sm font-bold text-[#0A1E46]">Daftar Cabang — {company?.name}</h2>
                                <p className="text-[11px] text-slate-500">
                                    Total {branches.length} / {limits.max_branches ?? 'Unlimited'} cabang terdaftar
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <a
                                    href="/portal/hr/branches/template"
                                    className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
                                >
                                    Download Template
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setShowImportModal(true)}
                                    className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
                                >
                                    Import Excel/CSV
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowBranchModal(true)}
                                    className="px-3.5 py-1.5 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-semibold rounded-lg"
                                >
                                    + Tambah Cabang
                                </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase text-[10px]">
                                    <tr>
                                        <th className="px-5 py-3">Kode</th>
                                        <th className="px-5 py-3">Nama Cabang</th>
                                        <th className="px-5 py-3">Kota</th>
                                        <th className="px-5 py-3">Radius GPS</th>
                                        <th className="px-5 py-3">Tipe</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {branches.map((b) => (
                                        <tr key={b.id} className="hover:bg-slate-50/70">
                                            <td className="px-5 py-3 font-mono text-slate-600">{b.code || '-'}</td>
                                            <td className="px-5 py-3 font-semibold text-slate-900">{b.name}</td>
                                            <td className="px-5 py-3 text-slate-600">{b.city || '-'}</td>
                                            <td className="px-5 py-3 font-mono text-slate-600">{b.radius_meters} m</td>
                                            <td className="px-5 py-3">
                                                <span
                                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                        b.is_headquarters
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {b.is_headquarters ? 'Headquarters' : 'Cabang'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: PORTAL KARIR & BRANDING */}
            {activeTab === 'career' && (
                <form id="portal-karir" onSubmit={submitCareerConfig} className="space-y-6">
                    {/* Section 1: Domain & Status */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-xl border border-slate-200 p-6">
                        <div className="lg:col-span-4 space-y-1">
                            <h2 className="text-sm font-bold text-[#0A1E46]">Alamat Subdomain &amp; Akses</h2>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Alamat publik portal karir perusahaan Anda. Setelah disimpan pertama kali, subdomain dikunci permanen untuk menjaga indeks Google.
                            </p>
                        </div>

                        <div className="lg:col-span-8 space-y-4">
                            {careerConfig.ops_suspended && (
                                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                                    <div className="font-bold">Portal Karir Ditangguhkan oleh Operator Platform</div>
                                    <p>
                                        {careerConfig.ops_suspended_reason || 'Portal karir perusahaan Anda dinonaktifkan sementara karena pelanggaran kebijakan.'}
                                    </p>
                                    <p className="text-[11px] text-rose-600">
                                        Akses publik &amp; pengindeksan Google (sitemap &amp; noindex) telah dinonaktifkan. Hubungi tim support TepatHR.ID untuk peninjauan ulang.
                                    </p>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                                <label className={`inline-flex items-center gap-2.5 text-xs font-semibold ${careerConfig.ops_suspended ? 'text-slate-400 cursor-not-allowed' : 'text-slate-800 cursor-pointer'}`}>
                                    <input
                                        type="checkbox"
                                        disabled={!!careerConfig.ops_suspended}
                                        checked={!!careerForm.data.enabled && !careerConfig.ops_suspended}
                                        onChange={(e) => careerForm.setData('enabled', e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 accent-[#0E3A8F] disabled:opacity-50"
                                    />
                                    Aktifkan Portal Karir Publik
                                </label>
                                {careerForm.data.enabled && (
                                    <div className="flex items-center gap-2">
                                        <a
                                            href={careerConfig.preview_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                                        >
                                            Preview &rarr;
                                        </a>
                                        <a
                                            href={careerConfig.subdomain_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-3 py-1.5 rounded-lg bg-[#EEF3FC] text-xs font-semibold text-[#0E3A8F] hover:bg-[#DCE5F5]"
                                        >
                                            Buka Subdomain
                                        </a>
                                    </div>
                                )}
                            </div>

                            <div>
                                <div className={`flex items-center border rounded-lg overflow-hidden ${careerConfig.slug_locked ? 'border-slate-200 bg-slate-50' : 'border-slate-300 bg-white'}`}>
                                    <input
                                        type="text"
                                        required
                                        readOnly={!!careerConfig.slug_locked}
                                        disabled={!!careerConfig.slug_locked}
                                        value={careerForm.data.slug}
                                        onChange={(e) => careerForm.setData('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                        placeholder="nama-perusahaan"
                                        className={`flex-1 px-3 py-2 text-xs font-mono focus:outline-none ${careerConfig.slug_locked ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''}`}
                                    />
                                    {careerConfig.slug_locked && (
                                        <span className="px-2 py-0.5 mr-2 rounded bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-700 shrink-0">
                                            Terkunci
                                        </span>
                                    )}
                                    <span className="px-3 py-2 bg-slate-100 border-l border-slate-200 text-xs font-mono text-slate-500">
                                        .{careerConfig.root_host || 'tepathr.id'}
                                    </span>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1.5">
                                    {careerConfig.slug_locked
                                        ? 'Subdomain terkunci permanen untuk mencegah link 404 pada mesin pencari.'
                                        : 'Perhatian: Subdomain hanya dapat diubah 1 kali saat penyimpanan pertama.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Template & Brand Colors */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-xl border border-slate-200 p-6">
                        <div className="lg:col-span-4 space-y-3">
                            <div>
                                <h2 className="text-sm font-bold text-[#0A1E46]">Template &amp; Warna Brand</h2>
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                    Pilih tata letak halaman portal karir dan sesuaikan warna identitas perusahaan Anda.
                                </p>
                            </div>

                            {/* Compact Live Brand Preview */}
                            <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-2.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Preview Header Brand</div>
                                <div className="flex items-center gap-2.5">
                                    {logoPreview && !logoBroken ? (
                                        <img
                                            src={logoPreview}
                                            alt={company?.name || 'Logo'}
                                            onError={() => setLogoBroken(true)}
                                            className="w-9 h-9 rounded-lg object-contain border border-slate-200 bg-white p-0.5 shrink-0"
                                        />
                                    ) : (
                                        <span
                                            className="w-9 h-9 rounded-lg text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                                            style={{ backgroundColor: careerForm.data.primary_color }}
                                        >
                                            {companyInitials}
                                        </span>
                                    )}
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-900 truncate">{company?.name}</div>
                                        <div className="text-[10px] text-slate-500 truncate">
                                            {careerForm.data.slug || 'perusahaan'}.{careerConfig.root_host || 'tepathr.id'}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                    <span
                                        className="px-2.5 py-1 rounded-md text-white text-[10px] font-bold"
                                        style={{ backgroundColor: careerForm.data.primary_color }}
                                    >
                                        Tombol Utama
                                    </span>
                                    <span
                                        className="px-2 py-1 rounded-md text-[10px] font-bold"
                                        style={{
                                            backgroundColor: `${careerForm.data.accent_color}20`,
                                            color: careerForm.data.primary_color,
                                        }}
                                    >
                                        Badge Aksen
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-8 space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {TEMPLATE_OPTIONS.map((tpl) => {
                                    const selected = careerForm.data.template === tpl.id;
                                    return (
                                        <button
                                            key={tpl.id}
                                            type="button"
                                            onClick={() => careerForm.setData('template', tpl.id)}
                                            className={`text-left p-3 rounded-xl border transition space-y-2.5 ${
                                                selected
                                                    ? 'border-[#0E3A8F] bg-[#EEF3FC]/40 ring-1 ring-[#0E3A8F]'
                                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                            }`}
                                        >
                                            <TemplateWireframe id={tpl.id} primary={careerForm.data.primary_color} />
                                            <div>
                                                <div className="flex items-center justify-between gap-1">
                                                    <span className="text-xs font-bold text-[#0A1E46]">{tpl.name}</span>
                                                    {selected && (
                                                        <span className="w-2 h-2 rounded-full bg-[#0E3A8F]" />
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{tpl.desc}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Warna Utama</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={careerForm.data.primary_color}
                                            onChange={(e) => careerForm.setData('primary_color', e.target.value)}
                                            className="h-9 w-10 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                                        />
                                        <input
                                            type="text"
                                            value={careerForm.data.primary_color}
                                            onChange={(e) => careerForm.setData('primary_color', e.target.value)}
                                            className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono uppercase"
                                        />
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-2">
                                        {COLOR_PRESETS.map((p) => (
                                            <button
                                                key={p.hex}
                                                type="button"
                                                title={p.label}
                                                onClick={() => careerForm.setData('primary_color', p.hex)}
                                                className={`w-5 h-5 rounded-full border transition ${
                                                    careerForm.data.primary_color?.toUpperCase() === p.hex
                                                        ? 'ring-2 ring-offset-1 ring-slate-800 border-white'
                                                        : 'border-slate-300'
                                                }`}
                                                style={{ backgroundColor: p.hex }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Warna Aksen</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={careerForm.data.accent_color}
                                            onChange={(e) => careerForm.setData('accent_color', e.target.value)}
                                            className="h-9 w-10 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                                        />
                                        <input
                                            type="text"
                                            value={careerForm.data.accent_color}
                                            onChange={(e) => careerForm.setData('accent_color', e.target.value)}
                                            className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono uppercase"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Logo & Konten Perusahaan */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-xl border border-slate-200 p-6">
                        <div className="lg:col-span-4 space-y-1">
                            <h2 className="text-sm font-bold text-[#0A1E46]">Logo &amp; Profil Perusahaan</h2>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Logo disimpan aman di CDN Private. Teks sambutan dan profil perusahaan akan tampil di halaman depan &amp; tab Tentang Perusahaan.
                            </p>
                        </div>

                        <div className="lg:col-span-8 space-y-4">
                            <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/50">
                                {logoPreview && !logoBroken ? (
                                    <img
                                        src={logoPreview}
                                        alt={company?.name || 'Logo'}
                                        onError={() => setLogoBroken(true)}
                                        className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white p-1 shrink-0"
                                    />
                                ) : (
                                    <span
                                        className="w-12 h-12 rounded-xl text-white text-sm font-extrabold flex items-center justify-center shrink-0"
                                        style={{ backgroundColor: careerForm.data.primary_color }}
                                    >
                                        {companyInitials}
                                    </span>
                                )}
                                <div className="flex-1 min-w-[200px]">
                                    <div className="text-xs font-semibold text-slate-800">Logo Perusahaan</div>
                                    <div className="text-[11px] text-slate-500">PNG / JPG, maks. 3MB</div>
                                </div>
                                <label className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
                                    {careerForm.data.logo ? 'Ganti File' : 'Pilih Logo'}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleLogoPick(e.target.files?.[0])}
                                        className="sr-only"
                                    />
                                </label>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Hero (Opsional)</label>
                                    <input
                                        type="text"
                                        value={careerForm.data.hero_title}
                                        onChange={(e) => careerForm.setData('hero_title', e.target.value)}
                                        placeholder="Kosongkan untuk teks default"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subjudul Hero (Opsional)</label>
                                    <input
                                        type="text"
                                        value={careerForm.data.hero_subtitle}
                                        onChange={(e) => careerForm.setData('hero_subtitle', e.target.value)}
                                        placeholder="Kosongkan untuk teks default"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Tentang Perusahaan (Opsional)</label>
                                <textarea
                                    rows="4"
                                    value={careerForm.data.about_company}
                                    onChange={(e) => careerForm.setData('about_company', e.target.value)}
                                    placeholder="Ceritakan profil singkat perusahaan, visi misi, budaya kerja, atau benefit untuk kandidat..."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs leading-relaxed"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={careerForm.processing}
                            className="px-6 py-2.5 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition disabled:opacity-60"
                        >
                            {careerForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan Portal Karir'}
                        </button>
                    </div>
                </form>
            )}

            {/* Modal Buat Workspace Perusahaan */}
            {showCompanyModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Buat Workspace Perusahaan Baru</h3>
                            <button type="button" onClick={() => setShowCompanyModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitCompany} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Perusahaan *</label>
                                <input
                                    type="text"
                                    required
                                    value={companyForm.data.name}
                                    onChange={(e) => companyForm.setData('name', e.target.value)}
                                    placeholder="PT Cabang Nusantara"
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Industri</label>
                                <input
                                    type="text"
                                    value={companyForm.data.industry}
                                    onChange={(e) => companyForm.setData('industry', e.target.value)}
                                    placeholder="Retail / Teknologi / Manufaktur"
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowCompanyModal(false)} className="px-4 py-2 text-xs text-slate-600 border border-slate-300 rounded-lg">Batal</button>
                                <button type="submit" disabled={companyForm.processing} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg">
                                    {companyForm.processing ? 'Membuat...' : 'Buat Workspace'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tambah Cabang */}
            {showBranchModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Tambah Cabang Baru</h3>
                            <button type="button" onClick={() => setShowBranchModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitBranch} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Nama Cabang *</label>
                                    <input type="text" required value={branchForm.data.name} onChange={(e) => branchForm.setData('name', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kode Cabang</label>
                                    <input type="text" value={branchForm.data.code} onChange={(e) => branchForm.setData('code', e.target.value)} placeholder="JKT-01" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kota</label>
                                    <input type="text" value={branchForm.data.city} onChange={(e) => branchForm.setData('city', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Radius GPS (m)</label>
                                    <input type="number" value={branchForm.data.radius_meters} onChange={(e) => branchForm.setData('radius_meters', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Alamat</label>
                                <input type="text" value={branchForm.data.address} onChange={(e) => branchForm.setData('address', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Latitude</label>
                                    <input type="text" value={branchForm.data.latitude} onChange={(e) => branchForm.setData('latitude', e.target.value)} placeholder="-6.2088" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Longitude</label>
                                    <input type="text" value={branchForm.data.longitude} onChange={(e) => branchForm.setData('longitude', e.target.value)} placeholder="106.8456" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowBranchModal(false)} className="px-4 py-2 text-xs text-slate-600 border border-slate-300 rounded-lg">Batal</button>
                                <button type="submit" disabled={branchForm.processing} className="px-4 py-2 text-xs font-semibold text-white bg-[#0E3A8F] rounded-lg">
                                    {branchForm.processing ? 'Menyimpan...' : 'Simpan Cabang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Cabang Excel/CSV */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Cabang (Excel / CSV)</h3>
                            <button type="button" onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <p className="text-xs text-slate-600">Upload file Excel (.xlsx/.xls) atau CSV sesuai template cabang.</p>
                            <input type="file" accept=".xlsx,.xls,.csv" required onChange={(e) => importForm.setData('file', e.target.files[0])} className="w-full text-xs border border-slate-300 rounded-lg p-2" />
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowImportModal(false)} className="px-4 py-2 text-xs text-slate-600 border border-slate-300 rounded-lg">Batal</button>
                                <button type="submit" disabled={importForm.processing} className="px-4 py-2 text-xs font-semibold text-white bg-[#0E3A8F] rounded-lg">
                                    {importForm.processing ? 'Mengimpor...' : 'Mulai Import'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
