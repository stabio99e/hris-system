import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

const SOLUTIONS = [
    {
        id: 'operasional',
        tag: 'Retail, F&B & Outlet',
        title: 'Perusahaan Multi-Cabang & Operasional Shift',
        desc: 'Pantau kehadiran ratusan staf di puluhan outlet berbeda dengan koordinat GPS masing-masing cabang, auto-generate jadwal shift, serta validasi kamera selfie anti titip absen.',
        module: 'Rekomendasi: Modul Absensi / Full Service',
        points: [
            'Pengaturan koordinat GPS, radius meter & zona waktu (WIB/WITA/WIT) per cabang',
            'Auto-schedule shift mingguan & bulanan dalam 1 klik',
            'Manager cabang hanya melihat data tim di cabangnya sendiri',
        ],
    },
    {
        id: 'hr',
        tag: 'Jasa, Klinik & Teknologi',
        title: 'Tim Hybrid, Lapangan & Manajemen KPI',
        desc: 'Kelola karyawan kantor dan tim lapangan secara fleksibel dengan kebijakan WFH terukur, klaim hadir susulan untuk acara/training eksternal, serta penilaian KPI berkala.',
        module: 'Rekomendasi: Full Service',
        points: [
            'Kebijakan WFH & klaim hadir training susulan dengan bukti foto',
            'Self-assessment KPI & review performa oleh Manager',
            'Pengajuan surat keterangan kerja & arsip dokumen privat',
        ],
    },
    {
        id: 'finance',
        tag: 'Tim HR & Finance',
        title: 'Otomasi Payroll, PPh 21 TER & Transfer Massal',
        desc: 'Hilangkan salah hitung rumus Excel bulanan. Pisahkan tugas HR yang menjalankan payroll dengan tim Finance yang melakukan audit, approval, hingga pencairan gaji massal.',
        module: 'Rekomendasi: Payroll Service / Full Service',
        points: [
            'Hitung otomatis BPJS Kesehatan, JHT, JKK, JKM, JP & PPh 21 TER PP 58/2023',
            'Revisi slip gaji per karyawan & alur kembalikan ke HR jika ada koreksi',
            'Ekspor CSV bulk payroll untuk pencairan gaji massal yang lebih cepat',
        ],
    },
    {
        id: 'holding',
        tag: 'Holding & Grup Usaha',
        title: 'Multi-Perusahaan dalam 1 Ekosistem Aman',
        desc: 'Kelola beberapa entitas PT sekaligus dari satu akun pimpinan atau tim HR pusat dengan isolasi database terpisah, enkripsi AES-256, dan kontrol penyimpanan privat.',
        module: 'Rekomendasi: Full Service Enterprise',
        points: [
            'Workspace Switcher instan antar PT tanpa logout-login ulang',
            'Custom RBAC (atur izin granular untuk setiap role HR, Manager, Finance)',
            'Penyimpanan dokumen & foto privat ber-Signed URL (non-publik & noindex)',
        ],
    },
];

export default function Solutions() {
    return (
        <PublicLayout>
            <Head>
                <title>Solusi Industri &amp; Skala Bisnis — TepatHR.ID</title>
                <meta
                    head-key="description"
                    name="description"
                    content="Solusi HRIS, absensi multi-cabang, dan payroll service TepatHR.ID untuk bisnis retail, F&B, klinik, perusahaan jasa, hingga grup holding multi-perusahaan."
                />
            </Head>

            <section className="bg-[#F8FAFC] border-b border-slate-200/70 py-14 sm:py-16">
                <div className="max-w-4xl mx-auto text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FC] text-xs font-bold text-[#0E3A8F] mb-3">
                        Solusi Sesuai Kebutuhan Bisnis Anda
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0E3A8F] tracking-tight leading-tight">
                        Dirancang untuk Kompleksitas Operasional Indonesia
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
                        Dari bisnis berkembang 1 cabang hingga grup perusahaan dengan puluhan lokasi kerja, TepatHR.ID menyesuaikan alur kerja HR &amp; Finance Anda.
                    </p>
                </div>
            </section>

            <section className="py-14 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {SOLUTIONS.map((sol) => (
                        <div key={sol.title} id={sol.id} className="scroll-mt-24 bg-white rounded-xl border border-slate-200 p-7 flex flex-col justify-between shadow-xs">
                            <div>
                                <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FC] text-[#0E3A8F] text-[11px] font-bold mb-3">
                                    {sol.tag}
                                </span>
                                <h2 className="text-xl font-extrabold text-[#0A1E46]">{sol.title}</h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">{sol.desc}</p>
                                <ul className="mt-5 space-y-2 text-xs text-slate-700">
                                    {sol.points.map((pt) => (
                                        <li key={pt} className="flex items-start gap-2">
                                            <svg className="w-4 h-4 text-[#0E3A8F] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                            </svg>
                                            <span>{pt}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="mt-6 pt-4 border-t border-[#E8EFFA] flex items-center justify-between gap-3">
                                <span className="text-[11px] font-bold text-[#0E3A8F]">{sol.module}</span>
                                <Link
                                    href="/register"
                                    className="text-xs font-bold text-[#0A1E46] hover:text-[#0E3A8F]"
                                >
                                    Konsultasi &rarr;
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-[#F8FAFC] rounded-xl border border-slate-200 p-8 text-center">
                    <h3 className="text-xl font-extrabold text-[#0A1E46]">
                        Ingin Diskusikan Alur HR &amp; Payroll Perusahaan Anda?
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
                        Jadwalkan sesi demo langsung atau coba workspace TepatHR.ID selama 14 hari sesuai modul kebutuhan tim Anda.
                    </p>
                    <div className="mt-6 flex justify-center gap-3 flex-wrap">
                        <Link
                            href="/register"
                            className="px-6 py-3 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                        >
                            Coba Langsung Selama 14 Hari
                        </Link>
                        <Link
                            href="/harga"
                            className="px-6 py-3 rounded-md border border-[#0E3A8F] bg-white hover:bg-[#EEF3FC] text-[#0E3A8F] text-xs font-bold uppercase tracking-wider transition"
                        >
                            Lihat Perbandingan Layanan
                        </Link>
                    </div>
                </div>
                </div>
            </section>
        </PublicLayout>
    );
}
