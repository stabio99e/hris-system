<!DOCTYPE html>
<html lang="id">
<head>
    @php
        $isLanding = request()->is('/');
        $appUrl = rtrim((string) config('app.url', url('/')), '/');
        $canonicalUrl = $isLanding ? $appUrl . '/' : url()->current();
        $logoUrl = $appUrl . '/assets/logo/logo.png';
        $seoTitle = 'TepatHR.ID — Software HRIS, Absensi GPS & Payroll PPh 21 TER Indonesia';
        $seoDesc = 'Platform HRIS & Payroll modern Indonesia dengan Absensi GPS Geofencing, kamera selfie, auto-generate shift, BPJS, PPh 21 TER PP 58/2023, ekspor Bank Mandiri Kopra, KPI, dan aplikasi mobile karyawan.';
        $seoKeywords = 'software hris indonesia, aplikasi absensi gps selfie, software payroll pph 21 ter, pp 58 2023, kopra mandiri payroll csv, aplikasi hrd multi cabang, tepathr';
        $robotsContent = $isLanding
            ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
            : 'noindex, nofollow';

        $jsonLd = null;
        if ($isLanding) {
            $jsonLd = [
                '@context' => 'https://schema.org',
                '@graph' => [
                    [
                        '@type' => 'Organization',
                        '@id' => $appUrl . '/#organization',
                        'name' => 'TepatHR.ID',
                        'url' => $appUrl . '/',
                        'logo' => [
                            '@type' => 'ImageObject',
                            'url' => $logoUrl,
                            'width' => 800,
                            'height' => 245,
                            'caption' => 'Logo TepatHR.ID - Smart HR Solution for Your Business',
                        ],
                        'description' => $seoDesc,
                        'areaServed' => [
                            '@type' => 'Country',
                            'name' => 'Indonesia',
                        ],
                    ],
                    [
                        '@type' => 'WebSite',
                        '@id' => $appUrl . '/#website',
                        'url' => $appUrl . '/',
                        'name' => 'TepatHR.ID',
                        'inLanguage' => 'id-ID',
                        'publisher' => ['@id' => $appUrl . '/#organization'],
                    ],
                    [
                        '@type' => 'WebPage',
                        '@id' => $appUrl . '/#webpage',
                        'url' => $appUrl . '/',
                        'name' => $seoTitle,
                        'description' => $seoDesc,
                        'inLanguage' => 'id-ID',
                        'isPartOf' => ['@id' => $appUrl . '/#website'],
                        'primaryImageOfPage' => [
                            '@type' => 'ImageObject',
                            'url' => $logoUrl,
                            'width' => 800,
                            'height' => 245,
                        ],
                    ],
                    [
                        '@type' => 'SoftwareApplication',
                        '@id' => $appUrl . '/#software',
                        'name' => 'TepatHR.ID',
                        'applicationCategory' => 'BusinessApplication',
                        'applicationSubCategory' => 'HRIS & Payroll Software',
                        'operatingSystem' => 'Web, Android, iOS',
                        'inLanguage' => 'id-ID',
                        'url' => $appUrl . '/',
                        'image' => $logoUrl,
                        'description' => $seoDesc,
                        'publisher' => ['@id' => $appUrl . '/#organization'],
                        'featureList' => [
                            'Absensi GPS Geofencing & Kamera Selfie Langsung',
                            'Auto-Generate Shift & Jadwal Kerja Multi-Cabang',
                            'Perhitungan Payroll Otomatis, BPJS Kesehatan & BPJS Ketenagakerjaan',
                            'PPh 21 Skema TER Sesuai PP 58/2023 & Slip Gaji PDF',
                            'Ekspor CSV Bulk Transfer Payroll Bank Mandiri Kopra',
                            'Portal HR, Manager, Finance & Aplikasi Mobile Karyawan',
                            'Training Management, Klaim Hadir Susulan & KPI Review',
                            'Enkripsi Data Sensitif AES-256 & Custom RBAC',
                        ],
                        'offers' => [
                            '@type' => 'AggregateOffer',
                            'priceCurrency' => 'IDR',
                            'lowPrice' => '15000',
                            'highPrice' => '499000',
                            'offerCount' => 3,
                            'offers' => [
                                [
                                    '@type' => 'Offer',
                                    'name' => 'Starter Plan',
                                    'price' => '15000',
                                    'priceCurrency' => 'IDR',
                                    'description' => '1 Workspace Perusahaan & 1 Cabang, Absensi GPS & Selfie, Shift, Cuti & Dokumen.',
                                    'availability' => 'https://schema.org/InStock',
                                    'url' => $appUrl . '/register?plan=starter',
                                ],
                                [
                                    '@type' => 'Offer',
                                    'name' => 'Business Plan',
                                    'price' => '29000',
                                    'priceCurrency' => 'IDR',
                                    'description' => 'Maks. 3 Workspace + Unlimited Cabang, Payroll BPJS & PPh 21 TER, Kopra Mandiri CSV, Manager & Finance Portal.',
                                    'availability' => 'https://schema.org/InStock',
                                    'url' => $appUrl . '/register?plan=business',
                                ],
                                [
                                    '@type' => 'Offer',
                                    'name' => 'Enterprise Plan',
                                    'price' => '0',
                                    'priceCurrency' => 'IDR',
                                    'description' => 'Custom multi-company, KPI Cycles, Training & Sertifikasi, Recruitment Pipeline, dan Audit Log Lengkap.',
                                    'availability' => 'https://schema.org/InStock',
                                    'url' => $appUrl . '/register?plan=enterprise',
                                ],
                            ],
                        ],
                    ],
                    [
                        '@type' => 'FAQPage',
                        '@id' => $appUrl . '/#faq',
                        'mainEntity' => [
                            [
                                '@type' => 'Question',
                                'name' => 'Apakah perhitungan PPh 21 di TepatHR.ID sudah sesuai aturan TER PP 58/2023?',
                                'acceptedAnswer' => [
                                    '@type' => 'Answer',
                                    'text' => 'Ya. TepatHR.ID menghitung PPh 21 secara otomatis menggunakan skema Tarif Efektif Rata-Rata (TER Kategori A, B, dan C) berdasarkan status PTKP karyawan sesuai PP 58/2023 beserta rincian BPJS Kesehatan, JHT, JKK, JKM, dan JP.',
                                ],
                            ],
                            [
                                '@type' => 'Question',
                                'name' => 'Apa perbedaan utama antara paket Starter dan Business?',
                                'acceptedAnswer' => [
                                    '@type' => 'Answer',
                                    'text' => 'Paket Starter cocok untuk 1 perusahaan dan 1 cabang dengan fokus absensi GPS/selfie, shift, cuti, dan dokumen. Paket Business menambahkan dukungan hingga 3 perusahaan dengan cabang unlimited, payroll otomatis BPJS & PPh 21 TER, ekspor CSV Bank Mandiri Kopra, reimbursement, serta Portal Manager dan Finance.',
                                ],
                            ],
                            [
                                '@type' => 'Question',
                                'name' => 'Apakah absensi mobile mendukung validasi radius GPS dan kamera selfie langsung?',
                                'acceptedAnswer' => [
                                    '@type' => 'Answer',
                                    'text' => 'Ya. Admin HR dapat mengatur koordinat latitude/longitude, radius meter, zona waktu (WIB/WITA/WIT), dan kebijakan WFH tiap cabang. Karyawan melakukan check-in langsung dari kamera selfie aplikasi mobile sesuai jadwal shift.',
                                ],
                            ],
                            [
                                '@type' => 'Question',
                                'name' => 'Bagaimana jika karyawan mengikuti training atau acara lapangan dan lupa absen kantor?',
                                'acceptedAnswer' => [
                                    '@type' => 'Answer',
                                    'text' => 'Melalui modul Training Management, karyawan dapat check-in langsung di lokasi acara atau mengirim klaim hadir susulan beserta foto bukti. Setelah disetujui HR, kehadiran otomatis tersinkron ke absensi harian tanpa potongan keterlambatan.',
                                ],
                            ],
                            [
                                '@type' => 'Question',
                                'name' => 'Apakah TepatHR.ID mendukung transfer gaji massal ke Bank Mandiri Kopra?',
                                'acceptedAnswer' => [
                                    '@type' => 'Answer',
                                    'text' => 'Ya. Setelah payroll disetujui tim Finance, sistem menyediakan tombol ekspor CSV Payroll khusus format Bank Mandiri Kopra sehingga tim Finance tidak perlu menginput rekening karyawan satu per satu.',
                                ],
                            ],
                        ],
                    ],
                    [
                        '@type' => 'BreadcrumbList',
                        '@id' => $appUrl . '/#breadcrumb',
                        'itemListElement' => [
                            [
                                '@type' => 'ListItem',
                                'position' => 1,
                                'name' => 'Beranda',
                                'item' => $appUrl . '/',
                            ],
                        ],
                    ],
                ],
            ];
        }
    @endphp

    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0E3A8F">
    <meta name="robots" content="{{ $robotsContent }}">
    <title inertia>{{ $isLanding ? $seoTitle : config('app.name', 'TepatHR.ID') }}</title>
    <meta name="description" content="{{ $seoDesc }}">
    <meta name="keywords" content="{{ $seoKeywords }}">
    <meta name="author" content="TepatHR.ID">
    <link rel="canonical" href="{{ $canonicalUrl }}">
    <link rel="icon" type="image/png" href="{{ $logoUrl }}">
    <link rel="apple-touch-icon" href="{{ $logoUrl }}">

    @if($isLanding)
        <link rel="preload" as="image" href="/assets/logo/logo.png">

        <!-- Open Graph / Facebook / WhatsApp -->
        <meta property="og:type" content="website">
        <meta property="og:locale" content="id_ID">
        <meta property="og:site_name" content="TepatHR.ID">
        <meta property="og:url" content="{{ $canonicalUrl }}">
        <meta property="og:title" content="{{ $seoTitle }}">
        <meta property="og:description" content="{{ $seoDesc }}">
        <meta property="og:image" content="{{ $logoUrl }}">
        <meta property="og:image:width" content="800">
        <meta property="og:image:height" content="245">
        <meta property="og:image:alt" content="Logo TepatHR.ID - Software HRIS dan Payroll Modern Indonesia">

        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $seoTitle }}">
        <meta name="twitter:description" content="{{ $seoDesc }}">
        <meta name="twitter:image" content="{{ $logoUrl }}">
        <meta name="twitter:image:alt" content="Logo TepatHR.ID - Software HRIS dan Payroll Modern Indonesia">

        <!-- Structured Data (JSON-LD) -->
        <script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
    @endif

    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="antialiased">
    @inertia
</body>
</html>
