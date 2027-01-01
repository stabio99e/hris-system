<!DOCTYPE html>
<html lang="id">
<head>
    <meta name="google-site-verification" content="PriZrHszv3DWjPx0ySzPm_oX4_2CNS80XroH6GaQVf8" />
    <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PSK92Z52"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
    </script>
    @php
        $inertiaComponent = $page['component'] ?? '';
        $isCareerSeoPage = in_array($inertiaComponent, ['Public/CareerPortal', 'Public/CareerJobDetail'], true);
        $isSeoPropPage = $isCareerSeoPage || in_array($inertiaComponent, ['Public/SeoTopicHub', 'Public/SeoTopicPage'], true);
        $isLanding = request()->is('/') && ! $isCareerSeoPage;
        $isPublicSeoPage = $isSeoPropPage || request()->is('/', 'produk', 'solusi', 'solusi/*', 'solusi-hris', 'solusi-hris/*', 'harga', 'konsultasi', 'fitur/*', 'artikel', 'artikel/*', 'login', 'register');
        $ogSiteName = 'TepatHR.ID';
        $careerJsonLd = null;
        $configuredUrl = rtrim((string) config('app.url', ''), '/');
        $requestUrl = rtrim((string) request()->getSchemeAndHttpHost(), '/');
        $appUrl = ($configuredUrl !== '' && ! str_contains($configuredUrl, 'localhost') && ! str_contains($configuredUrl, '127.0.0.1'))
            ? $configuredUrl
            : ($requestUrl ?: 'https://tepathr.id');
        if (app()->environment('production') && str_starts_with($appUrl, 'http://')) {
            $appUrl = 'https://' . substr($appUrl, 7);
        }
        $canonicalUrl = $isLanding ? $appUrl . '/' : ($appUrl . '/' . ltrim(request()->path(), '/'));
        $logoUrl = $appUrl . '/assets/logo/logo.png';
        $ogImageUrl = $appUrl . '/assets/images/ilustrasi.jpg';
        $ogImageType = 'image/jpeg';
        $ogImageAlt = 'TepatHR.ID - Software HRIS & Payroll Modern untuk Bisnis Indonesia';
        $ogType = 'website';
        $articleBlogPosting = null;
        $seoTitle = 'TepatHR.ID — Aplikasi HRIS, Absensi & Payroll Indonesia';
        $seoDesc = 'Platform HRIS & Payroll Service Indonesia: Absensi GPS & selfie, shift, cuti, KPI, rekrutmen, BPJS, PPh 21 TER PP 58/2023, 1721-A1, dan aplikasi karyawan ESS.';
        $seoKeywords = 'tepathr, tepathr hris, software hris indonesia, aplikasi absensi gps selfie, payroll service indonesia, software payroll pph 21 ter, pp 58 2023, aplikasi karyawan ess';
        $breadcrumbItems = [
            ['@type' => 'ListItem', 'position' => 1, 'name' => 'Beranda', 'item' => $appUrl . '/'],
        ];

        if (request()->is('produk')) {
            $seoTitle = 'Produk & Modul — TepatHR.ID Absensi HRIS, Payroll Service & Aplikasi Karyawan';
            $seoDesc = 'Pelajari modul TepatHR.ID: Modul Absensi & Core HRIS, Payroll Service (BPJS & PPh 21 TER), serta Aplikasi Karyawan Mandiri (ESS). Coba langsung selama 14 hari.';
            $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Produk & Fitur', 'item' => $appUrl . '/produk'];
        } elseif (request()->is('solusi')) {
            $seoTitle = 'Solusi Industri & Skala Bisnis — TepatHR.ID';
            $seoDesc = 'Solusi HRIS, absensi multi-cabang, dan payroll service TepatHR.ID untuk bisnis retail, F&B, klinik, perusahaan jasa, hingga holding multi-perusahaan.';
            $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Solusi', 'item' => $appUrl . '/solusi'];
        } elseif (request()->is('harga')) {
            $seoTitle = 'Harga & Layanan Solusi HR — TepatHR.ID';
            $seoDesc = 'Pilih layanan TepatHR.ID sesuai kebutuhan perusahaan: Modul Absensi & HRIS atau Payroll Service. Coba langsung selama 14 hari dan konsultasikan penawaran khusus bersama sales kami.';
            $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Harga & Layanan', 'item' => $appUrl . '/harga'];
        } elseif (request()->is('konsultasi')) {
            $seoTitle = 'Konsultasikan Kebutuhan Anda Sekarang — TepatHR.ID';
            $seoDesc = 'Konsultasikan kebutuhan HRIS, absensi multi-cabang, dan payroll service perusahaan Anda bersama tim TepatHR.ID.';
            $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Konsultasi', 'item' => $appUrl . '/konsultasi'];
        } elseif (request()->is('fitur/*')) {
            $slug = (string) request()->route('slug');
            $feat = \App\Services\PublicFeatureCatalog::find($slug);
            if ($feat) {
                $seoTitle = $feat['title'] . ' — TepatHR.ID';
                $seoDesc = $feat['seo_description'] ?: $feat['subtitle'];
                $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Produk & Fitur', 'item' => $appUrl . '/produk'];
                $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 3, 'name' => $feat['title'], 'item' => $canonicalUrl];
            }
        } elseif (request()->is('solusi/*')) {
            $slug = (string) request()->route('slug');
            $sol = \App\Services\PublicSolutionCatalog::find($slug);
            if ($sol) {
                $seoTitle = $sol['title'] . ' — Solusi TepatHR.ID';
                $seoDesc = $sol['seo_description'] ?: $sol['subtitle'];
                $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Solusi', 'item' => $appUrl . '/solusi'];
                $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 3, 'name' => $sol['title'], 'item' => $canonicalUrl];
            }
        } elseif (request()->is('login')) {
            $seoTitle = 'Masuk ke Portal TepatHR.ID — HRIS, Absensi & Payroll';
            $seoDesc = 'Masuk ke akun TepatHR.ID Anda untuk mengakses Portal HR, Portal Manager, Portal Finance, atau workspace perusahaan Anda.';
        } elseif (request()->is('register')) {
            $seoTitle = 'Daftar & Coba Gratis 14 Hari — TepatHR.ID';
            $seoDesc = 'Daftarkan perusahaan Anda di TepatHR.ID dan coba langsung seluruh fitur absensi GPS, HRIS, dan payroll service selama 14 hari.';
        } elseif (request()->is('artikel')) {
            $seoTitle = 'Artikel & Panduan HRIS, Payroll & Pajak — TepatHR.ID';
            $seoDesc = 'Kumpulan artikel dan panduan HRIS, absensi GPS, perhitungan payroll, PPh 21 TER PP 58/2023, Formulir 1721-A1, dan regulasi ketenagakerjaan Indonesia.';
            $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Artikel', 'item' => $appUrl . '/artikel'];
        } elseif (request()->is('artikel/*')) {
            $slug = (string) request()->route('slug');
            $art = app(\App\Services\BlogService::class)->findPublishedBySlug($slug);
            if ($art) {
                $ogType = 'article';
                $seoTitle = ($art['meta_title'] ?: $art['title']) . ' — TepatHR.ID';
                $seoDesc = $art['meta_description'] ?: ($art['excerpt'] ?: $seoDesc);
                if (! empty($art['focus_keyword'])) {
                    $seoKeywords = $art['focus_keyword'];
                }
                if (! empty($art['cover_image_url'])) {
                    $cov = (string) $art['cover_image_url'];
                    $ogImageUrl = str_starts_with($cov, 'http') ? $cov : ($appUrl . '/' . ltrim($cov, '/'));
                    $ogImageType = str_ends_with(strtolower($ogImageUrl), '.png') ? 'image/png' : 'image/jpeg';
                }
                $ogImageAlt = $art['cover_image_alt'] ?: $art['title'];
                $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Artikel', 'item' => $appUrl . '/artikel'];
                $breadcrumbItems[] = ['@type' => 'ListItem', 'position' => 3, 'name' => $art['title'], 'item' => $canonicalUrl];
                $pubIso = ! empty($art['published_at']) ? \Carbon\Carbon::parse($art['published_at'])->toAtomString() : now()->toAtomString();
                $modIso = ! empty($art['updated_at']) ? \Carbon\Carbon::parse($art['updated_at'])->toAtomString() : $pubIso;
                $articleBlogPosting = [
                    '@type' => 'BlogPosting',
                    'headline' => $art['title'],
                    'description' => $seoDesc,
                    'image' => $ogImageUrl,
                    'author' => ['@type' => 'Organization', 'name' => $art['author_name'] ?: 'Tim Redaksi TepatHR.ID'],
                    'publisher' => ['@type' => 'Organization', 'name' => 'TepatHR.ID', 'logo' => ['@type' => 'ImageObject', 'url' => $logoUrl]],
                    'datePublished' => $pubIso,
                    'dateModified' => $modIso,
                    'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => $canonicalUrl],
                ];
            }
        }

        $robotsContent = $isPublicSeoPage
            ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
            : 'noindex, nofollow';

        $jsonLd = null;
        if ($isPublicSeoPage) {
            $graph = [
                [
                    '@type' => 'Organization',
                    '@id' => $appUrl . '/#organization',
                    'name' => 'TepatHR.ID',
                    'alternateName' => ['TepatHR', 'TepatHR HRIS', 'TepatHR Indonesia'],
                    'url' => $appUrl . '/',
                    'logo' => [
                        '@type' => 'ImageObject',
                        'url' => $logoUrl,
                        'width' => 800,
                        'height' => 245,
                        'caption' => 'Logo TepatHR.ID - Smart HR Solution for Your Business',
                    ],
                    'description' => $seoDesc,
                    'email' => 'andretriramadana@tepathr.id',
                    'contactPoint' => [
                        '@type' => 'ContactPoint',
                        'contactType' => 'sales',
                        'email' => 'andretriramadana@tepathr.id',
                        'availableLanguage' => ['Indonesian', 'English'],
                    ],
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
                    'alternateName' => ['TepatHR', 'TepatHR HRIS'],
                    'inLanguage' => 'id-ID',
                    'publisher' => ['@id' => $appUrl . '/#organization'],
                ],
                [
                    '@type' => 'WebPage',
                    '@id' => $canonicalUrl . '#webpage',
                    'url' => $canonicalUrl,
                    'name' => $seoTitle,
                    'description' => $seoDesc,
                    'inLanguage' => 'id-ID',
                    'isPartOf' => ['@id' => $appUrl . '/#website'],
                    'primaryImageOfPage' => [
                        '@type' => 'ImageObject',
                        'url' => $ogImageUrl,
                        'width' => 1200,
                        'height' => 630,
                    ],
                ],
                [
                    '@type' => 'BreadcrumbList',
                    '@id' => $canonicalUrl . '#breadcrumb',
                    'itemListElement' => $breadcrumbItems,
                ],
            ];

            if ($isLanding) {
                $graph[] = [
                    '@type' => 'SoftwareApplication',
                    '@id' => $appUrl . '/#software',
                    'name' => 'TepatHR.ID',
                    'alternateName' => ['TepatHR', 'TepatHR HRIS'],
                    'applicationCategory' => 'BusinessApplication',
                    'applicationSubCategory' => 'HRIS & Payroll Software',
                    'operatingSystem' => 'Web, Android, iOS',
                    'inLanguage' => 'id-ID',
                    'url' => $appUrl . '/',
                    'image' => $ogImageUrl,
                    'description' => $seoDesc,
                    'publisher' => ['@id' => $appUrl . '/#organization'],
                    'featureList' => [
                        'Absensi GPS Geofencing & Kamera Selfie Langsung',
                        'Auto-Generate Shift & Jadwal Kerja Multi-Cabang',
                        'Perhitungan Payroll Otomatis, BPJS Kesehatan & BPJS Ketenagakerjaan',
                        'PPh 21 Skema TER Sesuai PP 58/2023 & Slip Gaji PDF',
                        'Ekspor CSV Bulk Transfer Payroll Perbankan',
                        'Portal HR, Manager, Finance & Aplikasi Karyawan Mandiri (ESS)',
                        'Training Management, Klaim Hadir Susulan & KPI Review',
                        'Enkripsi Data Sensitif AES-256 & Custom RBAC',
                    ],
                ];
                $graph[] = [
                    '@type' => 'FAQPage',
                    '@id' => $appUrl . '/#faq',
                    'mainEntity' => [
                        [
                            '@type' => 'Question',
                            'name' => 'Apakah memungkinkan jika pindah dari platform HRIS atau Excel ke TepatHR.ID?',
                            'acceptedAnswer' => [
                                '@type' => 'Answer',
                                'text' => 'Ya. TepatHR.ID menyediakan fitur import massal Excel/CSV untuk database karyawan, cabang, departemen, jabatan, jadwal shift, hingga kebijakan cuti.',
                            ],
                        ],
                        [
                            '@type' => 'Question',
                            'name' => 'Apakah perusahaan harus mengambil semua modul sekaligus?',
                            'acceptedAnswer' => [
                                '@type' => 'Answer',
                                'text' => 'Tidak harus. Anda dapat memilih Modul Absensi & Core HRIS saja, Payroll Service saja, atau menggabungkan keduanya.',
                            ],
                        ],
                        [
                            '@type' => 'Question',
                            'name' => 'Apakah perhitungan PPh 21 di TepatHR.ID sudah sesuai aturan TER PP 58/2023?',
                            'acceptedAnswer' => [
                                '@type' => 'Answer',
                                'text' => 'Ya. TepatHR.ID menghitung PPh 21 secara otomatis menggunakan skema Tarif Efektif Rata-Rata (TER Kategori A, B, dan C) berdasarkan status PTKP karyawan sesuai PP 58/2023.',
                            ],
                        ],
                        [
                            '@type' => 'Question',
                            'name' => 'Apakah TepatHR.ID mendukung ekspor file CSV untuk transfer gaji massal?',
                            'acceptedAnswer' => [
                                '@type' => 'Answer',
                                'text' => 'Ya. Setelah payroll disetujui tim Finance, sistem menyediakan tombol ekspor CSV Payroll sehingga tim Finance tidak perlu menginput rekening karyawan satu per satu.',
                            ],
                        ],
                    ],
                ];
            }

            if ($articleBlogPosting) {
                $graph[] = $articleBlogPosting;
            }

            $jsonLd = [
                '@context' => 'https://schema.org',
                '@graph' => $graph,
            ];
        }

        if ($isSeoPropPage && ! empty($page['props']['seo']) && is_array($page['props']['seo'])) {
            $cSeo = $page['props']['seo'];
            $seoTitle = $cSeo['title'] ?? $seoTitle;
            $seoDesc = $cSeo['description'] ?? $seoDesc;
            $seoKeywords = $cSeo['keywords'] ?? $seoKeywords;
            $canonicalUrl = $cSeo['canonical_url'] ?? $canonicalUrl;
            $ogImageUrl = $cSeo['og_image'] ?? $ogImageUrl;
            $ogImageAlt = $seoTitle;
            $ogType = $cSeo['og_type'] ?? 'website';
            $ogSiteName = $cSeo['site_name'] ?? $ogSiteName;
            $ogImageType = str_ends_with(strtolower($ogImageUrl), '.png') ? 'image/png' : 'image/jpeg';
            if (! empty($cSeo['json_ld'])) {
                $jsonLd = $cSeo['json_ld'];
            }
        }
    @endphp

    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0E3A8F">
    <meta name="robots" content="{{ $robotsContent }}">
    <title inertia>{{ $isPublicSeoPage ? $seoTitle : config('app.name', 'TepatHR.ID') }}</title>
    <meta name="description" content="{{ $seoDesc }}">
    <meta name="keywords" content="{{ $seoKeywords }}">
    <meta name="author" content="TepatHR.ID">
    <link rel="canonical" href="{{ $canonicalUrl }}">
    <link rel="icon" href="/favicon.ico?v=2" sizes="any">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2">
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png?v=2">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2">
    <link rel="manifest" href="/site.webmanifest">

    @if($isPublicSeoPage)
        <link rel="preload" as="image" href="/assets/logo/logo.png">

        <!-- Open Graph / Facebook / WhatsApp / LinkedIn -->
        <meta property="og:type" content="{{ $ogType }}">
        <meta property="og:locale" content="id_ID">
        <meta property="og:site_name" content="{{ $ogSiteName }}">
        <meta property="og:url" content="{{ $canonicalUrl }}">
        <meta property="og:title" content="{{ $seoTitle }}">
        <meta property="og:description" content="{{ $seoDesc }}">
        <meta property="og:image" content="{{ $ogImageUrl }}">
        <meta property="og:image:secure_url" content="{{ $ogImageUrl }}">
        <meta property="og:image:type" content="{{ $ogImageType }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="{{ $ogImageAlt }}">

        <!-- Schema.org Microdata (Fallback WhatsApp & Google) -->
        <meta itemprop="name" content="{{ $seoTitle }}">
        <meta itemprop="description" content="{{ $seoDesc }}">
        <meta itemprop="image" content="{{ $ogImageUrl }}">

        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $seoTitle }}">
        <meta name="twitter:description" content="{{ $seoDesc }}">
        <meta name="twitter:image" content="{{ $ogImageUrl }}">
        <meta name="twitter:image:alt" content="TepatHR.ID - Software HRIS & Payroll Modern untuk Bisnis Indonesia">

        <!-- Structured Data (JSON-LD) -->
        <script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
    @endif

    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="antialiased">
    @inertia
    @if($isPublicSeoPage)
        <noscript>
            <main>
                <h1>{{ $seoTitle }}</h1>
                <p>{{ $seoDesc }}</p>
                <nav>
                    <a href="{{ $appUrl }}/produk">Produk &amp; Modul</a>
                    <a href="{{ $appUrl }}/solusi">Solusi Bisnis</a>
                    <a href="{{ $appUrl }}/harga">Layanan &amp; Harga</a>
                    <a href="{{ $appUrl }}/artikel">Artikel HRIS &amp; Payroll</a>
                    <a href="{{ $appUrl }}/konsultasi">Konsultasi</a>
                </nav>
            </main>
        </noscript>
    @endif
</body>
</html>
