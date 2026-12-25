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
    const [mobileOpen, setMobileOpen] = useState(false);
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
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-6">
                    {/* Left Cluster: Logo + Navigation Links */}
                    <div className="flex items-center gap-8">
                        <Link href="/" className="inline-flex items-center shrink-0">
                            <img
                                src="/assets/logo/logo.png"
                                alt="TepatHR.ID"
                                width="148"
                                height="45"
                                className="h-9 w-auto object-contain"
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
                                        className="fixed inset-x-0 top-18 bg-white border-b border-slate-200 shadow-xl z-50"
                                    >
                                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-12 gap-6">
                                            <div className="col-span-3 space-y-2.5">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                                    Modul Absensi &amp; HRIS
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

                            {/* Solusi 2x2 Grid Dropdown */}
                            <div
                                className="relative h-full flex items-center"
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
                                        className="absolute left-0 top-full pt-1 z-50"
                                    >
                                        <div className="w-[440px] bg-white border border-slate-200 shadow-xl rounded-xl p-3 grid grid-cols-2 gap-2">
                                            {[
                                                { href: '/solusi#hr', title: 'Manager HR & Admin', desc: 'Absensi GPS, shift & dokumen' },
                                                { href: '/solusi#finance', title: 'Manager Keuangan', desc: 'Payroll, PPh 21 TER & CSV' },
                                                { href: '/solusi#operasional', title: 'Multi-Cabang & Shift', desc: 'Kontrol outlet & tim lapangan' },
                                                { href: '/solusi#holding', title: 'Eksekutif & Holding', desc: 'Multi-PT & RBAC terpusat' },
                                            ].map((item) => (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onClick={() => setOpenDropdown(null)}
                                                    className="p-3 rounded-lg hover:bg-[#F4F7FC] transition block"
                                                >
                                                    <div className="text-xs font-bold text-[#0A1E46]">{item.title}</div>
                                                    <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                                                </Link>
                                            ))}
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

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1 text-sm font-semibold text-slate-700 shadow-lg max-h-[80vh] overflow-y-auto">
                        <Link href="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-[#F4F7FC]">Beranda</Link>
                        <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Modul Absensi &amp; HRIS</div>
                        {PRODUCT_FLYOUT.absensi.map((sub) => (
                            <Link key={sub.href} href={sub.href} onClick={() => setMobileOpen(false)} className="block px-5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0E3A8F]">
                                {sub.label}
                            </Link>
                        ))}
                        <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Payroll Service</div>
                        {PRODUCT_FLYOUT.payroll.map((sub) => (
                            <Link key={sub.href} href={sub.href} onClick={() => setMobileOpen(false)} className="block px-5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0E3A8F]">
                                {sub.label}
                            </Link>
                        ))}
                        <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Aplikasi Karyawan (ESS)</div>
                        {PRODUCT_FLYOUT.ess.map((sub) => (
                            <Link key={sub.href} href={sub.href} onClick={() => setMobileOpen(false)} className="block px-5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0E3A8F]">
                                {sub.label}
                            </Link>
                        ))}
                        <Link href="/solusi" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-[#F4F7FC] mt-1">Solusi</Link>
                        <Link href="/harga" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-[#F4F7FC]">Harga &amp; Layanan</Link>
                        <Link href="/#faq" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-[#F4F7FC]">FAQ</Link>
                        {!auth?.user && (
                            <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                                <Link href="/login" className="py-2.5 rounded-md bg-[#0E3A8F] text-white text-center text-xs font-bold">
                                    Masuk
                                </Link>
                                <Link href="/register" className="py-2.5 rounded-md border border-[#0E3A8F] text-[#0E3A8F] text-center text-xs font-bold">
                                    Jadwalkan Demo
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </header>

            {/* Page Body */}
            <main className="flex-1 pt-18">{children}</main>

            {/* Corporate Navy Footer */}
            <footer className="bg-[#0A1E46] text-slate-300 ">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-xs">
                    {/* Brand & Compliance */}
                    <div className="sm:col-span-2 lg:col-span-4 space-y-4">
                        <Link href="/" className="inline-block">
                            <img
                                src="/assets/logo/logo.png"
                                alt="TepatHR.ID"
                                className="h-9 w-auto object-contain brightness-0 invert"
                            />
                        </Link>
                        <p className="text-slate-300/90 max-w-sm leading-relaxed">
                            Platform HRIS &amp; Payroll Service terintegrasi untuk perusahaan Indonesia. Kelola absensi GPS &amp; selfie, shift, cuti, hingga penggajian PPh 21 TER dalam satu sistem aman.
                        </p>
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

                    {/* Solusi & Akses */}
                    <div className="lg:col-span-3 space-y-3">
                        <div className="font-bold text-white uppercase tracking-wider text-[11px]">Mulai Sekarang</div>
                        <p className="text-slate-300/90 leading-relaxed">
                            Coba langsung seluruh alur kerja TepatHR.ID untuk perusahaan Anda selama 14 hari.
                        </p>
                        <div className="pt-1 flex flex-wrap gap-2">
                            <Link
                                href="/register"
                                className="px-4 py-2 rounded-md bg-white text-[#0A1E46] hover:bg-slate-100 font-extrabold text-[11px] uppercase tracking-wider transition"
                            >
                                Coba 14 Hari
                            </Link>
                            <Link
                                href="/login"
                                className="px-4 py-2 rounded-md border border-white/25 text-white hover:bg-white/10 font-bold text-[11px] uppercase tracking-wider transition"
                            >
                                Masuk Portal
                            </Link>
                        </div>
                        <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
                            <Link href="/solusi" className="hover:text-white">Solusi Industri</Link>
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
