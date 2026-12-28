import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const TEMPLATE_OPTIONS = [
    {
        id: 'classic',
        name: 'Classic Corporate',
        desc: 'Hero split dengan kartu ringkasan perusahaan & grid lowongan 2 kolom.',
    },
    {
        id: 'modern',
        name: 'Modern Job Board',
        desc: 'Hero lembut dengan profil perusahaan, search bar kapsul, kategori pill & kartu modern.',
    },
    {
        id: 'minimal',
        name: 'Minimalist Editorial',
        desc: 'Layout tipografis bersih dengan daftar lowongan memanjang yang mudah dipindai.',
    },
];

const COLOR_PRESETS = ['#0E3A8F', '#0F766E', '#4338CA', '#B91C1C', '#0369A1', '#1E293B'];

export default function CompanySettings({ company, branches = [], limits = {}, activeEmployees = 0, nextRenewalAmount = 0, canRenew = true, careerConfig = {} }) {
    const { flash = {}, workspaces = [], errors: pageErrors = {} } = usePage().props;
    const [showCompanyModal, setShowCompanyModal] = useState(false);
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);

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

    const submitCareerConfig = (e) => {
        e.preventDefault();
        careerForm.post('/portal/hr/recruitment/career-config', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => careerForm.setData('logo', null),
        });
    };
    const branchForm = useForm({
        name: '',
        code: '',
        city: '',
        address: '',
        latitude: '',
        longitude: '',
        radius_meters: 100,
    });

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

    return (
        <PortalLayout portal="hr" title="Company & Branch Settings" subtitle={`Paket aktif: ${company?.subscription_plan?.toUpperCase()}`}>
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

            {/* Plan & Limits Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500">Paket &amp; Masa Aktif</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 uppercase">
                                {company?.billing_type === 'flat' ? 'Flat Bulanan' : 'Per Karyawan'}
                            </span>
                        </div>
                        <div className="text-xl font-bold text-slate-900 capitalize mt-1">{company?.subscription_plan}</div>
                        <div className="text-[11px] text-slate-500 mt-1">
                            Aktif: {company?.subscription_starts_at ? String(company.subscription_starts_at).slice(0, 10) : '-'} s/d{' '}
                            <strong className="text-slate-800">{company?.subscription_ends_at ? String(company.subscription_ends_at).slice(0, 10) : '-'}</strong>
                        </div>
                        <div className="text-[11px] text-emerald-700 mt-1">
                            {Number(nextRenewalAmount) > 0 ? (
                                <>
                                    Estimasi perpanjangan: <strong>Rp {Number(nextRenewalAmount).toLocaleString('id-ID')}</strong>/bln ({activeEmployees} karyawan aktif{limits.max_employees ? ` / maks ${limits.max_employees}` : ''})
                                </>
                            ) : (
                                <>
                                    <strong>{activeEmployees} karyawan aktif</strong>{limits.max_employees ? ` / maks ${limits.max_employees}` : ''} &bull; Hubungi Tim Sales untuk perpanjangan
                                </>
                            )}
                        </div>
                    </div>
                    {canRenew && (
                        <button
                            type="button"
                            onClick={() => router.post('/portal/hr/subscription/renew', { months: 1 }, { preserveScroll: true })}
                            className="mt-3 w-full py-1.5 bg-[#0E3A8F] text-white text-xs font-semibold rounded-lg hover:bg-[#0A2D73]"
                        >
                            Perpanjang +1 Bulan
                        </button>
                    )}
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
                    <div>
                        <div className="text-xs text-slate-500">Workspace Perusahaan</div>
                        <div className="text-xl font-bold text-slate-900 mt-1">
                            {workspaces.length} / {limits.max_companies ?? 'Unlimited'}
                        </div>
                    </div>
                    <button onClick={() => setShowCompanyModal(true)} className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800">
                        + Workspace
                    </button>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
                    <div>
                        <div className="text-xs text-slate-500">Cabang ({company?.name})</div>
                        <div className="text-xl font-bold text-slate-900 mt-1">
                            {branches.length} / {limits.max_branches ?? 'Unlimited'}
                        </div>
                    </div>
                    <button onClick={() => setShowBranchModal(true)} className="px-3 py-1.5 bg-[#0E3A8F] text-white text-xs font-medium rounded-lg hover:bg-[#0A2D73]">
                        + Cabang
                    </button>
                </div>
            </div>

            {/* Branches Table */}
            <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-800">Daftar Cabang — {company?.name}</span>
                    <div className="flex flex-wrap gap-2">
                        <a href="/portal/hr/branches/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">
                            Download Template
                        </a>
                        <button onClick={() => setShowImportModal(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">
                            Import Excel/CSV
                        </button>
                    </div>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <tr>
                            <th className="px-4 py-3">Kode</th>
                            <th className="px-4 py-3">Nama Cabang</th>
                            <th className="px-4 py-3">Kota</th>
                            <th className="px-4 py-3">Radius GPS</th>
                            <th className="px-4 py-3">Tipe</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {branches.map((b) => (
                            <tr key={b.id}>
                                <td className="px-4 py-3 font-mono text-xs">{b.code || '-'}</td>
                                <td className="px-4 py-3 font-medium">{b.name}</td>
                                <td className="px-4 py-3">{b.city || '-'}</td>
                                <td className="px-4 py-3 text-xs">{b.radius_meters} m</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${b.is_headquarters ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                        {b.is_headquarters ? 'Headquarters' : 'Cabang'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pengaturan Portal Karir Perusahaan */}
            <form id="portal-karir" onSubmit={submitCareerConfig} className="bg-white rounded-xl border border-slate-200/80 p-5 mt-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-bold text-[#0A1E46]">Pengaturan Portal Karir Perusahaan</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Atur subdomain, template tampilan, warna brand, dan teks sambutan portal karir di <span className="font-mono text-[#0E3A8F]">{careerForm.data.slug || 'perusahaan'}.{careerConfig.root_host || 'tepathr.id'}</span>.
                        </p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1E46] cursor-pointer">
                        <input
                            type="checkbox"
                            checked={!!careerForm.data.enabled}
                            onChange={(e) => careerForm.setData('enabled', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 accent-[#0E3A8F]"
                        />
                        Aktifkan Portal Karir Publik
                    </label>
                </div>

                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className={`flex-1 min-w-[260px] flex items-center border rounded-xl overflow-hidden ${careerConfig.slug_locked ? 'border-slate-200 bg-slate-50' : 'border-slate-300 bg-white'}`}>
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
                                <span className="px-2.5 py-1 mr-1.5 rounded-md bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-700 shrink-0">
                                    Terkunci Permanen
                                </span>
                            )}
                            <span className="px-3 py-2 bg-slate-100 border-l border-slate-200 text-xs font-mono text-slate-500">
                                .{careerConfig.root_host || 'tepathr.id'}
                            </span>
                        </div>
                        <button
                            type="submit"
                            disabled={careerForm.processing}
                            className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                        >
                            {careerForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </button>
                        {careerForm.data.enabled && (
                            <>
                                <a
                                    href={careerConfig.preview_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                                >
                                    Preview Portal Karir &rarr;
                                </a>
                                <a
                                    href={careerConfig.subdomain_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3.5 py-2 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] text-xs font-semibold text-[#0E3A8F] hover:bg-[#EEF3FC]"
                                >
                                    Buka Subdomain
                                </a>
                            </>
                        )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                        {careerConfig.slug_locked
                            ? 'Subdomain sudah dikunci permanen setelah disimpan 1x agar URL yang terindeks mesin pencari (Google) tidak menjadi 404. Anda tetap dapat mengaktifkan/menonaktifkan portal atau mengubah tampilan.'
                            : 'Perhatian: Subdomain hanya dapat diubah 1 kali saat penyimpanan pertama, setelah itu akan dikunci permanen untuk menjaga SEO & mencegah error 404.'}
                    </p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-4">
                    <div>
                        <div className="text-xs font-bold text-[#0A1E46] mb-2">Pilih Template Portal Karir</div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {TEMPLATE_OPTIONS.map((tpl) => {
                                const selected = careerForm.data.template === tpl.id;
                                return (
                                    <button
                                        key={tpl.id}
                                        type="button"
                                        onClick={() => careerForm.setData('template', tpl.id)}
                                        className={`text-left p-3.5 rounded-xl border transition ${
                                            selected
                                                ? 'border-[#0E3A8F] bg-[#EEF3FC]/60 ring-1 ring-[#0E3A8F]'
                                                : 'border-slate-200 bg-white hover:border-slate-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className="text-xs font-extrabold text-[#0A1E46]">{tpl.name}</span>
                                            {selected && (
                                                <span className="px-2 py-0.5 rounded-full bg-[#0E3A8F] text-white text-[10px] font-bold">
                                                    Aktif
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[11px] text-slate-500 leading-relaxed">{tpl.desc}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                        <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Warna Utama (Primary)</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={careerForm.data.primary_color}
                                    onChange={(e) => careerForm.setData('primary_color', e.target.value)}
                                    className="h-9 w-11 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                                />
                                <input
                                    type="text"
                                    value={careerForm.data.primary_color}
                                    onChange={(e) => careerForm.setData('primary_color', e.target.value)}
                                    placeholder="#0E3A8F"
                                    className="flex-1 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-mono uppercase"
                                />
                            </div>
                            <div className="flex items-center gap-1.5 mt-1.5">
                                {COLOR_PRESETS.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => careerForm.setData('primary_color', c)}
                                        title={c}
                                        className={`w-4 h-4 rounded-full border ${
                                            careerForm.data.primary_color?.toUpperCase() === c ? 'ring-2 ring-offset-1 ring-slate-700 border-white' : 'border-slate-300'
                                        }`}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Warna Aksen (Accent)</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={careerForm.data.accent_color}
                                    onChange={(e) => careerForm.setData('accent_color', e.target.value)}
                                    className="h-9 w-11 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                                />
                                <input
                                    type="text"
                                    value={careerForm.data.accent_color}
                                    onChange={(e) => careerForm.setData('accent_color', e.target.value)}
                                    placeholder="#10B981"
                                    className="flex-1 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-mono uppercase"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Judul Hero (Opsional)</label>
                            <input
                                type="text"
                                value={careerForm.data.hero_title}
                                onChange={(e) => careerForm.setData('hero_title', e.target.value)}
                                placeholder="Default: Berkarya & Bertumbuh..."
                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Subjudul Hero (Opsional)</label>
                            <input
                                type="text"
                                value={careerForm.data.hero_subtitle}
                                onChange={(e) => careerForm.setData('hero_subtitle', e.target.value)}
                                placeholder="Default: Temukan peluang karir..."
                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                            />
                        </div>
                    </div>

                    <div className="pt-2 space-y-4">
                        <div className="flex flex-wrap items-center gap-4">
                            {careerConfig.logo_url && (
                                <img
                                    src={careerConfig.logo_url}
                                    alt={company?.name || 'Logo Perusahaan'}
                                    className="h-12 w-12 rounded-xl object-contain border border-slate-200 p-1 bg-white"
                                />
                            )}
                            <div className="flex-1 min-w-[240px]">
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                    Logo Perusahaan (Opsional, Maks. 3MB — disimpan di CDN Private)
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => careerForm.setData('logo', e.target.files?.[0] || null)}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                Tentang Perusahaan (Opsional — tampil di Portal Karir &amp; Tab Tentang Perusahaan)
                            </label>
                            <textarea
                                rows="4"
                                value={careerForm.data.about_company}
                                onChange={(e) => careerForm.setData('about_company', e.target.value)}
                                placeholder="Ceritakan profil singkat perusahaan, visi misi, budaya kerja, atau benefit untuk kandidat..."
                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs leading-relaxed"
                            />
                        </div>
                    </div>
                </div>
            </form>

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
                                    placeholder="PT Anak Perusahaan"
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                                {companyForm.errors.name && <p className="mt-1 text-xs text-rose-600">{companyForm.errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Industri</label>
                                <input
                                    type="text"
                                    value={companyForm.data.industry}
                                    onChange={(e) => companyForm.setData('industry', e.target.value)}
                                    placeholder="Teknologi, Retail, Logistik..."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowCompanyModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={companyForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {companyForm.processing ? 'Membuat...' : 'Buat Workspace'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Cabang */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Cabang (Excel / CSV)</h3>
                            <button type="button" onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                                <span>Gunakan template (`code, name, city, address, radius_meters`)</span>
                                <a href="/portal/hr/branches/template" className="text-emerald-600 font-semibold hover:underline shrink-0 ml-2">
                                    Template
                                </a>
                            </div>
                            <input
                                type="file"
                                accept=".csv,.txt"
                                required
                                onChange={(e) => importForm.setData('file', e.target.files[0])}
                                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold"
                            />
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowImportModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={importForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {importForm.processing ? 'Mengimpor...' : 'Import Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tambah Cabang */}
            {showBranchModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Tambah Cabang Baru</h3>
                            <button type="button" onClick={() => setShowBranchModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitBranch} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Nama Cabang *</label>
                                    <input
                                        type="text"
                                        required
                                        value={branchForm.data.name}
                                        onChange={(e) => branchForm.setData('name', e.target.value)}
                                        placeholder="Cabang Surabaya"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kode Cabang</label>
                                    <input
                                        type="text"
                                        value={branchForm.data.code}
                                        onChange={(e) => branchForm.setData('code', e.target.value.toUpperCase())}
                                        placeholder="SBY"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                                    />
                                </div>
                            </div>
                            {branchForm.errors.name && <p className="text-xs text-rose-600">{branchForm.errors.name}</p>}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kota</label>
                                    <input
                                        type="text"
                                        value={branchForm.data.city}
                                        onChange={(e) => branchForm.setData('city', e.target.value)}
                                        placeholder="Surabaya"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Radius GPS (m)</label>
                                    <input
                                        type="number"
                                        min="10"
                                        value={branchForm.data.radius_meters}
                                        onChange={(e) => branchForm.setData('radius_meters', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowBranchModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={branchForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {branchForm.processing ? 'Menyimpan...' : 'Simpan Cabang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
