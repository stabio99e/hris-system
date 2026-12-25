import React, { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';

const SLIDES = [
    {
        title: 'Software HR Terbaik untuk Bisnis Modern',
        desc: 'Pantau kehadiran GPS & kamera selfie, kelola payroll BPJS & PPh 21 TER, serta satukan tim dalam satu dashboard HR.',
        tag: 'Terintegrasi dengan Employee Mobile',
    },
    {
        title: 'Multi-Company & Multi-Branch',
        desc: 'Kelola banyak perusahaan dan cabang dalam satu akun dengan isolasi data yang aman dan perpindahan workspace instan.',
        tag: 'Switch Workspace Secara Instan',
    },
    {
        title: 'Payroll & Pajak TER Otomatis',
        desc: 'Perhitungan BPJS Kesehatan, BPJS Ketenagakerjaan, PPh 21 skema TER PP 58/2023, hingga ekspor CSV payroll massal.',
        tag: 'Akurat & Siap Verifikasi Finance',
    },
];

function HrBrandPreviewCard() {
    return (
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl border border-white/20 shadow-2xl p-5 text-left text-slate-900">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <img src="/assets/logo/logo.png" alt="TepatHR.ID" className="h-7 w-auto object-contain" />
                <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold">
                    Live Sync
                </span>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5]">
                    <div className="text-[11px] font-medium text-slate-500">Total Payroll</div>
                    <div className="text-lg font-extrabold text-[#0A1E46] mt-0.5">Rp 148,2 Jt</div>
                    <div className="text-[11px] font-semibold text-[#0E3A8F] mt-0.5">PPh 21 TER Ready</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5]">
                    <div className="text-[11px] font-medium text-slate-500">Hadir Hari Ini</div>
                    <div className="text-lg font-extrabold text-[#0A1E46] mt-0.5">98,4%</div>
                    <div className="text-[11px] font-semibold text-emerald-600 mt-0.5">GPS &amp; Selfie Verified</div>
                </div>
            </div>
            <div className="mt-3.5 p-3 rounded-xl bg-[#0A1E46] text-white flex items-center justify-between">
                <div>
                    <div className="text-[11px] text-blue-200">Ekspor Pembayaran Gaji</div>
                    <div className="text-xs font-bold mt-0.5">Bulk Transfer Payroll CSV</div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#FBBF24] text-[#0A1E46] text-[11px] font-extrabold">
                    1 Klik
                </span>
            </div>
        </div>
    );
}

export default function Login() {
    const { props } = usePage();
    const flashSuccess = props?.flash?.success;
    const [showPassword, setShowPassword] = useState(false);
    const [slide, setSlide] = useState(0);
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="min-h-screen w-full bg-[#F4F7FC] text-slate-900 grid grid-cols-1 lg:grid-cols-2 font-sans">
            {/* Left: Full-height Form */}
            <div className="flex flex-col justify-center px-6 py-12 sm:px-14 lg:px-20 bg-white">
                <div className="w-full max-w-sm mx-auto">
                    <Link href="/" className="inline-flex items-center mb-8">
                        <img
                            src="/assets/logo/logo.png"
                            alt="TepatHR.ID"
                            className="h-10 w-auto object-contain"
                        />
                    </Link>

                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0A1E46]">
                        Masuk ke TepatHR.ID
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Akses workspace HR, Manager, atau Finance perusahaan Anda.
                    </p>

                    {/* Segmented Tab Switcher */}
                    <div className="mt-6 p-1 bg-[#F1F5FD] border border-[#DCE5F5] rounded-xl grid grid-cols-2 text-xs font-semibold">
                        <Link href="/login" className="py-2 text-center rounded-lg bg-[#0E3A8F] text-white shadow-xs">
                            Masuk
                        </Link>
                        <Link href="/register" className="py-2 text-center rounded-lg text-slate-600 hover:text-[#0E3A8F]">
                            Daftar Gratis
                        </Link>
                    </div>

                    {flashSuccess && (
                        <div className="mt-5 px-3.5 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed">
                            {flashSuccess}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">Email</label>
                            <input
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@perusahaan.co.id"
                                className="w-full rounded-xl border border-[#D4E0F2] bg-white py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F] transition"
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">Kata Sandi</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-[#D4E0F2] bg-white py-2.5 pl-3.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F] transition"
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

                        <div className="flex items-center justify-between text-xs pt-1">
                            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-[#0E3A8F] focus:ring-[#0E3A8F]"
                                />
                                Ingat saya
                            </label>
                            <Link href="/" className="font-semibold text-[#0E3A8F] hover:text-[#0A1E46]">
                                Kembali ke Beranda
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3 px-4 rounded-xl bg-[#0E3A8F] text-white text-sm font-bold hover:bg-[#0A2D73] transition disabled:opacity-50 shadow-sm"
                        >
                            {processing ? 'Memproses...' : 'Masuk ke Portal'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Right: Brand Royal Blue Panel matching Landing Page */}
            <div className="hidden lg:flex flex-col justify-between bg-[#0E3A8F] text-white p-14 text-center relative overflow-hidden">
                <div className="mt-8 space-y-3 relative z-10">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white">
                        <span className="w-2 h-2 rounded-full bg-[#FBBF24]" />
                        <span>{SLIDES[slide].tag}</span>
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-white max-w-lg mx-auto leading-tight">
                        {SLIDES[slide].title}
                    </h2>
                    <p className="text-sm text-blue-100 max-w-md mx-auto leading-relaxed">
                        {SLIDES[slide].desc}
                    </p>
                    <div className="flex justify-center gap-1.5 pt-2">
                        {SLIDES.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setSlide(idx)}
                                className={`h-1.5 rounded-full transition-all ${
                                    slide === idx ? 'w-7 bg-[#FBBF24]' : 'w-2 bg-white/35'
                                }`}
                            />
                        ))}
                    </div>
                </div>

                <div className="my-auto py-8 relative z-10">
                    <HrBrandPreviewCard />
                </div>

                <div className="text-xs text-blue-200/80 relative z-10">
                    &copy; 2026 TepatHR.ID — Smart HR Solution for Your Business.
                </div>
            </div>
        </div>
    );
}
