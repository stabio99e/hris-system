import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';

export default function Register({
    selectedPlan = 'full_service',
    prefillEmail = '',
}) {
    const normalizedInitial = ['attendance', 'payroll', 'full_service'].includes(selectedPlan)
        ? selectedPlan
        : 'full_service';

    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        company_name: '',
        name: '',
        email: prefillEmail || '',
        phone: '',
        password: '',
        password_confirmation: '',
        subscription_plan: normalizedInitial,
        employee_count: 25,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    const inputCls =
        'w-full rounded-xl border border-[#D4E0F2] bg-white py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F] transition';

    return (
        <div className="min-h-screen w-full bg-[#F4F7FC] text-slate-900 grid grid-cols-1 lg:grid-cols-2 font-sans">
            {/* Left: Brand Royal Blue Panel */}
            <div className="hidden lg:flex flex-col justify-between bg-[#0E3A8F] text-white p-14">
                <div className="mt-8 space-y-3 text-center">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FBBF24] text-[#0A1E46] text-xs font-extrabold">
                        <span>Coba Langsung Selama 14 Hari</span>
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
                        Daftar &amp; Langsung Eksplorasi Portal HR
                    </h2>
                    <p className="text-sm text-blue-100 max-w-md mx-auto leading-relaxed">
                        Buat akun perusahaan sekarang dan langsung masuk ke Portal HR Admin untuk mencoba seluruh fitur secara mandiri selama 14 hari.
                    </p>
                </div>

                <div className="space-y-3 max-w-md mx-auto w-full my-auto">
                    {[
                        { num: '1', title: 'Modul Absensi & Core HRIS', sub: 'GPS geofencing, kamera selfie, shift, cuti, KPI & training' },
                        { num: '2', title: 'Modul Payroll & Finance Service', sub: 'BPJS, PPh 21 TER PP 58/2023, slip gaji PDF & ekspor CSV payroll' },
                        { num: '3', title: 'Aplikasi Karyawan Mandiri (ESS)', sub: 'Check-in mandiri, slip gaji, cuti & pengajuan surat di HP' },
                    ].map((step) => (
                        <div key={step.num} className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#0A1E46] border border-white/10">
                            <span className="w-8 h-8 rounded-xl bg-[#FBBF24] text-[#0A1E46] text-xs font-extrabold flex items-center justify-center shrink-0">
                                {step.num}
                            </span>
                            <div>
                                <div className="text-xs font-bold text-white">{step.title}</div>
                                <div className="text-[11px] text-blue-200 mt-0.5">{step.sub}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center text-xs text-blue-200/80">
                    &copy; 2026 TepatHR.ID — Smart HR Solution for Your Business.
                </div>
            </div>

            {/* Right: Instant 14-Day Trial Registration Form */}
            <div className="flex flex-col justify-center px-6 py-10 sm:px-14 lg:px-16 bg-white">
                <div className="w-full max-w-md mx-auto">
                    <Link href="/" className="inline-flex items-center mb-6">
                        <img
                            src="/assets/logo/logo.png"
                            alt="TepatHR.ID"
                            className="h-10 w-auto object-contain"
                        />
                    </Link>

                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0A1E46]">
                        Coba Langsung 14 Hari
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Daftar sekali, workspace langsung aktif dan Anda otomatis masuk ke HR Portal.
                    </p>

                    <div className="mt-5 p-1 bg-[#F1F5FD] border border-[#DCE5F5] rounded-xl grid grid-cols-2 text-xs font-semibold">
                        <Link href="/login" className="py-2 text-center rounded-lg text-slate-600 hover:text-[#0E3A8F]">
                            Masuk
                        </Link>
                        <Link href="/register" className="py-2 text-center rounded-lg bg-[#0E3A8F] text-white shadow-xs">
                            Coba 14 Hari
                        </Link>
                    </div>

                    <form onSubmit={submit} className="mt-5 space-y-3.5">
                        <div>
                            <label className="block text-xs font-semibold text-[#0A1E46] mb-1">Nama Perusahaan</label>
                            <input
                                type="text"
                                required
                                value={data.company_name}
                                onChange={(e) => setData('company_name', e.target.value)}
                                placeholder="PT Maju Bersama"
                                className={inputCls}
                            />
                            {errors.company_name && <p className="mt-1 text-xs text-rose-600">{errors.company_name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-[#0A1E46] mb-1">Nama Lengkap (HR / Admin)</label>
                            <input
                                type="text"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Budi Santoso"
                                className={inputCls}
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-[#0A1E46] mb-1">Email Kerja</label>
                                <input
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="hr@perusahaan.co.id"
                                    className={inputCls}
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-[#0A1E46] mb-1">No. WhatsApp (Opsional)</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="0812..."
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-[#0A1E46] mb-1">Modul Uji Coba</label>
                                <select
                                    value={data.subscription_plan}
                                    onChange={(e) => setData('subscription_plan', e.target.value)}
                                    className={inputCls}
                                >
                                    <option value="full_service">Semua Modul (Absensi + Payroll)</option>
                                    <option value="attendance">Modul Absensi &amp; HRIS</option>
                                    <option value="payroll">Modul Payroll Service</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-[#0A1E46] mb-1">Estimasi Jumlah Pegawai</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={data.employee_count}
                                    onChange={(e) => setData('employee_count', e.target.value)}
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-[#0A1E46] mb-1">Kata Sandi Akun</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Min. 8 karakter"
                                        className={`${inputCls} pr-9`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0E3A8F]"
                                        aria-label="Toggle password"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </button>
                                </div>
                                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-[#0A1E46] mb-1">Konfirmasi Sandi</label>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Ulangi sandi"
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3 px-4 rounded-xl bg-[#0E3A8F] text-white text-sm font-bold hover:bg-[#0A2D73] transition disabled:opacity-50 shadow-sm"
                        >
                            {processing ? 'Menyiapkan Workspace...' : 'Aktifkan Trial 14 Hari & Masuk'}
                        </button>

                        <div className="text-center text-xs text-slate-500 pt-1">
                            Ingin diskusi dulu dengan tim kami?{' '}
                            <Link href="/konsultasi" className="font-bold text-[#0E3A8F] hover:underline">
                                Konsultasikan Kebutuhan Anda
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
