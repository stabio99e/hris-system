import React, { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

const PRODUCT_FLYOUT = {
    absensi: [
        { label: 'Absensi GPS & Kamera Selfie', href: '/fitur/absensi-gps-selfie' },
        { label: 'Shift & Jadwal Kerja', href: '/fitur/shift-jadwal-kerja' },
        { label: 'Cuti, Izin & Leave Policy', href: '/fitur/cuti-leave-policy' },
        { label: 'Database Karyawan & Organisasi', href: '/fitur/database-karyawan' },
        { label: 'KPI, Training & Recruitment', href: '/fitur/kpi-training-recruitment' },
        { label: 'Dokumen & Pengajuan Surat', href: '/fitur/dokumen-karyawan' },
    ],
    payroll: [
        { label: 'Payroll & BPJS Otomatis', href: '/fitur/payroll-bpjs' },
        { label: 'PPh 21 TER & Slip Gaji PDF', href: '/fitur/pph21-ter-slip-gaji' },
        { label: 'Reimbursement & Expense', href: '/fitur/reimbursement-expense' },
        { label: 'Verifikasi Finance & Ekspor CSV', href: '/fitur/verifikasi-finance-csv' },
    ],
    ess: [
        { label: 'Check-In GPS & Selfie Mobile', href: '/fitur/ess-absen-mobile' },
        { label: 'Slip Gaji & Cuti Mandiri', href: '/fitur/ess-slip-cuti' },
        { label: 'Reimbursement & Surat Online', href: '/fitur/ess-reimbursement-surat' },
        { label: 'Training, KPI & Notifikasi', href: '/fitur/ess-training-kpi' },
    ],
};

export default function PublicLayout({ children }) {
    const { url, props } = usePage();
    const auth = props?.auth;
    const announcement = props?.announcement;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileSection, setMobileSection] = useState(null);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    const closeTimer = useRef(null);

    const openMenu = (name) => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
            closeTimer.current = null;
        }
        setOpenDropdown(name);
    };

    const scheduleCloseMenu = () => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
        }
        closeTimer.current = setTimeout(() => {
            setOpenDropdown(null);
        }, 120);
    };

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const dashboardHref = auth?.accessible_portals?.[0]
        ? `/portal/${auth.accessible_portals[0]}/dashboard`
        : '/portal/hr/dashboard';

    return (
        <div className="min-h-screen bg-white text-slate-800 font-sans antialiased flex flex-col">
            {/* Fixed TepatHR.ID Original Navbar (Left Nav + Full Mega-Menu + Pill CTA) */}
            <header
                className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 border-b ${
                    scrolled || openDropdown || mobileOpen
                        ? 'bg-white/95 backdrop-blur-md border-slate-200 shadow-xs'
                        : 'bg-white border-slate-100'
                }`}
            >
                {announcement?.slug && (
                    <Link
                        href={`/pengumuman/${announcement.slug}`}
                        className="block w-full text-white text-xs py-2 px-4 hover:opacity-95 transition"
                        style={{ backgroundColor: announcement.bg_color || '#0A1E46' }}
                    >
                        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 text-center truncate">
                            <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                                {announcement.badge || 'INFO'}
                            </span>
                            <span className="font-semibold truncate">{announcement.title}</span>
                            <span className="font-bold underline underline-offset-2 shrink-0 hidden sm:inline">
                                Lihat Detail &rarr;
                            </span>
                        </div>
                    </Link>
                )}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-6">
                    {/* Left Cluster: Logo + Navigation Links */}
                    <div className="flex items-center gap-8">
                        <Link href="/" className="inline-flex items-center shrink-0">
                            <img
                                src="/assets/logo/logo.png"
                                alt="TepatHR.ID"
                                width="148"
                                height="45"
                                className="h-9 w-auto object-contain -ml-1"
                            />
                        </Link>

                        <div className="hidden lg:block h-5 w-px bg-slate-200" />

                        <nav className="hidden lg:flex items-center gap-1 text-[13.5px] font-semibold text-slate-600 h-18">
                            {/* Produk 3-Column Mega Menu */}
                            <div
                                className="h-full flex items-center"
                                onMouseEnter={() => openMenu('produk')}
                                onMouseLeave={scheduleCloseMenu}
                            >
                                <Link
                                    href="/produk"
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition ${
                                        url.startsWith('/produk') || url.startsWith('/fitur') || openDropdown === 'produk'
                                            ? 'bg-[#F4F7FC] text-[#0E3A8F]'
                                            : 'hover:bg-slate-50 hover:text-[#0E3A8F]'
                                    }`}
                                >
                                    <span>Produk</span>
                                    <svg className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'produk' ? 'rotate-180 text-[#0E3A8F]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                    </svg>
                                </Link>

                                {openDropdown === 'produk' && (
                                    <div
                                        onMouseEnter={() => openMenu('produk')}
                                        onMouseLeave={scheduleCloseMenu}
                                        className="absolute inset-x-0 top-full bg-white border-b border-slate-200 shadow-xl z-50"
                                    >
                                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-12 gap-6">
                                            <div className="col-span-3 space-y-2.5">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                                     Absensi &amp; HRIS
                                                </div>
                                                <div className="space-y-1">
                                                    {PRODUCT_FLYOUT.absensi.map((sub) => (
                                                        <Link
                                                            key={sub.href}
                                                            href={sub.href}
                                                            onClick={() => setOpenDropdown(null)}
                                                            className={`block px-2.5 py-1.5 -mx-2.5 rounded-lg text-xs font-medium transition ${
                                                                url === sub.href
                                                                    ? 'bg-[#EEF3FC] text-[#0E3A8F] font-bold'
                                                                    : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0E3A8F]'
                                                            }`}
                                                        >
                                                            {sub.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="col-span-3 space-y-2.5">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                                    Payroll Service
                                                </div>
                                                <div className="space-y-1">
                                                    {PRODUCT_FLYOUT.payroll.map((sub) => (
                                                        <Link
                                                            key={sub.href}
                                                            href={sub.href}
                                                            onClick={() => setOpenDropdown(null)}
                                                            className={`block px-2.5 py-1.5 -mx-2.5 rounded-lg text-xs font-medium transition ${
                                                                url === sub.href
                                                                    ? 'bg-[#EEF3FC] text-[#0E3A8F] font-bold'
                                                                    : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0E3A8F]'
                                                            }`}
                                                        >
                                                            {sub.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="col-span-3 space-y-2.5">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                                    Aplikasi Karyawan (ESS)
                                                </div>
                                                <div className="space-y-1">
                                                    {PRODUCT_FLYOUT.ess.map((sub) => (
                                                        <Link
                                                            key={sub.href}
                                                            href={sub.href}
                                                            onClick={() => setOpenDropdown(null)}
                                                            className={`block px-2.5 py-1.5 -mx-2.5 rounded-lg text-xs font-medium transition ${
                                                                url === sub.href
                                                                    ? 'bg-[#EEF3FC] text-[#0E3A8F] font-bold'
                                                                    : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0E3A8F]'
                                                            }`}
                                                        >
                                                            {sub.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="col-span-3 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] p-5 flex flex-col justify-between">
                                                <div>
                                                    <div className="text-xs font-bold text-[#0A1E46]">
                                                        Coba Langsung Selama 14 Hari
                                                    </div>
                                                    <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                                                        Pilih Modul Absensi, Payroll Service, atau keduanya sesuai kebutuhan perusahaan Anda.
                                                    </p>
                                                </div>
                                                <Link
                                                    href="/konsultasi"
                                                    onClick={() => setOpenDropdown(null)}
                                                    className="mt-4 inline-block text-center py-2 px-3 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                                                >
                                                    Konsultasikan Kebutuhan &rarr;
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Solusi Full-Width Mega Menu (Berdasarkan Peran & Skala Bisnis) */}
                            <div
                                className="h-full flex items-center"
                                onMouseEnter={() => openMenu('solusi')}
                                onMouseLeave={scheduleCloseMenu}
                            >
                                <Link
                                    href="/solusi"
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition ${
                                        url.startsWith('/solusi') || openDropdown === 'solusi'
                                            ? 'bg-[#F4F7FC] text-[#0E3A8F]'
                                            : 'hover:bg-slate-50 hover:text-[#0E3A8F]'
                                    }`}
                                >
                                    <span>Solusi</span>
                                    <svg className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'solusi' ? 'rotate-180 text-[#0E3A8F]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                    </svg>
                                </Link>
                                {openDropdown === 'solusi' && (
                                    <div
                                        onMouseEnter={() => openMenu('solusi')}
                                        onMouseLeave={scheduleCloseMenu}
                                        className="absolute inset-x-0 top-full bg-white border-b border-slate-200 shadow-xl z-50"
                                    >
                                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-12 gap-6">
                                            <div className="col-span-4 space-y-2.5">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                                    Berdasarkan Peran Portal
                                                </div>
                                                <div className="grid grid-cols-1 gap-1.5">
                                                    {[
                                                        { href: '/solusi/hr-portal', title: 'HR Portal & Admin SDM', desc: 'Absensi GPS, shift, cuti, KPI, training & dokumen privat' },
                                                        { href: '/solusi/finance-payroll', title: 'Finance Portal & Pajak', desc: 'Audit payroll, BPJS, PPh 21 TER, 1721-A1, pesangon & CSV' },
                                                        { href: '/solusi/manager-cabang', title: 'Manager Portal (Kepala Cabang)', desc: 'Approval cuti, input/ACC lembur, reimbursement & KPI tim' },
                                                        { href: '/solusi/aplikasi-karyawan', title: 'Aplikasi Karyawan (ESS Mobile)', desc: 'Check-in selfie, slip gaji, 1721-A1 & pengajuan mandiri' },
                                                    ].map((item) => (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            onClick={() => setOpenDropdown(null)}
                                                            className="p-2.5 rounded-lg hover:bg-[#F4F7FC] transition block"
                                                        >
                                                            <div className="text-xs font-bold text-[#0A1E46]">{item.title}</div>
                                                            <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="col-span-5 space-y-2.5">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                                    Berdasarkan Industri &amp; Skala Perusahaan
                                                </div>
                                                <div className="grid grid-cols-1 gap-1.5">
                                                    {[
                                                        { href: '/solusi/retail-multi-cabang', title: 'Retail, F&B & Multi-Outlet', desc: 'Radius GPS per outlet, auto-shift & multi-zona waktu (WIB/WITA/WIT)' },
                                                        { href: '/solusi/tim-hybrid-kpi', title: 'Perusahaan Jasa, Klinik & Tim Hybrid', desc: 'Kebijakan WFH, klaim hadir susulan & self-assessment KPI' },
                                                        { href: '/solusi/holding-multi-perusahaan', title: 'Holding & Grup Multi-Perusahaan', desc: 'Workspace Switcher multi-PT, RBAC granular & enkripsi AES-256' },
                                                        { href: '/solusi/kepatuhan-pajak-pesangon', title: 'Kepatuhan Regulasi Pajak & Ketenagakerjaan', desc: 'PPh 21 TER PP 58/2023, Pasal 17 UU HPP, PP 35/2021 & PP 68/2009' },
                                                    ].map((item) => (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            onClick={() => setOpenDropdown(null)}
                                                            className="p-2.5 rounded-lg hover:bg-[#F4F7FC] transition block"
                                                        >
                                                            <div className="text-xs font-bold text-[#0A1E46]">{item.title}</div>
                                                            <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="col-span-3 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] p-5 flex flex-col justify-between">
                                                <div>
                                                    <div className="text-xs font-bold text-[#0A1E46]">
                                                        Sesuaikan dengan Alur Perusahaan Anda
                                                    </div>
                                                    <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                                                        Diskusikan struktur cabang, shift, dan skema payroll perusahaan bersama tim konsultan TepatHR.ID.
                                                    </p>
                                                </div>
                                                <div className="space-y-2 mt-4">
                                                    <Link
                                                        href="/konsultasi"
                                                        onClick={() => setOpenDropdown(null)}
                                                        className="block text-center py-2 px-3 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                                                    >
                                                        Konsultasikan Kebutuhan &rarr;
                                                    </Link>
                                                    <Link
                                                        href="/solusi"
                                                        onClick={() => setOpenDropdown(null)}
                                                        className="block text-center py-2 px-3 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-[#0A1E46] text-xs font-bold transition"
                                                    >
                                                        Lihat Semua Solusi
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Link
                                href="/harga"
                                className={`px-3.5 py-2 rounded-lg transition ${
                                    url.startsWith('/harga') ? 'bg-[#F4F7FC] text-[#0E3A8F]' : 'hover:bg-slate-50 hover:text-[#0E3A8F]'
                                }`}
                            >
                                Layanan &amp; Harga
                            </Link>
                            <Link
                                href="/artikel"
                                className={`px-3.5 py-2 rounded-lg transition ${
                                    url.startsWith('/artikel') ? 'bg-[#F4F7FC] text-[#0E3A8F]' : 'hover:bg-slate-50 hover:text-[#0E3A8F]'
                                }`}
                            >
                                Artikel
                            </Link>
                            <Link
                                href="/#faq"
                                className="px-3.5 py-2 rounded-lg hover:bg-slate-50 hover:text-[#0E3A8F] transition"
                            >
                                FAQ
                            </Link>
                        </nav>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-3">
                        {auth?.user ? (
                            <Link
                                href={dashboardHref}
                                className="px-5 py-2.5 rounded-full bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                            >
                                Buka Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="hidden sm:inline-block px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-[#0E3A8F] transition"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition shadow-xs"
                                >
                                    <span>Coba 14 Hari</span>
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                    </svg>
                                </Link>
                            </>
                        )}

                        <button
                            type="button"
                            onClick={() => setMobileOpen((v) => !v)}
                            aria-label="Toggle Menu"
                            className="lg:hidden p-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                {mobileOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer (Clean Accordion + Sticky Bottom CTA) */}
                {mobileOpen && (
                    <div className="lg:hidden bg-white border-t border-slate-200 shadow-xl flex flex-col max-h-[calc(100dvh-108px)]">
                        <div className="flex-1 overflow-y-auto px-4 py-3 divide-y divide-slate-100 text-sm font-semibold text-[#0A1E46]">
                            <Link
                                href="/"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center justify-between py-3 px-2 rounded-lg hover:bg-[#F4F7FC]"
                            >
                                <span>Beranda</span>
                            </Link>

                            {/* Accordion: Produk */}
                            <div className="py-1">
                                <button
                                    type="button"
                                    onClick={() => setMobileSection(mobileSection === 'produk' ? null : 'produk')}
                                    className="w-full flex items-center justify-between py-2.5 px-2 rounded-lg hover:bg-[#F4F7FC] text-left"
                                >
                                    <span>Produk</span>
                                    <svg
                                        className={`w-4 h-4 text-slate-400 transition-transform ${mobileSection === 'produk' ? 'rotate-180 text-[#0E3A8F]' : ''}`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                    </svg>
                                </button>
                                {mobileSection === 'produk' && (
                                    <div className="mt-1 mb-2 space-y-3 rounded-xl bg-[#F8FAFC] border border-slate-100 p-3">
                                        <div>
                                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0E3A8F] mb-1">Modul Absensi &amp; HRIS</div>
                                            {PRODUCT_FLYOUT.absensi.map((sub) => (
                                                <Link key={sub.href} href={sub.href} onClick={() => setMobileOpen(false)} className="block py-1.5 text-xs font-medium text-slate-600 hover:text-[#0E3A8F]">
                                                    {sub.label}
                                                </Link>
                                            ))}
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0E3A8F] mb-1">Payroll Service</div>
                                            {PRODUCT_FLYOUT.payroll.map((sub) => (
                                                <Link key={sub.href} href={sub.href} onClick={() => setMobileOpen(false)} className="block py-1.5 text-xs font-medium text-slate-600 hover:text-[#0E3A8F]">
                                                    {sub.label}
                                                </Link>
                                            ))}
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0E3A8F] mb-1">Aplikasi Karyawan (ESS)</div>
                                            {PRODUCT_FLYOUT.ess.map((sub) => (
                                                <Link key={sub.href} href={sub.href} onClick={() => setMobileOpen(false)} className="block py-1.5 text-xs font-medium text-slate-600 hover:text-[#0E3A8F]">
                                                    {sub.label}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Accordion: Solusi */}
                            <div className="py-1">
                                <button
                                    type="button"
                                    onClick={() => setMobileSection(mobileSection === 'solusi' ? null : 'solusi')}
                                    className="w-full flex items-center justify-between py-2.5 px-2 rounded-lg hover:bg-[#F4F7FC] text-left"
                                >
                                    <span>Solusi</span>
                                    <svg
                                        className={`w-4 h-4 text-slate-400 transition-transform ${mobileSection === 'solusi' ? 'rotate-180 text-[#0E3A8F]' : ''}`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                    </svg>
                                </button>
                                {mobileSection === 'solusi' && (
                                    <div className="mt-1 mb-2 space-y-1.5 rounded-xl bg-[#F8FAFC] border border-slate-100 p-3 text-xs font-medium text-slate-600">
                                        <Link href="/solusi/hr-admin" onClick={() => setMobileOpen(false)} className="block py-1.5 hover:text-[#0E3A8F]">HR &amp; People Operations</Link>
                                        <Link href="/solusi/finance-payroll" onClick={() => setMobileOpen(false)} className="block py-1.5 hover:text-[#0E3A8F]">Finance Portal &amp; Pajak</Link>
                                        <Link href="/solusi/manager-operasional" onClick={() => setMobileOpen(false)} className="block py-1.5 hover:text-[#0E3A8F]">Manager &amp; Kepala Cabang</Link>
                                        <Link href="/solusi/karyawan-ess" onClick={() => setMobileOpen(false)} className="block py-1.5 hover:text-[#0E3A8F]">Aplikasi Karyawan (ESS)</Link>
                                        <Link href="/solusi" onClick={() => setMobileOpen(false)} className="block pt-2 mt-1 border-t border-slate-200 font-bold text-[#0E3A8F]">
                                            Lihat Semua Solusi &rarr;
                                        </Link>
                                    </div>
                                )}
                            </div>

                            <Link href="/harga" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3 px-2 rounded-lg hover:bg-[#F4F7FC]">
                                <span>Layanan &amp; Harga</span>
                            </Link>
                            <Link href="/artikel" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3 px-2 rounded-lg hover:bg-[#F4F7FC]">
                                <span>Artikel</span>
                            </Link>
                            <Link href="/#faq" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3 px-2 rounded-lg hover:bg-[#F4F7FC]">
                                <span>FAQ</span>
                            </Link>
                        </div>

                        <div className="px-4 py-3.5 border-t border-slate-200 bg-[#F8FAFC] grid grid-cols-2 gap-2.5 shrink-0">
                            {auth?.user ? (
                                <Link
                                    href={dashboardHref}
                                    onClick={() => setMobileOpen(false)}
                                    className="col-span-2 py-2.5 rounded-xl bg-[#0E3A8F] text-white text-center text-xs font-bold"
                                >
                                    Buka Dashboard &rarr;
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileOpen(false)}
                                        className="py-2.5 rounded-xl border border-slate-300 bg-white text-[#0A1E46] text-center text-xs font-bold"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileOpen(false)}
                                        className="py-2.5 rounded-xl bg-[#0E3A8F] text-white text-center text-xs font-bold"
                                    >
                                        Coba 14 Hari &rarr;
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Page Body */}
            <main className={`flex-1 ${announcement?.slug ? 'pt-[104px]' : 'pt-18'}`}>{children}</main>

            {/* Corporate Navy Footer */}
            <footer className="bg-[#0A1E46] text-slate-300 ">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-xs">
                    {/* Brand & Compliance */}
                    <div className="sm:col-span-2 lg:col-span-4 space-y-4">
                        <Link href="/" className="inline-block">
                            <img
                                src="/assets/logo/logo.png"
                                alt="TepatHR.ID"
                                loading="lazy"
                                decoding="async"
                                className="h-9 w-auto object-contain brightness-0 invert -ml-1"
                            />
                        </Link>
                        <p className="text-slate-300/90 max-w-sm leading-relaxed">
                            Platform HRIS &amp; Payroll Service terintegrasi untuk perusahaan Indonesia. Kelola absensi GPS &amp; selfie, shift, cuti, hingga penggajian PPh 21 TER dalam satu sistem aman.
                        </p>
                        <div className="text-xs text-slate-300">
                            Email:{' '}
                            <a
                                href="mailto:andretriramadana@tepathr.id"
                                className="font-semibold text-white hover:underline"
                            >
                                andretriramadana@tepathr.id
                            </a>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                            <span className="px-2.5 py-1 rounded bg-white/10 border border-white/10 text-[10px] font-semibold text-white">
                                PPh 21 TER PP 58/2023
                            </span>
                            <span className="px-2.5 py-1 rounded bg-white/10 border border-white/10 text-[10px] font-semibold text-white">
                                Enkripsi AES-256
                            </span>
                            <span className="px-2.5 py-1 rounded bg-white/10 border border-white/10 text-[10px] font-semibold text-white">
                                Multi-Cabang
                            </span>
                        </div>
                    </div>

                    {/* Produk & Modul */}
                    <div className="lg:col-span-2 space-y-3">
                        <div className="font-bold text-white uppercase tracking-wider text-[11px]">Produk</div>
                        <ul className="space-y-2.5 text-slate-300">
                            <li><Link href="/produk#absensi" className="hover:text-white transition">Modul Absensi &amp; HRIS</Link></li>
                            <li><Link href="/produk#payroll" className="hover:text-white transition">Payroll Service</Link></li>
                            <li><Link href="/produk#ess" className="hover:text-white transition">Aplikasi Karyawan (ESS)</Link></li>
                            <li><Link href="/harga" className="hover:text-white transition">Harga &amp; Layanan</Link></li>
                        </ul>
                    </div>

                    {/* Fitur Utama */}
                    <div className="lg:col-span-3 space-y-3">
                        <div className="font-bold text-white uppercase tracking-wider text-[11px]">Fitur Utama</div>
                        <ul className="space-y-2.5 text-slate-300">
                            <li><Link href="/fitur/absensi-gps-selfie" className="hover:text-white transition">Absensi GPS &amp; Kamera Selfie</Link></li>
                            <li><Link href="/fitur/shift-jadwal-kerja" className="hover:text-white transition">Shift &amp; Jadwal Kerja</Link></li>
                            <li><Link href="/fitur/pph21-ter-slip-gaji" className="hover:text-white transition">PPh 21 TER &amp; Slip Gaji PDF</Link></li>
                            <li><Link href="/fitur/verifikasi-finance-csv" className="hover:text-white transition">Verifikasi Finance &amp; Ekspor CSV</Link></li>
                            <li><Link href="/fitur/ess-absen-mobile" className="hover:text-white transition">Check-In Mandiri Karyawan</Link></li>
                        </ul>
                    </div>

                    {/* Download App */}
                    <div className="lg:col-span-3 space-y-3">
                        <div className="font-bold text-white uppercase tracking-wider text-[11px]">Download Now</div>
                        <p className="text-slate-300/90 leading-relaxed">
                            Unduh aplikasi karyawan TepatHR.ID untuk absensi GPS selfie, slip gaji, dan pengajuan mandiri.
                        </p>
                        <div className="pt-1 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                            <a
                                href="/produk#ess"
                                className="inline-flex items-center gap-3 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white transition"
                            >
                                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
                                </svg>
                                <div className="leading-tight text-left">
                                    <div className="text-[9px] uppercase tracking-wider text-slate-300">Get it on</div>
                                    <div className="text-xs font-bold text-white">Google Play</div>
                                </div>
                            </a>
                            <a
                                href="/produk#ess"
                                className="inline-flex items-center gap-3 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white transition"
                            >
                                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                                </svg>
                                <div className="leading-tight text-left">
                                    <div className="text-[9px] uppercase tracking-wider text-slate-300">Download on the</div>
                                    <div className="text-xs font-bold text-white">App Store</div>
                                </div>
                            </a>
                        </div>
                        <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
                            <Link href="/solusi-hris" className="hover:text-white">Panduan HRIS</Link>
                            <Link href="/artikel" className="hover:text-white">Artikel</Link>
                            <Link href="/solusi" className="hover:text-white">Solusi Industri</Link>
                            <Link href="/konsultasi" className="hover:text-white">Konsultasi</Link>
                            <Link href="/#faq" className="hover:text-white">FAQ</Link>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10 bg-[#071636]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
                        <span>&copy; 2026 TepatHR.ID — Smart HR Solution for Your Business.</span>
                        <span>HRIS, Absensi GPS &amp; Payroll Service Indonesia</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
