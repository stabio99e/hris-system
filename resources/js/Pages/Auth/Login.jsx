import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { trackEvent } from '../../lib/analytics';

export default function Login() {
    const { props } = usePage();
    const flashSuccess = props?.flash?.success;
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        trackEvent('login_submit');
        post('/login');
    };

    return (
        <div className="min-h-screen w-full bg-white text-slate-900 grid grid-cols-1 lg:grid-cols-2 p-3 sm:p-5 lg:p-6 gap-6 font-sans">
            <Head title="Masuk — TepatHR.ID" />

            {/* Left Column: Logo + Centered Form + Footer */}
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

                <div className="w-full max-w-sm mx-auto my-auto py-10">
                    <div className="text-center mb-7">
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1E46]">
                            Selamat Datang Kembali
                        </h1>
                        <p className="mt-2 text-xs sm:text-sm text-slate-500">
                            Masukkan email dan kata sandi untuk masuk ke akun Anda.
                        </p>
                    </div>

                    {flashSuccess && (
                        <div className="mb-5 px-3.5 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed">
                            {flashSuccess}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                            <input
                                type="email"
                                required
                                autoFocus
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@perusahaan.co.id"
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F] transition"
                            />
                            {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kata Sandi</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F] transition"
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
                        </div>

                        <div className="flex items-center justify-between text-xs pt-0.5">
                            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-[#0E3A8F] focus:ring-[#0E3A8F]"
                                />
                                Ingat saya
                            </label>
                            <Link href="/konsultasi" className="font-semibold text-[#0E3A8F] hover:underline">
                                Butuh Bantuan?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3 px-4 rounded-xl bg-[#0E3A8F] text-white text-sm font-bold hover:bg-[#0A2D73] transition disabled:opacity-50"
                        >
                            {processing ? 'Memproses...' : 'Masuk ke Portal'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-xs text-slate-500">
                        Belum punya akun perusahaan?{' '}
                        <Link href="/register" className="font-bold text-[#0E3A8F] hover:underline">
                            Coba 14 Hari Sekarang.
                        </Link>
                    </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Copyright &copy; 2026 TepatHR.ID</span>
                    <Link href="/" className="hover:text-[#0E3A8F]">
                        Kembali ke Beranda
                    </Link>
                </div>
            </div>

            {/* Right Column: Rounded Royal Blue Showcase Card */}
            <div className="hidden lg:flex flex-col justify-between rounded-3xl bg-[#0E3A8F] text-white pt-12 px-10 xl:px-14 pb-0 overflow-hidden">
                <div className="max-w-lg">
                    <h2 className="text-3xl xl:text-[34px] font-extrabold tracking-tight text-white leading-tight">
                        Kelola tim, absensi &amp; payroll dalam satu dashboard.
                    </h2>
                    <p className="mt-3 text-sm text-blue-100/90 leading-relaxed">
                        Masuk untuk mengakses portal HR, Manager, dan Finance perusahaan Anda secara terintegrasi.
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
