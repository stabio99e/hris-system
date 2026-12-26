import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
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
    careerConfig = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [activeTab, setActiveTab] = useState('jobs');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const careerForm = useForm({
        slug: careerConfig.slug || '',
        enabled: careerConfig.enabled ?? true,
    });

    const { data, setData, post, put, processing, reset } = useForm({
        title: '',
        branch_id: '',
        department_id: '',
        employment_type: 'full_time',
        status: 'open',
        salary_min: '',
        salary_max: '',
        description: '',
    });

    const submitCareerConfig = (e) => {
        e.preventDefault();
        careerForm.post('/portal/hr/recruitment/career-config', { preserveScroll: true });
    };

    const submit = (e) => {
        e.preventDefault();
        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setEditingId(null);
                setShowForm(false);
            },
        };
        editingId ? put(`/portal/hr/recruitment/${editingId}`, opts) : post('/portal/hr/recruitment', opts);
    };

    const startEdit = (job) => {
        setEditingId(job.id);
        setData({
            title: job.title || '',
            branch_id: job.branch_id ? String(job.branch_id) : '',
            department_id: job.department_id ? String(job.department_id) : '',
            employment_type: job.employment_type || 'full_time',
            status: job.status || 'open',
            salary_min: job.salary_min ?? '',
            salary_max: job.salary_max ?? '',
            description: job.description || '',
        });
        setShowForm(true);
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

            {/* Career Subdomain Config Card */}
            <form onSubmit={submitCareerConfig} className="bg-white rounded-2xl border border-[#DCE5F5] p-5 mb-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-bold text-[#0A1E46]">Subdomain Portal Karir Perusahaan</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Setiap perusahaan otomatis memiliki portal lowongan publik sendiri di subdomain <span className="font-mono text-[#0E3A8F]">{careerForm.data.slug || 'perusahaan'}.{careerConfig.root_host || 'tepathr.id'}</span>.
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

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex-1 min-w-[260px] flex items-center border border-slate-300 rounded-xl overflow-hidden bg-white">
                        <input
                            type="text"
                            required
                            value={careerForm.data.slug}
                            onChange={(e) => careerForm.setData('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                            placeholder="nama-perusahaan"
                            className="flex-1 px-3 py-2 text-xs font-mono focus:outline-none"
                        />
                        <span className="px-3 py-2 bg-slate-50 border-l border-slate-200 text-xs font-mono text-slate-500">
                            .{careerConfig.root_host || 'tepathr.id'}
                        </span>
                    </div>
                    <button
                        type="submit"
                        disabled={careerForm.processing}
                        className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                    >
                        {careerForm.processing ? 'Menyimpan...' : 'Simpan Subdomain'}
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
            </form>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 mb-5">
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

            {activeTab === 'jobs' && (
                <>
                    {showForm && (
                        <form onSubmit={submit} className="bg-white p-5 rounded-2xl border border-slate-200 mb-5 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Judul Posisi *</label>
                                    <input type="text" required placeholder="Contoh: Staff Accounting" value={data.title} onChange={(e) => setData('title', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Cabang</label>
                                    <select value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                        <option value="">Semua / HQ</option>
                                        {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Departemen</label>
                                    <select value={data.department_id} onChange={(e) => setData('department_id', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                        <option value="">Pilih Departemen</option>
                                        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Tipe Kerja</label>
                                    <select value={data.employment_type} onChange={(e) => setData('employment_type', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                        <option value="full_time">Full Time</option>
                                        <option value="part_time">Part Time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                        <option value="freelance">Freelance</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white">
                                        <option value="draft">Draft</option>
                                        <option value="open">Open (Tayang di Portal Karir)</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Gaji Min (Opsional)</label>
                                    <input type="number" min="0" value={data.salary_min} onChange={(e) => setData('salary_min', e.target.value)} placeholder="5000000" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Gaji Max (Opsional)</label>
                                    <input type="number" min="0" value={data.salary_max} onChange={(e) => setData('salary_max', e.target.value)} placeholder="8000000" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi &amp; Kualifikasi Pekerjaan</label>
                                <textarea rows="3" value={data.description} onChange={(e) => setData('description', e.target.value)} placeholder="Tuliskan tanggung jawab utama dan kualifikasi kandidat..." className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                            </div>

                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold">Batal</button>
                                <button type="submit" disabled={processing} className="px-5 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white rounded-xl text-xs font-bold">{editingId ? 'Update Lowongan' : 'Simpan Lowongan'}</button>
                            </div>
                        </form>
                    )}

                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                            <span className="text-sm font-bold text-[#0A1E46]">Daftar Lowongan ({jobs.length})</span>
                            <button onClick={() => { setEditingId(null); reset(); setShowForm(true); }} className="px-4 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold rounded-xl">+ Buat Lowongan</button>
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
                                            <button onClick={() => startEdit(j)} className="text-xs text-[#0E3A8F] font-semibold hover:underline">Edit</button>
                                            <button onClick={() => setDeleteTarget(j)} className="text-xs text-rose-600 font-semibold hover:underline">Hapus</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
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
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {applications.length === 0 && (
                                    <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400">Belum ada pelamar masuk.</td></tr>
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
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
