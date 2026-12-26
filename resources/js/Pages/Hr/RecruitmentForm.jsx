import React, { Suspense, lazy } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const RichTextEditor = lazy(() => import('../../Components/RichTextEditor'));

export default function RecruitmentForm({
    job = null,
    branches = [],
    departments = [],
}) {
    const isEdit = Boolean(job?.id);
    const { errors: pageErrors = {} } = usePage().props;

    const { data, setData, processing } = useForm({
        title: job?.title || '',
        branch_id: job?.branch_id ? String(job.branch_id) : '',
        department_id: job?.department_id ? String(job.department_id) : '',
        employment_type: job?.employment_type || 'full_time',
        status: job?.status || 'open',
        salary_min: job?.salary_min ?? '',
        salary_max: job?.salary_max ?? '',
        description: job?.description || '',
        thumbnail: null,
        thumbnail_url: job?.thumbnail_url || '',
    });

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? `/portal/hr/recruitment/${job.id}` : '/portal/hr/recruitment';
        router.post(
            url,
            {
                ...data,
                ...(isEdit ? { _method: 'put' } : {}),
            },
            {
                forceFormData: true,
                preserveScroll: true,
            }
        );
    };

    const pageTitle = isEdit ? `Edit Lowongan: ${job.title}` : 'Buat Lowongan Baru';
    const pageSubtitle = isEdit
        ? 'Perbarui detail posisi, banner, dan kualifikasi lowongan pekerjaan'
        : 'Publikasikan lowongan pekerjaan baru ke Portal Karir perusahaan';

    return (
        <PortalLayout portal="hr" title={pageTitle} subtitle={pageSubtitle}>
            <div className="mb-4 flex items-center justify-between">
                <Link
                    href="/portal/hr/recruitment"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                    &larr; Kembali ke Daftar Lowongan
                </Link>
            </div>

            {Object.keys(pageErrors).length > 0 && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            <form onSubmit={submit} className="bg-white p-6 rounded-2xl border border-[#DCE5F5] space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Judul Posisi *</label>
                        <input
                            type="text"
                            required
                            placeholder="Contoh: Staff Accounting"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Cabang</label>
                        <select
                            value={data.branch_id}
                            onChange={(e) => setData('branch_id', e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                        >
                            <option value="">Semua / HQ</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Departemen</label>
                        <select
                            value={data.department_id}
                            onChange={(e) => setData('department_id', e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                        >
                            <option value="">Pilih Departemen</option>
                            {departments.map((d) => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Tipe Kerja</label>
                        <select
                            value={data.employment_type}
                            onChange={(e) => setData('employment_type', e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                        >
                            <option value="full_time">Full Time</option>
                            <option value="part_time">Part Time</option>
                            <option value="contract">Contract</option>
                            <option value="internship">Internship</option>
                            <option value="freelance">Freelance</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                        >
                            <option value="draft">Draft</option>
                            <option value="open">Open (Tayang di Portal Karir)</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Gaji Min (Opsional)</label>
                        <input
                            type="number"
                            min="0"
                            value={data.salary_min}
                            onChange={(e) => setData('salary_min', e.target.value)}
                            placeholder="5000000"
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Gaji Max (Opsional)</label>
                        <input
                            type="number"
                            min="0"
                            value={data.salary_max}
                            onChange={(e) => setData('salary_max', e.target.value)}
                            placeholder="8000000"
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Thumbnail / Banner Lowongan (Opsional, Maks. 3MB)</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setData('thumbnail', e.target.files?.[0] || null)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                    {data.thumbnail_url && !data.thumbnail && (
                        <img src={data.thumbnail_url} alt={data.title} className="mt-2 h-24 w-44 object-cover rounded-lg border border-slate-200" />
                    )}
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi &amp; Kualifikasi Pekerjaan</label>
                    <Suspense fallback={<div className="p-4 border border-slate-200 rounded-xl text-xs text-slate-400">Memuat editor...</div>}>
                        <RichTextEditor
                            value={data.description}
                            onChange={(html) => setData('description', html)}
                            placeholder="Tuliskan tanggung jawab utama dan kualifikasi kandidat..."
                        />
                    </Suspense>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <Link
                        href="/portal/hr/recruitment"
                        className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-5 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white rounded-xl text-xs font-bold disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : isEdit ? 'Update Lowongan' : 'Simpan Lowongan'}
                    </button>
                </div>
            </form>
        </PortalLayout>
    );
}
