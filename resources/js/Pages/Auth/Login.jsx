import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';

const SLIDES = [
    {
        title: 'Smarter HR Starts Here',
        desc: 'Pantau kehadiran GPS, kelola payroll BPJS & PPh 21 TER, serta satukan tim dalam satu dashboard HR.',
        tag: 'Terintegrasi dengan Employee Mobile',
    },
    {
        title: 'Multi-Company & Multi-Branch',
        desc: 'Kelola banyak perusahaan dan cabang dalam satu akun dengan isolasi data yang aman.',
        tag: 'Switch Workspace Secara Instan',
    },
    {
        title: 'Payroll & Pajak Otomatis',
        desc: 'Perhitungan BPJS Kesehatan, BPJS Ketenagakerjaan, dan PPh 21 skema TER sesuai regulasi.',
        tag: 'Akurat & Siap Verifikasi Finance',
    },
];

function HrIllustration() {
    return (
        <svg viewBox="0 0 420 260" className="w-full max-w-md mx-auto" fill="none">
            <rect x="35" y="185" width="350" height="10" rx="5" fill="#CBD5E1" />
            <rect x="65" y="195" width="8" height="52" rx="4" fill="#94A3B8" />
            <rect x="347" y="195" width="8" height="52" rx="4" fill="#94A3B8" />
            {/* Laptop */}
            <rect x="165" y="142" width="76" height="43" rx="6" fill="#0F172A" />
            <circle cx="203" cy="163" r="4" fill="#FFFFFF" />
            <rect x="150" y="181" width="106" height="5" rx="2.5" fill="#475569" />
            {/* Person Left */}
            <circle cx="115" cy="92" r="21" fill="#E2E8F0" />
            <path d="M95 86C95 72 108 64 122 68C134 71 138 82 135 90C128 82 105 80 95 86Z" fill="#0F172A" />
            <path d="M84 134C84 120 96 112 115 112C134 112 146 120 146 134V185H84V134Z" fill="#1E293B" />
            {/* Person Center */}
            <circle cx="212" cy="86" r="20" fill="#CBD5E1" />
            <path d="M193 80C195 66 212 60 225 67C233 71 234 80 231 86C222 78 202 77 193 80Z" fill="#0F172A" />
            <path d="M182 128C182 116 194 108 212 108C230 108 242 116 242 128V142H182V128Z" fill="#475569" />
            {/* Person Right */}
            <circle cx="305" cy="90" r="20" fill="#E2E8F0" />
            <path d="M286 84C286 70 300 62 314 66C325 70 328 80 324 88C315 80 295 79 286 84Z" fill="#0F172A" />
            <circle cx="323" cy="68" r="8" fill="#0F172A" />
            <path d="M275 132C275 118 287 110 305 110C323 110 335 118 335 132V185H275V132Z" fill="#334155" />
            {/* Floating Monochrome Cards */}
            <rect x="44" y="34" width="114" height="36" rx="10" fill="white" stroke="#E2E8F0" />
            <circle cx="62" cy="52" r="8" fill="#0F172A" />
            <path d="M58.5 52L61 54.5L65.5 49.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="76" y="45" width="62" height="5" rx="2.5" fill="#0F172A" />
            <rect x="76" y="54" width="42" height="4" rx="2" fill="#94A3B8" />
            <rect x="270" y="28" width="114" height="36" rx="10" fill="white" stroke="#E2E8F0" />
            <circle cx="288" cy="46" r="8" fill="#F1F5F9" stroke="#CBD5E1" />
            <rect x="302" y="39" width="64" height="5" rx="2.5" fill="#0F172A" />
            <rect x="302" y="48" width="45" height="4" rx="2" fill="#94A3B8" />
        </svg>
    );
}

export default function Login() {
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
        <div className="min-h-screen w-full bg-white text-slate-900 grid grid-cols-1 lg:grid-cols-2 font-sans">
            {/* Left: Full-height Form */}
            <div className="flex flex-col justify-center px-6 py-12 sm:px-14 lg:px-20 bg-white">
                <div className="w-full max-w-sm mx-auto">
                    <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
                        <div className="w-8 h-8 rounded-lg bg-[#0B0F17] flex items-center justify-center text-white font-bold text-sm">
                            T
                        </div>
                        <span className="text-lg font-bold tracking-tight text-slate-900">TepatHR</span>
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Welcome to TepatHR
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Masuk ke workspace HR, Manager, atau Finance Anda.
                    </p>

                    {/* Segmented Tab Switcher */}
                    <div className="mt-6 p-1 bg-slate-100 rounded-xl grid grid-cols-2 text-xs font-semibold">
                        <Link href="/login" className="py-2 text-center rounded-lg bg-white text-slate-900 shadow-xs">
                            Sign In
                        </Link>
                        <Link href="/register" className="py-2 text-center rounded-lg text-slate-500 hover:text-slate-900">
                            Sign Up
                        </Link>
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1.5">Email</label>
                            <input
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@perusahaan.co.id"
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 transition"
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 transition"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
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
                                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                                />
                                Remember me
                            </label>
                            <a href="#" className="font-medium text-slate-700 hover:text-slate-950">
                                Lupa kata sandi?
                            </a>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3 px-4 rounded-xl bg-[#0B0F17] text-white text-sm font-semibold hover:bg-slate-800 transition disabled:opacity-50"
                        >
                            {processing ? 'Memproses...' : 'Log in'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Right: Full-height Monochrome Panel */}
            <div className="hidden lg:flex flex-col justify-between bg-slate-50 border-l border-slate-200/80 p-14 text-center">
                <div className="mt-10 space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700">
                        <svg className="w-3.5 h-3.5 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{SLIDES[slide].tag}</span>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">{SLIDES[slide].title}</h2>
                    <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                        {SLIDES[slide].desc}
                    </p>
                    <div className="flex justify-center gap-1.5 pt-2">
                        {SLIDES.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setSlide(idx)}
                                className={`h-1.5 rounded-full transition-all ${
                                    slide === idx ? 'w-6 bg-slate-900' : 'w-2 bg-slate-300'
                                }`}
                            />
                        ))}
                    </div>
                </div>

                <div className="my-auto">
                    <HrIllustration />
                </div>

                <div className="text-xs text-slate-400">
                    &copy; 2026 TepatHR. Enterprise HRIS Platform.
                </div>
            </div>
        </div>
    );
}
