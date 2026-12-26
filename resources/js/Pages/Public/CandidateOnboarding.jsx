import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';

const PTKP_OPTIONS = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

export default function CandidateOnboarding({
    company = {},
    theme = {},
    jobTitle = '',
    submittedAt = null,
    alreadyMigrated = false,
    isLocked = false,
    revisionNote = null,
    existingData = {},
    submitUrl = '',
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const primaryColor = theme?.primary_color || '#0E3A8F';

    const form = useForm({
        full_name: existingData.full_name || '',
        email: existingData.email || '',
        phone: existingData.phone || '',
        photo: null,
        nik_ktp: existingData.nik_ktp || '',
        gender: existingData.gender || 'male',
        birth_date: existingData.birth_date || '',
        marital_status: existingData.marital_status || 'single',
        address: existingData.address || '',
        ptkp_status: existingData.ptkp_status || 'TK/0',
        npwp: existingData.npwp || '',
        bpjs_kes_number: existingData.bpjs_kes_number || '',
        bpjs_tk_number: existingData.bpjs_tk_number || '',
        bank_name: existingData.bank_name || '',
        bank_account_number: existingData.bank_account_number || '',
        bank_account_holder: existingData.bank_account_holder || '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(submitUrl, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans antialiased py-10 px-4 sm:px-6">
            <Head title={`Onboarding Karyawan — ${company.name || 'Perusahaan'}`}>
                <meta name="robots" content="noindex, nofollow, noarchive" />
                <meta name="googlebot" content="noindex, nofollow" />
            </Head>

            <div className="max-w-3xl mx-auto space-y-6">
                {/* Header */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
                    <div className="flex items-center gap-3.5">
                        {company.logo_url ? (
                            <img src={company.logo_url} alt={company.name} className="w-12 h-12 rounded-xl object-contain border border-slate-100 p-1" />
                        ) : (
                            <span
                                className="w-12 h-12 rounded-xl text-white text-sm font-extrabold flex items-center justify-center"
                                style={{ backgroundColor: primaryColor }}
                            >
                                {(company.name || 'HR').slice(0, 2).toUpperCase()}
                            </span>
                        )}
                        <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Formulir Data Karyawan Baru
                            </div>
                            <h1 className="text-lg font-extrabold text-slate-900">{company.name}</h1>
                            <div className="text-xs text-slate-500">Posisi Diterima: <strong>{jobTitle}</strong></div>
                        </div>
                    </div>
                    {alreadyMigrated ? (
                        <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                            Sudah Terdaftar di Database Karyawan
                        </span>
                    ) : submittedAt ? (
                        <span className="px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700">
                            Data Terkirim &bull; Menunggu Verifikasi HR
                        </span>
                    ) : null}
                </div>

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

                {revisionNote && !isLocked && (
                    <div className="px-4 py-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
                        <div className="font-bold">Permintaan Revisi dari HR {company.name}:</div>
                        <div className="mt-0.5 text-xs">{revisionNote}</div>
                    </div>
                )}

                {isLocked ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-3 shadow-xs">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h2 className="text-lg font-extrabold text-slate-900">
                            {alreadyMigrated ? 'Data Sudah Terdaftar di Database Karyawan' : 'Tautan Onboarding Sudah Terkirim & Terkunci'}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                            Terima kasih, data onboarding Anda sudah diterima oleh tim HR {company.name}. Demi keamanan data, tautan ini tidak dapat diakses kembali kecuali HR mengirimkan permintaan revisi.
                        </p>
                    </div>
                ) : (
                <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-7 shadow-xs">
                    {/* 1. Data Pribadi */}
                    <div className="space-y-4">
                        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
                            1. Identitas &amp; Data Pribadi
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
                                <input type="text" required disabled={alreadyMigrated} value={form.data.full_name} onChange={(e) => form.setData('full_name', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Email Aktif *</label>
                                <input type="email" required disabled={alreadyMigrated} value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">No. HP / WhatsApp *</label>
                                <input type="text" required disabled={alreadyMigrated} value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">NIK KTP (16 Digit) *</label>
                                <input type="text" required maxLength={16} disabled={alreadyMigrated} value={form.data.nik_ktp} onChange={(e) => form.setData('nik_ktp', e.target.value.replace(/\D/g, ''))} placeholder="3271..." className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Jenis Kelamin *</label>
                                <select disabled={alreadyMigrated} value={form.data.gender} onChange={(e) => form.setData('gender', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
                                    <option value="male">Laki-laki</option>
                                    <option value="female">Perempuan</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir *</label>
                                <input type="date" required disabled={alreadyMigrated} value={form.data.birth_date} onChange={(e) => form.setData('birth_date', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Status Pernikahan *</label>
                                <select disabled={alreadyMigrated} value={form.data.marital_status} onChange={(e) => form.setData('marital_status', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
                                    <option value="single">Belum Menikah</option>
                                    <option value="married">Menikah</option>
                                    <option value="divorced">Cerai</option>
                                    <option value="widowed">Duda / Janda</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Foto Profil (Opsional, Maks. 2MB)</label>
                                <input type="file" accept="image/*" disabled={alreadyMigrated} onChange={(e) => form.setData('photo', e.target.files?.[0] || null)} className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs" />
                                {existingData.photo_preview_url && !form.data.photo && (
                                    <img src={existingData.photo_preview_url} alt="Foto" className="mt-2 w-14 h-14 rounded-xl object-cover border border-slate-200" />
                                )}
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili Lengkap *</label>
                                <textarea rows="2" required disabled={alreadyMigrated} value={form.data.address} onChange={(e) => form.setData('address', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                        </div>
                    </div>

                    {/* 2. Pajak & BPJS */}
                    <div className="space-y-4">
                        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
                            2. Pajak (PPh 21) &amp; BPJS
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Status PTKP *</label>
                                <select disabled={alreadyMigrated} value={form.data.ptkp_status} onChange={(e) => form.setData('ptkp_status', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
                                    {PTKP_OPTIONS.map((p) => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nomor NPWP (Opsional)</label>
                                <input type="text" disabled={alreadyMigrated} value={form.data.npwp} onChange={(e) => form.setData('npwp', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">No. BPJS Kesehatan (Opsional)</label>
                                <input type="text" disabled={alreadyMigrated} value={form.data.bpjs_kes_number} onChange={(e) => form.setData('bpjs_kes_number', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">No. BPJS Ketenagakerjaan (Opsional)</label>
                                <input type="text" disabled={alreadyMigrated} value={form.data.bpjs_tk_number} onChange={(e) => form.setData('bpjs_tk_number', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono" />
                            </div>
                        </div>
                    </div>

                    {/* 3. Rekening Bank */}
                    <div className="space-y-4">
                        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
                            3. Rekening Bank Penggajian
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nama Bank *</label>
                                <input type="text" required disabled={alreadyMigrated} value={form.data.bank_name} onChange={(e) => form.setData('bank_name', e.target.value)} placeholder="BCA / Mandiri / BRI" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nomor Rekening *</label>
                                <input type="text" required disabled={alreadyMigrated} value={form.data.bank_account_number} onChange={(e) => form.setData('bank_account_number', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono" />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nama Pemilik Rekening *</label>
                                <input type="text" required disabled={alreadyMigrated} value={form.data.bank_account_holder} onChange={(e) => form.setData('bank_account_holder', e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                            </div>
                        </div>
                    </div>

                    {!alreadyMigrated && (
                        <div className="pt-4 border-t border-slate-100 flex justify-end">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="px-6 py-3 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider transition hover:opacity-90"
                                style={{ backgroundColor: primaryColor }}
                            >
                                {form.processing ? 'Menyimpan Data...' : submittedAt ? 'Perbarui Data Karyawan' : 'Kirim Data Karyawan'}
                            </button>
                        </div>
                    )}
                </form>
                )}
            </div>
        </div>
    );
}
