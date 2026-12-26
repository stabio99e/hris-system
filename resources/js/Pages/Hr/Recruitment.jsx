import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const STAGE_BADGE = {
    applied: 'bg-slate-100 text-slate-700 border-slate-200',
    screening: 'bg-[#EEF3FC] text-[#0E3A8F] border-[#DCE5F5]',
    interview: 'bg-amber-50 text-amber-800 border-amber-200',
    offering: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    hired: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Recruitment({
    jobs = [],
    applications = [],
    branches = [],
    departments = [],
    positions = [],
    careerConfig = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [activeTab, setActiveTab] = useState('jobs');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [copiedAppId, setCopiedAppId] = useState(null);
    const [reviewApp, setReviewApp] = useState(null);
    const [revisionNote, setRevisionNote] = useState('');
    const [rejecting, setRejecting] = useState(false);

    const submitRevisionRequest = () => {
        if (!reviewApp || !revisionNote.trim()) return;
        setRejecting(true);
        router.post(
            `/portal/hr/recruitment/applications/${reviewApp.id}/onboarding-reject`,
            { revision_note: revisionNote },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRevisionNote('');
                    setReviewApp(null);
                },
                onFinish: () => setRejecting(false),
            }
        );
    };

    const migrateForm = useForm({
        employee_code: '',
        branch_id: '',
        department_id: '',
        position_id: '',
        employment_status: 'probation',
        join_date: new Date().toISOString().slice(0, 10),
        basic_salary: '',
        ptkp_status: 'TK/0',
    });

    const openReviewModal = (app) => {
        setReviewApp(app);
        migrateForm.setData({
            employee_code: `EMP-${String(app.id).padStart(4, '0')}`,
            branch_id: app.job_branch_id ? String(app.job_branch_id) : (branches[0]?.id ? String(branches[0].id) : ''),
            department_id: app.job_department_id ? String(app.job_department_id) : '',
            position_id: '',
            employment_status: 'probation',
            join_date: new Date().toISOString().slice(0, 10),
            basic_salary: app.job_salary_min ? String(app.job_salary_min) : '0',
            ptkp_status: app.onboarding_data?.ptkp_status || 'TK/0',
        });
    };

    const submitMigrate = (e) => {
        e.preventDefault();
        if (!reviewApp) return;
        migrateForm.post(`/portal/hr/recruitment/applications/${reviewApp.id}/migrate`, {
            preserveScroll: true,
            onSuccess: () => setReviewApp(null),
        });
    };

    const copyOnboardingLink = (app) => {
        if (!app.onboarding_url) return;
        navigator.clipboard?.writeText(app.onboarding_url);
        setCopiedAppId(app.id);
        setTimeout(() => setCopiedAppId(null), 2500);
    };

    const confirmDestroy = () => {
        router.delete(`/portal/hr/recruitment/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <PortalLayout portal="hr" title="Recruitment & Portal Karir" subtitle="Kelola lowongan pekerjaan, subdomain karir perusahaan, dan pipeline pelamar">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            <ConfirmModal
                open={!!deleteTarget}
                title="Hapus Lowongan"
                description={<>Lowongan <strong>{deleteTarget?.title}</strong> akan dipindahkan ke Sampah (Trash).</>}
                confirmLabel="Pindahkan ke Sampah"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDestroy}
            />

            {/* Tabs & Quick Career Portal Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('jobs')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                            activeTab === 'jobs' ? 'bg-[#0E3A8F] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        Lowongan Pekerjaan ({jobs.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('applicants')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                            activeTab === 'applicants' ? 'bg-[#0E3A8F] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        Pelamar Masuk ({applications.length})
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {careerConfig.enabled && (
                        <>
                            <a
                                href={careerConfig.preview_url}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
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
                    <Link
                        href="/portal/hr/settings#portal-karir"
                        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A1E46]"
                    >
                        Pengaturan Portal
                    </Link>
                </div>
            </div>

            {activeTab === 'jobs' && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                        <span className="text-sm font-bold text-[#0A1E46]">Daftar Lowongan ({jobs.length})</span>
                        <Link href="/portal/hr/recruitment/create" className="px-4 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold rounded-xl">+ Buat Lowongan</Link>
                    </div>
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Posisi &amp; Unit</th>
                                    <th className="px-4 py-3">Tipe</th>
                                    <th className="px-4 py-3">Estimasi Gaji</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {jobs.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">Belum ada lowongan.</td></tr>}
                                {jobs.map((j) => (
                                    <tr key={j.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3">
                                            <div className="font-bold text-[#0A1E46]">{j.title}</div>
                                            <div className="text-[11px] text-slate-500">
                                                {j.department_name || 'Umum'} &bull; {j.branch_name || 'Semua Cabang'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 capitalize">{String(j.employment_type).replace('_', ' ')}</td>
                                        <td className="px-4 py-3 font-mono text-slate-600">
                                            {j.salary_min || j.salary_max
                                                ? `${j.salary_min ? rp(j.salary_min) : '-'} s/d ${j.salary_max ? rp(j.salary_max) : '-'}`
                                                : 'Kompetitif'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${
                                                j.status === 'open'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : j.status === 'closed'
                                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}>
                                                {j.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                            <Link href={`/portal/hr/recruitment/${j.id}/edit`} className="text-xs text-[#0E3A8F] font-semibold hover:underline">Edit</Link>
                                            <button onClick={() => setDeleteTarget(j)} className="text-xs text-rose-600 font-semibold hover:underline">Hapus</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                </div>
            )}

            {activeTab === 'applicants' && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200">
                        <span className="text-sm font-bold text-[#0A1E46]">Pelamar dari Portal Karir ({applications.length})</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Kandidat</th>
                                    <th className="px-4 py-3">Posisi Dilamar</th>
                                    <th className="px-4 py-3">CV &amp; LinkedIn</th>
                                    <th className="px-4 py-3">Tahap Seleksi</th>
                                    <th className="px-4 py-3 text-right">Onboarding &amp; Migrasi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {applications.length === 0 && (
                                    <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">Belum ada pelamar masuk.</td></tr>
                                )}
                                {applications.map((app) => (
                                    <tr key={app.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3">
                                            <div className="font-bold text-[#0A1E46]">{app.full_name}</div>
                                            <div className="text-[11px] text-slate-500">{app.email} &bull; {app.phone || '-'}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-800">{app.job_title}</div>
                                            <div className="text-[11px] text-slate-400">{String(app.applied_at || '').slice(0, 10)}</div>
                                        </td>
                                        <td className="px-4 py-3 space-x-2">
                                            {app.resume_url ? (
                                                <a href={`/portal/hr/recruitment/applications/${app.id}/resume`} className="px-2.5 py-1 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] font-semibold hover:underline">
                                                    Unduh CV
                                                </a>
                                            ) : (
                                                <span className="text-slate-400">-</span>
                                            )}
                                            {app.linkedin_url && (
                                                <a href={app.linkedin_url} target="_blank" rel="noreferrer" className="text-[#0E3A8F] hover:underline font-medium">
                                                    LinkedIn
                                                </a>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <select
                                                value={app.stage}
                                                onChange={(e) => router.post(`/portal/hr/recruitment/applications/${app.id}/stage`, { stage: e.target.value }, { preserveScroll: true })}
                                                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${STAGE_BADGE[app.stage] || STAGE_BADGE.applied}`}
                                            >
                                                <option value="applied">Applied</option>
                                                <option value="screening">Screening</option>
                                                <option value="interview">Interview</option>
                                                <option value="offering">Offering</option>
                                                <option value="hired">Hired</option>
                                                <option value="rejected">Rejected</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {app.stage === 'hired' ? (
                                                <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                                    {app.migrated_employee_id ? (
                                                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px]">
                                                            Sudah Dimigrasi
                                                        </span>
                                                    ) : (
                                                        <>
                                                            {app.onboarding_url && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => copyOnboardingLink(app)}
                                                                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[11px]"
                                                                >
                                                                    {copiedAppId === app.id ? 'Link Tersalin!' : 'Salin Link Onboarding'}
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => openReviewModal(app)}
                                                                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                                                                    app.onboarding_revision_requested_at
                                                                        ? 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
                                                                        : app.onboarding_submitted_at
                                                                        ? 'bg-[#0E3A8F] text-white hover:bg-[#0A2D73]'
                                                                        : 'bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100'
                                                                }`}
                                                            >
                                                                {app.onboarding_revision_requested_at
                                                                    ? 'Perlu Revisi'
                                                                    : app.onboarding_submitted_at
                                                                    ? 'Lihat & Migrasi'
                                                                    : 'Menunggu / Migrasi'}
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-[11px] text-slate-400">Set ke Hired dulu</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal Review Data Onboarding & Migrasi ke Database Karyawan */}
            {reviewApp && (
                <div onClick={() => setReviewApp(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-extrabold text-[#0A1E46]">
                                    Review &amp; Migrasi Karyawan — {reviewApp.full_name}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Posisi: {reviewApp.job_title} &bull;{' '}
                                    {reviewApp.onboarding_submitted_at
                                        ? `Kandidat sudah mengisi data (${String(reviewApp.onboarding_submitted_at).slice(0, 16)})`
                                        : 'Kandidat belum mengisi form onboarding (Anda tetap bisa migrasi manual)'}
                                </p>
                            </div>
                            <button type="button" onClick={() => setReviewApp(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>

                        <div className="p-6 space-y-6 text-xs">
                            {reviewApp.onboarding_url && (
                                <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] flex flex-wrap items-center justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                        <div className="text-[11px] font-bold text-[#0E3A8F]">Link Form Onboarding Karyawan</div>
                                        <div className="font-mono text-[11px] text-slate-600 truncate">{reviewApp.onboarding_url}</div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => copyOnboardingLink(reviewApp)}
                                        className="px-3 py-1.5 rounded-lg bg-[#0E3A8F] text-white font-bold text-[11px]"
                                    >
                                        {copiedAppId === reviewApp.id ? 'Tersalin!' : 'Salin Link'}
                                    </button>
                                </div>
                            )}

                            {/* Preview Data yang Diisi Kandidat */}
                            {reviewApp.onboarding_data && (
                                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-3">
                                    <div className="flex items-center gap-3">
                                        {reviewApp.onboarding_data.photo_preview_url && (
                                            <img
                                                src={reviewApp.onboarding_data.photo_preview_url}
                                                alt={reviewApp.full_name}
                                                className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                                            />
                                        )}
                                        <div className="font-bold text-[#0A1E46] text-sm">Data Terisi dari Kandidat</div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                                        <div><span className="text-slate-400">NIK KTP:</span> <strong className="font-mono">{reviewApp.onboarding_data.nik_ktp || '-'}</strong></div>
                                        <div><span className="text-slate-400">Jenis Kelamin:</span> <strong>{reviewApp.onboarding_data.gender === 'female' ? 'Perempuan' : 'Laki-laki'}</strong></div>
                                        <div><span className="text-slate-400">Tgl Lahir:</span> <strong>{reviewApp.onboarding_data.birth_date || '-'}</strong></div>
                                        <div><span className="text-slate-400">NPWP:</span> <strong className="font-mono">{reviewApp.onboarding_data.npwp || '-'}</strong></div>
                                        <div><span className="text-slate-400">BPJS Kes:</span> <strong className="font-mono">{reviewApp.onboarding_data.bpjs_kes_number || '-'}</strong></div>
                                        <div><span className="text-slate-400">BPJS TK:</span> <strong className="font-mono">{reviewApp.onboarding_data.bpjs_tk_number || '-'}</strong></div>
                                        <div className="sm:col-span-3">
                                            <span className="text-slate-400">Rekening Bank:</span>{' '}
                                            <strong>{reviewApp.onboarding_data.bank_name || '-'} &bull; {reviewApp.onboarding_data.bank_account_number || '-'} ({reviewApp.onboarding_data.bank_account_holder || '-'})</strong>
                                        </div>
                                        <div className="sm:col-span-3">
                                            <span className="text-slate-400">Alamat:</span> <strong>{reviewApp.onboarding_data.address || '-'}</strong>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Form Penempatan & Migrasi HR */}
                            <form onSubmit={submitMigrate} className="space-y-4">
                                <div className="font-bold text-[#0A1E46] text-sm">Penempatan &amp; Penggajian (HR)</div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Kode Karyawan / NIK *</label>
                                        <input type="text" required value={migrateForm.data.employee_code} onChange={(e) => migrateForm.setData('employee_code', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono" />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Cabang *</label>
                                        <select required value={migrateForm.data.branch_id} onChange={(e) => migrateForm.setData('branch_id', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                            <option value="">Pilih Cabang</option>
                                            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Departemen</label>
                                        <select value={migrateForm.data.department_id} onChange={(e) => migrateForm.setData('department_id', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                            <option value="">Pilih Departemen</option>
                                            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Jabatan</label>
                                        <select value={migrateForm.data.position_id} onChange={(e) => migrateForm.setData('position_id', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                            <option value="">Pilih Jabatan</option>
                                            {positions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Status Kepegawaian *</label>
                                        <select required value={migrateForm.data.employment_status} onChange={(e) => migrateForm.setData('employment_status', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                            <option value="probation">Probation</option>
                                            <option value="contract">Contract</option>
                                            <option value="permanent">Permanent</option>
                                            <option value="internship">Internship</option>
                                            <option value="part_time">Part Time</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Tanggal Masuk</label>
                                        <input type="date" value={migrateForm.data.join_date} onChange={(e) => migrateForm.setData('join_date', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Gaji Pokok (Rp) *</label>
                                        <input type="number" min="0" required value={migrateForm.data.basic_salary} onChange={(e) => migrateForm.setData('basic_salary', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono" />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Status PTKP *</label>
                                        <select required value={migrateForm.data.ptkp_status} onChange={(e) => migrateForm.setData('ptkp_status', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                            {['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'].map((p) => (
                                                <option key={p} value={p}>{p}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                    <button type="button" onClick={() => setReviewApp(null)} className="px-4 py-2 border border-slate-300 rounded-xl font-semibold">
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={migrateForm.processing}
                                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                                    >
                                        {migrateForm.processing ? 'Memigrasikan...' : 'Migrasikan ke Data Karyawan'}
                                    </button>
                                </div>
                            </form>

                            {/* Tolak & Minta Revisi ke Kandidat */}
                            {reviewApp.onboarding_submitted_at && (
                                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                                    <div className="font-bold text-rose-700 text-xs">
                                        Data Belum Sesuai? Tolak &amp; Minta Revisi ke Kandidat
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        <input
                                            type="text"
                                            value={revisionNote}
                                            onChange={(e) => setRevisionNote(e.target.value)}
                                            placeholder="Catatan revisi (contoh: Mohon unggah ulang foto & perbaiki nomor rekening)"
                                            className="flex-1 border border-rose-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400"
                                        />
                                        <button
                                            type="button"
                                            disabled={rejecting || !revisionNote.trim()}
                                            onClick={submitRevisionRequest}
                                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs shrink-0"
                                        >
                                            {rejecting ? 'Mengirim...' : 'Minta Revisi'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
