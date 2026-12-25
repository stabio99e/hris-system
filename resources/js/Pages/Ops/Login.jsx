import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function OpsLogin({
    cfZeroTrust = {},
    opsDomain = 'ops.tepathr.id',
    opsBasePath = '/platform-ops',
    currentNonOpsEmail = null,
}) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        email: cfZeroTrust.cfEmail || '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(`${opsBasePath}/login`);
    };

    return (
        <div className="min-h-screen bg-[#0B0F17] text-white flex flex-col justify-between px-4 py-8">
            <Head title="Central Operator Login — TepatHR.ID">
                <meta name="robots" content="noindex, nofollow, noarchive" />
            </Head>

            <div className="max-w-md w-full mx-auto flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-mono tracking-wide">{opsDomain}</span>
                </div>
                <span className="px-2 py-0.5 rounded border border-slate-700 text-slate-300 font-mono text-[11px]">
                    NOINDEX / PRIVATE
                </span>
            </div>

            <div className="max-w-md w-full mx-auto my-8">
                <div className="bg-white text-slate-900 rounded-xl border border-slate-200 shadow-2xl p-7 sm:p-8">
                    <div className="mb-6">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-700 mb-3">
                            <svg className="w-3.5 h-3.5 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Central Operator Portal
                        </div>
                        <h1 className="text-xl font-bold text-slate-950 tracking-tight">
                            TepatHR.ID Platform Ops
                        </h1>
                        <p className="text-xs text-slate-500 mt-1">
                            Masuk dengan akun Operator Platform untuk mengelola Multi-Zone Storage, Backup, Tenant, dan Keamanan.
                        </p>
                    </div>

                    {currentNonOpsEmail && (
                        <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                            Sesi browser saat ini login sebagai <span className="font-mono font-semibold">{currentNonOpsEmail}</span> (bukan Operator Platform). Silakan masuk dengan akun Operator di bawah untuk beralih sesi.
                        </div>
                    )}

                    {cfZeroTrust.required && (
                        <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between gap-2">
                            <span className="font-medium">Cloudflare Zero Trust</span>
                            <span className="font-mono text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                                {cfZeroTrust.cfEmail || 'Verified'}
                            </span>
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label htmlFor="ops-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Email Operator
                            </label>
                            <input
                                id="ops-email"
                                type="email"
                                required
                                autoComplete="username"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="ops@tepathr.id"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                            />
                            {errors.email && (
                                <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="ops-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Kata Sandi
                            </label>
                            <div className="relative">
                                <input
                                    id="ops-password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Masukkan kata sandi operator"
                                    className="w-full px-3.5 py-2.5 pr-16 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-slate-500 hover:text-slate-900"
                                >
                                    {showPassword ? 'Tutup' : 'Lihat'}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                                />
                                Ingat sesi di perangkat ini
                            </label>
                            <span className="text-[11px] text-slate-400">Maks 5 percobaan/menit</span>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#0B0F17] hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                        >
                            {processing ? 'Memverifikasi...' : 'Masuk ke Operator Panel'}
                        </button>
                    </form>
                </div>
            </div>

            <div className="max-w-md w-full mx-auto text-center text-[11px] text-slate-500">
                Akses terbatas khusus tim internal TepatHR.ID. Semua aktivitas dicatat dan dilindungi header X-Robots-Tag noindex.
            </div>
        </div>
    );
}
