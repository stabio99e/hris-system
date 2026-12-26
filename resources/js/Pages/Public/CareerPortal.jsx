import React, { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export default function CareerPortal({ company = {}, jobs = [], applyBasePath = '' }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [selectedJob, setSelectedJob] = useState(null);
    const [search, setSearch] = useState('');

    const form = useForm({
        full_name: '',
        email: '',
        phone: '',
        linkedin_url: '',
        resume: null,
        notes: '',
    });

    const filteredJobs = jobs.filter((j) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            (j.title || '').toLowerCase().includes(q) ||
            (j.department_name || '').toLowerCase().includes(q) ||
            (j.branch_name || '').toLowerCase().includes(q)
        );
    });

    const submitApplication = (e) => {
        e.preventDefault();
        if (!selectedJob) return;
        form.post(`${applyBasePath}/apply/${selectedJob.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setSelectedJob(null);
            },
        });
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans antialiased flex flex-col">
            <Head title={`Karir di ${company.name || 'Perusahaan'} — TepatHR.ID`} />

            {/* Header */}
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-xl bg-[#0E3A8F] text-white text-xs font-extrabold flex items-center justify-center">
                            {String(company.name || 'HR').slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                            <div className="text-sm font-extrabold text-[#0A1E46]">{company.name}</div>
                            <div className="text-[11px] text-slate-500">{company.industry || 'Portal Karir Resmi'}</div>
                        </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#EEF3FC] text-[#0E3A8F] text-xs font-bold">
                        {jobs.length} Lowongan Terbuka
                    </span>
                </div>
            </header>

            <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
                {flash.success && (
                    <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                        {flash.success}
                    </div>
                )}
                {Object.keys(pageErrors).length > 0 && (
                    <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                        {Object.values(pageErrors)[0]}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A1E46]">
                            Bergabung Bersama {company.name}
                        </h1>
                        <p className="text-sm text-slate-600 mt-1.5">
                            Temukan posisi yang sesuai dengan keahlian Anda dan kirimkan lamaran secara langsung.
                        </p>
                    </div>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari posisi atau cabang..."
                        className="border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs w-full md:w-64 focus:outline-none focus:border-[#0E3A8F]"
                    />
                </div>

                {filteredJobs.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
                        Saat ini belum ada lowongan terbuka yang sesuai.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredJobs.map((job) => (
                            <div key={job.id} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FC] text-[#0E3A8F] text-[11px] font-bold capitalize">
                                            {String(job.employment_type || '').replace('_', ' ')}
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            {job.branch_name || 'Kantor Pusat'}
                                        </span>
                                    </div>
                                    <h2 className="text-lg font-extrabold text-[#0A1E46]">{job.title}</h2>
                                    <p className="text-xs text-slate-500 mt-0.5">{job.department_name || 'Umum'}</p>
                                    {job.description && (
                                        <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed whitespace-pre-line">
                                            {job.description}
                                        </p>
                                    )}
                                </div>
                                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                                    <span className="text-xs font-mono font-semibold text-slate-700">
                                        {job.salary_min || job.salary_max
                                            ? `${job.salary_min ? rp(job.salary_min) : '-'} s/d ${job.salary_max ? rp(job.salary_max) : '-'}`
                                            : 'Gaji Kompetitif'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedJob(job)}
                                        className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                                    >
                                        Lamar Posisi
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            <footer className="py-5 border-t border-slate-200 bg-white text-center text-xs text-slate-400">
                Powered by <a href="https://tepathr.id" className="font-bold text-[#0E3A8F] hover:underline">TepatHR.ID</a>
            </footer>

            {/* Apply Modal */}
            {selectedJob && (
                <div onClick={() => setSelectedJob(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-[#0A1E46]">Lamar: {selectedJob.title}</h3>
                                <p className="text-xs text-slate-500">{company.name}</p>
                            </div>
                            <button type="button" onClick={() => setSelectedJob(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>

                        <form onSubmit={submitApplication} className="p-6 space-y-3.5 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
                                <input type="text" required value={form.data.full_name} onChange={(e) => form.setData('full_name', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                                    <input type="email" required value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                                    <input type="text" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Upload CV / Resume (PDF/DOCX, maks 5MB)</label>
                                <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => form.setData('resume', e.target.files?.[0] || null)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Profil LinkedIn (Opsional)</label>
                                <input type="url" value={form.data.linkedin_url} onChange={(e) => form.setData('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Catatan Singkat</label>
                                <textarea rows="2" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} placeholder="Ceritakan pengalaman relevan Anda..." className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setSelectedJob(null)} className="px-4 py-2 border border-slate-300 rounded-xl font-semibold">Batal</button>
                                <button type="submit" disabled={form.processing} className="px-5 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white rounded-xl font-bold">
                                    {form.processing ? 'Mengirim...' : 'Kirim Lamaran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
