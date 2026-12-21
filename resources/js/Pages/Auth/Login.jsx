import React from 'react';
import { Link, useForm } from '@inertiajs/react';

export default function Login() {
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
        <div className="min-h-screen flex bg-white text-slate-900">
            {/* Left: Form */}
            <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
                <div className="w-full max-w-md mx-auto">
                    <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
                        <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-base">
                            T
                        </div>
                        <span className="text-xl font-bold tracking-tight">TepatHR</span>
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Masuk ke Workspace</h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Akses Portal HR, Manager, dan Finance perusahaan Anda.
                    </p>

                    <form onSubmit={submit} className="mt-8 space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Email</label>
                            <input
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@perusahaan.co.id"
                                className="mt-1.5 block w-full rounded-lg border-0 py-2.5 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <div className="flex items-center justify-between">
                                <label className="block text-sm font-medium text-slate-700">Kata Sandi</label>
                                <a href="#" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">Lupa kata sandi?</a>
                            </div>
                            <input
                                type="password"
                                required
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="mt-1.5 block w-full rounded-lg border-0 py-2.5 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                        </div>

                        <div className="flex items-center">
                            <input
                                id="remember"
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                            />
                            <label htmlFor="remember" className="ml-2 text-sm text-slate-600">Ingat saya</label>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 transition disabled:opacity-50"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-500">
                        Belum punya workspace?{' '}
                        <Link href="/register" className="font-semibold text-emerald-600 hover:text-emerald-700">
                            Daftar sekarang
                        </Link>
                    </p>
                </div>
            </div>

            {/* Right: Animated HRIS Visual */}
            <div className="hidden lg:flex lg:w-1/2 bg-slate-900 text-white relative overflow-hidden items-center justify-center p-12">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />

                <div className="relative z-10 max-w-md w-full space-y-6">
                    <div className="bg-slate-800/80 backdrop-blur border border-white/10 rounded-2xl p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-medium text-emerald-400">Live Attendance &amp; Payroll</span>
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        </div>
                        <div className="space-y-3">
                            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5 flex items-center justify-between">
                                <div>
                                    <div className="text-xs text-slate-400">Kehadiran Hari Ini</div>
                                    <div className="text-lg font-bold">98.4% Hadir</div>
                                </div>
                                <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-medium">GPS Verified</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5 flex items-center justify-between">
                                <div>
                                    <div className="text-xs text-slate-400">Payroll &amp; PPh 21 TER</div>
                                    <div className="text-lg font-bold">Siap Dicairkan</div>
                                </div>
                                <span className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-xs font-medium">BPJS Sync</span>
                            </div>
                        </div>
                    </div>

                    <div className="text-center">
                        <h2 className="text-xl font-semibold">Satu Akun, Banyak Perusahaan &amp; Cabang</h2>
                        <p className="mt-2 text-sm text-slate-400">
                            Switch workspace antar perusahaan dan cabang dengan cepat, aman, dan terisolasi.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
