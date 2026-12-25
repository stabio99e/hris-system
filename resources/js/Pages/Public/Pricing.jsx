import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

const MODULES = [
    {
        id: 'attendance',
        tag: 'MODUL 01',
        title: 'Modul Absensi & Core HRIS',
        audience: 'Untuk tim HR & Operasional Multi-Cabang',
        summary:
            'Tertibkan kehadiran kantor maupun lapangan dengan validasi GPS geofencing, kamera selfie langsung, auto-generate jadwal shift, cuti, dan evaluasi KPI.',
        ctaLabel: null,
        ctaHref: null,
        consultHref: '/konsultasi?plan=attendance',
        featured: false,
        highlights: [
            'Absensi GPS Geofencing & Kamera Selfie Anti-Fake GPS',
            'Auto-Generate Jadwal Shift & Multi-Zona Waktu (WIB/WITA/WIT)',
            'Manajemen Cuti, Izin, Saldo Tahunan & Approval Berjenjang',
            'Database Karyawan, Struktur Organisasi & Dokumen Privat',
            'KPI, Training Management & Recruitment Pipeline',
            'Aplikasi Karyawan Mandiri (ESS) di Android & Web',
        ],
    },
    {
        id: 'payroll',
        tag: 'MODUL 02',
        title: 'Payroll Service',
        audience: 'Untuk tim HR, Payroll & Finance',
        summary:
            'Otomatiskan hitung gaji bulanan, upah lembur, THR/bonus, hingga pesangon sesuai regulasi Indonesia lengkap dengan Formulir 1721-A1 dan pelaporan pajak.',
        ctaLabel: null,
        ctaHref: null,
        consultHref: '/konsultasi?plan=payroll',
        featured: false,
        highlights: [
            'Payroll & BPJS Otomatis (Kesehatan, JHT, JKK, JKM, JP)',
            'Upah Lembur Otomatis (1.5x/2x), THR Proporsional & Bonus',
            'PPh 21 TER (PP 58/2023), Pasal 17 UU HPP & Formulir 1721-A1',
            'Hitung Pesangon (PP 35/2021) & Slip Pesangon PDF',
            'Verifikasi Berlapis HR → Finance, Reimbursement & Expense',
            'Ekspor Pelaporan PPh 21, BPJS & Bulk Transfer Payroll (CSV)',
        ],
    },
    {
        id: 'full_service',
        tag: 'PAKET TERINTEGRASI',
        title: 'Full Service (Absensi + Payroll)',
        audience: 'Solusi End-to-End HRIS & Payroll Perusahaan',
        summary:
            'Gabungkan seluruh fitur Modul Absensi & Core HRIS dengan Payroll Service dalam satu alur data otomatis dari check-in harian hingga pencairan gaji.',
        ctaLabel: 'Coba Full Service 14 Hari',
        ctaHref: '/register?plan=full_service',
        consultHref: '/konsultasi?plan=full_service',
        featured: true,
        highlights: [
            'Semua fitur Modul Absensi & Core HRIS + Payroll Service',
            'Kehadiran, keterlambatan & lembur disetujui langsung masuk slip gaji',
            'Uang makan otomatis mengikuti jumlah hari hadir aktual',
            'Slip gaji, slip pesangon & Formulir 1721-A1 PDF di aplikasi mobile',
            'Multi-Company & Multi-Branch Isolation dengan enkripsi AES-256',
            'Pendampingan implementasi & skema penawaran khusus skala tim',
        ],
    },
];

const COMPARISON_ROWS = [
    { feature: 'Absensi GPS Geofencing & Kamera Selfie', attendance: true, payroll: false, full: true },
    { feature: 'Auto-Generate Shift, Cuti & KPI Karyawan', attendance: true, payroll: false, full: true },
    { feature: 'Payroll & BPJS Kesehatan / TK Otomatis', attendance: false, payroll: true, full: true },
    { feature: 'Upah Lembur Otomatis (1.5x/2x) & THR/Bonus', attendance: 'Input Lembur', payroll: true, full: true },
    { feature: 'PPh 21 TER, Pesangon & Formulir 1721-A1 PDF', attendance: false, payroll: true, full: true },
    { feature: 'Ekspor CSV Pelaporan PPh 21, BPJS & Transfer Gaji', attendance: false, payroll: true, full: true },
    { feature: 'Sinkronisasi Otomatis Kehadiran → Uang Makan & Gaji', attendance: false, payroll: false, full: true },
];

export default function Pricing() {
    const [selectedTab, setSelectedTab] = useState('all');

    const visibleModules =
        selectedTab === 'all'
            ? MODULES
            : MODULES.filter((m) => m.id === selectedTab);

    return (
        <PublicLayout>
            <Head>
                <title>Layanan &amp; Skema Modular — TepatHR.ID</title>
                <meta
                    head-key="description"
                    name="description"
                    content="Pilih layanan TepatHR.ID sesuai kebutuhan: Modul Absensi & Core HRIS, Payroll Service, atau Full Service. Uji coba gratis 14 hari dan konsultasikan penawaran khusus sesuai jumlah pegawai."
                />
            </Head>

            {/* Asymmetric Split Header */}
            <section className="bg-[#F8FAFC] border-b border-slate-200/80 py-12 sm:py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-7">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DCE5F5] text-xs font-bold text-[#0E3A8F] mb-4">
                                Skema Modular Fleksibel Sesuai Skala Bisnis
                            </span>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A1E46] tracking-tight leading-tight">
                                Pilih Modul yang Dibutuhkan, Tanpa Membayar Fitur yang Tidak Terpakai
                            </h1>
                            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                                TepatHR.ID menyediakan dua layanan utama — <strong className="text-[#0A1E46]">Modul Absensi &amp; HRIS</strong> dan <strong className="text-[#0A1E46]">Payroll Service</strong> — yang dapat digunakan terpisah maupun digabung dalam <strong className="text-[#0A1E46]">Full Service</strong> dengan penawaran khusus berdasarkan jumlah pegawai.
                            </p>
                            <div className="mt-6 flex flex-wrap gap-3">
                                <Link
                                    href="/register"
                                    className="px-5 py-3 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                                >
                                    Coba Langsung 14 Hari
                                </Link>
                                <Link
                                    href="/konsultasi"
                                    className="px-5 py-3 rounded-lg bg-white border border-[#0E3A8F] text-[#0E3A8F] hover:bg-[#EEF3FC] text-xs font-extrabold uppercase tracking-wider transition"
                                >
                                    Konsultasikan Kebutuhan
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="bg-white rounded-2xl border border-[#DCE5F5] p-6 space-y-4">
                                <div className="text-xs font-bold uppercase tracking-wider text-[#0E3A8F]">
                                    Alur Aktivasi &amp; Penawaran
                                </div>
                                {[
                                    { num: '01', title: 'Konsultasi & Pemilihan Modul', desc: 'Diskusikan kebutuhan absensi, payroll, dan jumlah karyawan aktif perusahaan Anda.' },
                                    { num: '02', title: 'Uji Coba Workspace 14 Hari', desc: 'Tim HR, Manager, Finance, dan karyawan dapat langsung menguji sistem tanpa komitmen awal.' },
                                    { num: '03', title: 'Penawaran Khusus Perusahaan', desc: 'Harga disesuaikan dengan modul yang dipilih dan skala jumlah pegawai.' },
                                ].map((step) => (
                                    <div key={step.num} className="flex items-start gap-3.5">
                                        <span className="w-7 h-7 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] text-xs font-extrabold flex items-center justify-center shrink-0">
                                            {step.num}
                                        </span>
                                        <div>
                                            <div className="text-sm font-bold text-[#0A1E46]">{step.title}</div>
                                            <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{step.desc}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Interactive Filter + 3-Column Modular Cards */}
            <section className="py-12 sm:py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46]">
                                Pilihan Layanan TepatHR.ID
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                Filter tampilan layanan atau bandingkan seluruh fitur di bawah.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { id: 'all', label: 'Semua Layanan' },
                                { id: 'attendance', label: 'Modul Absensi' },
                                { id: 'payroll', label: 'Payroll Service' },
                                { id: 'full_service', label: 'Full Service' },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setSelectedTab(tab.id)}
                                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                                        selectedTab === tab.id
                                            ? 'bg-[#0E3A8F] text-white'
                                            : 'bg-[#F8FAFC] border border-slate-200 text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={`grid grid-cols-1 ${visibleModules.length === 1 ? 'max-w-xl mx-auto' : 'lg:grid-cols-3'} gap-6`}>
                        {visibleModules.map((mod) => (
                            <div
                                key={mod.id}
                                className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between bg-white ${
                                    mod.featured
                                        ? 'border-2 border-[#0E3A8F] shadow-sm'
                                        : 'border border-slate-200'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                                            mod.featured
                                                ? 'bg-[#0E3A8F] text-white'
                                                : 'bg-[#EEF3FC] text-[#0E3A8F]'
                                        }`}>
                                            {mod.tag}
                                        </span>
                                        {mod.featured && (
                                            <span className="text-[11px] font-bold text-[#0E3A8F]">
                                                Rekomendasi Utama
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-extrabold text-[#0A1E46]">
                                        {mod.title}
                                    </h3>
                                    <p className="text-xs font-semibold text-[#0E3A8F] mt-1">
                                        {mod.audience}
                                    </p>
                                    <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
                                        {mod.summary}
                                    </p>

                                    <div className="mt-5 pt-5 border-t border-slate-100 space-y-2.5">
                                        {mod.highlights.map((item) => (
                                            <div key={item} className="flex items-start gap-2.5 text-xs text-slate-700">
                                                <svg className="w-4 h-4 text-[#0E3A8F] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                </svg>
                                                <span className="leading-snug">{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-7 pt-5 border-t border-slate-100 space-y-2.5">
                                    {mod.ctaLabel && mod.ctaHref && (
                                        <Link
                                            href={mod.ctaHref}
                                            className="block w-full text-center px-4 py-2.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                                        >
                                            {mod.ctaLabel}
                                        </Link>
                                    )}
                                    <Link
                                        href={mod.consultHref}
                                        className={`block w-full text-center px-4 py-2.5 rounded-lg text-xs font-bold transition ${
                                            mod.featured
                                                ? 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                                                : 'bg-[#0A1E46] hover:bg-[#0E3A8F] text-white font-extrabold uppercase tracking-wider'
                                        }`}
                                    >
                                        Konsultasi Penawaran
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Feature Matrix Table */}
                    <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200">
                            <h3 className="text-base font-extrabold text-[#0A1E46]">
                                Matriks Perbandingan Kemampuan Layanan
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-3.5 font-bold">Kemampuan Platform</th>
                                        <th className="px-4 py-3.5 text-center font-bold">Modul Absensi</th>
                                        <th className="px-4 py-3.5 text-center font-bold">Payroll Service</th>
                                        <th className="px-4 py-3.5 text-center font-bold text-[#0E3A8F]">Full Service</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {COMPARISON_ROWS.map((row) => (
                                        <tr key={row.feature} className="hover:bg-slate-50/70">
                                            <td className="px-6 py-3.5 font-medium text-slate-800">{row.feature}</td>
                                            {[row.attendance, row.payroll, row.full].map((val, idx) => (
                                                <td key={idx} className="px-4 py-3.5 text-center">
                                                    {val === true ? (
                                                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#EEF3FC] text-[#0E3A8F] font-bold">✓</span>
                                                    ) : val === false ? (
                                                        <span className="text-slate-300">—</span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-semibold">{val}</span>
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Bottom CTA Banner */}
                    <div className="rounded-2xl border border-[#DCE5F5] bg-[#F8FAFC] p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="max-w-2xl">
                            <span className="inline-block px-2.5 py-0.5 rounded bg-[#0E3A8F] text-white text-[10px] font-bold uppercase tracking-wider mb-2.5">
                                Uji Coba Full Service 14 Hari
                            </span>
                            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46]">
                                Siap Mencoba Ekosistem Lengkap TepatHR.ID Selama 14 Hari?
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                                Aktifkan uji coba Full Service untuk mencoba seluruh alur Absensi GPS, Shift, Cuti, Payroll, Lembur, THR, Pesangon, hingga Formulir 1721-A1, atau jadwalkan konsultasi untuk penawaran khusus per modul.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <Link
                                href="/register?plan=full_service"
                                className="px-5 py-3 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Coba Langsung Selama 14 Hari
                            </Link>
                            <Link
                                href="/konsultasi"
                                className="px-5 py-3 rounded-lg bg-white border border-[#0E3A8F] text-[#0E3A8F] hover:bg-[#EEF3FC] text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Konsultasikan Kebutuhan
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
