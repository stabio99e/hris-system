import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../Components/PublicLayout';

const ROLE_SOLUTIONS = [
    {
        id: 'hr',
        label: 'Manager HR',
        heading: 'Kelola Administrasi SDM, Shift & Absensi Tanpa Repot',
        desc: 'Pantau kehadiran seluruh cabang secara real-time, atur shift kerja otomatis, kelola cuti, dokumen surat, hingga evaluasi KPI karyawan dari satu dashboard.',
        bullets: [
            'Absensi GPS geofencing & kamera selfie langsung dari HP karyawan',
            'Auto-generate jadwal shift & validasi jam masuk sesuai cabang',
            'Database karyawan terenkripsi AES-256 & arsip dokumen privat',
        ],
    },
    {
        id: 'finance',
        label: 'Manager Keuangan',
        heading: 'Audit Payroll, PPh 21 TER & Transfer Massal Lebih Presisi',
        desc: 'Pisahkan peran HR dan Finance dengan alur persetujuan berlapis. Verifikasi slip gaji, kelola reimbursement, dan ekspor file CSV transfer massal perbankan dalam satu klik.',
        bullets: [
            'Perhitungan otomatis BPJS Kesehatan, JHT, JKK, JKM, JP & PPh 21 TER PP 58/2023',
            'Alur kembalikan ke HR jika ada revisi slip gaji sebelum dicairkan',
            'Ekspor file CSV bulk payroll untuk mempercepat pencairan gaji massal',
        ],
    },
    {
        id: 'manager',
        label: 'Manager Operasional',
        heading: 'Pantau Tim Cabang & Setujui Pengajuan Lebih Cepat',
        desc: 'Akses khusus kepala cabang/divisi untuk memantau kehadiran tim langsung, menyetujui cuti, lembur, reimbursement, dan melakukan review KPI anggota tim.',
        bullets: [
            'Isolasi data otomatis — Manager hanya melihat cabang & timnya sendiri',
            'Persetujuan cuti, lembur, dan reimbursement langsung dari portal',
            'Monitoring keterlambatan & kehadiran training tim di lapangan',
        ],
    },
    {
        id: 'exec',
        label: 'Eksekutif & Owner',
        heading: 'Visibilitas Lintas Perusahaan dalam Satu Akun',
        desc: 'Beralih antar beberapa entitas PT dan cabang secara instan tanpa logout. Dapatkan ringkasan biaya payroll, tingkat kehadiran, dan kepatuhan pajak secara transparan.',
        bullets: [
            'Multi-Company & Multi-Branch Workspace Switcher instan',
            'Kontrol hak akses (RBAC) granular untuk setiap jabatan',
            'Penyimpanan dokumen privat ber-Signed URL (non-publik & aman)',
        ],
    },
];

const FAQ_ITEMS = [
    {
        q: 'Apakah memungkinkan jika pindah dari platform HRIS atau Excel ke TepatHR.ID?',
        a: 'Ya. TepatHR.ID menyediakan fitur import massal Excel/CSV untuk database karyawan, cabang, departemen, jabatan, jadwal shift, hingga kebijakan cuti sehingga proses migrasi data dapat selesai dalam hitungan menit.',
    },
    {
        q: 'Apakah perusahaan harus mengambil semua modul sekaligus?',
        a: 'Tidak harus. Anda dapat memilih Modul Absensi & Core HRIS saja, Modul Payroll Service saja, atau Full Service (Absensi + Payroll). Modul dapat ditambah kapan saja seiring pertumbuhan perusahaan Anda.',
    },
    {
        q: 'Apakah perhitungan PPh 21 di TepatHR.ID sudah sesuai aturan TER PP 58/2023?',
        a: 'Ya. Mesin payroll TepatHR.ID menghitung PPh 21 secara otomatis menggunakan skema Tarif Efektif Rata-Rata (TER Kategori A, B, dan C) berdasarkan status PTKP karyawan beserta rincian BPJS Kesehatan dan BPJS Ketenagakerjaan.',
    },
    {
        q: 'Bagaimana proses penentuan harga dan kuota pegawai?',
        a: 'Harga dan kuota karyawan disesuaikan dengan modul yang dipilih serta jumlah pegawai aktif perusahaan Anda melalui sesi konsultasi & demo bersama tim sales kami.',
    },
    {
        q: 'Apakah TepatHR.ID mendukung ekspor file CSV untuk transfer gaji massal?',
        a: 'Ya. Setelah payroll diverifikasi tim Finance, sistem menyediakan tombol ekspor file CSV Payroll sehingga tim Finance tidak perlu menginput rekening dan nominal gaji karyawan satu per satu.',
    },
];

export default function Landing() {
    const [activeRole, setActiveRole] = useState('hr');
    const [openFaq, setOpenFaq] = useState(0);

    const currentRole = ROLE_SOLUTIONS.find((r) => r.id === activeRole) || ROLE_SOLUTIONS[0];

    return (
        <PublicLayout>
            <Head>
                <title>TepatHR.ID — Aplikasi HRIS Terintegrasi untuk Absensi, Payroll &amp; SDM</title>
                <meta
                    head-key="description"
                    name="description"
                    content="Aplikasi HRIS & Payroll Service terintegrasi untuk perusahaan Indonesia. Kelola absensi GPS selfie, shift, cuti, PPh 21 TER PP 58/2023, BPJS, hingga ekspor CSV payroll massal."
                />
            </Head>

            {/* 1. CLEAN WHITE CORPORATE HERO */}
            <section className="bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    <div className="lg:col-span-6 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F7FC] border border-[#DCE5F5] text-xs font-semibold text-[#0E3A8F]">
                            <span>Aplikasi HRIS &amp; Payroll Service Indonesia</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#0E3A8F] leading-[1.16] tracking-tight">
                            Aplikasi HRIS Terintegrasi untuk Administrasi, Absensi, hingga Payroll
                        </h1>

                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                            Satu platform untuk mengelola kehadiran GPS &amp; selfie, jadwal shift, cuti, hingga perhitungan BPJS, PPh 21 TER PP 58/2023, dan ekspor CSV payroll massal.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href="/konsultasi"
                                className="inline-flex items-center justify-center px-6 py-3 rounded-md border border-[#0E3A8F] bg-white hover:bg-[#F4F7FC] text-[#0E3A8F] text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Konsultasikan Kebutuhan Anda Sekarang
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                <span>Coba 14 Hari</span>
                            </Link>
                        </div>

                        <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-4 text-xs">
                            <div>
                                <div className="font-extrabold text-[#0A1E46] text-base">2 Modul</div>
                                <div className="text-slate-500 mt-0.5">Absensi &amp; Payroll</div>
                            </div>
                            <div>
                                <div className="font-extrabold text-[#0A1E46] text-base">PP 58/2023</div>
                                <div className="text-slate-500 mt-0.5">PPh 21 Skema TER</div>
                            </div>
                            <div>
                                <div className="font-extrabold text-[#0A1E46] text-base">AES-256</div>
                                <div className="text-slate-500 mt-0.5">Data Privat Aman</div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Studio 3D HRIS & Payroll Illustration */}
                    <div className="lg:col-span-6 flex items-center justify-center">
                        <div className="relative w-full max-w-xl">
                            <img
                                src="/assets/images/hero-hris-3d.jpg"
                                alt="Ilustrasi 3D Sistem HRIS, Absensi GPS Mobile, Shift Kerja, dan Payroll Otomatis TepatHR.ID"
                                width="1200"
                                height="900"
                                fetchPriority="high"
                                decoding="async"
                                className="w-full h-auto object-contain select-none"
                                style={{
                                    maskImage: 'radial-gradient(ellipse 88% 85% at 50% 50%, black 72%, transparent 100%)',
                                    WebkitMaskImage: 'radial-gradient(ellipse 88% 85% at 50% 50%, black 72%, transparent 100%)',
                                }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. DUA LAYANAN UTAMA (CLEAN WHITE CARDS) */}
            <section className="py-16 sm:py-20 bg-[#F8FAFC] border-b border-slate-200/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E3A8F] tracking-tight">
                            Dua Modul Utama yang Dapat Anda Pilih Sesuai Kebutuhan
                        </h2>
                        <p className="mt-2.5 text-sm text-slate-600">
                            Mulai dari Modul Absensi saja, Payroll Service saja, atau gabungkan keduanya dalam Full Service.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-xl border border-slate-200 p-7 shadow-xs flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-extrabold text-[#0A1E46]">Modul Absensi &amp; Core HRIS</h3>
                                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                                    Solusi lengkap untuk kehadiran karyawan multi-cabang dengan GPS geofencing, kamera selfie langsung, auto-shift, cuti, dokumen surat, KPI, dan training.
                                </p>
                                <ul className="mt-5 space-y-2 text-xs text-slate-700">
                                    <li>&bull; Aplikasi Mobile Karyawan (Android) + Portal HR &amp; Manager</li>
                                    <li>&bull; Validasi radius GPS, zona waktu WIB/WITA/WIT &amp; kamera selfie</li>
                                    <li>&bull; Manajemen shift, cuti, KPI, training &amp; recruitment</li>
                                </ul>
                            </div>
                            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-3">
                                <Link
                                    href="/register?plan=attendance"
                                    className="px-4 py-2.5 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                                >
                                    Coba Modul Absensi
                                </Link>
                                <Link href="/produk#absensi" className="text-xs font-bold text-[#0E3A8F] hover:underline">
                                    Pelajari detail &rarr;
                                </Link>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 p-7 shadow-xs flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-extrabold text-[#0A1E46]">Payroll Service</h3>
                                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                                    Otomasi penggajian bulanan sesuai regulasi Indonesia — mulai dari BPJS, PPh 21 TER PP 58/2023, reimbursement, hingga ekspor CSV transfer gaji massal.
                                </p>
                                <ul className="mt-5 space-y-2 text-xs text-slate-700">
                                    <li>&bull; Portal HR &amp; Portal Finance dengan alur verifikasi berlapis</li>
                                    <li>&bull; Slip gaji PDF instan di aplikasi mobile karyawan</li>
                                    <li>&bull; Ekspor CSV bulk payroll untuk pencairan gaji massal</li>
                                </ul>
                            </div>
                            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-3">
                                <Link
                                    href="/register?plan=payroll"
                                    className="px-4 py-2.5 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                                >
                                    Coba Payroll Service
                                </Link>
                                <Link href="/produk#payroll" className="text-xs font-bold text-[#0E3A8F] hover:underline">
                                    Pelajari detail &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Subtle Full Service Strip */}
                    <div className="mt-6 bg-white rounded-xl border border-[#DCE5F5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-[#0E3A8F]">Full Service</div>
                            <div className="text-base font-extrabold text-[#0A1E46] mt-0.5">
                                Butuh Absensi + Payroll Service sekaligus dalam satu sistem?
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                                Seluruh fitur terbuka penuh dan data kehadiran otomatis terhubung ke perhitungan gaji bulanan.
                            </p>
                        </div>
                        <Link
                            href="/register?plan=full_service"
                            className="px-5 py-2.5 rounded-md border border-[#0E3A8F] text-[#0E3A8F] hover:bg-[#0E3A8F] hover:text-white text-xs font-bold shrink-0 text-center transition"
                        >
                            Booking Demo Full Service
                        </Link>
                    </div>
                </div>
            </section>

            {/* 3. SOLUSI BERDASARKAN PERAN (WHITE CLEAN TABS) */}
            <section className="py-16 sm:py-20 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E3A8F] tracking-tight">
                            Dirancang untuk Setiap Peran di Perusahaan Anda
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Setiap divisi bekerja di portalnya masing-masing dengan hak akses yang rapi dan aman.
                        </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-2 mb-8">
                        {ROLE_SOLUTIONS.map((r) => (
                            <button
                                key={r.id}
                                type="button"
                                onClick={() => setActiveRole(r.id)}
                                className={`px-4 py-2 rounded-md text-xs font-bold transition ${
                                    activeRole === r.id
                                        ? 'bg-[#0E3A8F] text-white'
                                        : 'bg-[#F4F7FC] text-slate-600 hover:text-[#0E3A8F]'
                                }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>

                    <div className="bg-[#F8FAFC] rounded-xl border border-slate-200 p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-7 space-y-4">
                            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46]">
                                {currentRole.heading}
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                {currentRole.desc}
                            </p>
                            <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
                                {currentRole.bullets.map((b) => (
                                    <li key={b} className="flex items-start gap-2.5">
                                        <svg className="w-4 h-4 text-[#0E3A8F] shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                        </svg>
                                        <span>{b}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                            <div className="text-xs font-bold uppercase tracking-wider text-[#0E3A8F]">
                                Implementasi Cepat
                            </div>
                            <div className="text-base font-bold text-[#0A1E46]">
                                Pendampingan langsung dari tim kami saat setup awal
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Tim TepatHR.ID membantu impor data karyawan, pengaturan titik GPS cabang, shift, hingga simulasi payroll bulan pertama.
                            </p>
                            <Link
                                href="/konsultasi"
                                className="inline-block w-full text-center py-2.5 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                            >
                                Konsultasikan Kebutuhan Anda Sekarang
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. FAQ ACCORDION (CLEAN GAJI.ID STYLE) */}
            <section id="faq" className="py-16 sm:py-20 bg-white">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E3A8F] text-center mb-10">
                        Frequently Asked Questions
                    </h2>

                    <div className="divide-y divide-slate-200 border-y border-slate-200">
                        {FAQ_ITEMS.map((item, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div key={item.q}>
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                        className="w-full py-5 flex items-center justify-between gap-4 text-left"
                                    >
                                        <span className="text-sm sm:text-base font-medium text-slate-800">
                                            {item.q}
                                        </span>
                                        <svg
                                            className={`w-4 h-4 text-[#0E3A8F] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth="2.4"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                        </svg>
                                    </button>
                                    {isOpen && (
                                        <div className="pb-5 text-sm text-slate-600 leading-relaxed">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 5. CLEAN LIGHT BOTTOM CTA */}
            <section className="py-16 bg-[#F4F7FC] border-t border-slate-200/70">
                <div className="max-w-3xl mx-auto text-center space-y-4">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1E46] tracking-tight">
                        Mudah Digunakan, Mudah Terhubung &amp; Selalu Hadir untuk Anda
                    </h2>
                    <p className="text-sm text-slate-600">
                        Diskusikan kebutuhan modul dan jumlah karyawan perusahaan Anda bersama tim TepatHR.ID.
                    </p>
                    <div className="pt-2 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/register"
                            className="px-6 py-3 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                        >
                            Coba Langsung Selama 14 Hari
                        </Link>
                        <Link
                            href="/konsultasi"
                            className="px-6 py-3 rounded-md border border-[#0E3A8F] bg-white hover:bg-[#EEF3FC] text-[#0E3A8F] text-xs font-extrabold uppercase tracking-wider transition"
                        >
                            Konsultasikan Kebutuhan Anda Sekarang
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
