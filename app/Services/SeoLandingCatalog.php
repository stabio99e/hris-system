<?php

namespace App\Services;

class SeoLandingCatalog
{
    public function all(): array
    {
        return [
            [
                'slug' => 'aplikasi-absensi-gps-selfie',
                'focus_keyword' => 'absensi gps',
                'keywords' => 'absensi gps, absensi geotagging, aplikasi absensi online gps, absensi selfie anti fake gps, aplikasi absensi karyawan',
                'meta_title' => 'Aplikasi Absensi GPS & Geotagging Akurat Anti Fake GPS — TepatHR.ID',
                'meta_description' => 'Aplikasi absensi GPS dan geotagging TepatHR.ID dengan verifikasi selfie, radius geofencing multi-cabang, deteksi fake GPS, dan rekap kehadiran real-time.',
                'hero_badge' => 'ABSENSI GPS & GEOTAGGING',
                'h1' => 'Aplikasi Absensi GPS & Geotagging Akurat untuk Tim Kantor hingga Lapangan',
                'subtitle' => 'Catat kehadiran karyawan secara real-time dengan validasi koordinat GPS (geotagging), radius geofencing per cabang, dan foto selfie tanpa mesin fingerprint fisik.',
                'highlights' => [
                    ['label' => 'Validasi Lokasi', 'value' => 'Geofencing Radius Kustom (m)'],
                    ['label' => 'Anti Kecurangan', 'value' => 'Deteksi Fake GPS & Mock Location'],
                    ['label' => 'Sinkronisasi', 'value' => 'Terhubung Langsung ke Shift & Payroll'],
                ],
                'sections' => [
                    [
                        'h2' => 'Mengapa Perusahaan Beralih ke Absensi GPS & Geotagging?',
                        'body' => 'Mesin fingerprint konvensional sering mengalami kendala antrean panjang, perangkat rusak, atau sulit diterapkan bagi tim lapangan dan cabang yang tersebar. Dengan aplikasi absensi GPS berbasis geotagging, setiap check-in dan check-out mencatat titik koordinat aktual beserta foto selfie langsung dari smartphone karyawan.',
                        'bullets' => [
                            'Penentuan titik koordinat kantor langsung lewat peta interaktif dengan radius fleksibel (misalnya 50 m hingga 1.000 m).',
                            'Dukungan mode WFO (wajib di dalam radius kantor) dan WFH/Dinas Luar (dengan pencatatan geotagging lokasi aktual).',
                            'Data kehadiran langsung masuk ke rekap HR tanpa perlu tarik file CSV dari mesin absen.',
                        ],
                    ],
                    [
                        'h2' => 'Keamanan Check-In: Anti Fake GPS & Validasi Selfie',
                        'body' => 'TepatHR.ID memverifikasi keaslian lokasi perangkat saat karyawan melakukan absensi. Jika koordinat berada di luar radius cabang yang ditentukan dan karyawan tidak dalam mode WFH, sistem otomatis menolak check-in serta menampilkan jarak aktual dari titik kantor.',
                        'bullets' => [
                            'Menolak lokasi di luar radius geofencing secara otomatis.',
                            'Menyimpan bukti foto selfie terenkripsi di CDN privat perusahaan.',
                            'Mendukung multi-cabang dengan aturan jam kerja dan toleransi keterlambatan berbeda di tiap lokasi.',
                        ],
                    ],
                ],
                'faqs' => [
                    [
                        'q' => 'Apa perbedaan absensi GPS biasa dan absensi geotagging?',
                        'a' => 'Absensi GPS memvalidasi apakah karyawan berada di dalam radius titik kantor (geofencing), sedangkan geotagging menyimpan koordinat lintang-bujur aktual beserta waktu dan foto selfie sebagai bukti kunjungan atau kehadiran.',
                    ],
                    [
                        'q' => 'Apakah absensi ditolak jika karyawan berada di luar radius kantor?',
                        'a' => 'Ya. Untuk absensi WFO reguler, sistem menolak check-in jika jarak karyawan melebihi radius cabang yang ditetapkan HR, kecuali karyawan memilih mode WFH/Tugas Luar yang diizinkan.',
                    ],
                    [
                        'q' => 'Apakah data absensi GPS langsung terhubung ke perhitungan gaji?',
                        'a' => 'Ya. Keterlambatan, jam kerja, lembur, dan hari hadir otomatis ditarik ke modul Payroll Service untuk menghitung komponen gaji maupun premi kehadiran.',
                    ],
                ],
                'related_slugs' => ['aplikasi-data-pegawai-hris', 'aplikasi-jadwal-shift-lembur', 'aplikasi-payroll-pph-21-ter'],
            ],
            [
                'slug' => 'aplikasi-data-pegawai-hris',
                'focus_keyword' => 'aplikasi data pegawai',
                'keywords' => 'aplikasi data pegawai, sistem informasi kepegawaian, database karyawan cloud, manajemen data karyawan perusahaan',
                'meta_title' => 'Aplikasi Data Pegawai & Database Karyawan Cloud Terpusat — TepatHR.ID',
                'meta_description' => 'Kelola profil lengkap karyawan, struktur organisasi, riwayat kontrak, BPJS, NPWP/PTKP, hingga onboarding kandidat dalam satu aplikasi data pegawai berbasis cloud.',
                'hero_badge' => 'DATABASE KARYAWAN & HRIS',
                'h1' => 'Aplikasi Data Pegawai Cloud yang Rapi, Aman & Siap Audit',
                'subtitle' => 'Tinggalkan spreadsheet yang terpisah-pisah. Simpan seluruh data pegawai, struktur jabatan, kontrak kerja, dokumen pribadi, hingga status PTKP dalam satu sistem terpusat.',
                'highlights' => [
                    ['label' => 'Migrasi Cepat', 'value' => 'Import Massal Excel / CSV'],
                    ['label' => 'Keamanan Data', 'value' => 'Enkripsi AES-256 & Isolasi Tenant'],
                    ['label' => 'Struktur Organisasi', 'value' => 'Multi-Cabang & Hierarki Manager'],
                ],
                'sections' => [
                    [
                        'h2' => 'Satu Sumber Kebenaran untuk Seluruh Data Kepegawaian',
                        'body' => 'Mengelola data puluhan hingga ribuan pegawai di banyak file Excel rentan duplikasi, salah ketik NPWP, hingga keterlambatan perpanjangan kontrak. Aplikasi data pegawai TepatHR.ID menyatukan biodata, NIK, penempatan cabang, atasan langsung, status PTKP, hingga rekening bank payroll dalam satu profil terstruktur.',
                        'bullets' => [
                            'Import data pegawai massal menggunakan template Excel/CSV lengkap dengan kolom jabatan dan manager.',
                            'Pengelolaan struktur departemen, jabatan, dan relasi atasan langsung untuk alur persetujuan cuti/reimburse.',
                            'Penyimpanan berkas karyawan (KTP, NPWP, kontrak PKWT/PKWTT) terenkripsi dengan akses berbasis role.',
                        ],
                    ],
                    [
                        'h2' => 'Terhubung Otomatis dari Rekrutmen ke Database Pegawai',
                        'body' => 'Kandidat yang diterima melalui Portal Karir perusahaan cukup mengisi formulir onboarding mandiri. Tim HR tinggal meninjau dan memigrasikan data kandidat langsung menjadi data pegawai aktif tanpa input ulang.',
                        'bullets' => [
                            'Tautan onboarding privat yang otomatis nonaktif setelah data dimigrasikan.',
                            'Pemberian akun login aplikasi mobile ESS untuk karyawan dalam satu klik.',
                            'Audit log mencatat setiap perubahan data penting oleh tim HR.',
                        ],
                    ],
                ],
                'faqs' => [
                    [
                        'q' => 'Apakah bisa memindahkan data pegawai dari Excel ke TepatHR.ID?',
                        'a' => 'Bisa. Tersedia fitur import massal Excel/CSV untuk data karyawan, cabang, departemen, jabatan, dan atasan langsung.',
                    ],
                    [
                        'q' => 'Bagaimana keamanan dokumen pribadi karyawan di TepatHR.ID?',
                        'a' => 'Seluruh berkas privat disimpan dengan enkripsi dan URL bertanda tangan sementara (signed URL), serta terisolasi per perusahaan/workspace.',
                    ],
                    [
                        'q' => 'Apakah satu akun pemilik bisa mengelola beberapa perusahaan?',
                        'a' => 'Ya. TepatHR.ID mendukung arsitektur multi-workspace sehingga pemilik atau HR holding dapat berpindah antar perusahaan dari satu dashboard.',
                    ],
                ],
                'related_slugs' => ['aplikasi-absensi-gps-selfie', 'sistem-kpi-rekrutmen-karyawan', 'software-hris-terbaik-indonesia'],
            ],
            [
                'slug' => 'aplikasi-payroll-pph-21-ter',
                'focus_keyword' => 'aplikasi payroll pph 21 ter',
                'keywords' => 'aplikasi payroll pph 21 ter, premi kehadiran adalah, hitung pph 21 ter pp 58 2023, slip gaji pdf otomatis, payroll service indonesia',
                'meta_title' => 'Aplikasi Payroll PPh 21 TER, BPJS & Premi Kehadiran Otomatis — TepatHR.ID',
                'meta_description' => 'Hitung gaji bulanan, premi kehadiran, lembur, BPJS Kesehatan & Ketenagakerjaan, serta PPh 21 TER PP 58/2023 & rekonsiliasi Desember secara otomatis.',
                'hero_badge' => 'PAYROLL SERVICE & PAJAK',
                'h1' => 'Aplikasi Payroll Otomatis dengan PPh 21 TER (PP 58/2023), BPJS & Premi Kehadiran',
                'subtitle' => 'Proses penggajian perusahaan lebih cepat dan bebas salah hitung. Terintegrasi langsung dengan data absensi, lembur, tunjangan, premi kehadiran, hingga ekspor CSV bank dan slip gaji PDF.',
                'highlights' => [
                    ['label' => 'Regulasi Pajak', 'value' => 'PPh 21 TER + Rekonsiliasi Desember'],
                    ['label' => 'Komponen Gaji', 'value' => 'Gaji Pokok, Premi Kehadiran, Lembur'],
                    ['label' => 'Pelaporan', 'value' => 'Slip Gaji PDF & Formulir 1721-A1'],
                ],
                'sections' => [
                    [
                        'h2' => 'Memahami Premi Kehadiran dan Komponen Tunjangan di Payroll',
                        'body' => 'Banyak perusahaan di Indonesia menerapkan insentif disiplin seperti premi kehadiran — yaitu tunjangan tambahan yang diberikan kepada karyawan yang memenuhi target kehadiran penuh tanpa terlambat atau mangkir dalam satu periode. Di TepatHR.ID, aturan tunjangan dan potongan berbasis kehadiran terhitung otomatis dari rekap absensi GPS.',
                        'bullets' => [
                            'Perhitungan otomatis tunjangan tetap, tunjangan tidak tetap (premi kehadiran/uang makan), bonus, dan lembur.',
                            'Potongan keterlambatan, izin tidak dibayar, BPJS Kesehatan, serta BPJS Ketenagakerjaan (JHT, JP, JKK, JKM).',
                            'Alur persetujuan Finance sebelum payroll dikunci dan dibagikan ke karyawan.',
                        ],
                    ],
                    [
                        'h2' => 'Kepatuhan Penuh PPh 21 TER (PP 58/2023 & PMK 168/2023)',
                        'body' => 'Untuk masa pajak Januari hingga November, sistem menerapkan Tarif Efektif Rata-Rata (TER) sesuai kategori PTKP (A, B, atau C). Khusus masa pajak Desember, sistem melakukan perhitungan ulang setahun sesuai Pasal 17 UU PPh agar pajak akhir tahun tetap akurat dan siap cetak Formulir 1721-A1.',
                        'bullets' => [
                            'Pemetaan otomatis status PTKP (TK/0, K/0, K/1, K/2, K/3) ke kategori TER.',
                            'Rekonsiliasi tahunan otomatis pada periode Desember.',
                            'Karyawan dapat mengunduh slip gaji PDF langsung dari aplikasi mobile ESS.',
                        ],
                    ],
                ],
                'faqs' => [
                    [
                        'q' => 'Apa itu premi kehadiran dalam komponen payroll?',
                        'a' => 'Premi kehadiran adalah tunjangan atau insentif tambahan yang diberikan perusahaan kepada karyawan yang hadir tepat waktu sesuai jadwal kerja penuh tanpa absen/terlambat. Komponen ini termasuk penghasilan bruto dalam perhitungan PPh 21.',
                    ],
                    [
                        'q' => 'Apakah perhitungan PPh 21 di TepatHR.ID sudah mengikuti PP 58/2023?',
                        'a' => 'Ya. Sistem menggunakan skema TER untuk Januari–November dan rekonsiliasi tarif progresif Pasal 17 untuk periode Desember sesuai PMK 168/2023.',
                    ],
                    [
                        'q' => 'Apakah bisa memilih modul Payroll Service saja tanpa modul lainnya?',
                        'a' => 'Bisa. Anda dapat memilih paket Modul Absensi & HRIS, Payroll Service, atau Full Service sesuai kebutuhan perusahaan.',
                    ],
                ],
                'related_slugs' => ['aplikasi-absensi-gps-selfie', 'aplikasi-jadwal-shift-lembur', 'aplikasi-data-pegawai-hris'],
            ],
            [
                'slug' => 'sistem-kpi-rekrutmen-karyawan',
                'focus_keyword' => 'kpi rekrutmen',
                'keywords' => 'kpi rekrutmen, sistem penilaian kpi karyawan, portal karir perusahaan, aplikasi ats rekrutmen, onboarding karyawan',
                'meta_title' => 'Sistem KPI Rekrutmen, Penilaian Kinerja & Portal Karir — TepatHR.ID',
                'meta_description' => 'Kelola KPI rekrutmen, evaluasi kinerja karyawan, hingga portal karir publik dengan subdomain perusahaan dan onboarding kandidat otomatis di TepatHR.ID.',
                'hero_badge' => 'KPI, KINERJA & REKRUTMEN',
                'h1' => 'Sistem KPI Rekrutmen, Evaluasi Kinerja & Portal Karir Perusahaan',
                'subtitle' => 'Ukur efektivitas proses rekrutmen dan pencapaian target tim secara objektif, lengkap dengan portal karir ber-subdomain khusus untuk menarik talenta terbaik.',
                'highlights' => [
                    ['label' => 'Portal Karir', 'value' => 'Subdomain Perusahaan & 3 Template'],
                    ['label' => 'KPI & Evaluasi', 'value' => 'Bobot Indikator & Skor Otomatis'],
                    ['label' => 'Onboarding', 'value' => 'Link Pengisian Data Kandidat Hired'],
                ],
                'sections' => [
                    [
                        'h2' => 'Mengukur KPI Rekrutmen dan Performa Tim Secara Terstruktur',
                        'body' => 'KPI rekrutmen membantu tim HR memantau kecepatan pengisian posisi (time-to-hire), kualitas kandidat yang lolos masa percobaan, hingga rasio pelamar per lowongan. Setelah kandidat bergabung, seluruh target KPI bulanan maupun kuartalan karyawan dipantau di modul Performance yang sama.',
                        'bullets' => [
                            'Pelacakan status kandidat dari Applied, Screening, Interview, Offering, hingga Hired.',
                            'Penetapan indikator KPI per karyawan atau divisi dengan bobot penilaian yang fleksibel.',
                            'Rekap skor evaluasi kinerja yang dapat ditinjau oleh Manager dan HR.',
                        ],
                    ],
                    [
                        'h2' => 'Portal Karir Perusahaan dengan Subdomain Sendiri',
                        'body' => 'Setiap perusahaan di TepatHR.ID mendapatkan portal karir publik (misalnya namaperusahaan.tepathr.id) yang sudah dioptimasi SEO untuk mesin pencari, lengkap dengan kustomisasi logo, warna brand, dan deskripsi lowongan.',
                        'bullets' => [
                            'Tiga pilihan template portal karir siap pakai (Classic, Modern Job Board, Minimalist).',
                            'Optimasi meta tag dan JobPosting schema agar lowongan mudah ditemukan di Google.',
                            'Kandidat berstatus Hired langsung menerima tautan onboarding untuk melengkapi data karyawan.',
                        ],
                    ],
                ],
                'faqs' => [
                    [
                        'q' => 'Apa saja contoh KPI rekrutmen yang bisa dipantau tim HR?',
                        'a' => 'Contoh KPI rekrutmen antara lain Time to Fill (waktu pengisian posisi), jumlah pelamar berkualitas per posisi, tingkat kelulusan interview, dan retensi karyawan baru selama masa probation.',
                    ],
                    [
                        'q' => 'Apakah perusahaan mendapatkan halaman karir publik sendiri?',
                        'a' => 'Ya. HR dapat mengaktifkan Portal Karir Perusahaan dengan subdomain khusus (namaperusahaan.tepathr.id) langsung dari menu Pengaturan Sistem.',
                    ],
                ],
                'related_slugs' => ['aplikasi-data-pegawai-hris', 'software-hris-terbaik-indonesia', 'aplikasi-absensi-gps-selfie'],
            ],
            [
                'slug' => 'aplikasi-jadwal-shift-lembur',
                'focus_keyword' => 'aplikasi jadwal shift',
                'keywords' => 'aplikasi jadwal shift, manajemen shift kerja karyawan, perhitungan lembur otomatis, aplikasi cuti izin online',
                'meta_title' => 'Aplikasi Jadwal Shift Kerja, Lembur & Cuti Karyawan Multi-Cabang — TepatHR.ID',
                'meta_description' => 'Atur jadwal shift kerja harian/mingguan, pengajuan cuti & izin berjenjang, serta perhitungan lembur otomatis terhubung ke absensi dan payroll di TepatHR.ID.',
                'hero_badge' => 'SHIFT, LEMBUR & CUTI',
                'h1' => 'Aplikasi Jadwal Shift Kerja, Lembur & Cuti Karyawan yang Fleksibel',
                'subtitle' => 'Kelola pola shift pagi, siang, malam, hingga jadwal rotasi cabang dalam tampilan kalender mingguan yang jelas—terhubung langsung ke aturan absensi dan persetujuan atasan.',
                'highlights' => [
                    ['label' => 'Jadwal Shift', 'value' => 'Tampilan Tabel Harian & Mingguan'],
                    ['label' => 'Persetujuan', 'value' => 'Cuti, Izin & Lembur via Mobile/Web'],
                    ['label' => 'Leave Policy', 'value' => 'Kuota Cuti Tahunan & Custom'],
                ],
                'sections' => [
                    [
                        'h2' => 'Pengaturan Shift Multi-Cabang Tanpa Bentrok Jadwal',
                        'body' => 'Bisnis retail, F&B, klinik, maupun operasional 24 jam membutuhkan penjadwalan shift yang cepat diperbarui. HR atau Manager dapat menetapkan template shift per karyawan atau per cabang dengan aturan jam masuk, jam pulang, dan batas toleransi keterlambatan.',
                        'bullets' => [
                            'Pembuatan template shift fleksibel termasuk shift lintas hari (malam).',
                            'Tampilan jadwal mingguan per tanggal dan hari agar mudah dipantau HR maupun karyawan.',
                            'Karyawan melihat jadwal shift aktifnya langsung di aplikasi mobile.',
                        ],
                    ],
                    [
                        'h2' => 'Cuti, Izin & Lembur Terotomasi dengan Kebijakan Perusahaan',
                        'body' => 'Pengajuan cuti dan izin oleh karyawan otomatis memotong saldo kuota cuti setelah disetujui Manager dan HR, sementara catatan lembur tervalidasi langsung masuk ke perhitungan payroll.',
                        'bullets' => [
                            'Konfigurasi kebijakan cuti (tahunan, sakit, izin khusus) sesuai peraturan perusahaan.',
                            'Alur persetujuan berjenjang dari Manager ke HR dengan notifikasi real-time.',
                            'Laporan riwayat absen, keterlambatan, dan saldo cuti dapat diekspor kapan saja.',
                        ],
                    ],
                ],
                'faqs' => [
                    [
                        'q' => 'Apakah sistem mendukung jadwal shift berbeda di setiap cabang?',
                        'a' => 'Ya. Setiap cabang dapat memiliki jadwal shift, jam kerja, dan radius absensi GPS masing-masing.',
                    ],
                    [
                        'q' => 'Bagaimana alur pengajuan cuti oleh karyawan?',
                        'a' => 'Karyawan mengajukan cuti lewat aplikasi mobile ESS, Manager melakukan persetujuan dari Portal Manager, dan saldo cuti terpotong otomatis.',
                    ],
                ],
                'related_slugs' => ['aplikasi-absensi-gps-selfie', 'aplikasi-payroll-pph-21-ter', 'software-hris-terbaik-indonesia'],
            ],
            [
                'slug' => 'software-hris-terbaik-indonesia',
                'focus_keyword' => 'software hris indonesia',
                'keywords' => 'software hris indonesia, aplikasi hris terbaik, sistem hr cloud multi cabang, software hrd umkm dan enterprise',
                'meta_title' => 'Software HRIS Indonesia Terintegrasi: Absensi, HR & Payroll — TepatHR.ID',
                'meta_description' => 'TepatHR.ID adalah software HRIS Indonesia berbasis cloud untuk absensi GPS selfie, manajemen pegawai, shift, KPI, rekrutmen, hingga payroll PPh 21 TER.',
                'hero_badge' => 'PLATFORM HRIS INDONESIA',
                'h1' => 'Software HRIS Indonesia All-in-One untuk Bisnis Berkembang hingga Enterprise',
                'subtitle' => 'Satukan seluruh operasional HR—dari absensi GPS mobile, database pegawai, penjadwalan shift, KPI, rekrutmen, hingga payroll PPh 21 TER—dalam satu platform cloud yang cepat dan aman.',
                'highlights' => [
                    ['label' => 'Multi-Tenant', 'value' => 'Multi-Workspace & Multi-Cabang'],
                    ['label' => 'Aplikasi Mobile', 'value' => 'ESS Karyawan Android'],
                    ['label' => 'Uji Coba', 'value' => 'Coba Langsung 14 Hari'],
                ],
                'sections' => [
                    [
                        'h2' => 'Dirancang Khusus untuk Regulasi Ketenagakerjaan & Pajak Indonesia',
                        'body' => 'Berbeda dengan software HR luar negeri yang sulit disesuaikan dengan aturan lokal, TepatHR.ID dibangun mengikuti standar ketenagakerjaan Indonesia: mulai dari perhitungan BPJS Kesehatan & Ketenagakerjaan, skema PPh 21 TER PP 58/2023, Formulir 1721-A1, hingga manajemen PKWT/PKWTT.',
                        'bullets' => [
                            'Portal khusus sesuai peran: Portal HR, Portal Manager, Portal Finance, dan Aplikasi Karyawan (ESS).',
                            'Fleksibel memilih modul: Absensi & HRIS saja, Payroll Service saja, atau Full Service.',
                            'Skema harga transparan menyesuaikan jumlah karyawan aktif dan kebutuhan perusahaan.',
                        ],
                    ],
                    [
                        'h2' => 'Mulai dalam Hitungan Menit Tanpa Instalasi Server Rumit',
                        'body' => 'Daftar akun perusahaan Anda, impor data pegawai dari Excel/CSV, atur koordinat kantor di peta, dan tim Anda sudah bisa langsung melakukan absensi melalui aplikasi mobile.',
                        'bullets' => [
                            'Uji coba penuh selama 14 hari untuk mencoba seluruh fitur.',
                            'Dukungan tim onboarding dan konsultasi implementasi.',
                            'Keamanan data berstandar enkripsi AES-256 dengan backup terjadwal.',
                        ],
                    ],
                ],
                'faqs' => [
                    [
                        'q' => 'Berapa lama masa uji coba TepatHR.ID?',
                        'a' => 'Anda dapat mencoba platform TepatHR.ID secara langsung selama 14 hari penuh sebelum memutuskan paket langganan yang sesuai.',
                    ],
                    [
                        'q' => 'Apakah cocok untuk perusahaan dengan banyak cabang?',
                        'a' => 'Sangat cocok. TepatHR.ID mendukung banyak cabang (dengan radius GPS masing-masing) maupun banyak perusahaan/workspace dalam satu akun owner.',
                    ],
                ],
                'related_slugs' => ['aplikasi-absensi-gps-selfie', 'aplikasi-data-pegawai-hris', 'aplikasi-payroll-pph-21-ter'],
            ],
        ];
    }

    public function findBySlug(string $slug): ?array
    {
        foreach ($this->all() as $item) {
            if ($item['slug'] === $slug) {
                return $item;
            }
        }

        return null;
    }

    public function relatedFor(array $slugs): array
    {
        $map = [];
        foreach ($this->all() as $item) {
            $map[$item['slug']] = $item;
        }

        $out = [];
        foreach ($slugs as $s) {
            if (isset($map[$s])) {
                $out[] = [
                    'slug' => $map[$s]['slug'],
                    'h1' => $map[$s]['h1'],
                    'hero_badge' => $map[$s]['hero_badge'],
                    'subtitle' => $map[$s]['subtitle'],
                ];
            }
        }

        return $out;
    }
}
