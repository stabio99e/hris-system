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
        <div className="min-h-screen bg-[#F4F7FC] text-slate-900 flex flex-col justify-between">
            <Head title="Operator Sign In — TepatHR.ID">
                <meta name="robots" content="noindex, nofollow, noarchive" />
            </Head>

            {/* Top Solid Brand Bar */}
            <div className="h-1.5 w-full bg-[#0E3A8F]" />

            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-[400px]">
                    <div className="flex items-center justify-between mb-6">
                        <img
                            src="/assets/logo/logo.png"
                            alt="TepatHR.ID"
                            className="h-9 w-auto object-contain"
                        />
                        <span className="px-2.5 py-1 rounded-md bg-[#0A1E46] text-white font-mono text-[11px] font-semibold tracking-wide">
                            {opsDomain}
                        </span>
                    </div>

                    <div className="bg-white rounded-2xl border border-[#DCE5F5] shadow-sm p-7">
                        <div className="mb-6">
                            <h1 className="text-lg font-bold text-[#0A1E46] tracking-tight">
                                Masuk Operator Platform
                            </h1>
                            <p className="text-xs text-slate-500 mt-1">
                                Khusus administrator internal TepatHR.ID.
                            </p>
                        </div>

                        {currentNonOpsEmail && (
                            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                                Sesi saat ini aktif sebagai <span className="font-mono font-semibold">{currentNonOpsEmail}</span>. Masuk dengan akun Operator untuk beralih.
                            </div>
                        )}

                        {cfZeroTrust.required && (
                            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] text-xs text-slate-700 flex items-center justify-between gap-2">
                                <span className="font-medium text-[#0A1E46]">Cloudflare Access</span>
                                <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                                    {cfZeroTrust.cfEmail || 'Verified'}
                                </span>
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label htmlFor="ops-email" className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
                                    Email Operator
                                </label>
                                <input
                                    id="ops-email"
                                    type="email"
                                    required
                                    autoComplete="username"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="admin@tepathr.id"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E0F2] text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F]"
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="ops-password" className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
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
                                        placeholder="Masukkan kata sandi"
                                        className="w-full px-3.5 py-2.5 pr-16 rounded-xl border border-[#D4E0F2] text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-slate-500 hover:text-[#0E3A8F]"
                                    >
                                        {showPassword ? 'Tutup' : 'Lihat'}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1.5 text-xs text-rose-600">{errors.password}</p>
                                )}
                            </div>

                            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-0.5">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="rounded border-slate-300 text-[#0E3A8F] focus:ring-[#0E3A8F]"
                                />
                                Pertahankan sesi di perangkat ini
                            </label>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full py-2.5 px-4 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] disabled:opacity-60 text-white text-sm font-bold transition-colors"
                            >
                                {processing ? 'Memverifikasi...' : 'Masuk'}
                            </button>
                        </form>
                    </div>

                    <div className="mt-5 flex items-center justify-between text-[11px] text-slate-400 px-1">
                        <span>TepatHR.ID Internal Ops</span>
                        <span className="font-mono">X-Robots-Tag: noindex</span>
                    </div>
                </div>
            </main>
        </div>
    );
}
