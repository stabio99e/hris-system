<?php

namespace App\Services;

class PublicSolutionCatalog
{
    public static function all(): array
    {
        return [
            'hr-portal' => [
                'slug' => 'hr-portal',
                'category' => 'Peran Portal',
                'title' => 'HR Portal & Admin SDM',
                'headline' => 'Manajemen Kehadiran, Shift, Cuti & Dokumen SDM Terpusat',
                'subtitle' => 'Kelola database karyawan, kontrak, jadwal shift multi-cabang, saldo cuti, pelatihan, KPI, hingga permohonan surat karyawan dari satu portal HR.',
                'seo_description' => 'Portal HR TepatHR.ID untuk mengelola absensi GPS, auto-generate shift, leave policy, KPI, training, recruitment, dan dokumen privat terenkripsi.',
                'recommended_module' => 'Modul Absensi / Full Service',
                'cta_href' => '/register?plan=attendance',
                'challenges' => [
                    'Data karyawan, kontrak, dan riwayat cuti tersebar di banyak file spreadsheet.',
                    'Rekap absensi dan lembur menjelang tutup buku payroll memakan waktu berhari-hari.',
                    'Permintaan surat keterangan kerja dari karyawan menumpuk di chat pribadi HR.',
                ],
                'capabilities' => [
                    ['title' => 'Absensi GPS Geofencing & Kamera Selfie', 'desc' => 'Validasi radius lokasi tiap cabang dengan foto selfie langsung anti-fake GPS.'],
                    ['title' => 'Auto-Generate Shift & Leave Policy', 'desc' => 'Buat jadwal shift massal multi-zona waktu (WIB/WITA/WIT) dan saldo cuti tahunan otomatis.'],
                    ['title' => 'Training, KPI & Recruitment Pipeline', 'desc' => 'Kelola pelatihan, klaim hadir susulan, evaluasi KPI berkala, dan rekrutmen dalam satu alur.'],
                    ['title' => 'Dokumen Privat Non-Publik (Signed URL)', 'desc' => 'Seluruh dokumen SDM disimpan di zona privat dengan enkripsi AES-256 dan noindex.'],
                ],
            ],
            'finance-payroll' => [
                'slug' => 'finance-payroll',
                'category' => 'Peran Portal',
                'title' => 'Finance Portal & Pajak',
                'headline' => 'Otomasi Payroll, Lembur, THR, PPh 21 TER & Transfer Massal',
                'subtitle' => 'Pisahkan peran HR yang menjalankan payroll dengan tim Finance yang melakukan verifikasi, revisi slip gaji, hingga ekspor CSV transfer massal perbankan.',
                'seo_description' => 'Portal Finance TepatHR.ID untuk audit payroll, perhitungan otomatis BPJS, lembur, THR, pesangon, PPh 21 TER, 1721-A1, dan ekspor CSV bulk transfer.',
                'recommended_module' => 'Payroll Service / Full Service',
                'cta_href' => '/register?plan=payroll',
                'challenges' => [
                    'Kesalahan rumus Excel saat menghitung BPJS, lembur, THR, atau PPh 21 TER PP 58/2023.',
                    'Tidak ada pemisahan audit antara tim HR yang menyusun gaji dan Finance yang mencairkan.',
                    'Rekonsiliasi PPh 21 tahunan (1721-A1) dan pelaporan BPJS masih dikerjakan manual.',
                ],
                'capabilities' => [
                    ['title' => 'BPJS, Lembur, THR & Pesangon Otomatis', 'desc' => 'Hitung upah lembur (1.5x/2x), THR proporsional, bonus akhir tahun, dan pesangon PP 35/2021.'],
                    ['title' => 'PPh 21 TER & Formulir 1721-A1 PDF', 'desc' => 'Tarif efektif bulanan PP 58/2023 plus rekonsiliasi Pasal 17 UU HPP di bulan Desember.'],
                    ['title' => 'Verifikasi Berlapis & Catatan Revisi', 'desc' => 'Finance dapat mengembalikan batch draft ke HR beserta catatan revisi per slip gaji.'],
                    ['title' => 'Ekspor CSV Pelaporan & Bulk Transfer', 'desc' => 'Unduh CSV pelaporan PPh 21, BPJS Kesehatan/TK, dan file transfer gaji massal.'],
                ],
            ],
            'manager-cabang' => [
                'slug' => 'manager-cabang',
                'category' => 'Peran Portal',
                'title' => 'Manager Portal (Kepala Cabang)',
                'headline' => 'Kontrol Tim Cabang, Approval Cuti, Lembur & KPI Lebih Cepat',
                'subtitle' => 'Berikan akses khusus kepala cabang atau kepala divisi untuk memantau kehadiran tim secara langsung tanpa mencampuri data cabang lain.',
                'seo_description' => 'Portal Manager TepatHR.ID untuk kepala cabang dan kepala divisi: pantau kehadiran tim, input & ACC lembur, cuti, reimbursement, dan review KPI.',
                'recommended_module' => 'Modul Absensi / Full Service',
                'cta_href' => '/register?plan=attendance',
                'challenges' => [
                    'Kepala cabang tidak punya visibilitas langsung siapa saja staf yang terlambat atau izin hari ini.',
                    'Pengajuan lembur dan cuti lewat chat tidak tercatat rapi ke sistem penggajian.',
                    'Risiko kebocoran data jika Manager cabang bisa melihat data gaji atau cabang lain.',
                ],
                'capabilities' => [
                    ['title' => 'Isolasi Data Otomatis per Cabang/Tim', 'desc' => 'Manager hanya melihat daftar dan kehadiran karyawan yang berada di bawah cakupannya.'],
                    ['title' => 'Input & Persetujuan Lembur Terintegrasi', 'desc' => 'Lembur yang disetujui Manager otomatis masuk ke perhitungan gaji karyawan di Payroll.'],
                    ['title' => 'Approval Cuti & Reimbursement Cepat', 'desc' => 'Setujui atau tolak pengajuan cuti dan klaim struk dengan riwayat jejak audit jelas.'],
                    ['title' => 'Penilaian Performa & KPI Tim', 'desc' => 'Tinjau self-assessment karyawan dan berikan evaluasi KPI setiap periode.'],
                ],
            ],
            'aplikasi-karyawan' => [
                'slug' => 'aplikasi-karyawan',
                'category' => 'Peran Portal',
                'title' => 'Aplikasi Karyawan (ESS Mobile)',
                'headline' => 'Layanan Mandiri Karyawan di Android & Web dalam Satu Aplikasi',
                'subtitle' => 'Kurangi pertanyaan berulang ke tim HR. Karyawan dapat absen, cek shift, ajukan cuti, klaim reimbursement, hingga unduh slip gaji dan 1721-A1 dari HP.',
                'seo_description' => 'Aplikasi mobile Employee Self-Service (ESS) TepatHR.ID: absensi GPS selfie, jadwal shift, cuti, reimbursement, slip gaji PDF, slip pesangon, dan 1721-A1.',
                'recommended_module' => 'Full Service / Semua Modul',
                'cta_href' => '/register',
                'challenges' => [
                    'Karyawan terus-menerus menanyakan sisa cuti, jadwal shift, dan status klaim ke HR.',
                    'Distribusi slip gaji dan bukti potong 1721-A1 manual memakan waktu dan rawan salah kirim.',
                    'Karyawan lapangan kesulitan melakukan absensi dan klaim struk operasional.',
                ],
                'capabilities' => [
                    ['title' => 'Check-In GPS & Kamera Selfie Langsung', 'desc' => 'Absensi cepat dari HP dengan verifikasi lokasi dan foto langsung.'],
                    ['title' => 'Unduh Slip Gaji, Pesangon & 1721-A1 PDF', 'desc' => 'Dokumen gaji bulanan, pesangon, dan bukti potong pajak tahunan tersedia di aplikasi.'],
                    ['title' => 'Cuti, Reimbursement & Pengajuan Surat', 'desc' => 'Ajukan cuti, unggah struk klaim, dan minta surat keterangan kerja tanpa tatap muka.'],
                    ['title' => 'Notifikasi Real-Time & Multi-Bahasa', 'desc' => 'Dukungan Bahasa Indonesia & Inggris serta pengingat status approval secara langsung.'],
                ],
            ],
            'retail-multi-cabang' => [
                'slug' => 'retail-multi-cabang',
                'category' => 'Industri & Skala',
                'title' => 'Retail, F&B & Multi-Outlet',
                'headline' => 'Solusi Absensi & Shift Terpadu untuk Bisnis Retail, F&B & Banyak Cabang',
                'subtitle' => 'Pantau kehadiran ratusan staf di puluhan outlet berbeda dengan koordinat GPS masing-masing cabang, auto-generate jadwal shift, dan multi-zona waktu.',
                'seo_description' => 'Software HRIS dan absensi GPS untuk bisnis retail, F&B, restoran, dan perusahaan multi-outlet dengan auto-shift dan dukungan WIB, WITA, WIT.',
                'recommended_module' => 'Modul Absensi / Full Service',
                'cta_href' => '/register?plan=attendance',
                'challenges' => [
                    'Sulit memastikan staf outlet benar-benar hadir di lokasi toko saat jam buka.',
                    'Jadwal shift pagi, siang, dan malam di banyak cabang sering bentrok atau telat dibagikan.',
                    'Perbedaan zona waktu antar cabang di Indonesia (WIB, WITA, WIT) bikin rekap jam kerja kacau.',
                ],
                'capabilities' => [
                    ['title' => 'Geo-Radius & Titik GPS per Cabang', 'desc' => 'Atur koordinat dan radius meter unik untuk setiap toko, gudang, atau outlet.'],
                    ['title' => 'Auto-Generate Jadwal Shift Mingguan/Bulanan', 'desc' => 'Susun rotasi shift ratusan karyawan outlet dalam hitungan detik.'],
                    ['title' => 'Sinkronisasi Zona Waktu WIB, WITA & WIT', 'desc' => 'Jam masuk dan pulang tercatat akurat sesuai zona waktu lokasi masing-masing outlet.'],
                    ['title' => 'Rekap Keterlambatan & Kehadiran Instan', 'desc' => 'Tim HR pusat dapat memantau tingkat kedisiplinan seluruh outlet secara real-time.'],
                ],
            ],
            'tim-hybrid-kpi' => [
                'slug' => 'tim-hybrid-kpi',
                'category' => 'Industri & Skala',
                'title' => 'Perusahaan Jasa, Klinik & Tim Hybrid',
                'headline' => 'Kelola Tim Kantor, Lapangan, Pelatihan & KPI Secara Terukur',
                'subtitle' => 'Fleksibel untuk perusahaan jasa, klinik, konsultan, dan tim hybrid dengan kebijakan WFH terukur, klaim hadir susulan, dan evaluasi KPI berkala.',
                'seo_description' => 'Sistem HRIS TepatHR.ID untuk perusahaan jasa, klinik, dan tim hybrid: WFH terukur, training management, klaim hadir susulan, dan KPI.',
                'recommended_module' => 'Full Service',
                'cta_href' => '/register?plan=full_service',
                'challenges' => [
                    'Karyawan yang tugas luar atau mengikuti training sering lupa atau tidak bisa absen di kantor.',
                    'Evaluasi kinerja dan KPI tahunan masih mengandalkan form manual tanpa riwayat.',
                    'Pengelolaan sertifikat pelatihan dan dokumen kerja karyawan tidak terarsip rapi.',
                ],
                'capabilities' => [
                    ['title' => 'Kebijakan WFH & Klaim Hadir Susulan', 'desc' => 'Karyawan dapat mengajukan klaim hadir pelatihan/dinas lengkap dengan bukti foto.'],
                    ['title' => 'Siklus KPI & Self-Assessment Karyawan', 'desc' => 'Tetapkan target KPI, biarkan karyawan mengisi pencapaian, lalu review oleh Manager.'],
                    ['title' => 'Manajemen Training & Sertifikat', 'desc' => 'Publikasikan program pelatihan, catat kehadiran, dan simpan riwayat sertifikasi.'],
                    ['title' => 'Pengajuan Surat & Arsip Privat', 'desc' => 'Proses permohonan surat keterangan kerja atau paklaring secara digital.'],
                ],
            ],
            'holding-multi-perusahaan' => [
                'slug' => 'holding-multi-perusahaan',
                'category' => 'Industri & Skala',
                'title' => 'Holding & Grup Multi-Perusahaan',
                'headline' => 'Kelola Banyak Entitas PT dalam Satu Ekosistem HRIS Terisolasi',
                'subtitle' => 'Satu akun pimpinan atau tim HR pusat dapat berpindah antar entitas PT secara instan dengan isolasi database terpisah, RBAC granular, dan enkripsi AES-256.',
                'seo_description' => 'Platform HRIS & Payroll Enterprise untuk holding dan grup usaha multi-PT: workspace switcher, RBAC granular, enkripsi AES-256, dan private storage.',
                'recommended_module' => 'Full Service Enterprise',
                'cta_href' => '/konsultasi?plan=full_service',
                'challenges' => [
                    'Tim HR atau Finance grup harus login ke banyak akun berbeda untuk mengurus tiap anak usaha.',
                    'Risiko kebocoran data sensitif (NIK, NPWP, gaji) antar entitas perusahaan.',
                    'Kebutuhan kontrol penyimpanan file privat yang aman dan tidak terindeks mesin pencari.',
                ],
                'capabilities' => [
                    ['title' => 'Multi-Company Workspace Switcher', 'desc' => 'Pindah antar entitas PT dan cabang dari satu header tanpa logout-login ulang.'],
                    ['title' => 'Custom RBAC Granular per Role', 'desc' => 'Atur hak akses menu dan aksi secara detail untuk setiap peran di perusahaan.'],
                    ['title' => 'Enkripsi Data Sensitif AES-256', 'desc' => 'NIK, NPWP, nomor BPJS, dan nomor rekening dienkripsi di level database.'],
                    ['title' => 'Multi-Zone Private Storage & Signed URL', 'desc' => 'Dukungan penyimpanan privat lokal maupun object storage S3/R2 dengan akses bertoken.'],
                ],
            ],
            'kepatuhan-pajak-pesangon' => [
                'slug' => 'kepatuhan-pajak-pesangon',
                'category' => 'Industri & Regulasi',
                'title' => 'Kepatuhan Pajak & Ketenagakerjaan',
                'headline' => 'Hitung PPh 21 TER, Pasal 17 (1721-A1) & Pesangon Sesuai Regulasi RI',
                'subtitle' => 'Pastikan seluruh perhitungan pajak penghasilan, iuran BPJS, lembur, dan pesangon perusahaan patuh regulasi perpajakan serta ketenagakerjaan Indonesia.',
                'seo_description' => 'Sistem kepatuhan payroll Indonesia TepatHR.ID: PPh 21 TER PP 58/2023, Pasal 17 UU HPP 1721-A1, Pesangon PP 35/2021, PPh 21 Final PP 68/2009, dan ekspor CSV.',
                'recommended_module' => 'Payroll Service / Full Service',
                'cta_href' => '/register?plan=payroll',
                'challenges' => [
                    'Perubahan aturan PPh 21 TER (PP 58/2023) dan rekonsiliasi Desember Pasal 17 sering membingungkan.',
                    'Perhitungan pesangon (UP, UPMK, UPH) dan PPh 21 Final berjenjang rawan selisih.',
                    'Menyiapkan file pelaporan PPh 21 dan BPJS setiap bulan menyita waktu tim Finance.',
                ],
                'capabilities' => [
                    ['title' => 'PPh 21 TER (PP 58/2023) & Pasal 17 UU HPP', 'desc' => 'Otomatis pakai tarif TER A/B/C setiap bulan dan rekonsiliasi tahunan di bulan Desember.'],
                    ['title' => 'Formulir 1721-A1 PDF Siap Cetak', 'desc' => 'Terbitkan bukti potong tahunan 1721-A1 otomatis untuk HR maupun aplikasi karyawan.'],
                    ['title' => 'Pesangon PP 35/2021 & PPh 21 Final PP 68/2009', 'desc' => 'Hitung UP, UPMK, UPH, dan pajak final pesangon beserta Slip Pesangon PDF resmi.'],
                    ['title' => 'Ekspor Pelaporan PPh 21 & BPJS CSV', 'desc' => 'Hasilkan rekap pelaporan bulanan siap pakai untuk tim pajak dan ketenagakerjaan.'],
                ],
            ],
        ];
    }

    public static function find(string $slug): ?array
    {
        return self::all()[$slug] ?? null;
    }

    public static function slugs(): array
    {
        return array_keys(self::all());
    }
}
