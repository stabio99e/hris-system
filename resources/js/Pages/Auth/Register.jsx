import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { trackEvent } from '../../lib/analytics';

export default function Register({
    prefillEmail = '',
}) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        company_name: '',
        name: '',
        email: prefillEmail || '',
        phone: '',
        password: '',
        password_confirmation: '',
        subscription_plan: 'full_service',
        employee_count: 25,
    });

    const submit = (e) => {
        e.preventDefault();
        trackEvent('submit_trial_register', {
            plan: data.subscription_plan,
            employee_count: Number(data.employee_count || 0),
        });
        post('/register');
    };

    const inputCls =
        'w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F] transition';

    return (
        <div className="min-h-screen w-full bg-white text-slate-900 grid grid-cols-1 lg:grid-cols-2 p-3 sm:p-5 lg:p-6 gap-6 font-sans">
            <Head title="Coba Langsung 14 Hari — TepatHR.ID" />

            {/* Left Column: Logo + Centered Registration Form + Footer */}
            <div className="flex flex-col justify-between px-4 sm:px-10 lg:px-12 py-4">
                <div>
                    <Link href="/" className="inline-flex items-center">
                        <img
                            src="/assets/logo/logo.png"
                            alt="TepatHR.ID"
                            className="h-9 w-auto object-contain -ml-1"
                        />
                    </Link>
                </div>

                <div className="w-full max-w-md mx-auto my-auto py-8">
                    <div className="text-center mb-6">
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1E46]">
                            Coba Langsung 14 Hari
                        </h1>
                        <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
                            Daftar sekali, workspace langsung aktif dan Anda otomatis masuk ke HR Portal.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-3.5">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Perusahaan</label>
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
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap (HR / Admin)</label>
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
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Kerja</label>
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
                                <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp (Opsional)</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="0812..."
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Estimasi Jumlah Pegawai</label>
                            <input
                                type="number"
                                min="1"
                                value={data.employee_count}
                                onChange={(e) => setData('employee_count', e.target.value)}
                                className={inputCls}
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi Akun</label>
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
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi Sandi</label>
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
                            className="w-full py-3 px-4 rounded-xl bg-[#0E3A8F] text-white text-sm font-bold hover:bg-[#0A2D73] transition disabled:opacity-50"
                        >
                            {processing ? 'Menyiapkan Workspace...' : 'Aktifkan Trial 14 Hari & Masuk'}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-xs text-slate-500">
                        Sudah punya akun?{' '}
                        <Link href="/login" className="font-bold text-[#0E3A8F] hover:underline">
                            Masuk ke Portal.
                        </Link>
                    </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Copyright &copy; 2026 TepatHR.ID</span>
                    <Link href="/konsultasi" className="hover:text-[#0E3A8F]">
                        Konsultasi Kebutuhan
                    </Link>
                </div>
            </div>

            {/* Right Column: Rounded Royal Blue Showcase Card */}
            <div className="hidden lg:flex flex-col justify-between rounded-3xl bg-[#0E3A8F] text-white pt-12 px-10 xl:px-14 pb-0 overflow-hidden">
                <div className="max-w-lg">
                    <h2 className="text-3xl xl:text-[34px] font-extrabold tracking-tight text-white leading-tight">
                        Aktifkan workspace HR &amp; Payroll perusahaan dalam 1 menit.
                    </h2>
                    <p className="mt-3 text-sm text-blue-100/90 leading-relaxed">
                        Uji coba langsung absensi GPS, shift, cuti, lembur, BPJS, PPh 21 TER, dan 1721-A1 selama 14 hari.
                    </p>
                </div>

                <div className="mt-8 rounded-t-2xl overflow-hidden border border-white/15 border-b-0 bg-white shadow-2xl">
                    <img
                        src="/assets/images/ilustrasi.jpg"
                        alt="Ilustrasi Platform HRIS & Payroll TepatHR.ID"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto object-cover"
                    />
                </div>
            </div>
        </div>
    );
}
