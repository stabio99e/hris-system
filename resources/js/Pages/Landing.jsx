import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import TepatHrLogo from '../Components/TepatHrLogo';

const Crosshair = ({ className = '' }) => (
    <svg className={`w-4 h-4 text-slate-300/80 pointer-events-none select-none ${className}`} viewBox="0 0 16 16" fill="none">
        <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
);

const CheckIcon = ({ className = 'text-[#16A34A]' }) => (
    <svg className={`w-4 h-4 shrink-0 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

const TESTIMONIALS = [
    {
        company: 'PT Nusantara Logistik',
        badge: 'Multi-Cabang • 180 Staf',
        quote: 'Proses rekap kehadiran 6 cabang dan perhitungan PPh 21 TER yang dulu makan 4 hari kerja kini tuntas kurang dari 15 menit setiap akhir bulan.',
        author: 'Rina Kusuma',
        role: 'Head of People & Culture',
    },
    {
        company: 'Klinik Sehat Sentosa',
        badge: 'Shift 24 Jam • 95 Staf',
        quote: 'Auto-generate jadwal shift bergilir dan validasi GPS per cabang sangat akurat. Tim HR tidak lagi repot input Excel manual.',
        author: 'dr. Hendra Wijaya',
        role: 'Operational Director',
    },
    {
        company: 'PT Kreasi Digital Mandiri',
        badge: 'Hybrid & Freelance • 64 Staf',
        quote: 'Pemisahan portal HR, Manager, dan Finance benar-benar rapi. Approval cuti, KPI tim, hingga ekspor CSV transfer bank semuanya terintegrasi.',
        author: 'Dimas Prasetyo',
        role: 'Finance & Accounting Manager',
    },
    {
        company: 'Grup Ritel Maju Jaya',
        badge: '3 Entitas PT • 310 Staf',
        quote: 'Fitur Multi-Workspace memudahkan kami mengelola tiga anak perusahaan sekaligus dalam satu akun tanpa bercampur datanya.',
        author: 'Siti Rahmawati',
        role: 'VP Human Capital',
    },
    {
        company: 'Studio Arsitek RuangKita',
        badge: 'Skema Per Karyawan • 28 Staf',
        quote: 'Opsi langganan per karyawan aktif sangat adil bagi bisnis yang sedang bertumbuh. UI bersih dan aplikasi mobile mudah dipakai staf.',
        author: 'Bagus Santoso',
        role: 'Co-Founder & Managing Partner',
    },
    {
        company: 'PT Agro Pangan Sejahtera',
        badge: 'Pabrik & Gudang • 220 Staf',
        quote: 'Enkripsi AES-256 pada NIK, NPWP, dan nomor rekening membuat audit keamanan data karyawan kami jauh lebih tenang.',
        author: 'Fajar Nugroho',
        role: 'IT & Compliance Lead',
    },
];

const BRAND_PILLARS = [
    {
        title: 'People First',
        desc: 'Menempatkan manusia sebagai pusat solusi SDM yang transparan dari absensi hingga slip gaji.',
        icon: 'M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z',
    },
    {
        title: 'Tepat & Efisien',
        desc: 'Kalkulasi BPJS Kesehatan, BPJS TK, PPh 21 TER, dan uang makan presisi sesuai regulasi Indonesia.',
        icon: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
        title: 'Bersama Berkembang',
        desc: 'Mendukung pertumbuhan individu lewat KPI terukur serta ekspansi multi-cabang & multi-perusahaan.',
        icon: 'M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941',
    },
];

export default function Landing({ plans = [] }) {
    const { auth } = usePage().props;
    const [billingMode, setBillingMode] = useState('per_employee');
    const [teamSize, setTeamSize] = useState(35);

    const dashboardHref = auth?.accessible_portals?.[0]
        ? `/portal/${auth.accessible_portals[0]}/dashboard`
        : '/portal/hr/dashboard';

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-[#2563EB] selection:text-white">
            <Head title="TepatHR.ID — Smart HR Solution for Your Business" />

            {/* Sticky Top Navbar */}
            <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
                    <Link href="/">
                        <TepatHrLogo iconSize="w-9 h-9" textSize="text-[19px]" />
                    </Link>

                    <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-slate-600">
                        <a href="#fitur" className="hover:text-[#2563EB] transition">Fitur</a>
                        <a href="#ekosistem" className="hover:text-[#2563EB] transition">Ekosistem</a>
                        <a href="#testimoni" className="hover:text-[#2563EB] transition">Pelanggan</a>
                        <a href="#pricing" className="hover:text-[#2563EB] transition">Harga</a>
                        <a href="#konsep" className="hover:text-[#2563EB] transition">Tentang</a>
                    </nav>

                    <div className="flex items-center gap-2.5">
                        {auth?.user ? (
                            <Link
                                href={dashboardHref}
                                className="px-4 py-2 rounded-xl bg-[#0B2D5B] text-white text-xs font-semibold hover:bg-[#163d73] transition shadow-xs"
                            >
                                Buka Dashboard &rarr;
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0B2D5B] hover:bg-slate-100 transition"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href="/register"
                                    className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition shadow-sm shadow-blue-600/25"
                                >
                                    Daftar Gratis
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* ================================================================= */}
            {/* 1. HERO SECTION (UnifiedHR Layout + TepatHR.ID Brand Guidelines) */}
            {/* ================================================================= */}
            <section className="relative pt-14 pb-16 px-4 sm:px-6 overflow-hidden">
                {/* Architectural Crosshair Grid Markers */}
                <div className="max-w-5xl mx-auto relative">
                    <Crosshair className="hidden sm:block absolute -top-2 left-16" />
                    <Crosshair className="hidden sm:block absolute -top-2 right-16" />
                    <Crosshair className="hidden md:block absolute top-24 left-4" />
                    <Crosshair className="hidden md:block absolute top-24 right-4" />
                    <Crosshair className="hidden sm:block absolute top-44 left-28" />
                    <Crosshair className="hidden sm:block absolute top-44 right-28" />

                    {/* Top Pill Badge */}
                    <div className="text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F1F5F9] border border-slate-200/80 text-[11px] font-medium text-[#0B2D5B] mb-6">
                            <span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold tracking-wide uppercase">
                                NEW
                            </span>
                            <span>Smart HR Solution for Your Business</span>
                        </div>

                        {/* 2-Line Display Headline */}
                        <h1 className="text-4xl sm:text-5xl md:text-[54px] font-extrabold tracking-tight leading-[1.15] max-w-3xl mx-auto">
                            <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[#2563EB]">
                                <span>Kelola SDM dengan Tepat</span>
                                <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] border border-blue-200 shadow-xs text-[#2563EB] -rotate-6">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                                    </svg>
                                </span>
                            </span>
                            <span className="block text-[#0B2D5B] mt-1">
                                Bangun Masa Depan{' '}
                                <span className="relative inline-block">
                                    Bersama
                                    <svg
                                        className="absolute -bottom-2 left-0 w-full h-3 text-[#F59E0B]"
                                        viewBox="0 0 180 14"
                                        fill="none"
                                        preserveAspectRatio="none"
                                    >
                                        <path
                                            d="M3 11C48 3.5 118 2 177 7.5"
                                            stroke="currentColor"
                                            strokeWidth="3.5"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </span>
                            </span>
                        </h1>

                        <p className="mt-6 text-sm sm:text-[15px] text-slate-500 max-w-xl mx-auto leading-relaxed">
                            Kelola payroll karyawan tetap, kontrak, hingga freelance secara otomatis — lengkap dengan absensi GPS, BPJS, PPh 21 TER, dan multi-cabang dalam satu dashboard intuitif.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href="/register"
                                className="px-6 py-3 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold hover:bg-[#1D4ED8] transition shadow-lg shadow-blue-600/25"
                            >
                                Mulai Gratis Sekarang
                            </Link>
                            <a
                                href="#pricing"
                                className="px-5 py-3 rounded-xl bg-white border border-slate-200 text-[#0B2D5B] text-xs sm:text-sm font-semibold hover:bg-slate-50 transition"
                            >
                                Lihat Paket &amp; Harga
                            </a>
                        </div>
                    </div>
                </div>

                {/* Hero App Preview Frame (Soft Blue Glow like UnifiedHR) */}
                <div className="max-w-5xl mx-auto mt-12 rounded-[32px] p-3 sm:p-6 bg-gradient-to-b from-[#EFF6FF] via-[#DBEAFE]/65 to-white border border-blue-100/90 shadow-xl shadow-blue-950/5">
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
                        {/* Window Top Bar */}
                        <div className="h-11 px-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]/80" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]/80" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]/80" />
                                </div>
                                <span className="text-xs font-semibold text-[#0B2D5B]">Payroll &amp; Slip Gaji Otomatis</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-[#16A34A] border border-emerald-200 text-[10px] font-semibold">
                                    Verified Finance
                                </span>
                                <span className="px-2.5 py-1 rounded-md bg-[#2563EB] text-white text-[10px] font-semibold">
                                    Export CSV Bank
                                </span>
                            </div>
                        </div>

                        {/* 2-Column Split Inside Preview Window */}
                        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                            {/* Left Configuration Panel */}
                            <div className="md:col-span-5 p-5 sm:p-6 space-y-4">
                                <div>
                                    <div className="text-xs font-bold text-[#0B2D5B]">Parameter Siklus Payroll</div>
                                    <div className="text-[11px] text-slate-400">Otomatis hitung kehadiran, BPJS &amp; pajak</div>
                                </div>

                                <div className="space-y-3 text-xs">
                                    <div>
                                        <div className="text-[11px] text-slate-400 mb-1">Workspace &amp; Cabang</div>
                                        <div className="px-3 py-2 rounded-lg bg-[#F1F5F9] border border-slate-200 font-semibold text-[#0B2D5B] flex items-center justify-between">
                                            <span>PT Rindu Tenang Indonesia (HQ)</span>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[#2563EB] border border-blue-100">Business</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <div className="text-[11px] text-slate-400 mb-1">Cut-off Mulai</div>
                                            <div className="px-3 py-2 rounded-lg border border-slate-200 font-mono text-[11px] text-slate-700">01/12/2026</div>
                                        </div>
                                        <div>
                                            <div className="text-[11px] text-slate-400 mb-1">Cut-off Akhir</div>
                                            <div className="px-3 py-2 rounded-lg border border-slate-200 font-mono text-[11px] text-slate-700">31/12/2026</div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-[11px] text-slate-400 mb-1">Penerima Slip Gaji</div>
                                        <div className="px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="w-6 h-6 rounded-full bg-[#0B2D5B] text-white text-[10px] font-bold flex items-center justify-center">AP</span>
                                                <span className="font-medium text-slate-800">Andre Pratama</span>
                                            </div>
                                            <span className="font-mono text-[11px] text-slate-400">IT-001 • K/1</span>
                                        </div>
                                    </div>

                                    <div className="pt-1 flex flex-wrap gap-1.5">
                                        <span className="px-2 py-1 rounded-md bg-blue-50 text-[#2563EB] text-[10px] font-semibold">PPh 21 TER (PP 58/2023)</span>
                                        <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">BPJS Kes &amp; TK</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Live Payslip Preview */}
                            <div className="md:col-span-7 p-5 sm:p-6 bg-[#F8FAFC]/70">
                                <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
                                    <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                                        <div>
                                            <TepatHrLogo iconSize="w-7 h-7" textSize="text-sm" />
                                            <div className="text-[10px] text-slate-400 mt-1 font-mono">SLIP GAJI • PERIODE DESEMBER 2026</div>
                                        </div>
                                        <div className="text-right text-[11px]">
                                            <div className="font-semibold text-[#0B2D5B]">BCA • ••••••8921</div>
                                            <div className="text-slate-400">22 Hari Hadir</div>
                                        </div>
                                    </div>

                                    <div className="py-3.5 space-y-2 text-xs border-b border-slate-100">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Gaji Pokok</span>
                                            <span className="font-mono font-medium text-slate-900">Rp 15.000.000</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Uang Makan Kehadiran (22 hr)</span>
                                            <span className="font-mono font-medium text-slate-900">Rp 880.000</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">Potongan BPJS Kes (1%) &amp; JHT/JP (3%)</span>
                                            <span className="font-mono text-[#EF4444]">- Rp 570.423</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">PPh 21 Skema TER (Kategori B • 6%)</span>
                                            <span className="font-mono text-[#EF4444]">- Rp 952.800</span>
                                        </div>
                                    </div>

                                    <div className="pt-3.5 flex items-center justify-between">
                                        <span className="text-xs font-bold text-[#0B2D5B]">Take Home Pay (Net)</span>
                                        <span className="text-base font-extrabold font-mono text-[#16A34A]">Rp 14.356.777</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 2. FEATURES BENTO SECTION (2x2 UI Preview Cards inside Soft Block) */}
            {/* ================================================================= */}
            <section id="fitur" className="px-4 sm:px-6 py-6">
                <div className="max-w-6xl mx-auto rounded-[36px] bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7]/45 to-[#FFFBEB]/80 border border-amber-200/60 px-5 sm:px-12 py-14 sm:py-16">
                    <div className="text-center max-w-2xl mx-auto mb-11">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] mb-2">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                            <span>FEATURES</span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2D5B] tracking-tight leading-tight">
                            Fitur Modern untuk Mengakselerasi Operasional Perusahaan
                        </h2>
                        <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            Import ribuan data karyawan via Excel/CSV, validasi kehadiran GPS, kelola approval berjenjang, hingga ekspor pencairan gaji bank dalam hitungan detik.
                        </p>
                        <div className="mt-5">
                            <Link
                                href="/register"
                                className="inline-flex px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition shadow-sm"
                            >
                                Coba Semua Fitur
                            </Link>
                        </div>
                    </div>

                    {/* 2x2 Bento Feature Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Card 1: Bulk Import & Encrypted Employee DB */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-amber-100 shadow-xs flex flex-col justify-between">
                            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 mb-6">
                                <div className="flex items-center gap-1.5 mb-3">
                                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                    <span className="ml-2 text-[11px] font-semibold text-slate-500">Import &amp; Auto-NIK Karyawan</span>
                                </div>
                                <div className="border-2 border-dashed border-blue-200 rounded-xl bg-white p-5 text-center">
                                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] mx-auto flex items-center justify-center mb-2">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                                        </svg>
                                    </div>
                                    <div className="text-xs text-slate-600">
                                        Drag &amp; drop <span className="font-mono font-semibold text-[#0B2D5B]">template_karyawan.csv</span> atau <span className="text-[#2563EB] underline font-semibold">Pilih File</span>
                                    </div>
                                    <div className="mt-2 inline-flex gap-1.5 text-[10px] font-mono text-slate-500">
                                        <span className="px-2 py-0.5 rounded bg-slate-100">IT-001</span>
                                        <span className="px-2 py-0.5 rounded bg-slate-100">FIN-001</span>
                                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#16A34A]">AES-256 Encrypted</span>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-[#0B2D5B]">Database Karyawan &amp; Import Instan</h3>
                                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                    Auto-generate kode NIK berdasarkan departemen, dukung karyawan tetap hingga freelance, template CSV/Excel di semua modul, dan fitur Trash Recovery berpassword.
                                </p>
                            </div>
                        </div>

                        {/* Card 2: Seamless Payroll & Finance Verification */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-amber-100 shadow-xs flex flex-col justify-between">
                            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 mb-6">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-rose-400" />
                                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                        <span className="ml-2 text-[11px] font-semibold text-slate-500">Payment Batch Disbursement</span>
                                    </div>
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-[#16A34A] font-semibold">PAY-202612-A8F2</span>
                                </div>
                                <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                                    <div className="flex justify-between text-[11px] text-slate-400">
                                        <span>Komponen Regulasi</span>
                                        <span>Status Otomasi</span>
                                    </div>
                                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                                        <span className="font-semibold text-[#0B2D5B]">BPJS Kesehatan (4% PT / 1% Kar)</span>
                                        <span className="text-[10px] font-mono text-[#16A34A]">Aktif</span>
                                    </div>
                                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                                        <span className="font-semibold text-[#0B2D5B]">BPJS TK (JHT, JKK, JKM, JP)</span>
                                        <span className="text-[10px] font-mono text-[#16A34A]">Aktif</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-0.5">
                                        <span className="font-semibold text-[#0B2D5B]">PPh 21 TER Kategori A / B / C</span>
                                        <span className="text-[10px] font-mono text-[#2563EB] font-semibold">PP 58/2023</span>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-[#0B2D5B]">Otomasi Payroll &amp; Verifikasi Finance</h3>
                                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                    Hitung gaji pokok, tunjangan makan berbasis hari hadir, BPJS, dan pajak PPh 21 TER secara otomatis lalu teruskan ke Finance Portal untuk pencairan CSV Bank.
                                </p>
                            </div>
                        </div>

                        {/* Card 3: Real-Time Activity, Attendance & Approval Log */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-amber-100 shadow-xs flex flex-col justify-between">
                            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 mb-6">
                                <div className="flex items-center gap-1.5 mb-3">
                                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                    <span className="ml-2 text-[11px] font-semibold text-slate-500">Live Attendance &amp; Approval Stream</span>
                                </div>
                                <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5 text-[11px]">
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-2 text-slate-700">
                                            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                                            <span><strong>Raka</strong> Clock-In GPS (Radius 28m • HQ)</span>
                                        </span>
                                        <span className="font-mono text-slate-400">08:02 WIB</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-2 text-slate-700">
                                            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                                            <span><strong>Manager</strong> menyetujui Cuti Tahunan (2 hr)</span>
                                        </span>
                                        <span className="font-mono text-slate-400">09:15 WIB</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-2 text-slate-700">
                                            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                                            <span><strong>Finance</strong> memverifikasi Klaim RMB-84K2</span>
                                        </span>
                                        <span className="font-mono text-slate-400">11:40 WIB</span>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-[#0B2D5B]">Monitoring Absensi, Cuti &amp; KPI Terukur</h3>
                                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                    Pantau titik GPS &amp; foto selfie kehadiran, kelola lembur, potong saldo cuti otomatis saat disetujui Manager, dan evaluasi skor tertimbang KPI tim setiap kuartal.
                                </p>
                            </div>
                        </div>

                        {/* Card 4: Multi-Workspace & Strict Branch Scoping */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-amber-100 shadow-xs flex flex-col justify-between">
                            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 mb-6">
                                <div className="flex items-center gap-1.5 mb-3">
                                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                    <span className="ml-2 text-[11px] font-semibold text-slate-500">Multi-Workspace &amp; Branch Assignment</span>
                                </div>
                                <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                                    <div className="px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] border border-blue-200 flex items-center justify-between font-semibold text-[#0B2D5B]">
                                        <span>PT Rindu Tenang Indonesia</span>
                                        <span className="text-[10px] text-[#2563EB]">Aktif</span>
                                    </div>
                                    <div className="px-2.5 py-1.5 rounded-lg border border-slate-100 flex items-center justify-between text-slate-600">
                                        <span>Cabang Kantor Pusat (HQ)</span>
                                        <span className="text-[10px] font-mono text-slate-400">Radius 100m</span>
                                    </div>
                                    <div className="px-2.5 py-1.5 rounded-lg border border-slate-100 flex items-center justify-between text-slate-600">
                                        <span>PT Stabio Indonesia • Cabang Stabat</span>
                                        <span className="text-[10px] font-mono text-[#16A34A]">Bulk Assigned</span>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-[#0B2D5B]">Multi-Perusahaan, Multi-Cabang &amp; Custom RBAC</h3>
                                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                    Assign banyak karyawan sekaligus ke workspace dan cabang tertentu dengan multi-checkbox, serta buat custom role sesuai pembagian tugas tim HR Anda.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 3. TOP FEATURED: WEB PORTAL + MOBILE APP SHOWCASE & METRICS       */}
            {/* ================================================================= */}
            <section id="ekosistem" className="px-4 sm:px-6 py-6">
                <div className="max-w-6xl mx-auto rounded-[36px] bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-white border border-blue-100 px-5 sm:px-12 py-14 sm:py-16">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2563EB] mb-2">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                            </svg>
                            <span>TOP FEATURED</span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2D5B] tracking-tight leading-tight">
                            Satu Ekosistem Web Dashboard &amp; Aplikasi Mobile Karyawan
                        </h2>
                        <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            HR Admin, Manager, dan Finance bekerja di portal web khusus sesuai perannya, sementara seluruh karyawan mengakses absensi GPS, pengajuan cuti, klaim, dan slip gaji lewat aplikasi mobile.
                        </p>
                    </div>

                    {/* Vivid Brand Blue Showcase Frame (Web Dashboard + Mobile Splash Preview from Brand Sheet) */}
                    <div className="rounded-[28px] p-4 sm:p-8 bg-gradient-to-br from-[#0B2D5B] via-[#1D4ED8] to-[#38BDF8] shadow-xl">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                            {/* Web Dashboard Mockup (Matches Brand Sheet Bottom-Right!) */}
                            <div className="lg:col-span-9 bg-[#F1F5F9] rounded-2xl overflow-hidden shadow-2xl border border-white/20 flex">
                                {/* Navy Sidebar */}
                                <div className="hidden sm:flex w-44 bg-[#0B2D5B] text-white p-4 flex-col justify-between shrink-0">
                                    <div className="space-y-4">
                                        <TepatHrLogo variant="white" iconSize="w-7 h-7" textSize="text-sm" />
                                        <div className="space-y-1 text-[11px]">
                                            <div className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] font-semibold">Dashboard</div>
                                            <div className="px-2.5 py-1.5 rounded-lg text-blue-200/80">Employees</div>
                                            <div className="px-2.5 py-1.5 rounded-lg text-blue-200/80">Attendance</div>
                                            <div className="px-2.5 py-1.5 rounded-lg text-blue-200/80">Leave Approval</div>
                                            <div className="px-2.5 py-1.5 rounded-lg text-blue-200/80">Reimbursement</div>
                                            <div className="px-2.5 py-1.5 rounded-lg text-blue-200/80">Performance</div>
                                            <div className="px-2.5 py-1.5 rounded-lg text-blue-200/80">Reports</div>
                                        </div>
                                    </div>
                                    <div className="text-[10px] text-blue-300/70">TepatHR.ID Cloud</div>
                                </div>

                                {/* Dashboard Main Canvas */}
                                <div className="flex-1 p-4 sm:p-5 space-y-4">
                                    <div className="flex items-center justify-between bg-white rounded-xl px-3.5 py-2 border border-slate-200/70">
                                        <span className="text-[11px] text-slate-400">Cari karyawan atau menu...</span>
                                        <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold">HR PORTAL</span>
                                    </div>

                                    <div className="rounded-xl bg-gradient-to-r from-[#DBEAFE] via-[#EFF6FF] to-white p-4 border border-blue-200/60 flex items-center justify-between">
                                        <div>
                                            <div className="text-sm sm:text-base font-extrabold text-[#0B2D5B]">Welcome back, HR Team!</div>
                                            <div className="text-[11px] text-slate-600">Seluruh jadwal shift, absensi, dan siklus payroll berjalan lancar.</div>
                                        </div>
                                        <span className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-[11px] font-semibold">
                                            Run Payroll
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="bg-white rounded-xl p-3 border border-slate-200/70">
                                            <div className="text-lg font-extrabold text-[#0B2D5B] tabular-nums">1,248</div>
                                            <div className="text-[10px] text-slate-500">Total Employee</div>
                                        </div>
                                        <div className="bg-white rounded-xl p-3 border border-slate-200/70">
                                            <div className="text-lg font-extrabold text-[#16A34A] tabular-nums">96.4%</div>
                                            <div className="text-[10px] text-slate-500">Attendance Rate</div>
                                        </div>
                                        <div className="bg-white rounded-xl p-3 border border-slate-200/70">
                                            <div className="text-lg font-extrabold text-[#2563EB] tabular-nums">100%</div>
                                            <div className="text-[10px] text-slate-500">PPh 21 TER Ready</div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-xl p-3 border border-slate-200/70 flex items-center justify-between text-xs">
                                        <div>
                                            <div className="font-bold text-[#0B2D5B]">Cuti tahunan disetujui &amp; saldo terpotong otomatis</div>
                                            <div className="text-[10px] text-slate-400">oleh Manager Operasional • 2 menit lalu</div>
                                        </div>
                                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200 text-[10px] font-semibold">
                                            Approved
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Mobile App Mockup (Matches Brand Sheet Mobile Splash Screen!) */}
                            <div className="lg:col-span-3 flex justify-center">
                                <div className="w-52 rounded-[30px] bg-[#0B2D5B] p-2.5 shadow-2xl border-2 border-white/25">
                                    <div className="bg-gradient-to-b from-white via-[#F8FAFC] to-[#DBEAFE] rounded-[22px] px-4 py-6 text-center flex flex-col items-center justify-between min-h-[290px] relative overflow-hidden">
                                        <div className="w-14 h-1 rounded-full bg-slate-200" />
                                        <div className="my-4 flex flex-col items-center">
                                            <TepatHrLogo iconOnly iconSize="w-14 h-14" />
                                            <div className="mt-2 font-extrabold text-base tracking-tight">
                                                <span className="text-[#0B2D5B]">Tepat</span>
                                                <span className="text-[#2563EB]">HR.ID</span>
                                            </div>
                                            <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                                                Smart HR Solution for Your Business
                                            </p>
                                        </div>
                                        <div className="w-full space-y-1.5">
                                            <div className="w-full py-1.5 rounded-lg bg-[#2563EB] text-white text-[10px] font-semibold shadow-xs">
                                                Clock-In GPS &amp; Selfie
                                            </div>
                                            <div className="w-full py-1.5 rounded-lg bg-white/90 border border-blue-200 text-[#0B2D5B] text-[10px] font-semibold">
                                                Slip Gaji &amp; Cuti Mobile
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3 Bold Metrics Row (Like UnifiedHR 20+ | 11K+ | 99%) */}
                    <div className="mt-10 grid grid-cols-3 gap-4 max-w-2xl mx-auto text-center">
                        <div>
                            <div className="text-2xl sm:text-4xl font-extrabold text-[#0B2D5B] tabular-nums">3+1</div>
                            <div className="text-[11px] sm:text-xs text-slate-500 mt-1">Portal Web &amp; Mobile App</div>
                        </div>
                        <div>
                            <div className="text-2xl sm:text-4xl font-extrabold text-[#2563EB] tabular-nums">AES-256</div>
                            <div className="text-[11px] sm:text-xs text-slate-500 mt-1">Enkripsi Data Sensitif</div>
                        </div>
                        <div>
                            <div className="text-2xl sm:text-4xl font-extrabold text-[#0B2D5B] tabular-nums">99.9%</div>
                            <div className="text-[11px] sm:text-xs text-slate-500 mt-1">Akurasi Payroll &amp; TER</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 3B. BRAND CONCEPT PILLARS (From Official TepatHR.ID Brand Sheet)  */}
            {/* ================================================================= */}
            <section id="konsep" className="px-4 sm:px-6 py-10">
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
                    {BRAND_PILLARS.map((p) => (
                        <div key={p.title} className="bg-[#F8FAFC] rounded-2xl border border-slate-200/80 p-6 flex items-start gap-4">
                            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#2563EB] flex items-center justify-center shrink-0">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                                    <path strokeLinecap="round" strokeLinejoin="round" d={p.icon} />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-[#0B2D5B]">{p.title}</h3>
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ================================================================= */}
            {/* 4. TESTIMONIALS SECTION (UnifiedHR Rounded Soft Block)            */}
            {/* ================================================================= */}
            <section id="testimoni" className="px-4 sm:px-6 py-6">
                <div className="max-w-6xl mx-auto rounded-[36px] bg-gradient-to-b from-[#FFFBEB]/80 via-[#F8FAFC] to-white border border-slate-200/80 px-5 sm:px-12 py-14 sm:py-16">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] mb-2">
                            TESTIMONIALS
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2D5B] tracking-tight leading-tight">
                            Dipercaya Tim HR, Manager &amp; Finance di Berbagai Industri
                        </h2>
                        <p className="mt-3 text-xs sm:text-sm text-slate-500">
                            Lihat bagaimana berbagai perusahaan di Indonesia mengotomasi administrasi SDM mereka bersama TepatHR.ID.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {TESTIMONIALS.map((t) => (
                            <div key={t.author} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                                        <span className="text-xs font-bold text-[#0B2D5B]">{t.company}</span>
                                        <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px] font-semibold">
                                            {t.badge}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-600 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                                </div>
                                <div className="mt-5 pt-3 border-t border-slate-50 flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-full bg-[#0B2D5B] text-white text-[11px] font-bold flex items-center justify-center">
                                        {t.author.slice(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">{t.author}</div>
                                        <div className="text-[11px] text-slate-400">{t.role}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 5. PRICING SECTION (UnifiedHR Soft Mint/Sky Block + Live Plans)   */}
            {/* ================================================================= */}
            <section id="pricing" className="px-4 sm:px-6 py-6">
                <div className="max-w-6xl mx-auto rounded-[36px] bg-gradient-to-b from-[#ECFDF5]/80 via-[#F0F9FF]/70 to-white border border-emerald-200/60 px-5 sm:px-12 py-14 sm:py-16">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#16A34A] mb-2">
                            <span>PRICING</span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2D5B] tracking-tight leading-tight">
                            Pilih Paket yang Tepat untuk Skala Bisnis Anda
                        </h2>
                        <p className="mt-3 text-xs sm:text-sm text-slate-600">
                            Fleksibel dengan skema <strong>Per Karyawan Aktif</strong> atau <strong>Flat Bulanan</strong>. Transparan tanpa biaya tersembunyi.
                        </p>

                        {/* Billing Toggle Pill */}
                        <div className="mt-6 inline-flex items-center p-1.5 rounded-full bg-white border border-slate-200 shadow-2xs">
                            <button
                                type="button"
                                onClick={() => setBillingMode('per_employee')}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                                    billingMode === 'per_employee'
                                        ? 'bg-[#0B2D5B] text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Per Karyawan / Bulan
                            </button>
                            <button
                                type="button"
                                onClick={() => setBillingMode('flat')}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                                    billingMode === 'flat'
                                        ? 'bg-[#0B2D5B] text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <span>Flat Bulanan</span>
                                <span className="px-2 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px] font-bold">
                                    HEMAT
                                </span>
                            </button>
                        </div>

                        {/* Interactive Estimator Bar when Per Employee is selected */}
                        {billingMode === 'per_employee' && (
                            <div className="mt-5 max-w-md mx-auto bg-white/90 border border-slate-200 rounded-2xl px-4 py-3 text-xs">
                                <div className="flex justify-between font-semibold text-[#0B2D5B] mb-1.5">
                                    <span>Simulasi Jumlah Karyawan Aktif</span>
                                    <span className="font-mono text-[#2563EB]">{teamSize} Karyawan</span>
                                </div>
                                <input
                                    type="range"
                                    min="5"
                                    max="200"
                                    step="5"
                                    value={teamSize}
                                    onChange={(e) => setTeamSize(Number(e.target.value))}
                                    className="w-full accent-[#2563EB]"
                                />
                            </div>
                        )}
                    </div>

                    {/* 3 Pricing Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                        {plans.map((plan) => {
                            const featured = !!plan.highlighted;
                            const perEmpNumeric = plan.id === 'starter' ? 15000 : plan.id === 'business' ? 29000 : null;

                            return (
                                <div
                                    key={plan.id || plan.name}
                                    className={`bg-white rounded-3xl p-7 flex flex-col justify-between transition ${
                                        featured
                                            ? 'border-2 border-[#2563EB] shadow-xl shadow-blue-900/10 relative'
                                            : 'border border-slate-200/90 shadow-xs'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`w-2.5 h-2.5 rounded-full ${
                                                        plan.id === 'starter'
                                                            ? 'bg-[#38BDF8]'
                                                            : featured
                                                            ? 'bg-[#F59E0B]'
                                                            : 'bg-[#0B2D5B]'
                                                    }`}
                                                />
                                                <h3 className="text-lg font-extrabold text-[#0B2D5B]">{plan.name} Plan</h3>
                                            </div>
                                            {featured && (
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-blue-200 text-[10px] font-bold uppercase">
                                                    Populer
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-2 text-xs text-slate-500 leading-relaxed min-h-[34px]">
                                            {plan.desc}
                                        </p>

                                        <div className="mt-5 pb-5 border-b border-slate-100">
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="text-3xl font-extrabold text-[#0B2D5B] tracking-tight">
                                                    {billingMode === 'flat' ? plan.flat_price : plan.price}
                                                </span>
                                            </div>
                                            <div className="text-[11px] text-slate-400 mt-1">
                                                {billingMode === 'flat' ? plan.flat_unit : plan.unit}
                                            </div>
                                            {billingMode === 'per_employee' && perEmpNumeric && (
                                                <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F1F5F9] text-[11px] font-mono font-semibold text-[#0B2D5B]">
                                                    Estimasi {teamSize} staf: Rp {(perEmpNumeric * teamSize).toLocaleString('id-ID')}/bln
                                                </div>
                                            )}

                                            <Link
                                                href={`/register?plan=${plan.id}&billing=${billingMode}`}
                                                className={`mt-5 block w-full text-center py-2.5 px-4 rounded-xl text-xs font-semibold transition ${
                                                    featured
                                                        ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-md shadow-blue-600/20'
                                                        : 'bg-white border border-slate-300 text-[#0B2D5B] hover:bg-slate-50'
                                                }`}
                                            >
                                                {plan.cta}
                                            </Link>
                                        </div>

                                        <div className="mt-5">
                                            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
                                                Fitur Termasuk:
                                            </div>
                                            <ul className="space-y-2.5 text-xs text-slate-700">
                                                {(plan.included || []).map((feat) => (
                                                    <li key={feat} className="flex items-start gap-2">
                                                        <CheckIcon />
                                                        <span>{feat}</span>
                                                    </li>
                                                ))}
                                                {(plan.excluded || []).map((feat) => (
                                                    <li key={feat} className="flex items-start gap-2 text-slate-400 line-through">
                                                        <svg className="w-4 h-4 shrink-0 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                        <span>{feat}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 6. CALL TO ACTION BANNER (UnifiedHR Bottom Gradient Card)         */}
            {/* ================================================================= */}
            <section className="px-4 sm:px-6 py-8">
                <div className="max-w-6xl mx-auto rounded-[36px] bg-gradient-to-br from-[#EFF6FF] via-white to-[#DBEAFE]/60 border border-blue-100 px-6 py-16 text-center relative overflow-hidden">
                    <Crosshair className="hidden sm:block absolute top-8 left-12" />
                    <Crosshair className="hidden sm:block absolute top-8 right-12" />
                    <Crosshair className="hidden sm:block absolute bottom-8 left-24" />
                    <Crosshair className="hidden sm:block absolute bottom-8 right-24" />

                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] mb-2">
                        CALL TO ACTION
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2D5B] tracking-tight max-w-xl mx-auto leading-tight">
                        Wujudkan Produktivitas SDM Masa Depan Sekarang
                    </h2>
                    <p className="mt-3 text-xs sm:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
                        Daftarkan workspace perusahaan Anda dalam 2 menit dan rasakan kemudahan otomasi absensi, KPI, hingga payroll bersama TepatHR.ID.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/register"
                            className="px-6 py-3 rounded-xl bg-[#0B2D5B] text-white text-xs sm:text-sm font-semibold hover:bg-[#143d75] transition shadow-md"
                        >
                            Daftar Workspace Perusahaan
                        </Link>
                        <Link
                            href="/login"
                            className="px-5 py-3 rounded-xl bg-white border border-slate-300 text-[#0B2D5B] text-xs sm:text-sm font-semibold hover:bg-slate-50 transition"
                        >
                            Masuk ke Akun
                        </Link>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 7. CLEAN MULTI-COLUMN FOOTER (UnifiedHR Layout + TepatHR.ID)      */}
            {/* ================================================================= */}
            <footer className="border-t border-slate-200/80 bg-white pt-14 pb-10 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-8 pb-10 border-b border-slate-100">
                        <div className="col-span-2 space-y-4">
                            <TepatHrLogo showTagline iconSize="w-10 h-10" textSize="text-xl" />
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 font-medium">
                                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                                <span>Indonesia (IDR • Regulasi PPh 21 TER)</span>
                            </div>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div className="font-bold text-[#0B2D5B]">Produk</div>
                            <ul className="space-y-2 text-slate-500">
                                <li><a href="#fitur" className="hover:text-[#2563EB]">Employee Database</a></li>
                                <li><a href="#fitur" className="hover:text-[#2563EB]">Payroll &amp; PPh 21 TER</a></li>
                                <li><a href="#fitur" className="hover:text-[#2563EB]">Absensi GPS &amp; Shift</a></li>
                                <li><a href="#pricing" className="hover:text-[#2563EB]">Paket Harga</a></li>
                            </ul>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div className="font-bold text-[#0B2D5B]">Portal &amp; Akses</div>
                            <ul className="space-y-2 text-slate-500">
                                <li><Link href="/login" className="hover:text-[#2563EB]">HR Admin Portal</Link></li>
                                <li><Link href="/login" className="hover:text-[#2563EB]">Manager Portal</Link></li>
                                <li><Link href="/login" className="hover:text-[#2563EB]">Finance Portal</Link></li>
                                <li><a href="#ekosistem" className="hover:text-[#2563EB]">Employee Mobile App</a></li>
                            </ul>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div className="font-bold text-[#0B2D5B]">Keunggulan</div>
                            <ul className="space-y-2 text-slate-500">
                                <li><a href="#konsep" className="hover:text-[#2563EB]">People First</a></li>
                                <li><a href="#konsep" className="hover:text-[#2563EB]">Multi-Workspace</a></li>
                                <li><a href="#testimoni" className="hover:text-[#2563EB]">Kisah Pelanggan</a></li>
                            </ul>
                        </div>

                        <div className="space-y-2.5 text-xs">
                            <div className="font-bold text-[#0B2D5B]">Keamanan &amp; Legal</div>
                            <ul className="space-y-2 text-slate-500">
                                <li><span>Enkripsi AES-256</span></li>
                                <li><span>Isolasi Multi-Tenant</span></li>
                                <li><span>Kebijakan Privasi</span></li>
                                <li><span>Syarat Layanan</span></li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
                        <div>&copy; {new Date().getFullYear()} TepatHR.ID. All rights reserved.</div>
                        <div className="flex items-center gap-5">
                            <span>Kelola SDM dengan Tepat, Bangun Masa Depan Bersama</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
