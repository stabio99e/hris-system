import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

const ABSENSI_FEATURES = [
    {
        title: 'Absensi GPS & Kamera Selfie',
        desc: 'Validasi radius kantor, titik koordinat tiap cabang, dan kamera selfie langsung dari HP karyawan.',
    },
    {
        title: 'Shift & Jadwal Kerja',
        desc: 'Auto-generate jadwal shift multi-cabang serta penyesuaian zona waktu WIB, WITA, dan WIT.',
    },
    {
        title: 'Cuti, Izin & Leave Policy',
        desc: 'Pengaturan saldo cuti otomatis, pengajuan online dari mobile, dan persetujuan berjenjang.',
    },
    {
        title: 'KPI, Training & Dokumen',
        desc: 'Evaluasi KPI, manajemen pelatihan beserta klaim hadir susulan, serta pengajuan surat karyawan.',
    },
];

const PAYROLL_FEATURES = [
    {
        title: 'Payroll & BPJS Otomatis',
        desc: 'Perhitungan gaji pokok, uang makan berbasis kehadiran, BPJS Kesehatan, JHT, JKK, JKM, dan JP.',
    },
    {
        title: 'PPh 21 Skema TER (PP 58/2023)',
        desc: 'Hitung pajak karyawan otomatis sesuai kategori TER A, B, dan C lengkap dengan slip gaji PDF.',
    },
    {
        title: 'Verifikasi Berlapis Finance',
        desc: 'Alur audit dari HR ke Finance, catatan revisi slip gaji, reimbursement, dan manajemen pengeluaran.',
    },
    {
        title: 'Ekspor CSV Bulk Transfer Payroll',
        desc: 'Unduh file CSV pembayaran gaji massal untuk mempercepat proses pencairan di portal perbankan.',
    },
];

export default function Pricing() {
    const [openAbsensi, setOpenAbsensi] = useState(true);
    const [openPayroll, setOpenPayroll] = useState(true);

    return (
        <PublicLayout>
            <Head>
                <title>Harga &amp; Layanan Solusi HR — TepatHR.ID</title>
                <meta
                    head-key="description"
                    name="description"
                    content="TepatHR.ID menyediakan dua layanan utama: Modul Absensi & Core HRIS serta Payroll Service. Jadwalkan demo dan konsultasikan penawaran khusus sesuai jumlah pegawai."
                />
            </Head>

            {/* Clean White Header (Gaji.id Style) */}
            <section className="bg-[#F8FAFC] border-b border-slate-200/70 py-14 sm:py-16 text-center">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0E3A8F] tracking-tight">
                        Rekan HR Anda Yang Dapat Diandalkan
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                        TepatHR.ID menyediakan dua jenis layanan utama yang dapat Anda pilih terpisah maupun digabung dalam Full Service untuk menunjang pertumbuhan bisnis Anda.
                    </p>
                </div>
            </section>

            {/* 2 Clean White Service Cards Side-by-Side */}
            <section className="py-14 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    {/* Card 1: Aplikasi TepatHR.ID (Absensi & HRIS) */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-7 space-y-5">
                        <div>
                            <h2 className="text-2xl font-extrabold text-[#0E3A8F]">
                                Modul Absensi &amp; HRIS
                            </h2>
                            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                                Solusi HR terpadu yang menghadirkan kemudahan dalam mengelola absensi multi-cabang, shift kerja, cuti, dokumen, dan performa karyawan dari satu platform.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            <Link
                                href="/konsultasi?plan=attendance"
                                className="px-4 py-2.5 rounded-md border border-[#0E3A8F] text-[#0E3A8F] hover:bg-[#F4F7FC] text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Konsultasikan Kebutuhan
                            </Link>
                            <Link
                                href="/register?plan=attendance"
                                className="px-4 py-2.5 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Coba 14 Hari
                            </Link>
                        </div>

                        <div className="border-t border-slate-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setOpenAbsensi((v) => !v)}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-md border border-[#0E3A8F]/30 bg-[#F8FAFC] text-xs font-bold text-[#0E3A8F]"
                            >
                                <span>Anda Akan Mendapatkan...</span>
                                <span>{openAbsensi ? '−' : '+'}</span>
                            </button>

                            {openAbsensi && (
                                <div className="mt-4 space-y-4">
                                    {ABSENSI_FEATURES.map((f) => (
                                        <div key={f.title} className="flex items-start gap-3">
                                            <div className="w-9 h-9 rounded-full bg-[#0E3A8F] text-white flex items-center justify-center shrink-0 mt-0.5">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-[#0A1E46]">{f.title}</div>
                                                <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{f.desc}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Card 2: Payroll Service */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-7 space-y-5">
                        <div>
                            <h2 className="text-2xl font-extrabold text-[#0E3A8F]">
                                Payroll Service
                            </h2>
                            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                                Layanan otomasi penggajian karyawan dari TepatHR.ID untuk tim HR &amp; Finance. Proses hitung gaji, BPJS, PPh 21 TER, hingga transfer bank massal lebih cepat dan akurat.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            <Link
                                href="/konsultasi?plan=payroll"
                                className="px-4 py-2.5 rounded-md border border-[#0E3A8F] text-[#0E3A8F] hover:bg-[#F4F7FC] text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Konsultasikan Kebutuhan
                            </Link>
                            <Link
                                href="/register?plan=payroll"
                                className="px-4 py-2.5 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Coba 14 Hari
                            </Link>
                        </div>

                        <div className="border-t border-slate-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setOpenPayroll((v) => !v)}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-md border border-[#0E3A8F]/30 bg-[#F8FAFC] text-xs font-bold text-[#0E3A8F]"
                            >
                                <span>Anda Akan Mendapatkan...</span>
                                <span>{openPayroll ? '−' : '+'}</span>
                            </button>

                            {openPayroll && (
                                <div className="mt-4 space-y-4">
                                    {PAYROLL_FEATURES.map((f) => (
                                        <div key={f.title} className="flex items-start gap-3">
                                            <div className="w-9 h-9 rounded-full bg-[#0E3A8F] text-white flex items-center justify-center shrink-0 mt-0.5">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-[#0A1E46]">{f.title}</div>
                                                <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{f.desc}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Trial 14 Hari Callout */}
                <div className="rounded-xl border border-[#DCE5F5] bg-[#F8FAFC] p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div>
                        <span className="inline-block px-2.5 py-0.5 rounded bg-[#0E3A8F] text-white text-[10px] font-bold uppercase tracking-wider mb-2">
                            Uji Coba 14 Hari
                        </span>
                        <h3 className="text-lg font-extrabold text-[#0A1E46]">
                            Ingin Mencoba Modul Absensi &amp; Payroll Service Secara Langsung?
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                            Aktifkan workspace perusahaan Anda untuk mencoba langsung selama 14 hari dengan pendampingan tim TepatHR.ID, lalu diskusikan penawaran terbaik sesuai jumlah pegawai Anda.
                        </p>
                    </div>
                    <Link
                        href="/register"
                        className="px-5 py-3 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider shrink-0 text-center transition"
                    >
                        Coba Langsung Selama 14 Hari
                    </Link>
                </div>
                </div>
            </section>
        </PublicLayout>
    );
}
