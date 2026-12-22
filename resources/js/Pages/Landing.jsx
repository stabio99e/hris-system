import React, { useState } from 'react';
import { Link } from '@inertiajs/react';

const FEATURES = [
    {
        title: 'Multi-Company & Multi-Branch',
        desc: 'Kelola banyak perusahaan dan cabang dalam satu akun. Switch workspace secara instan tanpa perlu login ulang.',
    },
    {
        title: 'Absensi GPS & Selfie Fleksibel',
        desc: 'Validasi radius lokasi cabang, jadwal shift, lembur, serta opsi absensi dengan atau tanpa foto selfie per cabang.',
    },
    {
        title: 'Payroll, BPJS & PPh 21 TER',
        desc: 'Perhitungan otomatis BPJS Kesehatan, BPJS Ketenagakerjaan (JHT, JKK, JKM, JP), PPh 21 skema TER, dan uang makan harian.',
    },
    {
        title: 'Cuti, Izin & Reimbursement',
        desc: 'Pengajuan dari aplikasi mobile karyawan dengan approval berjenjang oleh Manager, HR, hingga verifikasi Finance.',
    },
    {
        title: 'KPI, Training & Rekrutmen',
        desc: 'Pantau target KPI, performance review, sertifikasi pelatihan, hingga pipeline rekrutmen kandidat dalam satu platform.',
    },
    {
        title: 'Enkripsi Data & Audit Trail',
        desc: 'Data sensitif seperti NIK, NPWP, nomor BPJS, dan rekening bank terenkripsi penuh dengan pencatatan audit log.',
    },
];

export default function Landing({ plans = [] }) {
    const [billingMode, setBillingMode] = useState('per_employee');
    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans">
            {/* Navbar */}
            <header className="border-b border-slate-200/80 sticky top-0 bg-white/90 backdrop-blur z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
                            T
                        </div>
                        <span className="text-lg font-bold tracking-tight">TepatHR</span>
                    </div>
                    <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
                        <a href="#fitur" className="hover:text-slate-900">Fitur</a>
                        <a href="#pricing" className="hover:text-slate-900">Harga</a>
                        <Link href="/portal/manager/dashboard" className="hover:text-slate-900">Demo Portal</Link>
                    </nav>
                    <div className="flex items-center gap-3">
                        <Link href="/login" className="text-sm font-medium text-slate-700 hover:text-slate-900 px-3 py-1.5">
                            Masuk
                        </Link>
                        <Link
                            href="/register"
                            className="text-sm font-semibold bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
                        >
                            Coba Gratis
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="py-20 px-4 sm:px-6 bg-gradient-to-b from-slate-50 to-white">
                <div className="max-w-4xl mx-auto text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 mb-5">
                        HRIS SaaS Multi-Company & Multi-Cabang
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                        Satu Platform untuk Absensi, Payroll, &amp; Operasional HR
                    </h1>
                    <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
                        Dilengkapi aplikasi Employee Mobile (Android &amp; iOS) serta portal khusus Manager, HR &amp; Admin, dan Finance yang terintegrasi penuh.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/register"
                            className="px-6 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition shadow-sm"
                        >
                            Mulai Sekarang
                        </Link>
                        <Link
                            href="/portal/manager/dashboard"
                            className="px-6 py-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
                        >
                            Lihat Dashboard
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section id="fitur" className="py-20 px-4 sm:px-6 max-w-6xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                        Dirancang untuk Kebutuhan HR Indonesia
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-slate-600">
                        Semua modul dari absensi harian hingga perhitungan pajak dan BPJS berjalan otomatis dalam satu sistem.
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {FEATURES.map((f) => (
                        <div key={f.title} className="p-6 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 transition">
                            <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="py-20 px-4 sm:px-6 bg-slate-50 border-t border-slate-200/80">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                            Harga Transparan Sesuai Skala Bisnis
                        </h2>
                        <p className="mt-3 text-sm sm:text-base text-slate-600">
                            Pilih skema pembayaran per karyawan aktif atau paket flat bulanan. Bisa upgrade kapan saja.
                        </p>

                        {/* Toggle Per Karyawan vs Flat Bulanan */}
                        <div className="mt-6 inline-flex p-1 rounded-xl bg-white border border-slate-200 shadow-xs">
                            <button
                                type="button"
                                onClick={() => setBillingMode('per_employee')}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                                    billingMode === 'per_employee' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Per Karyawan / Bulan
                            </button>
                            <button
                                type="button"
                                onClick={() => setBillingMode('flat')}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                                    billingMode === 'flat' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Flat Bulanan (Kuota)
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                        {plans.map((plan) => (
                            <div
                                key={plan.name}
                                className={`p-7 rounded-2xl bg-white flex flex-col justify-between border ${
                                    plan.highlighted
                                        ? 'border-emerald-600 ring-2 ring-emerald-600/20 shadow-md'
                                        : 'border-slate-200 shadow-xs'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                                        {plan.highlighted && (
                                            <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 rounded-full">
                                                Populer
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 text-sm text-slate-500">{plan.desc}</p>
                                    <div className="mt-5 flex items-baseline gap-1">
                                        <span className="text-3xl font-bold text-slate-900">
                                            {billingMode === 'flat' ? plan.flat_price : plan.price}
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            {billingMode === 'flat' ? plan.flat_unit : plan.unit}
                                        </span>
                                    </div>
                                    <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
                                        {plan.included.map((feat) => (
                                            <li key={feat} className="flex items-start gap-2">
                                                <span className="text-emerald-600 font-bold">&#10003;</span>
                                                <span>{feat}</span>
                                            </li>
                                        ))}
                                        {plan.excluded.map((feat) => (
                                            <li key={feat} className="flex items-start gap-2 text-slate-400 line-through">
                                                <span className="text-slate-300 font-bold no-underline">&#10005;</span>
                                                <span>{feat}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <Link
                                    href={`/register?plan=${plan.id}&billing=${billingMode}`}
                                    className={`mt-8 block text-center py-2.5 px-4 rounded-lg text-sm font-semibold transition ${
                                        plan.highlighted
                                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                            : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                                    }`}
                                >
                                    {plan.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-4 border-t border-slate-200 text-center text-xs text-slate-400">
                &copy; 2026 TepatHR. Seluruh hak cipta dilindungi.
            </footer>
        </div>
    );
}
