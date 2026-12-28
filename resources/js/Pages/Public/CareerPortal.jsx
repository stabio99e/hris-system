import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';

const stripHtml = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const hexToRgba = (hex, alpha = 0.1) => {
    const clean = String(hex || '#0E3A8F').replace('#', '');
    if (clean.length !== 6) return `rgba(14, 58, 143, ${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const TYPE_LABELS = {
    full_time: 'Full Time',
    part_time: 'Part Time',
    contract: 'Contract',
    internship: 'Internship',
    freelance: 'Freelance',
};

const TYPE_OPTIONS = [
    { id: 'all', label: 'Semua Tipe' },
    { id: 'full_time', label: 'Full Time' },
    { id: 'contract', label: 'Contract' },
    { id: 'internship', label: 'Internship' },
    { id: 'part_time', label: 'Part Time' },
];

export default function CareerPortal({
    company = {},
    jobs = [],
    branches = [],
    departments = [],
    theme = {},
    seo = {},
    applyBasePath = '',
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [deptFilter, setDeptFilter] = useState('all');
    const [branchFilter, setBranchFilter] = useState('');

    const template = ['classic', 'modern', 'minimal'].includes(theme?.template) ? theme.template : 'classic';
    const primaryColor = theme?.primary_color || '#0E3A8F';
    const accentColor = theme?.accent_color || '#10B981';
    const heroTitle = theme?.hero_title || `Berkarya & Bertumbuh Bersama ${company.name || 'Kami'}`;
    const heroSubtitle =
        theme?.hero_subtitle ||
        'Temukan peluang karir terbaik sesuai minat dan keahlian Anda. Kirimkan CV langsung ke tim HR kami tanpa perantara.';

    const primarySoft = hexToRgba(primaryColor, 0.08);
    const primaryBorder = hexToRgba(primaryColor, 0.22);
    const accentSoft = hexToRgba(accentColor, 0.12);

    const filteredJobs = jobs.filter((j) => {
        if (typeFilter !== 'all' && j.employment_type !== typeFilter) return false;
        if (deptFilter !== 'all' && String(j.department_name || '') !== deptFilter) return false;
        if (branchFilter && String(j.branch_name || '') !== branchFilter) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            (j.title || '').toLowerCase().includes(q) ||
            (j.department_name || '').toLowerCase().includes(q) ||
            (j.branch_name || '').toLowerCase().includes(q)
        );
    });

    const companyInitials = String(company.name || 'HR')
        .replace(/^PT\.?\s*/i, '')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const formatSalary = (job) =>
        job.salary_min || job.salary_max
            ? `${job.salary_min ? rp(job.salary_min) : '-'} s/d ${job.salary_max ? rp(job.salary_max) : '-'}`
            : 'Gaji Kompetitif';

    const renderFilterBar = (isFloating = false) => (
        <div
            className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                isFloating
                    ? 'bg-white rounded-2xl border border-slate-200 shadow-lg p-4 sm:p-5'
                    : 'border-b border-slate-200 pb-5'
            }`}
        >
            <div className="flex flex-wrap items-center gap-1.5">
                {TYPE_OPTIONS.map((t) => {
                    const active = typeFilter === t.id;
                    return (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTypeFilter(t.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                active ? 'text-white' : 'bg-[#F8FAFC] border border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                            style={active ? { backgroundColor: primaryColor } : undefined}
                        >
                            {t.label}
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
                {branches.length > 1 && (
                    <select
                        value={branchFilter}
                        onChange={(e) => setBranchFilter(e.target.value)}
                        className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white text-slate-700"
                    >
                        <option value="">Semua Lokasi</option>
                        {branches.map((b) => (
                            <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                    </select>
                )}
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari posisi atau divisi..."
                    className="border border-slate-300 rounded-xl px-3.5 py-2 text-xs w-full sm:w-64 focus:outline-none"
                />
            </div>
        </div>
    );

    const renderEmptyState = () => (
        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-12 text-center space-y-3">
            <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto"
                style={{ backgroundColor: primarySoft, color: primaryColor }}
            >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
            </div>
            <h2 className="text-base font-extrabold text-slate-900">Belum Ada Lowongan Terbuka Saat Ini</h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                Tim HR {company.name} belum membuka posisi baru atau filter pencarian Anda tidak cocok. Silakan cek kembali secara berkala.
            </p>
        </div>
    );

    const metaTitle = `Karir di ${company.name || 'Perusahaan'} — Portal Lowongan Resmi`;
    const metaDesc = `${heroSubtitle} Tersedia ${jobs.length} lowongan kerja terbaru di ${company.name || 'perusahaan kami'}.`;
    const jsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: metaTitle,
        description: metaDesc,
        url: seo?.canonical_url || undefined,
        publisher: {
            '@type': 'Organization',
            name: company.name || 'Perusahaan',
            logo: company.logo_url || undefined,
        },
    });

    return (
        <div
            className="min-h-screen text-slate-800 font-sans antialiased flex flex-col"
            style={{ backgroundColor: template === 'modern' ? '#FFFFFF' : '#FFFFFF' }}
        >
            <Head title={metaTitle}>
                <meta name="description" content={metaDesc} />
                <meta name="robots" content="index, follow, max-image-preview:large" />
                {seo?.canonical_url && <link rel="canonical" href={seo.canonical_url} />}
                <meta property="og:type" content="website" />
                <meta property="og:title" content={metaTitle} />
                <meta property="og:description" content={metaDesc} />
                {seo?.canonical_url && <meta property="og:url" content={seo.canonical_url} />}
                {seo?.og_image && <meta property="og:image" content={seo.og_image} />}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={metaTitle} />
                <meta name="twitter:description" content={metaDesc} />
                <script type="application/ld+json">{jsonLd}</script>
            </Head>

            {/* Top Navbar (Classic & Minimal only; Modern uses integrated profile header) */}
            {template !== 'modern' && (
                <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                            {company.logo_url ? (
                                <img src={company.logo_url} alt={company.name} className="h-9 w-auto object-contain rounded-lg" />
                            ) : (
                                <span
                                    className="w-9 h-9 rounded-xl text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    {companyInitials}
                                </span>
                            )}
                            <div className="min-w-0">
                                <div className="text-sm font-extrabold text-slate-900 truncate">{company.name}</div>
                                <div className="text-[11px] text-slate-500 truncate">{company.industry || 'Portal Karir Resmi'}</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-semibold">
                            <a href="#lowongan" className="hidden sm:inline-block text-slate-600 hover:text-slate-900 transition">
                                Lowongan ({jobs.length})
                            </a>
                            {branches.length > 0 && (
                                <a href="#lokasi" className="hidden sm:inline-block text-slate-600 hover:text-slate-900 transition">
                                    Lokasi Kantor ({branches.length})
                                </a>
                            )}
                            <a
                                href="#lowongan"
                                className="px-4 py-2 rounded-full text-white font-bold transition hover:opacity-90"
                                style={{ backgroundColor: primaryColor }}
                            >
                                Lihat Posisi
                            </a>
                        </div>
                    </div>
                </header>
            )}

            {/* HERO BY TEMPLATE */}
            {template === 'classic' && (
                <section className="bg-[#F8FAFC] border-b border-slate-200/80 py-12 sm:py-16">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-7 space-y-4">
                            <span
                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-xs font-bold border"
                                style={{ borderColor: primaryBorder, color: primaryColor }}
                            >
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
                                Portal Karir Resmi {company.name}
                            </span>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                                {heroTitle}
                            </h1>
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                                {heroSubtitle}
                            </p>
                            <div className="pt-2 flex flex-wrap gap-3">
                                <a
                                    href="#lowongan"
                                    className="px-5 py-3 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider transition hover:opacity-90"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    Jelajahi {jobs.length} Lowongan Terbuka
                                </a>
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="bg-white rounded-2xl border p-6 space-y-4 shadow-xs" style={{ borderColor: primaryBorder }}>
                                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
                                    Sekilas Perusahaan
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-3.5 rounded-xl border" style={{ backgroundColor: primarySoft, borderColor: primaryBorder }}>
                                        <div className="text-[11px] text-slate-500">Posisi Terbuka</div>
                                        <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{jobs.length}</div>
                                    </div>
                                    <div className="p-3.5 rounded-xl border" style={{ backgroundColor: primarySoft, borderColor: primaryBorder }}>
                                        <div className="text-[11px] text-slate-500">Kantor / Cabang</div>
                                        <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{branches.length || 1}</div>
                                    </div>
                                </div>
                                {departments.length > 0 && (
                                    <div>
                                        <div className="text-[11px] font-semibold text-slate-500 mb-2">Divisi / Departemen</div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {departments.slice(0, 6).map((dept) => (
                                                <span key={dept} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium">
                                                    {dept}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {template === 'modern' && (
                <section
                    className="pt-8 pb-16"
                    style={{
                        background: `linear-gradient(180deg, ${hexToRgba(primaryColor, 0.14)} 0%, ${hexToRgba(primaryColor, 0.06)} 100%)`,
                    }}
                >
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                        {/* Integrated Company Profile Header (no duplicate navbar) */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                {company.logo_url ? (
                                    <img
                                        src={company.logo_url}
                                        alt={company.name}
                                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm bg-white"
                                    />
                                ) : (
                                    <span
                                        className="w-12 h-12 rounded-full text-white text-sm font-extrabold flex items-center justify-center border-2 border-white shadow-sm"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        {companyInitials}
                                    </span>
                                )}
                                <div>
                                    <div className="text-xs font-medium text-slate-500">
                                        {company.industry || 'Portal Karir Resmi'}
                                    </div>
                                    <div className="text-base font-extrabold text-slate-900">
                                        {company.name}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 text-xs font-semibold">
                                <a
                                    href="#lowongan"
                                    className="px-4 py-2 rounded-full bg-white/90 hover:bg-white border border-slate-200/70 text-slate-700 shadow-2xs transition"
                                >
                                    <strong className="text-slate-900">{jobs.length}</strong> Lowongan
                                </a>
                                <a
                                    href="#lokasi"
                                    className="px-4 py-2 rounded-full bg-white/90 hover:bg-white border border-slate-200/70 text-slate-700 shadow-2xs transition"
                                >
                                    <strong className="text-slate-900">{branches.length || 1}</strong> Lokasi
                                </a>
                            </div>
                        </div>

                        {/* Expressive Headline + Pill Search Bar */}
                        <div className="max-w-2xl space-y-3">
                            <h1 className="text-3xl sm:text-[42px] font-normal text-slate-900 tracking-tight leading-[1.18]">
                                {theme?.hero_title ? (
                                    <span className="font-bold">{theme.hero_title}</span>
                                ) : (
                                    <>
                                        Temukan <strong className="font-extrabold">peluang karir</strong> terbaik bersama{' '}
                                        <strong className="font-extrabold">{company.name}</strong>
                                    </>
                                )}
                            </h1>
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                                {heroSubtitle}
                            </p>
                        </div>

                        <div className="bg-white rounded-full border border-slate-200/80 shadow-sm p-1.5 pl-5 flex flex-wrap sm:flex-nowrap items-center gap-2 max-w-3xl">
                            <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
                            </svg>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari posisi, keahlian, atau divisi..."
                                className="flex-1 min-w-[180px] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                            />
                            {branches.length > 1 && (
                                <select
                                    value={branchFilter}
                                    onChange={(e) => setBranchFilter(e.target.value)}
                                    className="hidden sm:block border-l border-slate-200 pl-3 pr-2 py-1.5 text-xs font-medium text-slate-600 bg-transparent focus:outline-none"
                                >
                                    <option value="">Semua Lokasi</option>
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.name}>{b.name}</option>
                                    ))}
                                </select>
                            )}
                            <a
                                href="#lowongan"
                                className="px-5 py-2.5 rounded-full text-white text-xs font-bold transition hover:opacity-90 shrink-0"
                                style={{ backgroundColor: primaryColor }}
                            >
                                Cari Lowongan
                            </a>
                        </div>
                    </div>
                </section>
            )}

            {template === 'minimal' && (
                <section className="bg-white border-b border-slate-200 py-14 sm:py-20">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
                        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: primaryColor }}>
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
                            {company.name} &bull; Careers
                        </div>
                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            {heroTitle}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-500 leading-relaxed max-w-2xl mx-auto">
                            {heroSubtitle}
                        </p>
                        <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-600">
                            <span><strong className="text-slate-900">{jobs.length}</strong> Lowongan Aktif</span>
                            <span>&bull;</span>
                            <span><strong className="text-slate-900">{branches.length || 1}</strong> Kantor</span>
                            {departments.length > 0 && (
                                <>
                                    <span>&bull;</span>
                                    <span><strong className="text-slate-900">{departments.length}</strong> Departemen</span>
                                </>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* MAIN CONTENT */}
            <main
                id="lowongan"
                className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8 ${
                    template === 'modern'
                        ? 'max-w-5xl bg-white rounded-t-[32px] -mt-6 pt-8 pb-12 relative z-10 shadow-[0_-6px_30px_rgba(15,23,42,0.04)]'
                        : template === 'minimal'
                        ? 'max-w-4xl py-10'
                        : 'max-w-6xl py-10'
                }`}
            >
                {flash.success && (
                    <div className="px-4 py-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                        {flash.success}
                    </div>
                )}
                {Object.keys(pageErrors).length > 0 && (
                    <div className="px-4 py-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                        {Object.values(pageErrors)[0]}
                    </div>
                )}

                {template === 'modern' ? (
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                                    Kategori / Divisi
                                </div>
                                <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDeptFilter('all');
                                            setTypeFilter('all');
                                        }}
                                        className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition ${
                                            deptFilter === 'all' && typeFilter === 'all'
                                                ? 'bg-slate-900 text-white'
                                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        Semua ({jobs.length})
                                    </button>
                                    {departments.map((dept) => {
                                        const active = deptFilter === dept;
                                        return (
                                            <button
                                                key={dept}
                                                type="button"
                                                onClick={() => setDeptFilter(active ? 'all' : dept)}
                                                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                                                    active
                                                        ? 'bg-slate-900 text-white'
                                                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                                }`}
                                            >
                                                {dept}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 pb-1">
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="border border-slate-200 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-white text-slate-700"
                                >
                                    {TYPE_OPTIONS.map((t) => (
                                        <option key={t.id} value={t.id}>{t.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                            <h2 className="text-base font-extrabold text-slate-900">
                                Lowongan Tersedia ({filteredJobs.length})
                            </h2>
                            {(deptFilter !== 'all' || typeFilter !== 'all' || branchFilter || search) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDeptFilter('all');
                                        setTypeFilter('all');
                                        setBranchFilter('');
                                        setSearch('');
                                    }}
                                    className="text-xs font-bold hover:underline"
                                    style={{ color: primaryColor }}
                                >
                                    Reset Filter
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    renderFilterBar(false)
                )}

                {filteredJobs.length === 0 ? (
                    renderEmptyState()
                ) : template === 'minimal' ? (
                    /* MINIMALIST LIST LAYOUT */
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
                        {filteredJobs.map((job) => (
                            <div
                                key={job.id}
                                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                            >
                                <div className="flex items-start gap-4 min-w-0">
                                    {job.thumbnail_url && (
                                        <Link href={`${applyBasePath}/lowongan/${job.slug || job.id}`} className="hidden sm:block w-24 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                                            <img src={job.thumbnail_url} alt={job.title} className="w-full h-full object-cover" loading="lazy" />
                                        </Link>
                                    )}
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                                                style={{ backgroundColor: primarySoft, color: primaryColor }}
                                            >
                                                {TYPE_LABELS[job.employment_type] || job.employment_type}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {job.department_name || 'Umum'} &bull; {job.branch_name || 'Kantor Pusat'}
                                            </span>
                                        </div>
                                        <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                                            <Link href={`${applyBasePath}/lowongan/${job.slug || job.id}`} className="hover:underline">
                                                {job.title}
                                            </Link>
                                        </h2>
                                        <div className="text-xs font-mono font-semibold text-slate-600">
                                            {formatSalary(job)}
                                        </div>
                                    </div>
                                </div>
                                <Link
                                    href={`${applyBasePath}/lowongan/${job.slug || job.id}`}
                                    className="px-4 py-2.5 rounded-xl text-white text-xs font-bold shrink-0 text-center transition hover:opacity-90"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    Detail &amp; Lamar &rarr;
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : template === 'modern' ? (
                    /* MODERN DESKTOP CARDS (Matching clean compact horizontal card design) */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredJobs.map((job) => (
                            <Link
                                key={job.id}
                                href={`${applyBasePath}/lowongan/${job.slug || job.id}`}
                                className="group bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between gap-4 hover:shadow-md hover:border-slate-300 transition"
                            >
                                <div className="space-y-3.5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            {job.thumbnail_url ? (
                                                <img
                                                    src={job.thumbnail_url}
                                                    alt={job.title}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-12 h-12 rounded-xl object-cover border border-slate-100 bg-slate-50 shrink-0"
                                                />
                                            ) : company.logo_url ? (
                                                <img
                                                    src={company.logo_url}
                                                    alt={company.name}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-12 h-12 rounded-xl object-contain border border-slate-100 p-1 bg-white shrink-0"
                                                />
                                            ) : (
                                                <span
                                                    className="w-12 h-12 rounded-xl text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                                                    style={{ backgroundColor: primaryColor }}
                                                >
                                                    {companyInitials}
                                                </span>
                                            )}
                                            <div className="min-w-0">
                                                <h3 className="text-base font-extrabold text-slate-900 truncate group-hover:underline">
                                                    {job.title}
                                                </h3>
                                                <div className="text-xs text-slate-500 truncate mt-0.5">
                                                    {company.name} &bull; {job.branch_name || 'Kantor Pusat'}
                                                    {job.branch_city ? `, ${job.branch_city}` : ''}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <div className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono">
                                                {job.salary_min || job.salary_max
                                                    ? job.salary_min
                                                        ? rp(job.salary_min)
                                                        : rp(job.salary_max)
                                                    : 'Kompetitif'}
                                            </div>
                                            {(job.salary_min || job.salary_max) && (
                                                <div className="text-[11px] text-slate-400">/ bulan</div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                                            {TYPE_LABELS[job.employment_type] || job.employment_type}
                                        </span>
                                        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                                            {job.department_name || 'Umum'}
                                        </span>
                                        {job.branch_city && (
                                            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                                                {job.branch_city}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-[11px]">
                                    <span className="text-slate-400 font-medium">
                                        {job.created_at ? String(job.created_at).slice(0, 10) : 'Terbaru'} &bull; {job.department_name || 'Umum'}
                                    </span>
                                    <span
                                        className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider"
                                        style={{ backgroundColor: accentSoft, color: primaryColor }}
                                    >
                                        OPEN
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    /* CLASSIC CARDS GRID */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {filteredJobs.map((job) => (
                            <div
                                key={job.id}
                                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between transition shadow-xs hover:shadow-md"
                            >
                                <div>
                                    {job.thumbnail_url && (
                                        <Link href={`${applyBasePath}/lowongan/${job.slug || job.id}`} className="block aspect-[16/7] bg-slate-100 overflow-hidden border-b border-slate-100">
                                            <img
                                                src={job.thumbnail_url}
                                                alt={job.title}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                            />
                                        </Link>
                                    )}
                                    <div className="p-6">
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                            <span
                                                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                                                style={{ backgroundColor: primarySoft, color: primaryColor }}
                                            >
                                                {TYPE_LABELS[job.employment_type] || job.employment_type}
                                            </span>
                                            <span className="text-xs font-medium text-slate-500">
                                                {job.branch_name || 'Kantor Pusat'}
                                                {job.branch_city ? ` • ${job.branch_city}` : ''}
                                            </span>
                                        </div>
                                        <h2 className="text-lg font-extrabold text-slate-900">
                                            <Link href={`${applyBasePath}/lowongan/${job.slug || job.id}`} className="hover:underline">
                                                {job.title}
                                            </Link>
                                        </h2>
                                        <div className="text-xs font-semibold mt-0.5" style={{ color: primaryColor }}>
                                            {job.department_name || 'Umum'}
                                        </div>
                                        {job.description && (
                                            <p className="text-xs sm:text-sm text-slate-600 mt-3 line-clamp-3 leading-relaxed">
                                                {stripHtml(job.description)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="px-6 pb-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                                    <span className="text-xs font-mono font-bold text-slate-700">
                                        {formatSalary(job)}
                                    </span>
                                    <Link
                                        href={`${applyBasePath}/lowongan/${job.slug || job.id}`}
                                        className="px-4 py-2 rounded-xl text-white text-xs font-bold transition hover:opacity-90"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        Detail &amp; Lamar &rarr;
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* About Company */}
                {theme?.about_company && (
                    <section className="pt-8 border-t border-slate-200">
                        <h3 className="text-base font-extrabold text-slate-900 mb-3">
                            Tentang {company.name}
                        </h3>
                        <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-5 sm:p-6 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            {theme.about_company}
                        </div>
                    </section>
                )}

                {/* Office Locations */}
                {branches.length > 0 && (
                    <section id="lokasi" className="pt-8 border-t border-slate-200">
                        <h3 className="text-base font-extrabold text-slate-900 mb-4">
                            Lokasi Kantor {company.name}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {branches.map((b) => (
                                <div key={b.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex items-center justify-between">
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">{b.name}</div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">{b.city || 'Indonesia'}</div>
                                    </div>
                                    {b.is_headquarters ? (
                                        <span
                                            className="px-2 py-0.5 rounded text-[10px] font-bold"
                                            style={{ backgroundColor: accentSoft, color: primaryColor }}
                                        >
                                            HQ
                                        </span>
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <footer className="py-6 border-t border-slate-200 bg-[#F8FAFC] text-center text-xs text-slate-500">
                <span>&copy; 2026 {company.name} &bull; Powered by </span>
                <a href="https://tepathr.id" className="font-bold hover:underline" style={{ color: primaryColor }}>
                    TepatHR.ID
                </a>
            </footer>
        </div>
    );
}
