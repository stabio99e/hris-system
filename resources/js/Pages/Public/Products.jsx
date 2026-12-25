import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function Products({ plans = [] }) {
    return (
        <PublicLayout>
            <Head>
                <title>Produk Absensi HRIS &amp; Payroll Service — TepatHR.ID</title>
                <meta
                    head-key="description"
                    name="description"
                    content="Kenali 2 modul utama TepatHR.ID: Modul Absensi & Core HRIS (GPS, Selfie, Shift, Cuti, KPI, Training) serta Modul Payroll & Finance Service (BPJS, PPh 21 TER, Ekspor CSV Payroll)."
                />
            </Head>

            {/* Clean Light Hero */}
            <section className="bg-[#F8FAFC] border-b border-slate-200/70 py-14 sm:py-16">
                <div className="max-w-4xl mx-auto text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FC] text-xs font-bold text-[#0E3A8F] mb-3">
                        2 Modul Terfokus • 1 Ekosistem Terpadu
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0E3A8F] tracking-tight leading-tight">
                        Pilih Modul yang Tepat, atau Aktifkan Full Service
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
                        TepatHR.ID dirancang modular agar perusahaan Anda hanya memakai dan membayar layanan yang benar-benar dibutuhkan — mulai dari Modul Absensi, Payroll Service, hingga Full Service.
                    </p>
                </div>
            </section>

            {/* 2 Core Modules Deep Dive */}
            <section className="py-14 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Modul 1: Absensi & Core HRIS */}
                    <div id="absensi" className="scroll-mt-24 bg-white rounded-xl border border-slate-200 p-7 flex flex-col justify-between shadow-xs">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3FC] text-[#0E3A8F] text-xs font-bold mb-4">
                                Modul 01 — Absensi &amp; Core HRIS
                            </div>
                            <h2 className="text-2xl font-extrabold text-[#0A1E46]">
                                Modul Absensi &amp; Manajemen SDM
                            </h2>
                            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                                Tertibkan kehadiran karyawan kantor maupun lapangan di seluruh cabang dengan validasi GPS geofencing, kamera selfie langsung, jadwal shift otomatis, dan administrasi SDM lengkap.
                            </p>

                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                                {[
                                    'Absensi GPS Geofencing & Radius Cabang',
                                    'Kamera Selfie Langsung (Android & Web)',
                                    'Shift & Auto-Generate Jadwal Kerja',
                                    'Cuti, Izin & Leave Policy Otomatis',
                                    'Database Karyawan & Struktur Organisasi',
                                    'Dokumen Perusahaan & Pengajuan Surat',
                                    'KPI Cycles, Performance Review & Training',
                                    'Recruitment Pipeline & Portal Manager',
                                ].map((f) => (
                                    <div key={f} className="flex items-start gap-2 p-2.5 rounded-xl bg-[#F8FAFD] border border-[#E8EFFA]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#0E3A8F] mt-1.5 shrink-0" />
                                        <span className="font-medium">{f}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-7 pt-5 border-t border-[#E8EFFA] flex items-center justify-between gap-3">
                            <span className="text-xs text-slate-500">Termasuk Portal HR, Manager &amp; Mobile App</span>
                            <Link
                                href="/konsultasi?plan=attendance"
                                className="text-xs font-bold text-[#0E3A8F] hover:underline shrink-0"
                            >
                                Konsultasikan Modul Ini &rarr;
                            </Link>
                        </div>
                    </div>

                    {/* Modul 2: Payroll & Finance Service */}
                    <div id="payroll" className="scroll-mt-24 bg-white rounded-xl border border-slate-200 p-7 flex flex-col justify-between shadow-xs">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold mb-4">
                                Modul 02 — Payroll &amp; Finance Service
                            </div>
                            <h2 className="text-2xl font-extrabold text-[#0A1E46]">
                                Modul Payroll &amp; Keuangan SDM
                            </h2>
                            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                                Otomatiskan proses hitung gaji bulanan, lembur, THR/bonus, hingga pesangon sesuai regulasi pajak &amp; ketenagakerjaan Indonesia, lengkap dengan Formulir 1721-A1, pelaporan PPh 21 &amp; BPJS, serta ekspor CSV transfer gaji massal.
                            </p>

                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                                {[
                                    'Payroll Otomatis BPJS Kes, JHT, JKK, JKM, JP',
                                    'PPh 21 Skema TER (PP 58/2023) & Pasal 17 UU HPP',
                                    'Upah Lembur Otomatis, THR & Bonus Akhir Tahun',
                                    'Hitung Pesangon (PP 35/2021) & PPh 21 Final',
                                    'Slip Gaji, Slip Pesangon & 1721-A1 PDF di Mobile',
                                    'Ekspor Pelaporan PPh 21, BPJS & Bulk Transfer CSV',
                                    'Verifikasi Berlapis HR → Finance & Revisi Slip',
                                    'Reimbursement, Expense & Enkripsi AES-256',
                                ].map((f) => (
                                    <div key={f} className="flex items-start gap-2 p-2.5 rounded-xl bg-[#F8FAFD] border border-[#E8EFFA]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] mt-1.5 shrink-0" />
                                        <span className="font-medium">{f}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-7 pt-5 border-t border-[#E8EFFA] flex items-center justify-between gap-3">
                            <span className="text-xs text-slate-500">Termasuk Portal HR, Finance &amp; Slip Gaji Mobile</span>
                            <Link
                                href="/konsultasi?plan=payroll"
                                className="text-xs font-bold text-[#0E3A8F] hover:underline shrink-0"
                            >
                                Konsultasikan Modul Ini &rarr;
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Aplikasi Karyawan Mandiri (ESS) Section */}
                <div id="ess" className="scroll-mt-24 bg-[#F8FAFC] border border-[#DCE5F5] rounded-xl p-7 sm:p-9">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="max-w-2xl">
                            <span className="inline-block px-2.5 py-0.5 rounded bg-[#0E3A8F] text-white text-[10px] font-bold uppercase mb-3">
                                Aplikasi Karyawan Mandiri (Employee Self-Service)
                            </span>
                            <h3 className="text-2xl font-extrabold text-[#0A1E46]">
                                Berikan Akses Mandiri untuk Setiap Karyawan Langsung dari HP
                            </h3>
                            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                                Tanpa perlu bolak-balik menghubungi tim HR, karyawan dapat absen GPS &amp; selfie, cek jadwal shift 7 hari, ajukan cuti, klaim reimbursement, minta surat keterangan kerja, hingga unduh slip gaji PDF langsung dari aplikasi mobile TepatHR.ID.
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                            <Link
                                href="/register"
                                className="px-6 py-3 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold text-center uppercase tracking-wider transition"
                            >
                                Coba Langsung Selama 14 Hari
                            </Link>
                            <Link
                                href="/fitur/ess-absen-mobile"
                                className="px-6 py-3 rounded-md border border-[#0E3A8F] bg-white hover:bg-[#EEF3FC] text-[#0E3A8F] text-xs font-bold text-center uppercase tracking-wider transition"
                            >
                                Lihat Fitur Aplikasi
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                        {[
                            { title: 'Check-In GPS & Selfie', href: '/fitur/ess-absen-mobile' },
                            { title: 'Slip Gaji & Cuti Mandiri', href: '/fitur/ess-slip-cuti' },
                            { title: 'Reimbursement & Surat', href: '/fitur/ess-reimbursement-surat' },
                            { title: 'Training, KPI & Notifikasi', href: '/fitur/ess-training-kpi' },
                        ].map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="p-3.5 rounded-lg bg-white border border-slate-200 hover:border-[#0E3A8F] font-bold text-[#0A1E46] flex items-center justify-between transition"
                            >
                                <span>{item.title}</span>
                                <span className="text-[#0E3A8F]">&rarr;</span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Bottom Trial CTA Band */}
                <div className="bg-white border border-slate-200 rounded-xl p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div>
                        <h3 className="text-xl font-extrabold text-[#0A1E46]">
                            Siap Mencoba TepatHR.ID untuk Perusahaan Anda?
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">
                            Aktifkan workspace perusahaan Anda dan coba langsung seluruh alur kerja HR &amp; Payroll selama 14 hari.
                        </p>
                    </div>
                    <Link
                        href="/register"
                        className="px-6 py-3.5 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider text-center shrink-0 transition"
                    >
                        Coba Langsung Selama 14 Hari
                    </Link>
                </div>
                </div>
            </section>
        </PublicLayout>
    );
}
