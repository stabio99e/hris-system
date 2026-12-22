import React, { useState } from 'react';
import { Link } from '@inertiajs/react';

const FEATURES = [
    {
        title: 'Employee & Organization',
        desc: 'Kelola data induk karyawan, struktur departemen, dan mutasi cabang dalam satu tempat.',
        bullets: ['Multi-Company & Multi-Branch', 'Auto-Prefix NIK Departemen', 'Import & Template Excel/CSV', 'Soft-Delete & Trash Recovery'],
    },
    {
        title: 'Payroll & PPh 21 TER',
        desc: 'Proses gaji bulanan otomatis sesuai regulasi BPJS dan perpajakan Indonesia terbaru.',
        bullets: ['BPJS Kesehatan (4% / 1%)', 'BPJS TK (JHT, JKK, JKM, JP)', 'PPh 21 Skema TER (PP 58/2023)', 'Uang Makan Berbasis Kehadiran'],
    },
    {
        title: 'Attendance & Shift',
        desc: 'Pantau kehadiran real-time dari aplikasi mobile karyawan dengan validasi GPS & selfie opsional.',
        bullets: ['Validasi Radius GPS Cabang', 'Selfie Opsional per Perusahaan', 'Auto-Generate Jadwal & Rotasi Shift', 'Monitoring Kehadiran Real-Time'],
    },
    {
        title: 'Leave & Reimbursement',
        desc: 'Pengajuan cuti, izin, dan klaim reimbursement dari mobile dengan approval berjenjang.',
        bullets: ['Generate Saldo Cuti Tahunan', 'Approval Manager & HR', 'Verifikasi Klaim Finance', 'Lampiran Struk & Dokumen'],
    },
    {
        title: 'Performance & Training',
        desc: 'Pantau pencapaian target KPI, evaluasi kinerja berkala, serta sertifikasi pelatihan.',
        bullets: ['Periode KPI & Bobot Penilaian', 'Import Target KPI via Excel/CSV', 'Performance Review Manager', 'Tracking Training & Sertifikat'],
    },
    {
        title: 'Security & Compliance',
        desc: 'Keamanan data tingkat enterprise dengan isolasi tenant dan enkripsi kolom sensitif.',
        bullets: ['Enkripsi AES-256 (NIK, NPWP, Bank)', 'Role-Based Portal Access', 'Konfirmasi Password Hapus Permanen', 'Audit Trail Lengkap'],
    },
];

export default function Landing({ plans = [] }) {
    const [billingMode, setBillingMode] = useState('per_employee');
    const [teamSize, setTeamSize] = useState(50);

    const hoursSaved = Math.round(teamSize * 0.85);
    const costSaved = hoursSaved * 75000;

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
            {/* Navbar */}
            <header className="border-b border-slate-200/80 sticky top-0 bg-white/95 backdrop-blur z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#0B0F17] flex items-center justify-center text-white font-bold text-sm">
                            T
                        </div>
                        <span className="text-lg font-bold tracking-tight">TepatHR</span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-600">
                        <a href="#fitur" className="hover:text-slate-950">Fitur</a>
                        <a href="#roi" className="hover:text-slate-950">Kalkulator ROI</a>
                        <a href="#pricing" className="hover:text-slate-950">Harga</a>
                    </nav>
                    <div className="flex items-center gap-2.5">
                        <Link href="/login" className="text-xs font-semibold text-slate-700 hover:text-slate-950 px-3 py-2">
                            Masuk
                        </Link>
                        <Link
                            href="/register"
                            className="text-xs font-semibold bg-[#0B0F17] text-white px-4 py-2 rounded-full hover:bg-slate-800 transition"
                        >
                            Mulai Gratis
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="pt-16 pb-14 px-4 sm:px-6 bg-gradient-to-b from-slate-50 to-white border-b border-slate-100">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 mb-5">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                        HRIS SaaS Multi-Company &amp; Multi-Branch
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                        Simplify HR, Payroll, and Attendance in One Platform
                    </h1>
                    <p className="mt-4 text-sm sm:text-base text-slate-500 max-w-2xl mx-auto leading-relaxed">
                        Kelola karyawan, absensi GPS, jadwal shift, hingga perhitungan BPJS &amp; PPh 21 TER secara otomatis. Terhubung langsung dengan aplikasi Employee Mobile.
                    </p>
                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/register"
                            className="px-6 py-2.5 rounded-full bg-[#0B0F17] text-white text-xs font-semibold hover:bg-slate-800 transition"
                        >
                            Mulai Gratis 14 Hari
                        </Link>
                        <Link
                            href="/login"
                            className="px-6 py-2.5 rounded-full bg-white border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition"
                        >
                            Masuk ke Portal
                        </Link>
                    </div>
                </div>

                {/* Monochrome Bento Preview */}
                <div className="max-w-6xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-[#0B0F17] text-white rounded-2xl p-6 flex flex-col justify-between">
                        <div>
                            <div className="text-[11px] text-slate-400 uppercase tracking-wider">Payroll Otomatis</div>
                            <div className="text-lg font-bold mt-1">BPJS &amp; PPh 21 TER Siap</div>
                            <p className="text-xs text-slate-400 mt-1">Kalkulasi gaji, uang makan harian, dan potongan pajak dalam 1 klik.</p>
                        </div>
                        <div className="mt-6 pt-4 border-t border-white/10 flex items-end gap-2 h-24">
                            {[45, 68, 55, 82, 95].map((h, i) => (
                                <div key={i} className="flex-1 bg-white/20 rounded-t" style={{ height: `${h}%` }} />
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                        <div>
                            <div className="text-[11px] text-slate-400 uppercase tracking-wider">Multi-Workspace</div>
                            <div className="text-lg font-bold text-slate-900 mt-1">Switch Perusahaan &amp; Cabang</div>
                        </div>
                        <div className="mt-4 space-y-2 text-xs">
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                                <span className="font-medium">PT Maju Bersama (HQ)</span>
                                <span className="font-mono text-slate-500">142 Staf</span>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                                <span className="font-medium">Cabang Surabaya</span>
                                <span className="font-mono text-slate-500">64 Staf</span>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                                <span className="font-medium">Cabang Bandung</span>
                                <span className="font-mono text-slate-500">42 Staf</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                        <div>
                            <div className="text-[11px] text-slate-400 uppercase tracking-wider">Attendance &amp; Leave</div>
                            <div className="text-lg font-bold text-slate-900 mt-1">98.4% Kehadiran</div>
                        </div>
                        <div className="mt-4 space-y-2 text-xs">
                            {[
                                { name: 'Raka Pratama', status: 'Tepat Waktu' },
                                { name: 'Dewi Anggraini', status: 'WFH' },
                                { name: 'Hendra Wijaya', status: 'Cuti Tahunan' },
                            ].map((r) => (
                                <div key={r.name} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                                    <span className="font-medium text-slate-800">{r.name}</span>
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-medium">{r.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="fitur" className="py-20 px-4 sm:px-6 max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                    <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Features</span>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
                            Everything You Need to Run HR
                        </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md">
                        Satu platform terintegrasi untuk seluruh siklus karyawan — dari rekrutmen, absensi, hingga payroll.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {FEATURES.map((f) => (
                        <div key={f.title} className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-slate-400 transition">
                            <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{f.desc}</p>
                            <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-700">
                                {f.bullets.map((b) => (
                                    <li key={b} className="flex items-center gap-2">
                                        <svg className="w-3.5 h-3.5 text-slate-900 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                        </svg>
                                        <span>{b}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            {/* Interactive ROI Calculator */}
            <section id="roi" className="py-16 px-4 sm:px-6 bg-slate-50 border-y border-slate-200/80">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Efficiency</span>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
                            Hitung Efisiensi Waktu &amp; Biaya HR Anda
                        </h2>
                        <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                            Geser jumlah karyawan untuk melihat estimasi waktu rekap absensi dan proses payroll yang berhasil dihemat setiap bulan.
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                        <div className="flex justify-between text-xs font-semibold text-slate-700">
                            <span>Jumlah Karyawan</span>
                            <span className="font-mono text-slate-900">{teamSize} orang</span>
                        </div>
                        <input
                            type="range"
                            min="10"
                            max="500"
                            step="5"
                            value={teamSize}
                            onChange={(e) => setTeamSize(Number(e.target.value))}
                            className="w-full accent-slate-900"
                        />
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                                <div className="text-[11px] text-slate-500">Waktu Hemat / Bulan</div>
                                <div className="text-lg font-bold text-slate-900 mt-0.5">{hoursSaved} Jam</div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                                <div className="text-[11px] text-slate-500">Estimasi Penghematan</div>
                                <div className="text-lg font-bold text-slate-900 mt-0.5">Rp {costSaved.toLocaleString('id-ID')}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="py-20 px-4 sm:px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Pricing</span>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
                            Simple, Predictable Pricing
                        </h2>
                        <p className="mt-2.5 text-sm text-slate-500">
                            Pilih skema pembayaran per karyawan aktif atau paket flat bulanan. Bisa upgrade kapan saja.
                        </p>

                        <div className="mt-6 inline-flex p-1 rounded-full bg-slate-100 border border-slate-200">
                            <button
                                type="button"
                                onClick={() => setBillingMode('per_employee')}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                                    billingMode === 'per_employee' ? 'bg-[#0B0F17] text-white' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Per Karyawan / Bulan
                            </button>
                            <button
                                type="button"
                                onClick={() => setBillingMode('flat')}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                                    billingMode === 'flat' ? 'bg-[#0B0F17] text-white' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Flat Bulanan (Kuota)
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                        {plans.map((plan) => {
                            const dark = plan.highlighted;
                            return (
                                <div
                                    key={plan.name}
                                    className={`p-7 rounded-2xl flex flex-col justify-between border ${
                                        dark
                                            ? 'bg-[#0B0F17] text-white border-[#0B0F17] shadow-xl'
                                            : 'bg-white text-slate-900 border-slate-200'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-lg font-bold">{plan.name}</h3>
                                            {dark && (
                                                <span className="px-2.5 py-0.5 text-[10px] font-semibold bg-white text-slate-900 rounded-full">
                                                    Populer
                                                </span>
                                            )}
                                        </div>
                                        <p className={`mt-2 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{plan.desc}</p>
                                        <div className="mt-5 flex items-baseline gap-1">
                                            <span className="text-3xl font-bold">
                                                {billingMode === 'flat' ? plan.flat_price : plan.price}
                                            </span>
                                            <span className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                                {billingMode === 'flat' ? plan.flat_unit : plan.unit}
                                            </span>
                                        </div>
                                        <ul className={`mt-6 space-y-2.5 text-xs ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                                            {plan.included.map((feat) => (
                                                <li key={feat} className="flex items-start gap-2">
                                                    <svg className={`w-4 h-4 shrink-0 ${dark ? 'text-white' : 'text-slate-900'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                    </svg>
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                            {plan.excluded.map((feat) => (
                                                <li key={feat} className={`flex items-start gap-2 line-through ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                                                    <span className="font-bold no-underline">&times;</span>
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <Link
                                        href={`/register?plan=${plan.id}&billing=${billingMode}`}
                                        className={`mt-8 block text-center py-2.5 px-4 rounded-full text-xs font-semibold transition ${
                                            dark
                                                ? 'bg-white text-slate-900 hover:bg-slate-100'
                                                : 'bg-[#0B0F17] text-white hover:bg-slate-800'
                                        }`}
                                    >
                                        {plan.cta}
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Dark Footer */}
            <footer className="bg-[#0B0F17] text-slate-400 py-12 px-4 sm:px-6 border-t border-slate-800">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-2 text-white font-bold">
                        <span className="w-6 h-6 rounded bg-white text-slate-900 flex items-center justify-center text-xs">T</span>
                        <span>TepatHR</span>
                    </div>
                    <div>&copy; 2026 TepatHR. Enterprise HRIS SaaS Platform.</div>
                </div>
            </footer>
        </div>
    );
}
