<?php

namespace App\Http\Controllers;

use App\Services\SeoLandingCatalog;
use Inertia\Inertia;
use Inertia\Response;

class SeoTopicController extends Controller
{
    public function __construct(
        private readonly SeoLandingCatalog $catalog,
    ) {}

    public function hub(): Response
    {
        $appUrl = rtrim((string) config('app.url', 'https://tepathr.id'), '/');
        $topics = $this->catalog->all();
        $canonicalUrl = $appUrl . '/solusi-hris';

        return Inertia::render('Public/SeoTopicHub', [
            'topics' => array_map(fn (array $t) => [
                'slug' => $t['slug'],
                'hero_badge' => $t['hero_badge'],
                'h1' => $t['h1'],
                'subtitle' => $t['subtitle'],
                'focus_keyword' => $t['focus_keyword'],
            ], $topics),
            'seo' => [
                'title' => 'Pemetaan Solusi HRIS, Absensi GPS, Data Pegawai & Payroll — TepatHR.ID',
                'description' => 'Panduan lengkap solusi TepatHR.ID: aplikasi absensi GPS & geotagging, aplikasi data pegawai cloud, payroll PPh 21 TER, KPI rekrutmen, dan jadwal shift kerja.',
                'keywords' => 'aplikasi absensi gps, aplikasi data pegawai, aplikasi payroll pph 21 ter, kpi rekrutmen, software hris indonesia',
                'canonical_url' => $canonicalUrl,
                'json_ld' => [
                    '@context' => 'https://schema.org',
                    '@type' => 'CollectionPage',
                    'name' => 'Pemetaan Solusi HRIS & Payroll TepatHR.ID',
                    'url' => $canonicalUrl,
                    'inLanguage' => 'id-ID',
                ],
            ],
        ]);
    }

    public function show(string $slug): Response
    {
        $topic = $this->catalog->findBySlug($slug);
        abort_unless($topic !== null, 404);

        $appUrl = rtrim((string) config('app.url', 'https://tepathr.id'), '/');
        $canonicalUrl = $appUrl . '/solusi-hris/' . $topic['slug'];

        $faqEntities = array_map(fn (array $f) => [
            '@type' => 'Question',
            'name' => $f['q'],
            'acceptedAnswer' => [
                '@type' => 'Answer',
                'text' => $f['a'],
            ],
        ], $topic['faqs'] ?? []);

        $jsonLd = [
            '@context' => 'https://schema.org',
            '@graph' => [
                [
                    '@type' => 'WebPage',
                    '@id' => $canonicalUrl . '#webpage',
                    'url' => $canonicalUrl,
                    'name' => $topic['meta_title'],
                    'description' => $topic['meta_description'],
                    'inLanguage' => 'id-ID',
                ],
                [
                    '@type' => 'SoftwareApplication',
                    'name' => 'TepatHR.ID — ' . $topic['hero_badge'],
                    'applicationCategory' => 'BusinessApplication',
                    'operatingSystem' => 'Web, Android',
                    'url' => $canonicalUrl,
                    'description' => $topic['meta_description'],
                    'offers' => [
                        '@type' => 'Offer',
                        'price' => '0',
                        'priceCurrency' => 'IDR',
                        'description' => 'Coba Langsung 14 Hari',
                    ],
                ],
                [
                    '@type' => 'BreadcrumbList',
                    'itemListElement' => [
                        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Beranda', 'item' => $appUrl . '/'],
                        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Solusi HRIS', 'item' => $appUrl . '/solusi-hris'],
                        ['@type' => 'ListItem', 'position' => 3, 'name' => $topic['h1'], 'item' => $canonicalUrl],
                    ],
                ],
                [
                    '@type' => 'FAQPage',
                    'mainEntity' => $faqEntities,
                ],
            ],
        ];

        return Inertia::render('Public/SeoTopicPage', [
            'topic' => $topic,
            'related' => $this->catalog->relatedFor($topic['related_slugs'] ?? []),
            'seo' => [
                'title' => $topic['meta_title'],
                'description' => $topic['meta_description'],
                'keywords' => $topic['keywords'],
                'canonical_url' => $canonicalUrl,
                'json_ld' => $jsonLd,
            ],
        ]);
    }
}
