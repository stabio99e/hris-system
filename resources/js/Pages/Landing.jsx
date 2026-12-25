import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import TepatHrLogo from '../Components/TepatHrLogo';

function useReveal() {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    obs.disconnect();
                }
            },
            { threshold: 0.08 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return [ref, visible];
}

function Reveal({ children, className = '', delayMs = 0 }) {
    const [ref, visible] = useReveal();
    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delayMs}ms` }}
            className={`reveal-section ${visible ? 'is-visible' : ''} ${className}`}
        >
            {children}
        </div>
    );
}

/** Layered Dreamy Sky Clouds SVG matching the reference's atmospheric blue-white clouds */
function CloudBank({ className = '', tint = '#DBEAFE', opacity = 0.85 }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            className={`pointer-events-none select-none w-full ${className}`}
        >
            <defs>
                <linearGradient id="cloudGradBack" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tint} stopOpacity={opacity} />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
                </linearGradient>
                <linearGradient id="cloudGradFront" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                </linearGradient>
            </defs>
            {/* Back puffy cloud ridge */}
            <path
                fill="url(#cloudGradBack)"
                d="M0,180 Q70,95 160,125 Q230,55 340,95 Q420,35 535,88 Q620,60 720,105 Q830,30 950,92 Q1060,48 1170,105 Q1280,55 1375,115 Q1415,100 1440,120 L1440,260 L0,260 Z"
            />
            {/* Front bright cloud ridge */}
            <path
                fill="url(#cloudGradFront)"
                d="M0,210 Q95,135 205,165 Q295,110 415,155 Q525,105 645,158 Q755,115 880,155 Q1000,100 1125,155 Q1235,115 1345,162 Q1400,145 1440,165 L1440,260 L0,260 Z"
            />
        </svg>
    );
}

const ArrowCircle = ({ dark = true }) => (
    <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0 ${dark ? 'bg-[#0A214A] text-white' : 'bg-white text-[#155EEF]'}`}>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
        </svg>
    </span>
);

const StarRow = ({ size = 'w-3.5 h-3.5' }) => (
    <div className="flex items-center gap-0.5 text-[#FBBF24]">
        {[0, 1, 2, 3, 4].map((i) => (
            <svg key={i} className={`${size} fill-current`} viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
        ))}
    </div>
);

const PillBadge = ({ children, light = false }) => (
    <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${
            light
                ? 'bg-white/15 text-white border border-white/25 backdrop-blur-sm'
                : 'bg-[#EFF6FF] text-[#155EEF] border border-blue-200/80'
        }`}
    >
        <span className={`w-4 h-4 rounded-full flex items-center justify-center ${light ? 'bg-white text-[#155EEF]' : 'bg-[#155EEF] text-white'}`}>
            <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        </span>
        <span>{children}</span>
    </span>
);

const MARQUEE_ROW_1 = [
    { label: 'Absensi GPS & Geofencing', icon: 'M15 10.5a3 3 0 11-6 0 3 3 0 016 0zM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z' },
    { label: 'Kamera Selfie Langsung', icon: 'M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z' },
    { label: 'PPh 21 TER PP 58/2023', icon: 'M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75' },
    { label: 'Ekspor Bank Mandiri Kopra', icon: 'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3' },
    { label: 'Auto-Generate Shift', icon: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'Slip Gaji PDF Resmi', icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z' },
];

const MARQUEE_ROW_2 = [
    { label: 'Multi-Workspace & Cabang', icon: 'M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15' },
    { label: 'KPI & Penilaian Tim', icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z' },
    { label: 'Training & Lapor Susulan', icon: 'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814' },
    { label: 'Reimbursement Struk', icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z' },
    { label: 'Dokumen & Surat SKK', icon: 'M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876' },
    { label: 'Enkripsi Data AES-256', icon: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z' },
];

const PRODUCTIVITY_FEATURES = [
    {
        id: 'secure',
        title: 'Platform Aman & Terenkripsi',
        desc: 'Data sensitif karyawan seperti NIK KTP, NPWP, BPJS, dan nomor rekening dienkripsi AES-256 dengan isolasi tenant ketat.',
        icon: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622',
        bars: [58, 72, 66, 84, 78, 92, 86, 95, 89, 98, 92, 96],
    },
    {
        id: 'workflow',
        title: 'Alur Kerja HR, Manager & Finance Terpadu',
        desc: 'Sederhanakan proses kompleks lewat alur otomatis dari absensi cabang, approval cuti, audit finance, hingga pencairan gaji.',
        icon: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
        bars: [44, 62, 52, 76, 68, 94, 82, 90, 74, 98, 86, 92],
    },
    {
        id: 'realtime',
        title: 'Insight & Analitik Real-Time',
        desc: 'Pantau tren kehadiran, keterlambatan, skor KPI, dan beban payroll per cabang untuk keputusan bisnis yang akurat.',
        icon: 'M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941',
        bars: [50, 58, 70, 64, 82, 88, 79, 96, 91, 85, 97, 100],
    },
];

const WORKFLOW_STEPS = [
    {
        step: '01',
        title: 'Daftar Cepat & Setup Workspace',
        desc: 'Buat workspace perusahaan dalam 2 menit, tambahkan cabang, titik GPS, dan aturan absensi tanpa coding.',
        metric: '2 Mnt',
        metricSub: '+100% Siap Pakai',
        cardHeading: 'Workspace Setup',
    },
    {
        step: '02',
        title: 'Onboard Tim & Jadwal Shift Instan',
        desc: 'Import data karyawan via Excel/CSV, auto-generate rotasi shift hingga 62 hari, dan aktifkan akun mobile.',
        metric: '98.4%',
        metricSub: 'Karyawan Aktif',
        cardHeading: 'Onboarding & Shift',
    },
    {
        step: '03',
        title: 'Otomatiskan Operasional HR Harian',
        desc: 'Absen kamera selfie + GPS, approval cuti sesuai saldo, klaim hadir training, dan arsip dokumen surat SKK.',
        metric: '< 3 Dtk',
        metricSub: 'Validasi Geofencing',
        cardHeading: 'Absensi & Training',
    },
    {
        step: '04',
        title: 'Payroll TER & Pencairan Bank Mandiri',
        desc: 'Hitung BPJS & PPh 21 TER otomatis, audit di Portal Finance, lalu ekspor CSV Kopra Mandiri & slip gaji PDF.',
        metric: '15 Mnt',
        metricSub: 'Tutup Buku Payroll',
        cardHeading: 'Payroll & Disbursal',
    },
];

const ORBIT_NODES = [
    { label: 'Kopra', sub: 'Mandiri', pos: 'top-4 left-1/2 -translate-x-1/2', bg: 'bg-[#0A214A] text-[#FBBF24]' },
    { label: 'GPS', sub: 'Maps', pos: 'top-16 left-[12%] sm:left-[18%]', bg: 'bg-emerald-500 text-white' },
    { label: 'TER', sub: 'PPh 21', pos: 'top-16 right-[12%] sm:right-[18%]', bg: 'bg-[#155EEF] text-white' },
    { label: 'BPJS', sub: 'Kes & TK', pos: 'top-36 left-[24%] sm:left-[29%]', bg: 'bg-sky-500 text-white' },
    { label: 'PDF', sub: 'Slip', pos: 'top-36 right-[24%] sm:right-[29%]', bg: 'bg-rose-500 text-white' },
    { label: 'CSV', sub: 'Excel', pos: 'bottom-14 left-[8%] sm:left-[14%]', bg: 'bg-emerald-600 text-white' },
    { label: 'APP', sub: 'Mobile', pos: 'bottom-14 right-[8%] sm:right-[14%]', bg: 'bg-amber-500 text-[#0A214A]' },
    { label: 'AES', sub: '256-bit', pos: 'bottom-6 left-[28%] sm:left-[33%]', bg: 'bg-indigo-600 text-white' },
    { label: 'KPI', sub: 'Review', pos: 'bottom-6 right-[28%] sm:right-[33%]', bg: 'bg-cyan-600 text-white' },
];

const TESTIMONIALS = [
    {
        quote: 'Rekap kehadiran 6 cabang dan perhitungan PPh 21 TER yang dulu memakan 4 hari kerja kini tuntas kurang dari 15 menit.',
        author: 'Rina Kusuma',
        role: 'Head of People • PT Nusantara Logistik',
        initials: 'RK',
        bg: 'bg-sky-600',
    },
    {
        quote: 'TepatHR.ID mengubah total cara tim kami berkolaborasi. Jadwal shift otomatis, validasi GPS akurat, dan payroll selesai tanpa lembur.',
        author: 'dr. Hendra Wijaya',
        role: 'Operational Director • Klinik Sehat Sentosa',
        initials: 'HW',
        bg: 'bg-[#155EEF]',
        featured: true,
    },
    {
        quote: 'Pemisahan portal HR, Manager, dan Finance sangat rapi. Ekspor CSV Kopra Mandiri membuat proses transfer gaji jauh lebih aman dan cepat.',
        author: 'Dimas Prasetyo',
        role: 'Finance Manager • PT Kreasi Digital',
        initials: 'DP',
        bg: 'bg-emerald-600',
    },
    {
        quote: 'Karyawan di lapangan mudah absen selfie dan lapor hadir training susulan dari HP. Enkripsi AES-256 juga bikin audit IT jauh lebih tenang.',
        author: 'Siti Rahmawati',
        role: 'VP Human Capital • Grup Ritel Maju Jaya',
        initials: 'SR',
        bg: 'bg-amber-600',
    },
];

const FAQ_ITEMS = [
    {
        q: 'Apakah perhitungan PPh 21 di TepatHR.ID sudah sesuai aturan TER PP 58/2023?',
        a: 'Ya. TepatHR.ID menghitung PPh 21 secara otomatis menggunakan skema Tarif Efektif Rata-Rata (TER Kategori A, B, dan C) berdasarkan status PTKP karyawan sesuai PP 58/2023 beserta rincian BPJS Kesehatan, JHT, JKK, JKM, dan JP.',
    },
    {
        q: 'Apa perbedaan utama antara paket Starter dan Business?',
        a: 'Paket Starter cocok untuk 1 perusahaan dan 1 cabang dengan fokus absensi GPS/selfie, shift, cuti, dan dokumen. Paket Business menambahkan dukungan hingga 3 perusahaan dengan cabang unlimited, payroll otomatis BPJS & PPh 21 TER, ekspor CSV Bank Mandiri Kopra, reimbursement, serta Portal Manager dan Finance.',
    },
    {
        q: 'Apakah absensi mobile mendukung validasi radius GPS dan kamera selfie langsung?',
        a: 'Ya. Admin HR dapat mengatur koordinat latitude/longitude, radius meter, zona waktu (WIB/WITA/WIT), dan kebijakan WFH tiap cabang. Karyawan melakukan check-in langsung dari kamera selfie aplikasi mobile sesuai jadwal shift.',
    },
    {
        q: 'Bagaimana jika karyawan mengikuti training atau acara lapangan dan lupa absen kantor?',
        a: 'Melalui modul Training Management, karyawan dapat check-in langsung di lokasi acara atau mengirim klaim hadir susulan beserta foto bukti. Setelah disetujui HR, kehadiran otomatis tersinkron ke absensi harian tanpa potongan keterlambatan.',
    },
    {
        q: 'Apakah TepatHR.ID mendukung transfer gaji massal ke Bank Mandiri Kopra?',
        a: 'Ya. Setelah payroll disetujui tim Finance, sistem menyediakan tombol ekspor CSV Payroll khusus format Bank Mandiri Kopra sehingga tim Finance tidak perlu menginput rekening karyawan satu per satu.',
    },
];

export default function Landing({ plans = [] }) {
    const { auth } = usePage().props;
    const [heroEmail, setHeroEmail] = useState('');
    const [ctaEmail, setCtaEmail] = useState('');
    const [footerEmail, setFooterEmail] = useState('');
    const [activeProd, setActiveProd] = useState('workflow');
    const [activeStep, setActiveStep] = useState(1);
    const [billingMode, setBillingMode] = useState('per_employee');
    const [teamSize, setTeamSize] = useState(35);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [openFaq, setOpenFaq] = useState(0);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const dashboardHref = auth?.accessible_portals?.[0]
        ? `/portal/${auth.accessible_portals[0]}/dashboard`
        : '/portal/hr/dashboard';

    const handleEmailCta = (e, emailVal) => {
        e.preventDefault();
        const trimmed = emailVal.trim();
        router.visit(trimmed ? `/register?email=${encodeURIComponent(trimmed)}` : '/register');
    };

    const currentProd = PRODUCTIVITY_FEATURES.find((p) => p.id === activeProd) || PRODUCTIVITY_FEATURES[1];
    const currentStep = WORKFLOW_STEPS[activeStep] || WORKFLOW_STEPS[0];

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-[#155EEF] selection:text-white overflow-x-hidden">
            <Head>
                <title>TepatHR.ID — Software HRIS, Absensi GPS &amp; Payroll PPh 21 TER Indonesia</title>
                <meta
                    head-key="description"
                    name="description"
                    content="Platform HRIS & Payroll modern Indonesia dengan Absensi GPS Geofencing, kamera selfie, auto-generate shift, BPJS, PPh 21 TER PP 58/2023, ekspor Bank Mandiri Kopra, KPI, dan aplikasi mobile karyawan."
                />
            </Head>

            {/* Fixed Top Navbar */}
            <header
                className={`fixed top-0 inset-x-0 z-50 px-4 sm:px-6 transition-all duration-200 ${
                    scrolled || mobileMenuOpen
                        ? 'bg-[#0E3A8F]/95 backdrop-blur-md shadow-lg shadow-blue-950/20 border-b border-white/15 py-2'
                        : 'bg-transparent py-3.5'
                }`}
            >
                <div className="max-w-6xl mx-auto h-14 flex items-center justify-between">
                    <Link
                        href="/"
                        aria-label="Beranda TepatHR.ID"
                        className="inline-flex items-center transition hover:opacity-90"
                    >
                        <img
                            src="/assets/logo/logo.png"
                            alt="Logo TepatHR.ID - Software HRIS dan Payroll Modern Indonesia"
                            width="148"
                            height="45"
                            decoding="async"
                            fetchPriority="high"
                            className="h-9 sm:h-10 w-auto object-contain brightness-0 invert"
                        />
                    </Link>

                    <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[12.5px] font-semibold text-white/95 shadow-sm">
                        <a href="#solusi" className="px-4 py-1.5 rounded-full hover:bg-white/15 transition">Solusi</a>
                        <a href="#fitur" className="px-4 py-1.5 rounded-full hover:bg-white/15 transition">Fitur</a>
                        <a href="#cara-kerja" className="px-4 py-1.5 rounded-full hover:bg-white/15 transition">Cara Kerja</a>
                        <a href="#pricing" className="px-4 py-1.5 rounded-full hover:bg-white/15 transition">Harga</a>
                        <a href="#faq" className="px-4 py-1.5 rounded-full hover:bg-white/15 transition">FAQ</a>
                    </nav>

                    <div className="flex items-center gap-2">
                        {auth?.user ? (
                            <Link
                                href={dashboardHref}
                                className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#FBBF24] text-[#0A214A] text-[11.5px] sm:text-xs font-extrabold hover:bg-[#F59E0B] transition shadow-lg shadow-blue-950/25"
                            >
                                <span>Dashboard</span>
                                <ArrowCircle />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="hidden sm:inline-block px-3.5 py-2 rounded-full text-xs font-semibold text-white/95 hover:bg-white/15 transition"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#FBBF24] text-[#0A214A] text-[11.5px] sm:text-xs font-extrabold hover:bg-[#F59E0B] transition shadow-lg shadow-blue-950/25"
                                >
                                    <span className="hidden sm:inline">Klaim Gratis 14 Hari</span>
                                    <span className="sm:hidden">Daftar</span>
                                    <ArrowCircle />
                                </Link>
                            </>
                        )}

                        {/* Mobile Menu Toggle */}
                        <button
                            type="button"
                            aria-label="Toggle Menu"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            className="md:hidden w-9 h-9 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center hover:bg-white/25 transition cursor-pointer"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                {mobileMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation Drawer */}
                {mobileMenuOpen && (
                    <div className="md:hidden max-w-6xl mx-auto mt-2.5 rounded-2xl bg-[#0A1E46] border border-white/20 p-4 shadow-2xl space-y-1 text-sm font-semibold text-white">
                        {[
                            { href: '#solusi', label: 'Solusi' },
                            { href: '#fitur', label: 'Fitur' },
                            { href: '#cara-kerja', label: 'Cara Kerja' },
                            { href: '#pricing', label: 'Harga' },
                            { href: '#faq', label: 'FAQ' },
                        ].map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block px-3.5 py-2.5 rounded-xl hover:bg-white/10 transition"
                            >
                                {item.label}
                            </a>
                        ))}
                        {!auth?.user && (
                            <div className="pt-2 mt-2 border-t border-white/15 grid grid-cols-2 gap-2">
                                <Link
                                    href="/login"
                                    className="py-2.5 rounded-xl bg-white/10 text-center text-xs font-bold text-white"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="py-2.5 rounded-xl bg-[#FBBF24] text-center text-xs font-extrabold text-[#0A214A]"
                                >
                                    Daftar Gratis
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </header>

            {/* ================================================================= */}
            {/* 1. HERO SECTION — Royal Blue Sky + Dreamy Clouds + Glass Window   */}
            {/* ================================================================= */}
            <section
                aria-label="Hero TepatHR.ID"
                className="relative pt-24 sm:pt-28 pb-20 sm:pb-24 px-4 sm:px-6 overflow-hidden bg-[#0E3A8F]"
            >
                {/* Dreamy layered cloud bank behind the hero dashboard */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[280px] sm:h-[340px] flex items-end z-0">
                    <CloudBank tint="#DCE8FA" opacity={0.95} className="h-full" />
                </div>

                {/* Hero Copy Block with NON-OVERLAPPING Side Callouts */}
                <div className="max-w-6xl mx-auto pt-10 sm:pt-14 text-center relative z-10 animate-fade-up">
                    {/* Avatar Stack + Stars */}
                    {/* <div className="inline-flex items-center gap-3 mb-5">
                        <div className="flex -space-x-2">
                            {['RK', 'HW', 'DP', 'SR'].map((init, idx) => (
                                <span
                                    key={init}
                                    className={`w-7 h-7 rounded-full border-2 border-white text-[9.5px] font-extrabold flex items-center justify-center text-white shadow-sm ${
                                        ['bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-[#0A214A]'][idx]
                                    }`}
                                >
                                    {init}
                                </span>
                            ))}
                        </div>
                        <div className="text-left">
                            <StarRow size="w-3 h-3" />
                            <div className="text-[10.5px] font-semibold text-white/95 leading-tight mt-0.5">
                                1.500+ Perusahaan Indonesia
                            </div>
                        </div>
                    </div> */}

                    {/* Headline + Floating Left/Right Side Pointers cleanly positioned outside */}
                    <div className="relative max-w-5xl mx-auto">
                        {/* Left Floating Pointer (completely clear of headline) */}
                        <div className="hidden lg:flex animate-float-slow absolute left-0 top-1/2 -translate-y-1/2 flex-col items-center gap-1.5">
                            <div className="w-8 h-8 rounded-full bg-white border-2 border-[#FBBF24] text-[#0A214A] text-[10px] font-extrabold flex items-center justify-center shadow-lg">
                                HR
                            </div>
                            <div className="relative px-3.5 py-1.5 rounded-full bg-white/18 backdrop-blur-md border border-white/30 text-white text-[11px] font-semibold shadow-md">
                                Manajemen Karyawan
                                <svg className="w-3.5 h-3.5 text-white absolute -top-2.5 -right-2.5 rotate-12" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M4 4l16 6-7 2-2 7z" />
                                </svg>
                            </div>
                        </div>

                        {/* Right Floating Pointer (completely clear of headline) */}
                        <div className="hidden lg:flex animate-float-delayed absolute right-0 top-1/2 -translate-y-1/2 flex-col items-center gap-1.5">
                            <div className="w-8 h-8 rounded-full bg-white border-2 border-emerald-400 text-[#0A214A] text-[10px] font-extrabold flex items-center justify-center shadow-lg">
                                Rp
                            </div>
                            <div className="relative px-3.5 py-1.5 rounded-full bg-white/18 backdrop-blur-md border border-white/30 text-white text-[11px] font-semibold shadow-md">
                                Payroll &amp; Pajak TER
                                <svg className="w-3.5 h-3.5 text-white absolute -top-2.5 -left-2.5 -scale-x-100 rotate-12" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M4 4l16 6-7 2-2 7z" />
                                </svg>
                            </div>
                        </div>

                        <h1 className="text-3xl sm:text-5xl md:text-[54px] font-extrabold text-white tracking-tight leading-[1.12] max-w-2xl mx-auto">
                            Software HR Terbaik untuk Bisnis Modern
                        </h1>

                        <p className="mt-4 text-xs sm:text-sm text-blue-100/95 max-w-lg mx-auto leading-relaxed">
                            HRIS masa depan dengan Absensi GPS Selfie, Shift Kerja, PPh 21 TER PP 58/2023, dan Ekspor Bank Mandiri Kopra dalam satu tempat.
                        </p>
                    </div>

                    {/* Email CTA Pill Input (stacks cleanly on narrow mobile screens) */}
                    <form
                        onSubmit={(e) => handleEmailCta(e, heroEmail)}
                        aria-label="Formulir Pendaftaran Gratis TepatHR.ID"
                        className="mt-7 max-w-md mx-auto bg-white rounded-2xl sm:rounded-full p-2 sm:p-1.5 sm:pl-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 shadow-2xl shadow-blue-950/25 border border-white/80"
                    >
                        <input
                            type="email"
                            aria-label="Alamat email perusahaan"
                            value={heroEmail}
                            onChange={(e) => setHeroEmail(e.target.value)}
                            placeholder="Masukkan Email Perusahaan..."
                            className="flex-1 px-3 py-2 sm:p-0 text-sm text-slate-800 placeholder:text-slate-400 bg-transparent focus:outline-none min-w-0"
                        />
                        <button
                            type="submit"
                            className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl sm:rounded-full bg-[#FBBF24] text-[#0A214A] text-xs font-extrabold hover:bg-[#F59E0B] transition cursor-pointer"
                        >
                            <span>Mulai Gratis</span>
                            <ArrowCircle />
                        </button>
                    </form>
                </div>

                {/* Large Glass-Framed Dashboard Window + Tilted Floating Satellite Cards */}
                <div className="max-w-5xl mx-auto mt-12 relative z-10 px-2 sm:px-6">
                    {/* Tilted Floating Card — Bottom Left */}
                    <div className="hidden lg:block animate-float-slow absolute -left-4 bottom-8 z-20 w-52 -rotate-3 bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-blue-950/15 overflow-hidden">
                        <div className="px-3.5 py-2 bg-[#0E3A8F] text-white text-[10px] font-bold flex items-center justify-between">
                            <span>Kehadiran Cabang</span>
                            <span className="text-[#FBBF24]">LIVE</span>
                        </div>
                        <div className="p-3.5">
                            <div className="flex items-baseline justify-between">
                                <span className="text-xl font-extrabold text-[#0A214A]">98.4%</span>
                                <span className="text-[10px] font-bold text-emerald-600">+4.8%</span>
                            </div>
                            <svg viewBox="0 0 180 46" className="w-full h-11 mt-1">
                                <defs>
                                    <linearGradient id="heroMiniArea" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
                                        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                                    </linearGradient>
                                </defs>
                                <path d="M0 36 Q 35 28, 65 24 T 130 14 T 180 6" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
                                <path d="M0 36 Q 35 28, 65 24 T 130 14 T 180 6 L 180 46 L 0 46 Z" fill="url(#heroMiniArea)" />
                            </svg>
                        </div>
                    </div>

                    {/* Tilted Floating Card — Bottom Right */}
                    <div className="hidden lg:block animate-float-delayed absolute -right-4 bottom-6 z-20 w-52 rotate-3 bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-blue-950/15 p-3.5">
                        <div className="text-[10.5px] font-extrabold text-[#0A214A] mb-2">Komposisi Karyawan</div>
                        <div className="flex items-center justify-center gap-3">
                            <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                                    <circle cx="18" cy="18" r="13.5" fill="none" stroke="#E2E8F0" strokeWidth="4.5" />
                                    <circle cx="18" cy="18" r="13.5" fill="none" stroke="#155EEF" strokeWidth="4.5" strokeDasharray="58 100" strokeLinecap="round" />
                                    <circle cx="18" cy="18" r="13.5" fill="none" stroke="#38BDF8" strokeWidth="4.5" strokeDasharray="27 100" strokeDashoffset="-58" strokeLinecap="round" />
                                </svg>
                                <span className="absolute text-[10px] font-extrabold text-[#0A214A]">100%</span>
                            </div>
                            <div className="space-y-1 text-[10px]">
                                <div className="flex items-center gap-1.5 font-bold text-slate-700"><span className="w-2 h-2 rounded-full bg-[#155EEF]" /> 65% Tetap</div>
                                <div className="flex items-center gap-1.5 font-bold text-slate-700"><span className="w-2 h-2 rounded-full bg-[#38BDF8]" /> 35% Kontrak</div>
                            </div>
                        </div>
                    </div>

                    {/* Translucent Glass Outer Frame */}
                    <div className="rounded-[28px] p-2 sm:p-3 bg-white/45 backdrop-blur-md border border-white/80 shadow-2xl shadow-blue-950/15">
                        <div className="rounded-[20px] bg-white border border-slate-200/80 overflow-hidden">
                            <div className="grid grid-cols-1 md:grid-cols-12">
                                {/* Left Sidebar */}
                                <div className="hidden md:flex md:col-span-3 bg-[#F8FAFF] border-r border-slate-200/70 p-4 flex-col justify-between">
                                    <div>
                                        <div className="mb-4">
                                            <img
                                                src="/assets/logo/logo.png"
                                                alt="Logo TepatHR.ID pada pratinjau dashboard HRIS"
                                                width="114"
                                                height="35"
                                                decoding="async"
                                                className="h-7 w-auto object-contain"
                                            />
                                        </div>
                                        <div className="px-3 py-2 rounded-xl bg-[#0E3A8F] text-white text-[11px] font-bold text-center mb-4">
                                            + Jalankan Payroll
                                        </div>
                                        <div className="space-y-1 text-[11px] font-medium text-slate-600">
                                            <div className="px-2.5 py-2 rounded-xl bg-[#0A214A] text-white font-bold">Dashboard</div>
                                            <div className="px-2.5 py-1.5 rounded-lg">Employee Database</div>
                                            <div className="px-2.5 py-1.5 rounded-lg">Monitoring Absensi</div>
                                            <div className="px-2.5 py-1.5 rounded-lg">Shift &amp; Schedule</div>
                                            <div className="px-2.5 py-1.5 rounded-lg">Leave &amp; Training</div>
                                            <div className="px-2.5 py-1.5 rounded-lg">Payroll &amp; Kopra</div>
                                        </div>
                                    </div>
                                    <div className="text-[10px] text-slate-400 pt-3 border-t border-slate-200/70">
                                        PT Rindu Tenang Indonesia
                                    </div>
                                </div>

                                {/* Center + Right Dashboard Overview */}
                                <div className="md:col-span-9 p-5 bg-white">
                                    {/* Top Header Row */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                                        <div className="text-base font-extrabold text-[#0A214A]">Dashboard</div>
                                        <div className="flex items-center gap-2">
                                            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-[11px] text-slate-400 w-44">
                                                <span>Cari karyawan / slip...</span>
                                            </div>
                                            <span className="w-7 h-7 rounded-full bg-[#155EEF] text-white text-[10px] font-extrabold flex items-center justify-center">
                                                AT
                                            </span>
                                        </div>
                                    </div>

                                    {/* 4 Colored KPI Cards */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                                        {[
                                            { label: 'Total Payroll', val: 'Rp 148,2 Jt', delta: '+12% bln ini', dot: 'bg-blue-100 text-[#155EEF]' },
                                            { label: 'Hadir Hari Ini', val: '95 / 98', delta: 'GPS Verified', dot: 'bg-amber-100 text-amber-700' },
                                            { label: 'Jam Kerja Aktif', val: '1.022 Jam', delta: 'Shift Terjadwal', dot: 'bg-sky-100 text-sky-700' },
                                            { label: 'Dokumen & SKK', val: '101 Arsip', delta: 'AES-256 Aman', dot: 'bg-emerald-100 text-emerald-700' },
                                        ].map((c) => (
                                            <div key={c.label} className="p-3 rounded-2xl bg-[#FAFBFD] border border-slate-200/70">
                                                <div className={`w-7 h-7 rounded-xl ${c.dot} flex items-center justify-center text-[10px] font-extrabold mb-2`}>
                                                    &bull;
                                                </div>
                                                <div className="text-[10px] text-slate-400 font-medium">{c.label}</div>
                                                <div className="text-sm font-extrabold text-[#0A214A] mt-0.5">{c.val}</div>
                                                <div className="text-[9.5px] text-emerald-600 font-semibold mt-0.5">{c.delta}</div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Lower Split: Table + Semicircle Progress Gauge */}
                                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 mt-4">
                                        <div className="sm:col-span-8 rounded-2xl border border-slate-200/80 overflow-hidden">
                                            <div className="px-3.5 py-2.5 bg-slate-50/90 text-[10.5px] font-bold text-slate-700 flex items-center justify-between">
                                                <span>Ringkasan Kehadiran &amp; Payroll</span>
                                                <span className="text-[10px] text-[#155EEF]">Semua Cabang</span>
                                            </div>
                                            <div className="divide-y divide-slate-100 text-[11px]">
                                                {[
                                                    { name: 'Ryo Fajar Saragih', sub: 'Kantor Pusat (HQ)', time: '07:58 WIB', st: 'On Time', cls: 'bg-emerald-50 text-emerald-700' },
                                                    { name: 'Ikolaborasa', sub: 'Cabang Test', time: '12:00 WIB', st: 'Selfie OK', cls: 'bg-blue-50 text-[#155EEF]' },
                                                    { name: 'Riky Ramadana', sub: 'Finance • Multi-PT', time: '08:02 WIB', st: 'WFH', cls: 'bg-amber-50 text-amber-700' },
                                                    { name: 'Test HR', sub: 'Manager Portal', time: '08:00 WIB', st: 'On Time', cls: 'bg-emerald-50 text-emerald-700' },
                                                ].map((row) => (
                                                    <div key={row.name} className="px-3.5 py-2 flex items-center justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <div className="font-bold text-slate-800 truncate">{row.name}</div>
                                                            <div className="text-[9.5px] text-slate-400 truncate">{row.sub}</div>
                                                        </div>
                                                        <span className="font-mono text-[10px] text-slate-500 shrink-0">{row.time}</span>
                                                        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold shrink-0 ${row.cls}`}>
                                                            {row.st}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Overall Progress Semi-Circle Gauge */}
                                        <div className="sm:col-span-4 rounded-2xl border border-slate-200/80 p-3.5 flex flex-col items-center justify-between">
                                            <div className="w-full text-[10.5px] font-bold text-slate-700">Target KPI Tim</div>
                                            <div className="relative w-32 h-20 flex items-end justify-center my-1">
                                                <svg viewBox="0 0 120 70" className="w-full h-full">
                                                    <path d="M12 62 A 48 48 0 0 1 108 62" fill="none" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
                                                    <path d="M12 62 A 48 48 0 0 1 92 24" fill="none" stroke="#155EEF" strokeWidth="10" strokeLinecap="round" />
                                                    <path d="M92 24 A 48 48 0 0 1 108 62" fill="none" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" strokeDasharray="24 60" />
                                                </svg>
                                                <div className="absolute bottom-1 text-center">
                                                    <div className="text-lg font-extrabold text-[#0A214A] leading-none">86%</div>
                                                    <div className="text-[9px] text-slate-400 mt-0.5">Tercapai</div>
                                                </div>
                                            </div>
                                            <div className="w-full grid grid-cols-3 text-center pt-2 border-t border-slate-100">
                                                <div><div className="text-xs font-extrabold text-[#0A214A]">95</div><div className="text-[8.5px] text-slate-400">Aktif</div></div>
                                                <div><div className="text-xs font-extrabold text-emerald-600">82</div><div className="text-[8.5px] text-slate-400">On Track</div></div>
                                                <div><div className="text-xs font-extrabold text-amber-500">13</div><div className="text-[8.5px] text-slate-400">Review</div></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <main id="main-content">
            {/* ================================================================= */}
            {/* 2. DUAL-ROW INFINITE MARQUEE PILLS (Icon + Soft Shadow)           */}
            {/* ================================================================= */}
            <section className="py-7 bg-white overflow-hidden space-y-3.5">
                <div className="animate-marquee-left gap-3.5">
                    {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((item, idx) => (
                        <span
                            key={`r1-${idx}`}
                            className="inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full text-xs font-bold bg-white text-[#0A214A] border border-slate-200/90 shadow-xs whitespace-nowrap"
                        >
                            <span className="w-6 h-6 rounded-full bg-[#155EEF] text-white flex items-center justify-center shrink-0">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                                </svg>
                            </span>
                            {item.label}
                        </span>
                    ))}
                </div>
                <div className="animate-marquee-right gap-3.5">
                    {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((item, idx) => {
                        const highlighted = idx % 6 === 3;
                        return (
                            <span
                                key={`r2-${idx}`}
                                className={`inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full text-xs font-bold border shadow-xs whitespace-nowrap ${
                                    highlighted
                                        ? 'bg-[#0E3A8F] text-white border-[#0E3A8F] shadow-sm'
                                        : 'bg-white text-[#0A1E46] border-slate-200'
                                }`}
                            >
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                        highlighted ? 'bg-white/20 text-[#FBBF24]' : 'bg-[#155EEF] text-white'
                                    }`}
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                                    </svg>
                                </span>
                                {item.label}
                            </span>
                        );
                    })}
                </div>
            </section>

            {/* ================================================================= */}
            {/* 3. SIMPLIFY TASKS BOOST PRODUCTIVITY (Tilted Analytics Panel)     */}
            {/* ================================================================= */}
            <section id="solusi" className="py-20 px-4 sm:px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <Reveal className="text-center max-w-2xl mx-auto mb-14">
                        <PillBadge>Solusi Cerdas Tim Sibuk</PillBadge>
                        <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0A214A] tracking-tight">
                            Sederhanakan Tugas, Tingkatkan Produktivitas
                        </h2>
                    </Reveal>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        {/* Left 3 Interactive Feature Cards */}
                        <div className="lg:col-span-5 space-y-4">
                            {PRODUCTIVITY_FEATURES.map((f, idx) => {
                                const isActive = activeProd === f.id;
                                return (
                                    <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => setActiveProd(f.id)}
                                        className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-start gap-4 cursor-pointer ${
                                            isActive
                                                ? 'bg-[#0E3A8F] text-white border-[#0E3A8F] shadow-lg lg:translate-x-2'
                                                : 'bg-white text-slate-800 border-slate-200 hover:border-[#0E3A8F]/50 shadow-xs'
                                        }`}
                                    >
                                        <span
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                                isActive ? 'bg-white/18 text-[#FBBF24]' : 'bg-[#EFF6FF] text-[#155EEF]'
                                            }`}
                                        >
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                                            </svg>
                                        </span>
                                        <div>
                                            <div className="text-sm font-extrabold">{f.title}</div>
                                            <p className={`mt-1 text-xs leading-relaxed ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                                                {f.desc}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Right Tilted Blue Backing Plate + Complete Rich Analytics Panel */}
                        <div className="lg:col-span-7 relative py-4 px-1 sm:px-6">
                            {/* Solid Tilted Backing Plate */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-2 sm:inset-4 -rotate-2 sm:-rotate-3 rounded-3xl bg-[#0E3A8F] shadow-lg"
                            />
                            <div className="relative bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden">
                                <div className="grid grid-cols-12">
                                    {/* Mini Left Rail */}
                                    <div className="hidden sm:block col-span-3 bg-[#F8FAFF] border-r border-slate-100 p-3.5 space-y-2 text-[10px] font-semibold text-slate-500">
                                        <div className="font-extrabold text-[#0A214A] text-xs mb-3">TepatHR</div>
                                        <div className="px-2 py-1.5 rounded-lg bg-[#155EEF] text-white">Analitik</div>
                                        <div className="px-2 py-1">Kehadiran</div>
                                        <div className="px-2 py-1">Payroll</div>
                                        <div className="px-2 py-1">Shift</div>
                                        <div className="px-2 py-1">KPI Tim</div>
                                    </div>

                                    {/* Main Analytics View with EXPLICIT PIXEL-HEIGHT BARS (never collapses!) */}
                                    <div className="col-span-12 sm:col-span-9 p-4 sm:p-5">
                                        <div className="grid grid-cols-3 gap-2 mb-4">
                                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                                <div className="text-[9.5px] text-slate-400">Total Karyawan</div>
                                                <div className="text-sm font-extrabold text-[#0A214A]">856</div>
                                            </div>
                                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                                <div className="text-[9.5px] text-slate-400">Hadir Tepat</div>
                                                <div className="text-sm font-extrabold text-[#155EEF]">98.4%</div>
                                            </div>
                                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                                <div className="text-[9.5px] text-slate-400">Payroll Paid</div>
                                                <div className="text-sm font-extrabold text-emerald-600">100%</div>
                                            </div>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-[#FAFBFD] p-3.5">
                                            <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-700 mb-3">
                                                <span>{currentProd.title}</span>
                                                <span className="text-[#155EEF]">12 Bulan</span>
                                            </div>
                                            {/* Explicit h-32 + h-full wrapper so percentage heights ALWAYS render visibly */}
                                            <div className="flex items-end gap-1.5 sm:gap-2 h-28">
                                                {currentProd.bars.map((pct, i) => (
                                                    <div key={i} className="flex-1 h-full flex items-end">
                                                        <div
                                                            style={{ height: `${pct}%` }}
                                                            className={`w-full rounded-t-md transition-all duration-500 ${
                                                                i === 5 || i === 9 || i === 11
                                                                    ? 'bg-[#0E3A8F]'
                                                                    : 'bg-[#93B4E8]'
                                                            }`}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mt-3 grid grid-cols-2 gap-2.5">
                                            <div className="p-2.5 rounded-xl border border-slate-100 bg-white flex items-center justify-between">
                                                <div>
                                                    <div className="text-[9.5px] text-slate-400">Status Cabang</div>
                                                    <div className="text-[11px] font-extrabold text-[#0A214A]">Semua Tersinkron</div>
                                                </div>
                                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                            </div>
                                            <div className="p-2.5 rounded-xl border border-slate-100 bg-white flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-full border-4 border-[#155EEF] border-r-[#FBBF24] shrink-0" />
                                                <div>
                                                    <div className="text-[9.5px] text-slate-400">PPh 21 TER</div>
                                                    <div className="text-[11px] font-extrabold text-[#0A214A]">PP 58/2023</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 4. INNOVATIVE TECHNOLOGY BENTO + CLOUD BASE (Reference Section 4) */}
            {/* ================================================================= */}
            <section
                id="fitur"
                className="relative pt-16 pb-28 px-4 sm:px-6 overflow-hidden bg-[#F4F7FC]"
            >
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 z-0">
                    <CloudBank tint="#DCE8FA" opacity={0.9} className="h-full" />
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <Reveal className="text-center max-w-2xl mx-auto mb-12">
                        <PillBadge>Kolaborasi Tanpa Hambatan</PillBadge>
                        <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0A214A] tracking-tight">
                            Teknologi Inovatif untuk Hasil Nyata
                        </h2>
                    </Reveal>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                        {/* Card 1: Top-Left Tilted Donut inside Solid Royal Blue */}
                        <Reveal>
                            <div className="bg-white rounded-[26px] border border-slate-200 p-5 shadow-sm h-full flex flex-col justify-between">
                                <div className="rounded-2xl bg-[#0E3A8F] p-5 flex items-center justify-center mb-5 h-44">
                                    <div className="bg-white rounded-2xl p-4 shadow-xl -rotate-2 w-44">
                                        <div className="text-[9.5px] font-bold text-slate-500 mb-2">Komposisi Kehadiran</div>
                                        <div className="flex items-center justify-center gap-2.5">
                                            <span className="text-[9.5px] font-bold text-[#155EEF]">35%</span>
                                            <div className="w-14 h-14 rounded-full border-[8px] border-[#155EEF] border-t-[#FBBF24] border-l-[#38BDF8]" />
                                            <span className="text-[9.5px] font-bold text-[#0A214A]">65%</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-center px-2">
                                    <h3 className="text-base font-extrabold text-[#0A214A]">Alur Kerja Otomatis</h3>
                                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                        Otomatiskan rekap absensi, lembur, cuti, dan perhitungan BPJS/PPh 21 TER tanpa input manual.
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 2: Top-Center Orbital Icon Ring inside Solid Navy */}
                        <Reveal delayMs={70}>
                            <div className="bg-white rounded-[26px] border border-slate-200 p-5 shadow-sm h-full flex flex-col justify-between">
                                <div className="rounded-2xl bg-[#0A1E46] p-5 flex items-center justify-center mb-5 h-44 relative overflow-hidden">
                                    <div className="relative w-32 h-32 rounded-full border border-dashed border-white/45 flex items-center justify-center">
                                        <div className="w-11 h-11 rounded-full bg-white shadow-lg flex items-center justify-center">
                                            <TepatHrLogo iconOnly iconSize="w-6 h-6" />
                                        </div>
                                        {[
                                            { t: 'GPS', cls: '-top-3 left-1/2 -translate-x-1/2 bg-emerald-400 text-[#0A214A]' },
                                            { t: 'TER', cls: '-bottom-3 left-1/2 -translate-x-1/2 bg-[#FBBF24] text-[#0A214A]' },
                                            { t: 'KPI', cls: 'top-1/2 -left-3 -translate-y-1/2 bg-white text-[#155EEF]' },
                                            { t: 'PDF', cls: 'top-1/2 -right-3 -translate-y-1/2 bg-sky-300 text-[#0A214A]' },
                                            { t: 'CSV', cls: 'top-2 right-1 bg-white text-emerald-700' },
                                            { t: 'SKK', cls: 'bottom-2 left-1 bg-white text-indigo-700' },
                                        ].map((n) => (
                                            <span key={n.t} className={`absolute w-7 h-7 rounded-full text-[8.5px] font-extrabold flex items-center justify-center shadow-md ${n.cls}`}>
                                                {n.t}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="text-center px-2">
                                    <h3 className="text-base font-extrabold text-[#0A214A]">Analitik Real-Time</h3>
                                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                        Dapatkan insight instan performa tim dan biaya SDM melalui dashboard visual dinamis.
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 3: Tall Right Mobile Phone Showcase (spans 2 rows) */}
                        <Reveal delayMs={120} className="lg:row-span-2">
                            <div className="bg-white rounded-[26px] border border-slate-200 p-5 shadow-sm h-full flex flex-col justify-between">
                                <div className="rounded-2xl bg-[#0E3A8F] pt-6 px-5 pb-0 flex justify-center items-end mb-5 overflow-hidden flex-1 min-h-[280px]">
                                    <div className="w-52 rounded-t-[28px] bg-white border-x-[6px] border-t-[6px] border-[#0A214A] shadow-2xl -rotate-3 translate-y-2 overflow-hidden">
                                        <div className="px-4 py-3 bg-[#F8FAFF] border-b border-slate-100 text-center">
                                            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-2" />
                                            <div className="text-[10px] font-extrabold text-[#0A214A]">TepatHR.ID Mobile</div>
                                            <div className="text-[9px] text-slate-400">Absensi &amp; Slip Gaji</div>
                                        </div>
                                        <div className="p-3.5 space-y-2.5">
                                            <div className="flex justify-center -space-x-1.5">
                                                {['RF', 'IK', 'RR', 'LA'].map((c, idx) => (
                                                    <span
                                                        key={c}
                                                        className={`w-6 h-6 rounded-full border-2 border-white text-[8.5px] font-bold text-white flex items-center justify-center ${
                                                            ['bg-[#155EEF]', 'bg-emerald-500', 'bg-amber-500', 'bg-sky-500'][idx]
                                                        }`}
                                                    >
                                                        {c}
                                                    </span>
                                                ))}
                                            </div>
                                            <div className="rounded-xl bg-[#EFF6FF] p-3 text-center">
                                                <div className="text-[9px] text-slate-500">Take Home Pay</div>
                                                <div className="text-base font-extrabold text-[#0A214A]">Rp 14,5 Jt</div>
                                            </div>
                                            <div className="py-2 rounded-xl bg-[#155EEF] text-white text-center text-[10px] font-bold">
                                                Absen Selfie • GPS
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-center px-2">
                                    <h3 className="text-base font-extrabold text-[#0A214A]">Aplikasi Mobile Karyawan</h3>
                                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                        Absen kamera selfie langsung, ajukan cuti, lapor hadir training, dan unduh slip gaji PDF dari HP.
                                    </p>
                                    <Link
                                        href="/register"
                                        className="mt-4 w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FBBF24] text-[#0A214A] text-xs font-extrabold hover:bg-[#F59E0B] transition shadow-md"
                                    >
                                        <span>Otomatiskan Sekarang</span>
                                        <ArrowCircle />
                                    </Link>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 4: Bottom-Left Wide Card (col-span-2) */}
                        <Reveal delayMs={100} className="lg:col-span-2">
                            <div className="bg-white rounded-[26px] border border-slate-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                                <div className="sm:col-span-6 rounded-2xl bg-[#0E3A8F] p-5 relative overflow-hidden">
                                    <div className="bg-white rounded-xl p-3.5 shadow-xl -rotate-1">
                                        <div className="flex items-center justify-between text-[9.5px] font-bold text-slate-500 mb-2">
                                            <span>Tren Payroll &amp; Kehadiran</span>
                                            <span className="text-emerald-600">+18.4%</span>
                                        </div>
                                        <div className="flex items-end gap-1.5 h-24">
                                            {[42, 68, 55, 84, 72, 95, 80, 92, 76, 98].map((h, i) => (
                                                <div key={i} className="flex-1 h-full flex items-end">
                                                    <div
                                                        style={{ height: `${h}%` }}
                                                        className={`w-full rounded-t-sm ${i % 2 === 0 ? 'bg-[#155EEF]' : 'bg-[#FBBF24]'}`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="sm:col-span-6 px-1">
                                    <h3 className="text-lg font-extrabold text-[#0A214A]">Kolaborasi HR, Manager &amp; Finance</h3>
                                    <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                                        Satukan tim Anda dalam satu ekosistem. Persetujuan cuti, reimbursement, penilaian KPI, hingga audit slip gaji tersinkronisasi seketika.
                                    </p>
                                    <a
                                        href="#pricing"
                                        className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FBBF24] text-[#0A214A] text-xs font-extrabold hover:bg-[#F59E0B] transition shadow-sm"
                                    >
                                        <span>Eksplorasi Fitur</span>
                                        <ArrowCircle />
                                    </a>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 5. HOW OUR HR SOFTWARE WORKS (Fan-Out Stacked Deck + SVG Seal)    */}
            {/* ================================================================= */}
            <section id="cara-kerja" className="py-20 px-4 sm:px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
                        <div>
                            <PillBadge>Langkah Mudah HR Cerdas</PillBadge>
                            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0A214A] tracking-tight">
                                Bagaimana TepatHR.ID Bekerja
                            </h2>
                        </div>

                        {/* Circular Rotating SVG Text Seal matching Reference */}
                        <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                            <svg viewBox="0 0 100 100" className="w-20 h-20 animate-spin-slow">
                                <defs>
                                    <path id="sealCircle" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
                                </defs>
                                <text fill="#0A214A" fontSize="8.2" fontWeight="800" letterSpacing="2.2">
                                    <textPath href="#sealCircle">SMART HRIS • TEPATHR.ID •</textPath>
                                </text>
                            </svg>
                            <div className="absolute w-9 h-9 rounded-full bg-[#EFF6FF] border border-blue-200 text-[#155EEF] flex items-center justify-center">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        {/* Left Fan-Out Stacked Card Deck matching Reference */}
                        <div className="lg:col-span-6 relative pr-5 sm:pr-14 pb-4">
                            {/* 3 Layered Backing Cards Fanning to the Right */}
                            <div className="absolute top-5 bottom-5 left-5 right-0 sm:top-6 sm:bottom-6 sm:left-10 rounded-3xl bg-[#DCE8FA] border border-[#BFD5F5]" />
                            <div className="absolute top-3.5 bottom-3.5 left-3.5 right-2 sm:top-4 sm:bottom-4 sm:left-7 sm:right-3 rounded-3xl bg-[#93B4E8]" />
                            <div className="absolute top-2 bottom-2 left-2 right-4 sm:left-4 sm:right-6 rounded-3xl bg-[#0E3A8F]" />

                            {/* Front Active Card */}
                            <div className="relative rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden mr-5 sm:mr-9">
                                <div className="bg-[#0E3A8F] p-6">
                                    <div className="bg-white rounded-2xl p-4 shadow-lg -rotate-1">
                                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                                            <span>{currentStep.cardHeading}</span>
                                            <span className="text-emerald-600">{currentStep.metricSub}</span>
                                        </div>
                                        <div className="text-2xl font-extrabold text-[#0A214A] mt-1">{currentStep.metric}</div>
                                        <svg viewBox="0 0 220 46" className="w-full h-11 mt-2">
                                            <path d="M0 36 Q 45 30, 85 20 T 165 14 T 220 5" fill="none" stroke="#155EEF" strokeWidth="2.5" strokeLinecap="round" />
                                            <path d="M0 36 Q 45 30, 85 20 T 165 14 T 220 5 L 220 46 L 0 46 Z" fill="#155EEF" fillOpacity="0.12" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="p-5 text-center">
                                    <h3 className="text-sm font-extrabold text-[#0A214A]">{currentStep.title}</h3>
                                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">{currentStep.desc}</p>
                                </div>
                            </div>
                        </div>

                        {/* Right 4 Clean Pill Steps */}
                        <div className="lg:col-span-6 space-y-3">
                            {WORKFLOW_STEPS.map((st, idx) => {
                                const selected = activeStep === idx;
                                return (
                                    <button
                                        key={st.step}
                                        type="button"
                                        onClick={() => setActiveStep(idx)}
                                        className={`w-full text-left px-5 py-3.5 rounded-2xl border transition-all duration-300 flex items-center gap-3.5 cursor-pointer ${
                                            selected
                                                ? 'bg-[#0E3A8F] text-white border-[#0E3A8F] shadow-md'
                                                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0E3A8F]/50 shadow-2xs'
                                        }`}
                                    >
                                        <span
                                            className={`w-7 h-7 rounded-full text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                                                selected ? 'bg-[#FBBF24] text-[#0A214A]' : 'bg-[#EFF6FF] text-[#155EEF]'
                                            }`}
                                        >
                                            {st.step}
                                        </span>
                                        <span className="text-xs sm:text-sm font-bold">{st.title}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 6. INTEGRATIONS ORBIT BANNER (Concentric Rings + Floating Nodes)  */}
            {/* ================================================================= */}
            <section className="py-10 px-4 sm:px-6">
                <Reveal>
                    <div
                        className="max-w-6xl mx-auto rounded-[36px] pt-16 pb-10 px-6 text-center text-white relative overflow-hidden shadow-xl bg-[#0A1E46]"
                    >
                        {/* Dreamy Bottom Clouds */}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 z-0">
                            <CloudBank tint="#DCE8FA" opacity={0.95} className="h-full" />
                        </div>

                        <div className="relative z-10 max-w-xl mx-auto">
                            <PillBadge light>Integrasi Tanpa Ribet</PillBadge>
                            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                                Maksimalkan Potensi Bisnis dengan Ekosistem Terhubung
                            </h2>
                        </div>

                        {/* Mobile-Friendly Grid Layout (zero overlap on phones) */}
                        <div className="md:hidden relative z-10 mt-8">
                            <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
                                {ORBIT_NODES.map((node) => (
                                    <div
                                        key={`mob-${node.label}`}
                                        className="rounded-2xl bg-white px-2 py-2.5 shadow-md flex flex-col items-center justify-center"
                                    >
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold leading-none ${node.bg}`}>
                                            {node.label}
                                        </span>
                                        <span className="text-[9px] font-bold text-slate-500 mt-1">{node.sub}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-6 flex justify-center">
                                <div className="animate-pulse-glow w-14 h-14 rounded-full bg-[#FBBF24] p-1 flex items-center justify-center shadow-2xl">
                                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                        <TepatHrLogo iconOnly iconSize="w-8 h-8" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Desktop Concentric Orbit Field with Scattered Circular Nodes */}
                        <div className="hidden md:block relative max-w-3xl mx-auto h-80 mt-6 z-10">
                            {/* Concentric Rings */}
                            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-28 w-[260px] h-[260px] rounded-full border border-white/35" />
                            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-44 w-[440px] h-[440px] rounded-full border border-white/25" />
                            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-60 w-[640px] h-[640px] rounded-full border border-white/20" />

                            {/* Scattered Circular Integration Badges */}
                            {ORBIT_NODES.map((node, i) => (
                                <div
                                    key={node.label}
                                    className={`absolute ${node.pos} ${i % 2 === 0 ? 'animate-float-slow' : 'animate-float-delayed'}`}
                                >
                                    <div className="w-14 h-14 rounded-full bg-white shadow-xl shadow-blue-950/15 flex flex-col items-center justify-center border-2 border-white">
                                        <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold leading-none ${node.bg}`}>
                                            {node.label}
                                        </span>
                                        <span className="text-[8px] font-bold text-slate-500 mt-0.5">{node.sub}</span>
                                    </div>
                                </div>
                            ))}

                            {/* Glowing Center Hub Logo at Bottom */}
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-1">
                                <div className="animate-pulse-glow w-16 h-16 rounded-full bg-[#FBBF24] p-1 flex items-center justify-center shadow-2xl">
                                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                        <TepatHrLogo iconOnly iconSize="w-9 h-9" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </section>

            {/* ================================================================= */}
            {/* 7. TESTIMONIALS ("What Our Customers Say")                        */}
            {/* ================================================================= */}
            <section id="testimoni" className="py-20 px-4 sm:px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                        <div>
                            <PillBadge>Kisah Sukses Pelanggan</PillBadge>
                            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0A214A] tracking-tight">
                                Apa Kata Pelanggan Kami
                            </h2>
                        </div>
                        <a
                            href="#pricing"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FBBF24] text-[#0A214A] text-xs font-extrabold hover:bg-[#F59E0B] transition shadow-sm"
                        >
                            <span>Lihat Paket Harga</span>
                            <ArrowCircle />
                        </a>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {TESTIMONIALS.map((t, i) => (
                            <Reveal key={t.author} delayMs={i * 60}>
                                <div
                                    className={`h-full bg-white rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
                                        t.featured
                                            ? 'border-t-4 border-t-[#155EEF] border-x border-b border-blue-100 shadow-xl shadow-blue-900/10'
                                            : 'border border-slate-200/90 shadow-xs hover:shadow-lg'
                                    }`}
                                >
                                    <div>
                                        <StarRow />
                                        <p className="mt-3.5 text-xs text-slate-600 leading-relaxed">
                                            &ldquo;{t.quote}&rdquo;
                                        </p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className={`w-8 h-8 rounded-full ${t.bg} text-white text-[10px] font-extrabold flex items-center justify-center shrink-0`}>
                                                {t.initials}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-xs font-extrabold text-[#0A214A] truncate">{t.author}</div>
                                                <div className="text-[10px] text-slate-400 truncate">{t.role}</div>
                                            </div>
                                        </div>
                                        <span className="text-3xl font-serif text-blue-100 leading-none select-none">&rdquo;</span>
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 8. PRICING SECTION (TepatHR.ID Plans)                             */}
            {/* ================================================================= */}
            <section id="pricing" className="py-20 px-4 sm:px-6 bg-[#F8FAFF] border-y border-slate-200/70">
                <div className="max-w-6xl mx-auto">
                    <Reveal className="text-center max-w-2xl mx-auto mb-10">
                        <PillBadge>Harga Transparan</PillBadge>
                        <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0A214A] tracking-tight">
                            Pilih Paket Sesuai Skala Perusahaan
                        </h2>

                        <div className="mt-6 inline-flex items-center p-1 rounded-full bg-white border border-slate-200 shadow-2xs">
                            <button
                                type="button"
                                onClick={() => setBillingMode('per_employee')}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                                    billingMode === 'per_employee' ? 'bg-[#0A214A] text-white' : 'text-slate-600'
                                }`}
                            >
                                Per Karyawan Aktif
                            </button>
                            <button
                                type="button"
                                onClick={() => setBillingMode('flat')}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                                    billingMode === 'flat' ? 'bg-[#0A214A] text-white' : 'text-slate-600'
                                }`}
                            >
                                <span>Flat Bulanan</span>
                                <span className="px-2 py-0.5 rounded-full bg-[#FBBF24] text-[#0A214A] text-[10px] font-extrabold">HEMAT</span>
                            </button>
                        </div>

                        {billingMode === 'per_employee' && (
                            <div className="mt-5 max-w-md mx-auto bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs shadow-2xs">
                                <div className="flex justify-between font-bold text-[#0A214A] mb-1.5">
                                    <span>Simulasi Karyawan Aktif</span>
                                    <span className="font-mono text-[#155EEF]">{teamSize} Karyawan</span>
                                </div>
                                <input
                                    type="range"
                                    min="5"
                                    max="200"
                                    step="5"
                                    value={teamSize}
                                    onChange={(e) => setTeamSize(Number(e.target.value))}
                                    className="w-full accent-[#155EEF]"
                                />
                            </div>
                        )}
                    </Reveal>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                        {plans.map((plan, idx) => {
                            const featured = !!plan.highlighted;
                            const perEmpNumeric = plan.id === 'starter' ? 15000 : plan.id === 'business' ? 29000 : null;

                            return (
                                <Reveal key={plan.id || plan.name} delayMs={idx * 70}>
                                    <div
                                        className={`h-full bg-white rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                                            featured
                                                ? 'border-2 border-[#155EEF] shadow-2xl shadow-blue-900/10'
                                                : 'border border-slate-200/90 shadow-xs'
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-lg font-extrabold text-[#0A214A]">{plan.name} Plan</h3>
                                                {featured && (
                                                    <span className="px-2.5 py-0.5 rounded-full bg-[#FBBF24] text-[#0A214A] text-[10px] font-extrabold uppercase">
                                                        Populer
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-2 text-xs text-slate-500 min-h-[34px]">{plan.desc}</p>

                                            <div className="mt-5 pb-5 border-b border-slate-100">
                                                <div className="text-3xl font-extrabold text-[#0A214A]">
                                                    {billingMode === 'flat' ? plan.flat_price : plan.price}
                                                </div>
                                                <div className="text-[11px] text-slate-400 mt-1">
                                                    {billingMode === 'flat' ? plan.flat_unit : plan.unit}
                                                </div>
                                                {billingMode === 'per_employee' && perEmpNumeric && (
                                                    <div className="mt-2 inline-flex px-2.5 py-0.5 rounded-md bg-blue-50 text-[11px] font-mono font-bold text-[#155EEF]">
                                                        Estimasi {teamSize} staf: Rp {(perEmpNumeric * teamSize).toLocaleString('id-ID')}/bln
                                                    </div>
                                                )}

                                                <Link
                                                    href={`/register?plan=${plan.id}&billing=${billingMode}`}
                                                    className={`mt-5 inline-flex w-full items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-extrabold transition ${
                                                        featured
                                                            ? 'bg-[#FBBF24] text-[#0A214A] hover:bg-[#F59E0B] shadow-md'
                                                            : 'bg-white border border-slate-300 text-[#0A214A] hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <span>{plan.cta}</span>
                                                    {featured && <ArrowCircle />}
                                                </Link>
                                            </div>

                                            <ul className="mt-5 space-y-2 text-xs text-slate-700">
                                                {(plan.included || []).map((feat) => (
                                                    <li key={feat} className="flex items-start gap-2">
                                                        <svg className="w-4 h-4 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                        </svg>
                                                        <span>{feat}</span>
                                                    </li>
                                                ))}
                                                {(plan.excluded || []).map((feat) => (
                                                    <li key={feat} className="flex items-start gap-2 text-slate-400">
                                                        <svg className="w-4 h-4 shrink-0 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                        <span className="line-through">{feat}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>

                    {/* Tabel Perbandingan Starter vs Business vs Enterprise */}
                    <Reveal className="mt-12">
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-base sm:text-lg font-extrabold text-[#0A214A]">
                                        Perbandingan Detail Paket
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Lihat perbedaan lengkap fitur antara Starter, Business, dan Enterprise.
                                    </p>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-[#EFF6FF] text-[#0E3A8F] text-[11px] font-bold">
                                    Business paling direkomendasikan untuk Payroll &amp; Multi-Cabang
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left min-w-[600px]">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50">
                                            <th className="px-5 py-3.5 font-extrabold text-[#0A214A] w-[40%]">Fitur &amp; Kapasitas</th>
                                            <th className="px-4 py-3.5 font-extrabold text-[#0A214A] text-center w-[20%]">
                                                <div>Starter</div>
                                                <div className="text-[10.5px] font-semibold text-slate-500 mt-0.5">
                                                    {billingMode === 'flat' ? 'Rp 199rb/bln' : 'Rp 15rb/staf'}
                                                </div>
                                            </th>
                                            <th className="px-4 py-3.5 font-extrabold text-white text-center w-[20%] bg-[#0E3A8F]">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <span>Business</span>
                                                    <span className="px-1.5 py-0.5 rounded bg-[#FBBF24] text-[#0A214A] text-[9px] font-extrabold">POPULER</span>
                                                </div>
                                                <div className="text-[10.5px] font-medium text-blue-100 mt-0.5">
                                                    {billingMode === 'flat' ? 'Rp 499rb/bln' : 'Rp 29rb/staf'}
                                                </div>
                                            </th>
                                            <th className="px-4 py-3.5 font-extrabold text-[#0A214A] text-center w-[20%]">
                                                <div>Enterprise</div>
                                                <div className="text-[10.5px] font-semibold text-slate-500 mt-0.5">Custom</div>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {[
                                            { label: 'Jumlah Workspace Perusahaan', starter: '1 Perusahaan', business: 'Maks. 3 Perusahaan', enterprise: 'Unlimited' },
                                            { label: 'Jumlah Cabang (Branch)', starter: '1 Cabang', business: 'Unlimited Cabang', enterprise: 'Unlimited Cabang' },
                                            { label: 'Batas Karyawan (Paket Flat)', starter: 'Maks. 20 Staf', business: 'Maks. 60 Staf', enterprise: 'Unlimited' },
                                            { label: 'Absensi GPS Geofencing & Kamera Selfie', starter: true, business: true, enterprise: true },
                                            { label: 'Shift, Jadwal Kerja & Leave Balance', starter: true, business: true, enterprise: true },
                                            { label: 'Aplikasi Mobile Karyawan & Dokumen Surat', starter: true, business: true, enterprise: true },
                                            { label: 'Payroll Otomatis (BPJS Kes, JHT, JKK, JKM, JP)', starter: false, business: true, enterprise: true },
                                            { label: 'PPh 21 TER (PP 58/2023) & Slip Gaji PDF', starter: false, business: true, enterprise: true },
                                            { label: 'Uang Makan Berbasis Kehadiran', starter: false, business: true, enterprise: true },
                                            { label: 'Reimbursement, Expense & CSV Bank Mandiri Kopra', starter: false, business: true, enterprise: true },
                                            { label: 'Portal Manager & Portal Finance Terpisah', starter: false, business: true, enterprise: true },
                                            { label: 'Multi-Company Workspace Switcher', starter: false, business: false, enterprise: true },
                                            { label: 'KPI Cycles, Performance Review & Training', starter: false, business: false, enterprise: true },
                                            { label: 'Recruitment Pipeline & Audit Log Lengkap', starter: false, business: false, enterprise: true },
                                        ].map((row) => {
                                            const renderCell = (val, isBusiness = false) => {
                                                if (val === true) {
                                                    return (
                                                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 text-emerald-600">
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.8">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                            </svg>
                                                        </span>
                                                    );
                                                }
                                                if (val === false) {
                                                    return (
                                                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-400">
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </span>
                                                    );
                                                }
                                                return (
                                                    <span className={`font-bold ${isBusiness ? 'text-[#0E3A8F]' : 'text-slate-700'}`}>
                                                        {val}
                                                    </span>
                                                );
                                            };

                                            return (
                                                <tr key={row.label} className="hover:bg-slate-50/70">
                                                    <td className="px-5 py-3 font-medium text-slate-700">{row.label}</td>
                                                    <td className="px-4 py-3 text-center">{renderCell(row.starter)}</td>
                                                    <td className="px-4 py-3 text-center bg-[#EFF6FF]/60">{renderCell(row.business, true)}</td>
                                                    <td className="px-4 py-3 text-center">{renderCell(row.enterprise)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 8B. FAQ SECTION (Synced 100% with FAQPage JSON-LD for Rich Result)*/}
            {/* ================================================================= */}
            <section id="faq" aria-labelledby="faq-heading" className="py-16 px-4 sm:px-6 bg-white border-b border-slate-100">
                <div className="max-w-4xl mx-auto">
                    <Reveal className="text-center max-w-2xl mx-auto mb-10">
                        <PillBadge>Pertanyaan Umum</PillBadge>
                        <h2 id="faq-heading" className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0A214A] tracking-tight">
                            Pertanyaan yang Sering Diajukan
                        </h2>
                        <p className="mt-2.5 text-xs sm:text-sm text-slate-500">
                            Informasi seputar PPh 21 TER PP 58/2023, absensi GPS selfie, paket harga, dan ekspor Bank Mandiri Kopra.
                        </p>
                    </Reveal>

                    <div className="space-y-3">
                        {FAQ_ITEMS.map((item, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div
                                    key={item.q}
                                    className={`rounded-2xl border transition-colors ${
                                        isOpen ? 'border-[#0E3A8F] bg-[#F4F7FC]' : 'border-slate-200 bg-white'
                                    }`}
                                >
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                                    >
                                        <span className="text-xs sm:text-sm font-extrabold text-[#0A214A]">
                                            {item.q}
                                        </span>
                                        <span
                                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                                                isOpen ? 'bg-[#0E3A8F] text-white rotate-180' : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                            </svg>
                                        </span>
                                    </button>
                                    {isOpen && (
                                        <div className="px-5 pb-4 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ================================================================= */}
            {/* 9. BOTTOM CTA BANNER WITH FAINT WATERMARK ICONS                   */}
            {/* ================================================================= */}
            <section className="px-4 sm:px-6 pt-16 pb-10 bg-white">
                <Reveal>
                    <div
                        className="max-w-5xl mx-auto rounded-[32px] px-6 py-16 text-center text-white relative overflow-hidden shadow-xl bg-[#0E3A8F]"
                    >
                        {/* Subtle Watermark Circles matching Reference */}
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-15">
                            <div className="absolute top-6 left-10 w-10 h-10 rounded-full border border-white flex items-center justify-center text-[10px] font-bold">HR</div>
                            <div className="absolute bottom-8 left-20 w-12 h-12 rounded-full border border-white flex items-center justify-center text-[10px] font-bold">GPS</div>
                            <div className="absolute top-8 right-16 w-12 h-12 rounded-full border border-white flex items-center justify-center text-[10px] font-bold">TER</div>
                            <div className="absolute bottom-6 right-10 w-10 h-10 rounded-full border border-white flex items-center justify-center text-[10px] font-bold">PDF</div>
                        </div>

                        <div className="relative z-10">
                            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-xl mx-auto leading-tight">
                                Ubah Cara Kerja Tim HR Anda Mulai Hari Ini
                            </h2>
                            <form
                                onSubmit={(e) => handleEmailCta(e, ctaEmail)}
                                aria-label="Formulir Mulai Gratis"
                                className="mt-7 max-w-md mx-auto bg-white rounded-2xl sm:rounded-full p-2 sm:p-1.5 sm:pl-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 shadow-2xl"
                            >
                                <input
                                    type="email"
                                    aria-label="Alamat email perusahaan"
                                    value={ctaEmail}
                                    onChange={(e) => setCtaEmail(e.target.value)}
                                    placeholder="Masukkan Email Perusahaan..."
                                    className="flex-1 px-3 py-2 sm:p-0 text-sm text-slate-800 placeholder:text-slate-400 bg-transparent focus:outline-none min-w-0"
                                />
                                <button
                                    type="submit"
                                    className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl sm:rounded-full bg-[#FBBF24] text-[#0A214A] text-xs font-extrabold hover:bg-[#F59E0B] transition cursor-pointer"
                                >
                                    <span>Mulai Gratis</span>
                                    <ArrowCircle />
                                </button>
                            </form>
                        </div>
                    </div>
                </Reveal>
            </section>
            </main>

            {/* ================================================================= */}
            {/* 10. FOOTER WITH CLOUD SKY BASE & 5-COLUMN LAYOUT                  */}
            {/* ================================================================= */}
            <footer className="relative pt-14 pb-8 px-4 sm:px-6 overflow-hidden bg-[#F4F7FC] border-t border-slate-200">
                <div className="max-w-6xl mx-auto relative z-10 grid grid-cols-2 md:grid-cols-12 gap-8 pb-12 border-b border-blue-200/70">
                    {/* Col 1: Brand + Newsletter Pill */}
                    <div className="col-span-2 md:col-span-4">
                        <Link href="/" aria-label="TepatHR.ID Beranda" className="inline-block">
                            <img
                                src="/assets/logo/logo.png"
                                alt="Logo TepatHR.ID - Smart HR Solution for Your Business"
                                width="150"
                                height="46"
                                loading="lazy"
                                decoding="async"
                                className="h-10 w-auto object-contain"
                            />
                        </Link>
                        <p className="mt-3 text-xs text-slate-500 max-w-xs leading-relaxed">
                            Berdayakan tim HR, Manager, Finance, dan karyawan dalam satu ekosistem modern Indonesia.
                        </p>
                        <form
                            onSubmit={(e) => handleEmailCta(e, footerEmail)}
                            aria-label="Daftar Newsletter TepatHR.ID"
                            className="mt-4 max-w-xs bg-white rounded-full p-1 pl-3.5 flex items-center border border-slate-200 shadow-xs"
                        >
                            <input
                                type="email"
                                aria-label="Alamat email Anda"
                                value={footerEmail}
                                onChange={(e) => setFooterEmail(e.target.value)}
                                placeholder="Email Anda..."
                                className="flex-1 text-xs text-slate-700 placeholder:text-slate-400 bg-transparent focus:outline-none min-w-0"
                            />
                            <button
                                type="submit"
                                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FBBF24] text-[#0A214A] text-[11px] font-extrabold hover:bg-[#F59E0B] transition cursor-pointer"
                            >
                                <span>Daftar</span>
                                <ArrowCircle />
                            </button>
                        </form>
                    </div>

                    <div className="col-span-1 md:col-span-2 space-y-2 text-xs">
                        <div className="font-extrabold text-[#0A214A] mb-3">Produk</div>
                        <div><a href="#pricing" className="text-slate-600 hover:text-[#155EEF]">Harga</a></div>
                        <div><a href="#fitur" className="text-slate-600 hover:text-[#155EEF]">Fitur Lengkap</a></div>
                        <div><a href="#solusi" className="text-slate-600 hover:text-[#155EEF]">Payroll TER</a></div>
                        <div><a href="#cara-kerja" className="text-slate-600 hover:text-[#155EEF]">Cara Kerja</a></div>
                    </div>

                    <div className="col-span-1 md:col-span-2 space-y-2 text-xs">
                        <div className="font-extrabold text-[#0A214A] mb-3">Portal</div>
                        <div><Link href="/login" className="text-slate-600 hover:text-[#155EEF]">HR Portal</Link></div>
                        <div><Link href="/login" className="text-slate-600 hover:text-[#155EEF]">Manager Portal</Link></div>
                        <div><Link href="/login" className="text-slate-600 hover:text-[#155EEF]">Finance Portal</Link></div>
                        <div><Link href="/register" className="text-slate-600 hover:text-[#155EEF]">Buat Workspace</Link></div>
                    </div>

                    <div className="col-span-1 md:col-span-2 space-y-2 text-xs">
                        <div className="font-extrabold text-[#0A214A] mb-3">Sumber Daya</div>
                        <div><a href="#testimoni" className="text-slate-600 hover:text-[#155EEF]">Studi Kasus</a></div>
                        <div><a href="#fitur" className="text-slate-600 hover:text-[#155EEF]">Keamanan AES-256</a></div>
                        <div><a href="#pricing" className="text-slate-600 hover:text-[#155EEF]">Simulasi Biaya</a></div>
                    </div>

                    <div className="col-span-1 md:col-span-2 space-y-2.5">
                        <div className="text-xs font-extrabold text-[#0A214A] mb-3">Aplikasi Mobile</div>
                        <Link
                            href="/login"
                            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#0A214A] text-white hover:bg-[#143775] transition"
                        >
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83z" />
                            </svg>
                            <div className="leading-tight">
                                <div className="text-[8.5px] opacity-80">Tersedia di</div>
                                <div className="text-[11px] font-bold">iOS &amp; Web App</div>
                            </div>
                        </Link>
                        <Link
                            href="/login"
                            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#0A214A] text-white hover:bg-[#143775] transition"
                        >
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M3 20.5v-17c0-.83.67-1.5 1.5-1.5.31 0 .61.1.86.28l14.18 8.5c.71.43.71 1.46 0 1.89l-14.18 8.5c-.25.15-.55.23-.86.23-.83 0-1.5-.67-1.5-1.5z" />
                            </svg>
                            <div className="leading-tight">
                                <div className="text-[8.5px] opacity-80">Tersedia di</div>
                                <div className="text-[11px] font-bold">Android App</div>
                            </div>
                        </Link>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto relative z-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-600">
                    <span>Copyright &copy; {new Date().getFullYear()} TepatHR.ID. All Rights Reserved.</span>
                    <div className="flex items-center gap-4">
                        <span>Privasi &amp; Keamanan</span>
                        <span>&bull;</span>
                        <span>Syarat &amp; Ketentuan</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
