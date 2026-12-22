import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function CompanySettings({ company, branches = [], limits = {}, activeEmployees = 0, nextRenewalAmount = 0, canRenew = true }) {
    const { flash = {}, workspaces = [], errors: pageErrors = {} } = usePage().props;
    const [showCompanyModal, setShowCompanyModal] = useState(false);
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);

    const companyForm = useForm({ name: '', industry: '' });
    const importForm = useForm({ file: null });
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
                            Estimasi perpanjangan: <strong>Rp {Number(nextRenewalAmount).toLocaleString('id-ID')}</strong>/bln ({activeEmployees} karyawan aktif{limits.max_employees ? ` / maks ${limits.max_employees}` : ''})
                        </div>
                    </div>
                    {canRenew && (
                        <button
                            type="button"
                            onClick={() => router.post('/portal/hr/subscription/renew', { months: 1 }, { preserveScroll: true })}
                            className="mt-3 w-full py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700"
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
                    <button onClick={() => setShowBranchModal(true)} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700">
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
                                <button type="submit" disabled={companyForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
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
                                <button type="submit" disabled={importForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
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
                                <button type="submit" disabled={branchForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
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
