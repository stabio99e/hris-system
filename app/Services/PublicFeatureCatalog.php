<?php

namespace App\Services;

class PublicFeatureCatalog
{
    public static function all(): array
    {
        return [
            'absensi-gps-selfie' => [
                'slug' => 'absensi-gps-selfie',
                'module' => 'attendance',
                'module_label' => 'Absensi & HRIS',
                'title' => 'Absensi GPS & Kamera Selfie',
                'headline' => 'Absensi Karyawan Akurat dengan GPS Geofencing & Kamera Selfie Langsung',
                'subtitle' => 'Cegah titip absen dan pantau kehadiran tim kantor maupun lapangan di seluruh cabang secara real-time langsung dari aplikasi mobile.',
                'seo_description' => 'Fitur absensi GPS geofencing dan kamera selfie langsung TepatHR.ID untuk validasi lokasi cabang, radius meter, zona waktu WIB/WITA/WIT, dan kebijakan WFH.',
                'problems' => [
                    'Sulit memastikan karyawan benar-benar berada di lokasi cabang saat jam masuk.',
                    'Rekap absensi dari banyak cabang masih manual dan rawan selisih jam kerja.',
                    'Perbedaan zona waktu (WIB, WITA, WIT) sering mengacaukan perhitungan keterlambatan.',
                ],
                'capabilities' => [
                    ['title' => 'GPS Geofencing per Cabang', 'desc' => 'Atur titik koordinat latitude, longitude, dan radius meter khusus untuk setiap kantor atau outlet.'],
                    ['title' => 'Kamera Selfie Langsung', 'desc' => 'Karyawan mengambil foto selfie langsung dari kamera depan HP saat check-in dan check-out (bukan galeri lama).'],
                    ['title' => 'Zona Waktu Otomatis (WIB/WITA/WIT)', 'desc' => 'Jam masuk dan keterlambatan otomatis dikonversi sesuai zona waktu cabang tempat karyawan bertugas.'],
                    ['title' => 'Kebijakan WFH & Toleransi Keterlambatan', 'desc' => 'HR dapat mengatur kebijakan WFH, toleransi keterlambatan, dan auto check-out per perusahaan.'],
                    ['title' => 'Monitoring Real-Time HR & Manager', 'desc' => 'Lihat siapa yang hadir, terlambat, atau belum absen secara langsung lengkap dengan bukti foto dan lokasi.'],
                    ['title' => 'Penyimpanan Foto Privat Terenkripsi', 'desc' => 'Semua foto selfie absensi disimpan di private storage ber-Signed URL sehingga tidak dapat diakses publik.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'HR Atur Titik GPS Cabang', 'desc' => 'Masukkan koordinat kantor, radius meter, dan aturan selfie dari menu Attendance Config.'],
                    ['step' => '02', 'title' => 'Karyawan Check-In di Mobile', 'desc' => 'Aplikasi memvalidasi lokasi GPS, jam shift aktif, dan membuka kamera selfie secara otomatis.'],
                    ['step' => '03', 'title' => 'Terekap Otomatis di Portal', 'desc' => 'Data kehadiran langsung tampil di Portal HR & Manager lengkap dengan durasi keterlambatan.'],
                ],
            ],
            'shift-jadwal-kerja' => [
                'slug' => 'shift-jadwal-kerja',
                'module' => 'attendance',
                'module_label' => 'Modul Absensi & HRIS',
                'title' => 'Shift & Jadwal Kerja',
                'headline' => 'Atur Shift & Auto-Generate Jadwal Kerja Multi-Cabang dalam Hitungan Detik',
                'subtitle' => 'Kelola jadwal shift pagi, siang, malam, hingga hari libur secara rapi per cabang tanpa repot menyusun tabel manual setiap bulan.',
                'seo_description' => 'Fitur manajemen shift dan auto-generate jadwal kerja multi-cabang TepatHR.ID dengan validasi jam check-in otomatis.',
                'problems' => [
                    'Menyusun jadwal shift puluhan karyawan tiap bulan memakan waktu berjam-jam.',
                    'Karyawan sering salah jadwal atau check-in di luar jam shift yang ditentukan.',
                    'Shift antar cabang sering tercampur karena tidak ada pemisahan ruang lingkup cabang.',
                ],
                'capabilities' => [
                    ['title' => 'Shift Terpisah per Cabang', 'desc' => 'Setiap cabang memiliki master shift masing-masing sehingga jadwal tidak saling tercampur.'],
                    ['title' => 'Auto-Generate Jadwal Kerja', 'desc' => 'Buat jadwal kerja otomatis untuk periode mingguan atau bulanan dalam satu kali klik.'],
                    ['title' => 'Validasi Jam Check-In Ketat', 'desc' => 'Karyawan hanya dapat melakukan check-in sesuai rentang jam shift yang ditetapkan HR.'],
                    ['title' => 'Import Master Shift Excel/CSV', 'desc' => 'Unggah daftar shift perusahaan secara massal menggunakan template yang sudah disediakan.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Buat Master Shift Cabang', 'desc' => 'Tentukan nama shift, jam mulai, dan jam selesai pada masing-masing cabang.'],
                    ['step' => '02', 'title' => 'Auto-Schedule ke Karyawan', 'desc' => 'Terapkan jadwal kerja ke seluruh tim atau departemen secara otomatis.'],
                    ['step' => '03', 'title' => 'Sinkron ke Aplikasi Mobile', 'desc' => 'Karyawan langsung melihat jadwal kerja 7 hari ke depan di aplikasi mobile.'],
                ],
            ],
            'cuti-leave-policy' => [
                'slug' => 'cuti-leave-policy',
                'module' => 'attendance',
                'module_label' => 'Modul Absensi & HRIS',
                'title' => 'Cuti, Izin & Leave Policy',
                'headline' => 'Kebijakan Cuti Fleksibel dengan Persetujuan Online yang Transparan',
                'subtitle' => 'Atur jenis cuti, kuota tahunan, dan alur persetujuan berjenjang agar saldo cuti setiap karyawan selalu akurat tanpa hitung manual.',
                'seo_description' => 'Sistem pengajuan cuti online, izin, dan leave policy TepatHR.ID dengan saldo cuti otomatis dan approval Manager.',
                'problems' => [
                    'Pengajuan cuti lewat chat atau kertas sering tercecer dan tidak tercatat.',
                    'HR harus menghitung sisa saldo cuti setiap karyawan secara manual di Excel.',
                    'Manager cabang tidak tahu siapa saja anggota timnya yang sedang cuti.',
                ],
                'capabilities' => [
                    ['title' => 'Custom Leave Policy', 'desc' => 'Buat jenis cuti tahunan, cuti sakit, cuti melahirkan, atau izin khusus sesuai peraturan perusahaan.'],
                    ['title' => 'Generate Saldo Cuti Otomatis', 'desc' => 'Distribusikan kuota cuti tahunan ke seluruh karyawan aktif dalam satu klik.'],
                    ['title' => 'Pengajuan & Lampiran di Mobile', 'desc' => 'Karyawan mengajukan cuti/izin beserta surat dokter langsung dari HP dan memantau statusnya.'],
                    ['title' => 'Approval Cepat oleh Manager', 'desc' => 'Manager langsung menerima daftar pengajuan timnya untuk disetujui atau ditolak dengan catatan.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'HR Atur Leave Policy', 'desc' => 'Definisikan jenis cuti dan jatah hari per tahun lalu generate saldo karyawan.'],
                    ['step' => '02', 'title' => 'Karyawan Ajukan dari Mobile', 'desc' => 'Pilih jenis cuti, tanggal, alasan, dan unggah lampiran jika diperlukan.'],
                    ['step' => '03', 'title' => 'Manager Setujui & Saldo Terpotong', 'desc' => 'Begitu disetujui, saldo cuti otomatis berkurang dan kalender kehadiran terupdate.'],
                ],
            ],
            'database-karyawan' => [
                'slug' => 'database-karyawan',
                'module' => 'attendance',
                'module_label' => 'Modul Absensi & HRIS',
                'title' => 'Database Karyawan & Organisasi',
                'headline' => 'Pusat Data Karyawan, Cabang, Departemen & Struktur Organisasi',
                'subtitle' => 'Simpan seluruh profil karyawan, jabatan, atasan langsung, hingga data sensitif secara terpusat dan terenkripsi AES-256.',
                'seo_description' => 'Database karyawan terpusat dengan enkripsi AES-256, import Excel/CSV, multi-cabang, departemen, jabatan, dan hak akses RBAC.',
                'problems' => [
                    'Data karyawan tersebar di banyak file Excel dan sulit diperbarui saat mutasi cabang.',
                    'Data sensitif seperti NIK, NPWP, dan nomor rekening rentan bocor.',
                    'Sulit memetakan struktur atasan langsung (Manager) di perusahaan multi-cabang.',
                ],
                'capabilities' => [
                    ['title' => 'Import Massal Excel/CSV', 'desc' => 'Masukkan ratusan data karyawan, departemen, jabatan, dan cabang sekaligus lewat template CSV.'],
                    ['title' => 'Enkripsi Data Sensitif AES-256', 'desc' => 'NIK KTP, NPWP, BPJS, dan nomor rekening tersimpan dalam bentuk terenkripsi di database.'],
                    ['title' => 'Mutasi Cabang & Pemetaan Manager', 'desc' => 'Pindahkan karyawan antar cabang dan tetapkan atasan langsung dengan rapi.'],
                    ['title' => 'Custom Role & Permissions (RBAC)', 'desc' => 'Atur izin akses spesifik untuk setiap akun HR, Manager, Finance, maupun Employee.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Susun Cabang, Departemen & Jabatan', 'desc' => 'Atur struktur organisasi perusahaan dari menu Organization Structure.'],
                    ['step' => '02', 'title' => 'Input atau Import Data Karyawan', 'desc' => 'Tambahkan karyawan satu per satu atau import massal lewat CSV.'],
                    ['step' => '03', 'title' => 'Aktivasi Akun Mobile & Portal', 'desc' => 'Berikan akses login aplikasi mobile atau portal web sesuai peran masing-masing.'],
                ],
            ],
            'kpi-training-recruitment' => [
                'slug' => 'kpi-training-recruitment',
                'module' => 'attendance',
                'module_label' => 'Modul Absensi & HRIS',
                'title' => 'KPI, Training & Recruitment',
                'headline' => 'Kembangkan Talenta Perusahaan dari Rekrutmen, Pelatihan, hingga Penilaian KPI',
                'subtitle' => 'Kelola lowongan kerja, jadwal training lapangan dengan sinkronisasi absensi otomatis, hingga siklus evaluasi KPI karyawan.',
                'seo_description' => 'Modul KPI Cycles, Performance Review, Training Management dengan klaim hadir susulan, dan Recruitment Pipeline di TepatHR.ID.',
                'problems' => [
                    'Karyawan yang ikut training/acara di luar kantor sering dianggap alpa karena tidak absen di kantor.',
                    'Penilaian KPI berkala sulit dipantau secara objektif antara Manager dan HR.',
                    'Proses rekrutmen kandidat dari banyak posisi tidak terdokumentasi dengan baik.',
                ],
                'capabilities' => [
                    ['title' => 'Training & Klaim Hadir Susulan', 'desc' => 'Karyawan bisa daftar training, check-in di lokasi acara, atau ajukan klaim hadir susulan yang otomatis tersinkron ke absensi harian.'],
                    ['title' => 'Nilai & Sertifikat Training', 'desc' => 'HR dapat mengunggah sertifikat PDF dan nilai peserta yang langsung bisa diunduh karyawan di aplikasi mobile.'],
                    ['title' => 'KPI Cycles & Self-Assessment', 'desc' => 'Tetapkan target KPI per periode, lengkapi self-assessment dari mobile, dan lakukan review oleh Manager.'],
                    ['title' => 'Recruitment Pipeline', 'desc' => 'Kelola lowongan terbuka dan pantau tahapan seleksi pelamar dalam satu papan kerja HR.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'HR Buat Siklus KPI / Program Training', 'desc' => 'Jadwalkan program pelatihan beserta thumbnail atau buka periode KPI baru.'],
                    ['step' => '02', 'title' => 'Partisipasi Langsung dari Mobile', 'desc' => 'Karyawan mendaftar training, mengisi self-assessment KPI, atau mengirim bukti kehadiran acara.'],
                    ['step' => '03', 'title' => 'Review, Sinkron Absensi & Sertifikat', 'desc' => 'HR & Manager meninjau hasil, menyinkronkan absensi, dan menerbitkan sertifikat.'],
                ],
            ],
            'dokumen-karyawan' => [
                'slug' => 'dokumen-karyawan',
                'module' => 'attendance',
                'module_label' => 'Modul Absensi & HRIS',
                'title' => 'Dokumen & Pengajuan Surat',
                'headline' => 'Arsip Dokumen Privat & Pengajuan Surat Keterangan Kerja Online',
                'subtitle' => 'Permudah karyawan mengajukan surat keterangan kerja, kontrak, atau dokumen HR lainnya secara digital dengan penyimpanan privat yang aman.',
                'seo_description' => 'Manajemen dokumen perusahaan, kategori surat, dan pengajuan surat karyawan online dengan penyimpanan privat terenkripsi.',
                'problems' => [
                    'Permintaan surat keterangan kerja (SKK) lewat WhatsApp sering menumpuk dan terlewat.',
                    'Dokumen kontrak dan kebijakan perusahaan tidak tersimpan terpusat dan mudah hilang.',
                    'File sensitif perusahaan rawan terindeks mesin pencari jika ditaruh di folder publik.',
                ],
                'capabilities' => [
                    ['title' => 'Kategori Dokumen Fleksibel', 'desc' => 'Buat kategori dokumen perusahaan seperti Kontrak Kerja, SKK, Surat Tugas, atau SOP Internal.'],
                    ['title' => 'Pengajuan Surat dari Mobile', 'desc' => 'Karyawan memilih jenis surat yang dibutuhkan, mengisi keperluan, dan memantau progresnya.'],
                    ['title' => 'Unggah & Unduh Privat Ber-Signed URL', 'desc' => 'HR mengunggah hasil surat yang langsung dapat diunduh karyawan melalui tautan privat sementara (noindex).'],
                    ['title' => 'Kontrol Akses per Karyawan atau Perusahaan', 'desc' => 'Bedakan dokumen umum untuk seluruh karyawan dengan dokumen rahasia milik individu tertentu.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'HR Buat Kategori Surat', 'desc' => 'Tentukan jenis dokumen apa saja yang boleh diajukan karyawan lewat aplikasi.'],
                    ['step' => '02', 'title' => 'Karyawan Kirim Pengajuan', 'desc' => 'Pengajuan masuk ke antrean Document Management di Portal HR.'],
                    ['step' => '03', 'title' => 'HR Proses & Unggah File', 'desc' => 'Surat jadi otomatis muncul di aplikasi karyawan dan siap diunduh kapan saja.'],
                ],
            ],
            'payroll-bpjs' => [
                'slug' => 'payroll-bpjs',
                'module' => 'payroll',
                'module_label' => 'Payroll Service',
                'title' => 'Payroll & BPJS Otomatis',
                'headline' => 'Hitung Gaji Bulanan, BPJS & Tunjangan Kehadiran Secara Otomatis',
                'subtitle' => 'Pangkas waktu tutup buku payroll dari berhari-hari menjadi hitungan menit dengan perhitungan gaji pokok, tunjangan, dan BPJS yang akurat.',
                'seo_description' => 'Mesin payroll otomatis TepatHR.ID untuk perhitungan gaji pokok, uang makan berbasis kehadiran, BPJS Kesehatan, JHT, JKK, JKM, dan JP.',
                'problems' => [
                    'Menghitung gaji dan iuran BPJS ratusan karyawan di Excel sangat rentan human error.',
                    'Sulit menghubungkan uang makan dan potongan keterlambatan dari data kehadiran.',
                    'Setiap kali ada koreksi gaji, HR harus mengubah banyak rumus di banyak sheet.',
                ],
                'capabilities' => [
                    ['title' => 'BPJS Kesehatan & Ketenagakerjaan Lengkap', 'desc' => 'Menghitung otomatis porsi perusahaan dan karyawan untuk BPJS Kesehatan, JHT, JKK, JKM, dan JP.'],
                    ['title' => 'Lembur Otomatis, THR Proporsional & Bonus', 'desc' => 'Akumulasi lembur disetujui (1.5x/2x), THR Permenaker 6/2016 berdasarkan masa kerja, serta bonus akhir tahun.'],
                    ['title' => 'Pesangon (PP 35/2021) & PPh 21 Final', 'desc' => 'Hitung Uang Pesangon, UPMK, UPH, dan PPh 21 Final (PP 68/2009) lengkap dengan Slip Pesangon PDF.'],
                    ['title' => 'Revisi Slip Gaji & Pelaporan BPJS CSV', 'desc' => 'HR dapat merevisi komponen slip gaji lalu mengunduh laporan iuran BPJS bulanan dalam format CSV.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Konfigurasi Komponen Payroll', 'desc' => 'Atur gaji pokok, tunjangan, dan kepesertaan BPJS masing-masing karyawan.'],
                    ['step' => '02', 'title' => 'Run Payroll Periode Bulanan', 'desc' => 'Sistem menghitung bruto, potongan BPJS, pajak, hingga take-home pay seluruh karyawan.'],
                    ['step' => '03', 'title' => 'Kirim ke Finance untuk Verifikasi', 'desc' => 'Batch payroll diteruskan ke Portal Finance untuk audit sebelum dicairkan.'],
                ],
            ],
            'pph21-ter-slip-gaji' => [
                'slug' => 'pph21-ter-slip-gaji',
                'module' => 'payroll',
                'module_label' => 'Payroll Service',
                'title' => 'PPh 21 TER & Slip Gaji PDF',
                'headline' => 'Perhitungan PPh 21 Skema TER (PP 58/2023) & Slip Gaji PDF Instan',
                'subtitle' => 'Pastikan kepatuhan pajak perusahaan dengan skema Tarif Efektif Rata-Rata (TER) terbaru dan bagikan slip gaji digital langsung ke HP karyawan.',
                'seo_description' => 'Perhitungan pajak PPh 21 TER sesuai PP 58/2023 (Kategori A, B, C) dan distribusi slip gaji PDF otomatis di aplikasi mobile karyawan.',
                'problems' => [
                    'Aturan PPh 21 TER PP 58/2023 dengan banyak lapisan tarif sulit dihitung manual.',
                    'Karyawan sering bertanya rincian potongan pajak dan kategori TER pada slip gajinya.',
                    'Distribusi slip gaji manual via email/WhatsApp satu per satu rawan salah kirim.',
                ],
                'capabilities' => [
                    ['title' => 'Klasifikasi Otomatis TER A, B & C + Pasal 17', 'desc' => 'Menghitung PPh 21 TER bulanan (PP 58/2023) serta rekonsiliasi tahunan Pasal 17 UU HPP di bulan Desember.'],
                    ['title' => 'Formulir 1721-A1 & Slip Pesangon PDF', 'desc' => 'Terbitkan bukti potong tahunan 1721-A1 dan Slip Pesangon PDF yang juga dapat diunduh karyawan dari mobile.'],
                    ['title' => 'Slip Gaji PDF Siap Unduh di Mobile', 'desc' => 'Karyawan langsung dapat melihat dan mengunduh slip gaji, slip pesangon, dan 1721-A1 PDF di aplikasi.'],
                    ['title' => 'Ekspor Pelaporan PPh 21 Bulanan (CSV)', 'desc' => 'Unduh rekap pemotongan PPh 21 bulanan dalam format CSV untuk memudahkan pelaporan pajak perusahaan.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Tetapkan Status PTKP Karyawan', 'desc' => 'Pilih status PTKP pada profil karyawan (TK/0 hingga K/3).'],
                    ['step' => '02', 'title' => 'Hitung Pajak TER Otomatis', 'desc' => 'Saat Run Payroll, tarif efektif PP 58/2023 langsung diterapkan pada penghasilan bruto.'],
                    ['step' => '03', 'title' => 'Terbitkan Slip Gaji Digital', 'desc' => 'Setelah cair, slip gaji PDF otomatis tersedia di aplikasi mobile karyawan.'],
                ],
            ],
            'reimbursement-expense' => [
                'slug' => 'reimbursement-expense',
                'module' => 'payroll',
                'module_label' => 'Payroll Service',
                'title' => 'Reimbursement & Expense',
                'headline' => 'Kelola Klaim Reimbursement & Pengeluaran Operasional Lebih Transparan',
                'subtitle' => 'Karyawan unggah struk langsung dari HP, Manager menyetujui, dan tim Finance memverifikasi serta mencatat pengeluaran perusahaan secara rapi.',
                'seo_description' => 'Sistem pengajuan reimbursement karyawan dengan upload struk, approval Manager, verifikasi Finance, dan pencatatan expense perusahaan.',
                'problems' => [
                    'Struk klaim karyawan sering hilang atau menumpuk di akhir bulan.',
                    'Tidak ada jejak persetujuan yang jelas antara Manager dan tim Finance.',
                    'Pengeluaran operasional per cabang sulit direkonsiliasi dalam laporan keuangan.',
                ],
                'capabilities' => [
                    ['title' => 'Upload Bukti Struk Privat', 'desc' => 'Karyawan mengunggah foto struk atau PDF dari mobile dengan tombol pratinjau langsung bagi approver.'],
                    ['title' => 'Approval Berjenjang Manager → Finance', 'desc' => 'Alur status jelas mulai dari Pending, Disetujui Manager, Diverifikasi Finance, Ditolak, hingga Paid.'],
                    ['title' => 'Kategori Reimbursement & Expense', 'desc' => 'Kelompokkan klaim perjalanan dinas, medis, operasional, hingga biaya kantor per cabang.'],
                    ['title' => 'Laporan & Ekspor Keuangan CSV', 'desc' => 'Rekap pengeluaran dan status pembayaran siap diekspor untuk pembukuan bulanan.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Karyawan Ajukan Klaim + Struk', 'desc' => 'Isi nominal, kategori, dan foto bukti transaksi dari aplikasi mobile.'],
                    ['step' => '02', 'title' => 'Persetujuan Manager & Verifikasi Finance', 'desc' => 'Manager dan Finance meninjau lampiran dan menyetujui atau menolak klaim.'],
                    ['step' => '03', 'title' => 'Pencairan & Pencatatan Expense', 'desc' => 'Finance menandai status Paid dan laporan pengeluaran otomatis terupdate.'],
                ],
            ],
            'verifikasi-finance-csv' => [
                'slug' => 'verifikasi-finance-csv',
                'module' => 'payroll',
                'module_label' => 'Payroll Service',
                'title' => 'Verifikasi Finance & Ekspor CSV',
                'headline' => 'Audit Payroll Berlapis HR → Finance & Ekspor CSV Transfer Gaji Massal',
                'subtitle' => 'Pisahkan peran penyusun gaji (HR) dan verifikator pencairan (Finance) dengan kontrol audit slip gaji, revisi, dan ekspor CSV bulk transfer.',
                'seo_description' => 'Portal Finance terpisah untuk audit payroll, revisi slip gaji, manajemen batch pembayaran, dan ekspor CSV bulk transfer payroll.',
                'problems' => [
                    'Risiko salah transfer gaji karena tidak ada pemisahan tugas antara pembuat dan pemeriksa payroll.',
                    'Tim Finance harus mengetik ulang nomor rekening dan nominal gaji karyawan satu per satu.',
                    'Sulit melacak batch pembayaran mana yang sudah lunas atau masih menunggu revisi HR.',
                ],
                'capabilities' => [
                    ['title' => 'Portal Finance Terpisah', 'desc' => 'Tim Finance memiliki dashboard khusus untuk memverifikasi payroll, reimbursement, dan payment batch.'],
                    ['title' => 'Audit Slip Gaji & Kembalikan ke HR', 'desc' => 'Jika ditemukan selisih, Finance dapat mengembalikan batch ke HR dengan catatan revisi yang jelas.'],
                    ['title' => 'Payment Batch & Tracking Status', 'desc' => 'Kelola status pencairan (Pending, Processing, Paid) per periode dan per cabang.'],
                    ['title' => 'Ekspor CSV Bulk Transfer Payroll', 'desc' => 'Unduh file CSV pembayaran gaji massal untuk mempercepat proses transfer di portal perbankan.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'HR Kirim Draft Payroll', 'desc' => 'HR menyelesaikan perhitungan dan mengirim batch ke antrean Payroll Verification Finance.'],
                    ['step' => '02', 'title' => 'Finance Audit & Approve', 'desc' => 'Finance memeriksa rincian slip gaji, BPJS, dan pajak lalu menyetujui batch pembayaran.'],
                    ['step' => '03', 'title' => 'Ekspor CSV & Tandai Paid', 'desc' => 'Unduh CSV transfer massal dan tandai Paid agar slip gaji otomatis terbuka di HP karyawan.'],
                ],
            ],
            'ess-absen-mobile' => [
                'slug' => 'ess-absen-mobile',
                'module' => 'ess',
                'module_label' => 'Aplikasi Karyawan (ESS)',
                'title' => 'Check-In GPS & Selfie Mobile',
                'headline' => 'Aplikasi Mandiri Karyawan untuk Absen GPS, Kamera Selfie & Cek Jadwal Shift',
                'subtitle' => 'Karyawan dapat check-in/check-out langsung dari HP Android, memantau jadwal kerja 7 hari ke depan, serta melihat riwayat kehadiran pribadi kapan saja.',
                'seo_description' => 'Aplikasi mobile karyawan (ESS) TepatHR.ID untuk absensi GPS geofencing, kamera selfie langsung, jadwal shift 7 hari, dan quick re-login.',
                'problems' => [
                    'Karyawan harus antre di mesin fingerprint kantor atau sering lupa jam shift hariannya.',
                    'Tim lapangan dan cabang kesulitan membuktikan kehadiran di lokasi tugas.',
                    'Karyawan sering bertanya ke HR mengenai rekap jam masuk atau keterlambatannya.',
                ],
                'capabilities' => [
                    ['title' => 'Check-In & Check-Out Mandiri di HP', 'desc' => 'Validasi otomatis titik GPS cabang, radius meter, serta foto selfie langsung dari kamera depan.'],
                    ['title' => 'Jadwal Shift 7 Hari ke Depan', 'desc' => 'Karyawan langsung melihat jadwal shift aktif, jam masuk/pulang, dan hari libur dari beranda aplikasi.'],
                    ['title' => 'Quick Re-Login Ala Aplikasi Banking', 'desc' => 'Setelah logout, profil tetap tersimpan sehingga cukup masukkan kata sandi atau ganti akun dengan mudah.'],
                    ['title' => 'Dukungan Bilingual (Indonesia & English)', 'desc' => 'Karyawan dapat mengganti bahasa aplikasi langsung dari menu pengaturan pribadi.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Login Email Karyawan', 'desc' => 'Masuk menggunakan email kerja dan password yang diberikan tim HR.'],
                    ['step' => '02', 'title' => 'Deteksi GPS & Foto Selfie', 'desc' => 'Aplikasi mengecek koordinat lokasi cabang dan membuka kamera depan secara otomatis.'],
                    ['step' => '03', 'title' => 'Riwayat Kehadiran Real-Time', 'desc' => 'Status hadir, WFH, atau keterlambatan langsung tercatat rapi di riwayat pribadi.'],
                ],
            ],
            'ess-slip-cuti' => [
                'slug' => 'ess-slip-cuti',
                'module' => 'ess',
                'module_label' => 'Aplikasi Karyawan (ESS)',
                'title' => 'Slip Gaji & Pengajuan Cuti Mandiri',
                'headline' => 'Unduh Slip Gaji PDF & Ajukan Cuti Online Tanpa Perlu Menghubungi HR',
                'subtitle' => 'Berikan transparansi penuh kepada karyawan untuk mengecek sisa saldo cuti, mengajukan izin, hingga mengunduh arsip slip gaji bulanan secara mandiri.',
                'seo_description' => 'Fitur mandiri karyawan (ESS) TepatHR.ID untuk cek saldo cuti, pengajuan cuti online, rincian PPh 21 TER, dan unduh slip gaji PDF bulanan.',
                'problems' => [
                    'HR kewalahan melayani permintaan cetak ulang slip gaji karyawan setiap bulan.',
                    'Karyawan tidak tahu sisa cuti tahunannya sebelum mengajukan libur.',
                    'Status persetujuan cuti sering tidak jelas tanpa notifikasi otomatis.',
                ],
                'capabilities' => [
                    ['title' => 'Arsip & Unduh Slip Gaji PDF', 'desc' => 'Filter slip gaji per bulan, lihat rincian tunjangan, BPJS, PPh 21 TER, dan unduh PDF langsung di HP.'],
                    ['title' => 'Cek Sisa Saldo Cuti Real-Time', 'desc' => 'Tampilkan kuota cuti tahunan, jumlah terpakai, dan sisa hari secara transparan.'],
                    ['title' => 'Pengajuan Cuti & Lampiran Surat Dokter', 'desc' => 'Pilih jenis cuti sesuai Leave Policy perusahaan, tentukan tanggal, dan unggah foto lampiran.'],
                    ['title' => 'Tracking Status Persetujuan', 'desc' => 'Pantau status Pending, Disetujui, atau Ditolak beserta catatan atasan secara langsung.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Buka Menu Cuti atau Slip Gaji', 'desc' => 'Akses seluruh data pribadi secara mandiri dari beranda aplikasi mobile.'],
                    ['step' => '02', 'title' => 'Ajukan Cuti / Filter Bulan Gaji', 'desc' => 'Kirim pengajuan cuti online atau pilih periode slip gaji yang ingin diunduh.'],
                    ['step' => '03', 'title' => 'Notifikasi Otomatis di HP', 'desc' => 'Terima pemberitahuan seketika saat cuti disetujui atau gaji periode baru sudah cair.'],
                ],
            ],
            'ess-reimbursement-surat' => [
                'slug' => 'ess-reimbursement-surat',
                'module' => 'ess',
                'module_label' => 'Aplikasi Karyawan (ESS)',
                'title' => 'Klaim Reimbursement & Surat Online',
                'headline' => 'Ajukan Klaim Biaya Operasional & Surat Keterangan Kerja Langsung dari HP',
                'subtitle' => 'Hilangkan formulir kertas dan antrean chat HR. Karyawan cukup unggah foto struk reimbursement atau kirim permintaan surat resmi secara digital.',
                'seo_description' => 'Employee Self-Service TepatHR.ID untuk klaim reimbursement dengan upload foto struk dan pengajuan surat keterangan kerja online.',
                'problems' => [
                    'Karyawan lapangan kesulitan mengumpulkan struk fisik ke kantor pusat.',
                    'Permintaan surat keterangan kerja (SKK) atau surat tugas memakan waktu lama.',
                    'Karyawan tidak tahu apakah klaim reimbursement sudah diverifikasi Finance atau belum.',
                ],
                'capabilities' => [
                    ['title' => 'Upload Foto Struk & PDF Langsung', 'desc' => 'Foto bukti pengeluaran langsung dari HP atau pilih file PDF dengan penyimpanan privat yang aman.'],
                    ['title' => 'Status Klaim Transparan', 'desc' => 'Lacak tahapan klaim mulai dari Pending, Disetujui Manager, Diverifikasi Finance, Ditolak, hingga Paid.'],
                    ['title' => 'Pengajuan Surat Resmi (Document Request)', 'desc' => 'Pilih kategori surat yang disediakan HR (SKK, Surat Tugas, dll.) dan tulis keperluannya.'],
                    ['title' => 'Unduh Dokumen Jadi dari Aplikasi', 'desc' => 'Begitu HR mengunggah surat yang selesai diproses, karyawan langsung bisa mengunduhnya.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Pilih Menu Reimbursement / Dokumen', 'desc' => 'Tentukan kategori klaim atau jenis surat yang dibutuhkan karyawan.'],
                    ['step' => '02', 'title' => 'Unggah Bukti & Kirim', 'desc' => 'Lampirkan foto struk atau keterangan keperluan lalu kirim ke approver.'],
                    ['step' => '03', 'title' => 'Pantau Status & Unduh Hasil', 'desc' => 'Cek progres pencairan klaim atau unduh surat resmi langsung dari HP.'],
                ],
            ],
            'ess-training-kpi' => [
                'slug' => 'ess-training-kpi',
                'module' => 'ess',
                'module_label' => 'Aplikasi Karyawan (ESS)',
                'title' => 'Training, KPI & Notifikasi Mandiri',
                'headline' => 'Daftar Training, Klaim Hadir Susulan & Isi Self-Assessment KPI di Mobile',
                'subtitle' => 'Libatkan karyawan secara aktif dalam pengembangan diri — mulai dari pendaftaran pelatihan, unduh sertifikat, hingga evaluasi pencapaian KPI.',
                'seo_description' => 'Fitur mandiri karyawan (ESS) untuk pendaftaran training, klaim hadir susulan acara luar kantor, unduh sertifikat, self-assessment KPI, dan log notifikasi.',
                'problems' => [
                    'Karyawan yang menghadiri seminar/training luar kantor sering lupa melapor ke HR sehingga absennya kosong.',
                    'Sertifikat dan nilai pelatihan sulit diakses kembali oleh karyawan.',
                    'Karyawan jarang mengetahui pengumuman perusahaan atau pembaruan KPI secara tepat waktu.',
                ],
                'capabilities' => [
                    ['title' => 'Daftar Training & Check-In Acara', 'desc' => 'Lihat katalog training perusahaan, daftar sebagai peserta, dan lakukan check-in kehadiran acara.'],
                    ['title' => 'Klaim Hadir Susulan + Foto Bukti', 'desc' => 'Jika lupa absen kantor karena ikut acara, kirim klaim susulan agar HR dapat menyinkronkannya ke absensi harian.'],
                    ['title' => 'Nilai & Unduh Sertifikat Training', 'desc' => 'Lihat skor evaluasi dan unduh file sertifikat pelatihan langsung dari profil mobile.'],
                    ['title' => 'Self-Assessment KPI & Pusat Notifikasi', 'desc' => 'Isi capaian target KPI mandiri dan pantau seluruh log notifikasi persetujuan di satu tempat.'],
                ],
                'workflow' => [
                    ['step' => '01', 'title' => 'Ikuti Program Training / Periode KPI', 'desc' => 'Buka daftar pelatihan aktif atau siklus KPI yang dibuka oleh tim HR.'],
                    ['step' => '02', 'title' => 'Kirim Bukti Hadir / Self-Assessment', 'desc' => 'Lakukan check-in training, klaim susulan, atau lengkapi penilaian mandiri KPI.'],
                    ['step' => '03', 'title' => 'Akses Sertifikat & Hasil Review', 'desc' => 'Unduh sertifikat pelatihan dan pantau hasil evaluasi performa langsung di aplikasi.'],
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
