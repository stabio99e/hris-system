import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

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

const SCHEMA_EMPLOYMENT_TYPE = {
    full_time: 'FULL_TIME',
    part_time: 'PART_TIME',
    contract: 'CONTRACTOR',
    internship: 'INTERN',
    freelance: 'TEMPORARY',
};

export default function CareerJobDetail({
    company = {},
    job = {},
    relatedJobs = [],
    theme = {},
    seo = {},
    basePath = '',
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [detailTab, setDetailTab] = useState('description');

    const isModern = theme?.template === 'modern';
    const primaryColor = theme?.primary_color || '#0E3A8F';
    const accentColor = theme?.accent_color || '#10B981';
    const primarySoft = hexToRgba(primaryColor, 0.08);
    const primaryBorder = hexToRgba(primaryColor, 0.22);
    const accentSoft = hexToRgba(accentColor, 0.12);

    const form = useForm({
        full_name: '',
        email: '',
        phone: '',
        linkedin_url: '',
        resume: null,
        notes: '',
    });

    const submitApplication = (e) => {
        e.preventDefault();
        form.post(`${basePath}/apply/${job.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    const companyInitials = String(company.name || 'HR')
        .replace(/^PT\.?\s*/i, '')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const metaTitle = `${job.title || 'Lowongan'} — Karir ${company.name || ''}`;
    const plainDesc = stripHtml(job.description || '').slice(0, 160) || `Lamar posisi ${job.title || ''} di ${company.name || ''}.`;
    const jobSchema = {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title || 'Lowongan Kerja',
        description: job.description || plainDesc,
        datePosted: job.created_at ? String(job.created_at).slice(0, 10) : undefined,
        employmentType: SCHEMA_EMPLOYMENT_TYPE[job.employment_type] || 'FULL_TIME',
        hiringOrganization: {
            '@type': 'Organization',
            name: company.name || 'Perusahaan',
            logo: company.logo_url || undefined,
        },
        jobLocation: {
            '@type': 'Place',
            address: {
                '@type': 'PostalAddress',
                addressLocality: job.branch_city || job.branch_name || 'Indonesia',
                addressCountry: 'ID',
            },
        },
    };
    if (job.salary_min || job.salary_max) {
        jobSchema.baseSalary = {
            '@type': 'MonetaryAmount',
            currency: 'IDR',
            value: {
                '@type': 'QuantitativeValue',
                ...(job.salary_min ? { minValue: Number(job.salary_min) } : {}),
                ...(job.salary_max ? { maxValue: Number(job.salary_max) } : {}),
                unitText: 'MONTH',
            },
        };
    }

    const renderApplyForm = (modernStyle = false) => (
        <div
            className={`bg-white p-6 lg:sticky ${
                modernStyle
                    ? 'rounded-3xl border border-slate-200/90 shadow-sm lg:top-8'
                    : 'rounded-2xl border shadow-xs lg:top-24'
            }`}
            style={!modernStyle ? { borderColor: primaryBorder } : undefined}
        >
            <h2 className="text-lg font-extrabold text-slate-900">Lamar Posisi Ini</h2>
            <p className="text-xs text-slate-500 mt-1 mb-5">
                Lengkapi data Anda di bawah ini untuk melamar sebagai <strong>{job.title}</strong>.
            </p>

            <form onSubmit={submitApplication} className="space-y-3.5 text-xs">
                <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
                    <input
                        type="text"
                        required
                        value={form.data.full_name}
                        onChange={(e) => form.setData('full_name', e.target.value)}
                        className={`w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-slate-400 ${modernStyle ? 'bg-slate-50/70 focus:bg-white' : ''}`}
                    />
                </div>
                <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                    <input
                        type="email"
                        required
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        className={`w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-slate-400 ${modernStyle ? 'bg-slate-50/70 focus:bg-white' : ''}`}
                    />
                </div>
                <div>
                    <label className="block font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                    <input
                        type="text"
                        value={form.data.phone}
                        onChange={(e) => form.setData('phone', e.target.value)}
                        className={`w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-slate-400 ${modernStyle ? 'bg-slate-50/70 focus:bg-white' : ''}`}
                    />
                </div>
                <div>
                    <label className="block font-semibold text-slate-700 mb-1">Upload CV / Resume (PDF/DOCX, maks 5MB)</label>
                    <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => form.setData('resume', e.target.files?.[0] || null)}
                        className={`w-full border border-slate-200 rounded-xl px-3 py-2 text-xs ${modernStyle ? 'bg-slate-50/70' : ''}`}
                    />
                </div>
                <div>
                    <label className="block font-semibold text-slate-700 mb-1">Profil LinkedIn (Opsional)</label>
                    <input
                        type="url"
                        value={form.data.linkedin_url}
                        onChange={(e) => form.setData('linkedin_url', e.target.value)}
                        placeholder="https://linkedin.com/in/..."
                        className={`w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-slate-400 ${modernStyle ? 'bg-slate-50/70 focus:bg-white' : ''}`}
                    />
                </div>
                <div>
                    <label className="block font-semibold text-slate-700 mb-1">Catatan Singkat</label>
                    <textarea
                        rows="3"
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                        placeholder="Ceritakan pengalaman relevan Anda..."
                        className={`w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-slate-400 ${modernStyle ? 'bg-slate-50/70 focus:bg-white' : ''}`}
                    />
                </div>
                <button
                    type="submit"
                    disabled={form.processing}
                    className={`w-full py-3.5 text-white text-xs font-extrabold uppercase tracking-wider transition hover:opacity-90 ${
                        modernStyle ? 'rounded-full shadow-sm' : 'rounded-xl'
                    }`}
                    style={{ backgroundColor: primaryColor }}
                >
                    {form.processing ? 'Mengirim Lamaran...' : 'Kirim Lamaran Sekarang'}
                </button>
            </form>
        </div>
    );

    const renderDescriptionHtml = () =>
        job.description ? (
            <div
                className="space-y-3 text-sm text-slate-700 leading-relaxed [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:text-slate-900 [&_h2]:mt-5 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-slate-900 [&_h3]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: job.description }}
            />
        ) : (
            <p className="text-sm text-slate-500">Tidak ada rincian tambahan.</p>
        );

    return (
        <div className={`min-h-screen text-slate-800 font-sans antialiased flex flex-col ${isModern ? 'bg-white' : 'bg-[#F8FAFC]'}`}>
            <Head title={metaTitle}>
                <meta name="description" content={plainDesc} />
                <meta name="robots" content="index, follow, max-image-preview:large" />
                {seo?.canonical_url && <link rel="canonical" href={seo.canonical_url} />}
                <meta property="og:type" content="article" />
                <meta property="og:title" content={metaTitle} />
                <meta property="og:description" content={plainDesc} />
                {seo?.canonical_url && <meta property="og:url" content={seo.canonical_url} />}
                {seo?.og_image && <meta property="og:image" content={seo.og_image} />}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={metaTitle} />
                <meta name="twitter:description" content={plainDesc} />
                <script type="application/ld+json">{JSON.stringify(jobSchema)}</script>
            </Head>

            {isModern ? (
                <>
                    {/* Modern Soft Tinted Header Band */}
                    <section
                        className="pt-7 pb-14"
                        style={{
                            background: `linear-gradient(180deg, ${hexToRgba(primaryColor, 0.14)} 0%, ${hexToRgba(primaryColor, 0.06)} 100%)`,
                        }}
                    >
                        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                            <div className="flex items-center justify-between gap-4">
                                <Link
                                    href={basePath || '/'}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 text-xs font-bold text-slate-800 shadow-2xs transition"
                                >
                                    &larr; Semua Lowongan
                                </Link>
                                <span className="hidden sm:inline-block text-xs font-bold uppercase tracking-widest text-slate-500">
                                    Detail Lowongan
                                </span>
                                <Link href={basePath || '/'} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-slate-200/80 text-xs font-bold text-slate-800">
                                    {company.logo_url ? (
                                        <img src={company.logo_url} alt={company.name} className="w-5 h-5 rounded-full object-cover" />
                                    ) : (
                                        <span className="w-5 h-5 rounded-full text-white text-[9px] font-extrabold flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                                            {companyInitials}
                                        </span>
                                    )}
                                    <span className="max-w-[140px] truncate">{company.name}</span>
                                </Link>
                            </div>

                            <div className="flex flex-wrap items-start justify-between gap-5">
                                <div className="flex items-center gap-4 min-w-0">
                                    {company.logo_url ? (
                                        <img
                                            src={company.logo_url}
                                            alt={company.name}
                                            className="w-16 h-16 rounded-2xl object-contain border border-white bg-white p-1.5 shadow-sm shrink-0"
                                        />
                                    ) : (
                                        <span
                                            className="w-16 h-16 rounded-2xl text-white text-lg font-extrabold flex items-center justify-center border-2 border-white shadow-sm shrink-0"
                                            style={{ backgroundColor: primaryColor }}
                                        >
                                            {companyInitials}
                                        </span>
                                    )}
                                    <div className="min-w-0 space-y-1">
                                        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                                            {job.title}
                                        </h1>
                                        <div className="text-sm text-slate-600">
                                            {company.name} &bull; {job.branch_name || 'Kantor Pusat'}
                                            {job.branch_city ? `, ${job.branch_city}` : ''}
                                        </div>
                                    </div>
                                </div>

                                <div className="text-left sm:text-right">
                                    <div className="text-lg font-extrabold font-mono text-slate-900">
                                        {job.salary_min || job.salary_max
                                            ? `${job.salary_min ? rp(job.salary_min) : '-'} s/d ${job.salary_max ? rp(job.salary_max) : '-'}`
                                            : 'Gaji Kompetitif'}
                                    </div>
                                    <div className="text-xs text-slate-500">Estimasi per bulan</div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-3.5 py-1.5 rounded-full bg-white text-slate-800 text-xs font-bold border border-slate-200/70">
                                    {TYPE_LABELS[job.employment_type] || job.employment_type}
                                </span>
                                <span className="px-3.5 py-1.5 rounded-full bg-white text-slate-700 text-xs font-semibold border border-slate-200/70">
                                    {job.department_name || 'Umum'}
                                </span>
                                <span className="px-3.5 py-1.5 rounded-full bg-white text-slate-700 text-xs font-semibold border border-slate-200/70">
                                    {job.branch_city || job.branch_name || 'Indonesia'}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* White Rounded Sheet */}
                    <main className="flex-1 w-full max-w-5xl mx-auto bg-white rounded-t-[32px] -mt-6 pt-8 pb-14 px-4 sm:px-6 lg:px-8 relative z-10 shadow-[0_-6px_30px_rgba(15,23,42,0.04)] space-y-10">
                        {flash.success && (
                            <div className="px-4 py-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                                {flash.success}
                            </div>
                        )}
                        {Object.keys(pageErrors).length > 0 && (
                            <div className="px-4 py-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                                {Object.values(pageErrors)[0]}
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            <div className="lg:col-span-7 space-y-6">
                                {/* Segmented Pill Tabs */}
                                <div className="inline-flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-full">
                                    {[
                                        { id: 'description', label: 'Deskripsi & Kualifikasi' },
                                        { id: 'company', label: 'Tentang Perusahaan' },
                                    ].map((t) => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setDetailTab(t.id)}
                                            className={`px-5 py-2 rounded-full text-xs font-bold transition ${
                                                detailTab === t.id
                                                    ? 'bg-slate-900 text-white shadow-2xs'
                                                    : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>

                                {detailTab === 'company' ? (
                                    <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                                        <h2 className="text-base font-extrabold text-slate-900">
                                            Tentang {company.name}
                                        </h2>
                                        {theme?.about_company ? (
                                            <p className="whitespace-pre-line text-slate-700 leading-relaxed">
                                                {theme.about_company}
                                            </p>
                                        ) : (
                                            <p>
                                                <strong>{company.name}</strong> bergerak di bidang{' '}
                                                <strong>{company.industry || 'Industri Profesional'}</strong> dan membuka kesempatan berkarir langsung melalui portal rekrutmen resmi.
                                            </p>
                                        )}
                                        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-2">
                                            <div><strong>Lokasi Penempatan:</strong> {job.branch_name || 'Kantor Pusat'}{job.branch_city ? ` (${job.branch_city})` : ''}</div>
                                            <div><strong>Departemen:</strong> {job.department_name || 'Umum'}</div>
                                            <div><strong>Tipe Kontrak:</strong> {TYPE_LABELS[job.employment_type] || job.employment_type}</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {job.thumbnail_url && (
                                            <div className="rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50">
                                                <img
                                                    src={job.thumbnail_url}
                                                    alt={job.title}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-full max-h-[340px] object-cover"
                                                />
                                            </div>
                                        )}
                                        {renderDescriptionHtml()}
                                    </div>
                                )}
                            </div>

                            <div className="lg:col-span-5">
                                {renderApplyForm(true)}
                            </div>
                        </div>

                        {relatedJobs.length > 0 && (
                            <section className="pt-8 border-t border-slate-200">
                                <h3 className="text-base font-extrabold text-slate-900 mb-4">
                                    Lowongan Lainnya di {company.name}
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {relatedJobs.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`${basePath}/lowongan/${item.slug || item.id}`}
                                            className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-sm p-4 flex items-center justify-between gap-3 transition"
                                        >
                                            <div className="min-w-0">
                                                <div className="text-sm font-extrabold text-slate-900 truncate">{item.title}</div>
                                                <div className="text-xs text-slate-500 mt-0.5 truncate">
                                                    {item.department_name || 'Umum'} &bull; {item.branch_name || 'HQ'}
                                                </div>
                                            </div>
                                            <span
                                                className="px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0"
                                                style={{ backgroundColor: accentSoft, color: primaryColor }}
                                            >
                                                {TYPE_LABELS[item.employment_type] || item.employment_type}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                    </main>
                </>
            ) : (
                <>
                    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
                        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                            <Link href={basePath || '/'} className="flex items-center gap-3 min-w-0">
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
                                    <div className="text-[11px] text-slate-500 truncate">Portal Karir Resmi</div>
                                </div>
                            </Link>

                            <Link
                                href={basePath || '/'}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-900 transition"
                            >
                                &larr; Semua Lowongan
                            </Link>
                        </div>
                    </header>

                    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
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

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                                {job.thumbnail_url && (
                                    <div className="aspect-[16/8] bg-slate-100 border-b border-slate-200 overflow-hidden">
                                        <img src={job.thumbnail_url} alt={job.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <div className="p-6 sm:p-8 space-y-6">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2 mb-3">
                                            <span
                                                className="px-3 py-1 rounded-full text-xs font-bold"
                                                style={{ backgroundColor: primarySoft, color: primaryColor }}
                                            >
                                                {TYPE_LABELS[job.employment_type] || job.employment_type}
                                            </span>
                                            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                                                {job.department_name || 'Umum'}
                                            </span>
                                            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                                                {job.branch_name || 'Kantor Pusat'}{job.branch_city ? ` • ${job.branch_city}` : ''}
                                            </span>
                                        </div>
                                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                                            {job.title}
                                        </h1>
                                        <div className="mt-2 text-sm font-mono font-bold" style={{ color: primaryColor }}>
                                            {job.salary_min || job.salary_max
                                                ? `Estimasi Gaji: ${job.salary_min ? rp(job.salary_min) : '-'} s/d ${job.salary_max ? rp(job.salary_max) : '-'}`
                                                : 'Gaji Kompetitif'}
                                        </div>
                                    </div>

                                    <div className="border-t border-slate-100 pt-6">
                                        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 mb-3">
                                            Deskripsi &amp; Kualifikasi
                                        </h2>
                                        {renderDescriptionHtml()}
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-5">
                                {renderApplyForm(false)}
                            </div>
                        </div>

                        {relatedJobs.length > 0 && (
                            <section className="pt-8 border-t border-slate-200">
                                <h3 className="text-lg font-extrabold text-slate-900 mb-4">
                                    Lowongan Lainnya di {company.name}
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {relatedJobs.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`${basePath}/lowongan/${item.slug || item.id}`}
                                            className="bg-white rounded-xl border border-slate-200 hover:shadow-sm p-4 transition block"
                                        >
                                            <div className="text-[11px] font-bold" style={{ color: primaryColor }}>
                                                {TYPE_LABELS[item.employment_type] || item.employment_type}
                                            </div>
                                            <div className="text-sm font-extrabold text-slate-900 mt-1 line-clamp-2">{item.title}</div>
                                            <div className="text-[11px] text-slate-500 mt-1.5">
                                                {item.department_name || 'Umum'} &bull; {item.branch_name || 'HQ'}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                    </main>
                </>
            )}

            <footer className="py-6 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
                <span>&copy; 2026 {company.name} &bull; Powered by </span>
                <a href="https://tepathr.id" className="font-bold hover:underline" style={{ color: primaryColor }}>
                    TepatHR.ID
                </a>
            </footer>
        </div>
    );
}
