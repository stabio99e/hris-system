<?php

namespace App\Services;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BlogService
{
    private static bool $schemaChecked = false;

    public function ensureSchema(): void
    {
        if (self::$schemaChecked) {
            return;
        }
        self::$schemaChecked = true;

        if (! Schema::hasTable('blog_categories')) {
            Schema::create('blog_categories', function (Blueprint $table) {
                $table->id();
                $table->string('name', 100);
                $table->string('slug', 120)->unique();
                $table->string('description', 255)->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('blog_tags')) {
            Schema::create('blog_tags', function (Blueprint $table) {
                $table->id();
                $table->string('name', 80);
                $table->string('slug', 100)->unique();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('blog_articles')) {
            Schema::create('blog_articles', function (Blueprint $table) {
                $table->id();
                $table->foreignId('blog_category_id')->nullable()->constrained('blog_categories')->nullOnDelete();
                $table->string('title', 200);
                $table->string('slug', 220)->unique();
                $table->text('excerpt')->nullable();
                $table->longText('content');
                $table->string('cover_image_url', 500)->nullable();
                $table->string('cover_image_alt', 200)->nullable();
                $table->string('meta_title', 200)->nullable();
                $table->string('meta_description', 320)->nullable();
                $table->string('focus_keyword', 120)->nullable();
                $table->string('author_name', 120)->default('Tim Redaksi TepatHR.ID');
                $table->unsignedSmallInteger('reading_time_minutes')->default(3);
                $table->string('status', 20)->default('draft');
                $table->timestamp('published_at')->nullable();
                $table->boolean('ai_generated')->default(false);
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();

                $table->index(['status', 'published_at']);
            });
        }

        if (! Schema::hasTable('blog_article_tag')) {
            Schema::create('blog_article_tag', function (Blueprint $table) {
                $table->foreignId('blog_article_id')->constrained('blog_articles')->cascadeOnDelete();
                $table->foreignId('blog_tag_id')->constrained('blog_tags')->cascadeOnDelete();
                $table->primary(['blog_article_id', 'blog_tag_id']);
            });
        }

        if (DB::table('blog_categories')->count() === 0) {
            $defaults = [
                ['name' => 'HRIS & Absensi', 'slug' => 'hris-absensi', 'description' => 'Panduan manajemen kehadiran GPS, shift kerja, dan produktivitas SDM.'],
                ['name' => 'Payroll & PPh 21', 'slug' => 'payroll-pph21', 'description' => 'Pembahasan penggajian, BPJS, PPh 21 TER PP 58/2023, 1721-A1, dan pesangon.'],
                ['name' => 'Regulasi Ketenagakerjaan', 'slug' => 'regulasi-ketenagakerjaan', 'description' => 'Update UU Cipta Kerja, PP 35/2021, lembur, THR, dan kepatuhan perusahaan.'],
                ['name' => 'Tips Manajemen SDM', 'slug' => 'tips-manajemen-sdm', 'description' => 'Strategi HR, KPI, pelatihan, dan retensi talenta perusahaan Indonesia.'],
            ];
            foreach ($defaults as $row) {
                DB::table('blog_categories')->insert(array_merge($row, [
                    'created_at' => now(),
                    'updated_at' => now(),
                ]));
            }
        }
    }

    public function listCategories(): array
    {
        $this->ensureSchema();

        return DB::table('blog_categories')
            ->orderBy('name')
            ->get()
            ->map(fn ($r) => (array) $r)
            ->all();
    }

    public function listTags(): array
    {
        $this->ensureSchema();

        return DB::table('blog_tags')
            ->orderBy('name')
            ->get()
            ->map(fn ($r) => (array) $r)
            ->all();
    }

    public function storeCategory(string $name, ?string $description = null): array
    {
        $this->ensureSchema();
        $slug = $this->uniqueSlug('blog_categories', $name);
        $id = DB::table('blog_categories')->insertGetId([
            'name' => trim($name),
            'slug' => $slug,
            'description' => $description ? trim($description) : null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return (array) DB::table('blog_categories')->where('id', $id)->first();
    }

    public function deleteCategory(int $id): void
    {
        $this->ensureSchema();
        DB::table('blog_categories')->where('id', $id)->delete();
    }

    public function storeTag(string $name): array
    {
        $this->ensureSchema();
        $clean = trim($name);
        $slug = Str::slug($clean);
        $existing = DB::table('blog_tags')->where('slug', $slug)->first();
        if ($existing) {
            return (array) $existing;
        }
        $id = DB::table('blog_tags')->insertGetId([
            'name' => $clean,
            'slug' => $slug ?: Str::random(6),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return (array) DB::table('blog_tags')->where('id', $id)->first();
    }

    public function deleteTag(int $id): void
    {
        $this->ensureSchema();
        DB::table('blog_tags')->where('id', $id)->delete();
    }

    public function listAdminArticles(): array
    {
        $this->ensureSchema();

        $articles = DB::table('blog_articles')
            ->leftJoin('blog_categories', 'blog_categories.id', '=', 'blog_articles.blog_category_id')
            ->orderByDesc('blog_articles.id')
            ->get([
                'blog_articles.*',
                'blog_categories.name as category_name',
                'blog_categories.slug as category_slug',
            ]);

        return $this->attachTagsToArticles($articles);
    }

    public function listPublishedArticles(?string $categorySlug = null, ?string $tagSlug = null, ?string $search = null): array
    {
        $this->ensureSchema();

        $query = DB::table('blog_articles')
            ->leftJoin('blog_categories', 'blog_categories.id', '=', 'blog_articles.blog_category_id')
            ->where('blog_articles.status', 'published')
            ->when($categorySlug, fn ($q) => $q->where('blog_categories.slug', $categorySlug))
            ->when($tagSlug, function ($q) use ($tagSlug) {
                $q->whereExists(function ($sub) use ($tagSlug) {
                    $sub->select(DB::raw(1))
                        ->from('blog_article_tag')
                        ->join('blog_tags', 'blog_tags.id', '=', 'blog_article_tag.blog_tag_id')
                        ->whereColumn('blog_article_tag.blog_article_id', 'blog_articles.id')
                        ->where('blog_tags.slug', $tagSlug);
                });
            })
            ->when($search, function ($q) use ($search) {
                $like = '%' . trim($search) . '%';
                $q->where(function ($sub) use ($like) {
                    $sub->where('blog_articles.title', 'like', $like)
                        ->orWhere('blog_articles.excerpt', 'like', $like)
                        ->orWhere('blog_articles.focus_keyword', 'like', $like);
                });
            })
            ->orderByDesc('blog_articles.published_at')
            ->orderByDesc('blog_articles.id')
            ->get([
                'blog_articles.id',
                'blog_articles.blog_category_id',
                'blog_articles.title',
                'blog_articles.slug',
                'blog_articles.excerpt',
                'blog_articles.cover_image_url',
                'blog_articles.cover_image_alt',
                'blog_articles.author_name',
                'blog_articles.reading_time_minutes',
                'blog_articles.published_at',
                'blog_articles.created_at',
                'blog_categories.name as category_name',
                'blog_categories.slug as category_slug',
            ]);

        return $this->attachTagsToArticles($query);
    }

    public function findPublishedBySlug(string $slug): ?array
    {
        $this->ensureSchema();

        $row = DB::table('blog_articles')
            ->leftJoin('blog_categories', 'blog_categories.id', '=', 'blog_articles.blog_category_id')
            ->where('blog_articles.slug', $slug)
            ->where('blog_articles.status', 'published')
            ->first([
                'blog_articles.*',
                'blog_categories.name as category_name',
                'blog_categories.slug as category_slug',
            ]);

        if (! $row) {
            return null;
        }

        $attached = $this->attachTagsToArticles(collect([$row]));

        return $attached[0] ?? null;
    }

    public function publishedSlugs(): array
    {
        $this->ensureSchema();

        return DB::table('blog_articles')
            ->where('status', 'published')
            ->pluck('slug')
            ->all();
    }

    public function saveArticle(array $data, ?int $id = null, ?int $createdBy = null): array
    {
        $this->ensureSchema();

        $title = trim((string) $data['title']);
        $slugSource = trim((string) ($data['slug'] ?? '')) !== '' ? (string) $data['slug'] : $title;
        $slug = $this->uniqueSlug('blog_articles', $slugSource, $id);
        $content = (string) ($data['content'] ?? '');
        $plainWords = str_word_count(strip_tags($content));
        $readingMinutes = max(1, (int) ceil($plainWords / 200));
        $status = ($data['status'] ?? 'draft') === 'published' ? 'published' : 'draft';

        $existing = $id ? DB::table('blog_articles')->where('id', $id)->first() : null;
        $publishedAt = $status === 'published'
            ? ($existing?->published_at ?? now())
            : null;

        $payload = [
            'blog_category_id' => ! empty($data['blog_category_id']) ? (int) $data['blog_category_id'] : null,
            'title' => $title,
            'slug' => $slug,
            'excerpt' => trim((string) ($data['excerpt'] ?? '')) !== '' ? trim((string) $data['excerpt']) : Str::limit(trim(strip_tags($content)), 180),
            'content' => $content,
            'cover_image_url' => trim((string) ($data['cover_image_url'] ?? '')) ?: null,
            'cover_image_alt' => trim((string) ($data['cover_image_alt'] ?? '')) ?: $title,
            'meta_title' => trim((string) ($data['meta_title'] ?? '')) ?: $title,
            'meta_description' => trim((string) ($data['meta_description'] ?? '')) ?: Str::limit(trim(strip_tags($content)), 155),
            'focus_keyword' => trim((string) ($data['focus_keyword'] ?? '')) ?: null,
            'author_name' => trim((string) ($data['author_name'] ?? '')) ?: 'Tim Redaksi TepatHR.ID',
            'reading_time_minutes' => $readingMinutes,
            'status' => $status,
            'published_at' => $publishedAt,
            'ai_generated' => (bool) ($data['ai_generated'] ?? ($existing?->ai_generated ?? false)),
            'updated_at' => now(),
        ];

        if ($id && $existing) {
            if (! empty($existing->cover_image_url) && $existing->cover_image_url !== $payload['cover_image_url']) {
                $this->deleteLocalBlogCoverIfUnused((string) $existing->cover_image_url, $id);
            }
            DB::table('blog_articles')->where('id', $id)->update($payload);
            $articleId = $id;
        } else {
            $payload['created_by'] = $createdBy;
            $payload['created_at'] = now();
            $articleId = DB::table('blog_articles')->insertGetId($payload);
        }

        $this->syncArticleTags($articleId, $data['tags'] ?? []);

        return (array) DB::table('blog_articles')->where('id', $articleId)->first();
    }

    public function deleteArticle(int $id): void
    {
        $this->ensureSchema();
        $article = DB::table('blog_articles')->where('id', $id)->first(['id', 'cover_image_url']);
        DB::table('blog_articles')->where('id', $id)->delete();

        if ($article && ! empty($article->cover_image_url)) {
            $this->deleteLocalBlogCoverIfUnused((string) $article->cover_image_url, $id);
        }
    }

    private function deleteLocalBlogCoverIfUnused(string $coverUrl, int $ignoreArticleId): void
    {
        if (! str_starts_with($coverUrl, '/assets/blog/')) {
            return;
        }

        $stillUsed = DB::table('blog_articles')
            ->where('id', '!=', $ignoreArticleId)
            ->where('cover_image_url', $coverUrl)
            ->exists();

        if ($stillUsed) {
            return;
        }

        $fullPath = public_path(ltrim($coverUrl, '/'));
        if (is_file($fullPath)) {
            @unlink($fullPath);
        }
    }

    /**
     * Generate artikel SEO lengkap menggunakan Google Gemini API.
     */
    public function generateWithGemini(string $topicOrTitle, ?string $keywords = null, ?string $categoryName = null, string $tone = 'profesional'): array
    {
        $apiKey = trim((string) config('services.gemini.api_key'));
        if ($apiKey === '') {
            throw ValidationException::withMessages([
                'gemini' => ['GEMINI_API_KEY belum dikonfigurasi di file .env server.'],
            ]);
        }

        $model = trim((string) config('services.gemini.model', 'gemini-3.5-flash-lite'));
        $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

        $prompt = "Kamu adalah Senior HR & Payroll Content Strategist di Indonesia untuk platform TepatHR.ID.\n"
            . "Buatlah artikel blog berbahasa Indonesia yang mendalam, akurat secara regulasi Indonesia (jika relevan: PP 58/2023 TER, Pasal 17 UU HPP, PP 35/2021, Permenaker 6/2016, BPJS Kesehatan/TK), dan SEO-friendly.\n\n"
            . "Topik / Judul Awal: {$topicOrTitle}\n"
            . ($keywords ? "Kata Kunci Target: {$keywords}\n" : '')
            . ($categoryName ? "Kategori: {$categoryName}\n" : '')
            . "Gaya Bahasa: {$tone}\n\n"
            . "Kembalikan HANYA JSON valid (tanpa markdown code block) dengan struktur persis berikut:\n"
            . "{\n"
            . "  \"title\": \"Judul artikel SEO menarik (50-65 karakter)\",\n"
            . "  \"excerpt\": \"Ringkasan artikel padat 1-2 kalimat (140-170 karakter)\",\n"
            . "  \"content_html\": \"Isi artikel lengkap dalam HTML bersih (gunakan <h2>, <h3>, <p>, <ul>, <li>, <strong>; minimal 600 kata dengan subjudul terstruktur dan contoh praktis)\",\n"
            . "  \"meta_title\": \"SEO Meta Title maksimal 60 karakter\",\n"
            . "  \"meta_description\": \"SEO Meta Description 140-155 karakter\",\n"
            . "  \"focus_keyword\": \"1 kata kunci utama\",\n"
            . "  \"cover_image_alt\": \"Deskripsi alt text gambar sampul artikel\",\n"
            . "  \"suggested_tags\": [\"tag1\", \"tag2\", \"tag3\", \"tag4\"]\n"
            . "}";

        $response = Http::timeout(45)
            ->acceptJson()
            ->post($endpoint, [
                'contents' => [
                    [
                        'parts' => [
                            ['text' => $prompt],
                        ],
                    ],
                ],
                'generationConfig' => [
                    'temperature' => 0.7,
                    'maxOutputTokens' => 8192,
                    'responseMimeType' => 'application/json',
                    'responseSchema' => [
                        'type' => 'OBJECT',
                        'required' => ['title', 'excerpt', 'content_html', 'meta_title', 'meta_description', 'focus_keyword', 'cover_image_alt', 'suggested_tags'],
                        'properties' => [
                            'title' => ['type' => 'STRING'],
                            'excerpt' => ['type' => 'STRING'],
                            'content_html' => ['type' => 'STRING'],
                            'meta_title' => ['type' => 'STRING'],
                            'meta_description' => ['type' => 'STRING'],
                            'focus_keyword' => ['type' => 'STRING'],
                            'cover_image_alt' => ['type' => 'STRING'],
                            'suggested_tags' => [
                                'type' => 'ARRAY',
                                'items' => ['type' => 'STRING'],
                            ],
                        ],
                    ],
                ],
            ]);

        if (! $response->successful()) {
            $errMsg = $response->json('error.message') ?? $response->body();
            throw ValidationException::withMessages([
                'gemini' => ['Gagal memanggil Gemini API: ' . Str::limit((string) $errMsg, 220)],
            ]);
        }

        $rawText = (string) ($response->json('candidates.0.content.parts.0.text') ?? '');
        $cleanJson = trim((string) preg_replace('/^```(?:json)?\s*|\s*```$/m', '', trim($rawText)));
        $decoded = json_decode($cleanJson, true);

        if (! is_array($decoded)) {
            $firstBrace = strpos($cleanJson, '{');
            $lastBrace = strrpos($cleanJson, '}');
            if ($firstBrace !== false && $lastBrace !== false && $lastBrace > $firstBrace) {
                $slice = substr($cleanJson, $firstBrace, $lastBrace - $firstBrace + 1);
                $decoded = json_decode($slice, true);
            }
        }

        if (! is_array($decoded) || empty($decoded['title']) || empty($decoded['content_html'])) {
            throw ValidationException::withMessages([
                'gemini' => ['Respons Gemini API tidak sesuai format JSON yang diharapkan. Silakan coba lagi.'],
            ]);
        }

        $imageError = null;
        $coverImageUrl = $this->generateCoverImageWithGemini(
            (string) $decoded['title'],
            (string) ($decoded['cover_image_alt'] ?? $decoded['title']),
            $imageError
        );

        if (! $coverImageUrl) {
            if (! function_exists('imagecreatetruecolor')) {
                $imageError = 'Ekstensi PHP GD belum aktif di server (jalankan: apt install -y php8.4-gd && systemctl restart php8.4-fpm).';
            } else {
                $coverImageUrl = $this->generateBrandedPngThumbnail(
                    (string) $decoded['title'],
                    (string) ($categoryName ?: 'HRIS & Payroll'),
                    (string) ($decoded['focus_keyword'] ?? '')
                );
                if ($coverImageUrl) {
                    $imageError = null;
                }
            }
        }

        return [
            'title' => (string) $decoded['title'],
            'excerpt' => (string) ($decoded['excerpt'] ?? ''),
            'content' => (string) $decoded['content_html'],
            'meta_title' => (string) ($decoded['meta_title'] ?? $decoded['title']),
            'meta_description' => (string) ($decoded['meta_description'] ?? ''),
            'focus_keyword' => (string) ($decoded['focus_keyword'] ?? ($keywords ?? '')),
            'cover_image_url' => $coverImageUrl,
            'cover_image_error' => $imageError,
            'cover_image_alt' => (string) ($decoded['cover_image_alt'] ?? $decoded['title']),
            'suggested_tags' => is_array($decoded['suggested_tags'] ?? null) ? $decoded['suggested_tags'] : [],
        ];
    }

    /**
     * Generate gambar thumbnail artikel via Gemini / Imagen API & simpan ke public/assets/blog/.
     */
    private function generateCoverImageWithGemini(string $title, string $altPrompt, ?string &$lastError = null): ?string
    {
        $apiKey = trim((string) config('services.gemini.api_key'));
        if ($apiKey === '') {
            $lastError = 'GEMINI_API_KEY kosong.';
            return null;
        }

        $imagePrompt = "Clean modern 3D editorial business illustration for an Indonesian HRIS & Payroll blog article titled '{$title}'. Visual concept: {$altPrompt}. Soft white and royal blue (#0E3A8F) studio aesthetic, minimal corporate SaaS style, 16:9 landscape thumbnail, no readable text or watermarks.";

        // 1. Coba endpoint Gemini Image (generateContent + responseModalities IMAGE)
        $imageModels = array_values(array_unique(array_filter([
            trim((string) config('services.gemini.image_model', 'gemini-3.1-flash-image-preview')),
            'gemini-3.1-flash-image-preview',
            'gemini-2.5-flash-image',
            'gemini-2.0-flash-exp-image-generation',
        ])));

        foreach ($imageModels as $imgModel) {
            try {
                $res = Http::timeout(45)
                    ->acceptJson()
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$imgModel}:generateContent?key={$apiKey}", [
                        'contents' => [
                            ['parts' => [['text' => $imagePrompt]]],
                        ],
                        'generationConfig' => [
                            'responseModalities' => ['IMAGE'],
                        ],
                    ]);

                if (! $res->successful()) {
                    $lastError = "{$imgModel}: " . Str::limit((string) ($res->json('error.message') ?? $res->status()), 140);
                    continue;
                }

                $parts = $res->json('candidates.0.content.parts') ?? [];
                foreach ($parts as $part) {
                    $inline = $part['inlineData'] ?? $part['inline_data'] ?? null;
                    if (! empty($inline['data'])) {
                        $saved = $this->saveBase64CoverImage(
                            (string) $inline['data'],
                            (string) ($inline['mimeType'] ?? $inline['mime_type'] ?? 'image/png')
                        );
                        if ($saved) {
                            $lastError = null;
                            return $saved;
                        }
                    }
                }
                $lastError = "{$imgModel}: respons tidak berisi data gambar.";
            } catch (\Throwable $e) {
                $lastError = "{$imgModel}: " . Str::limit($e->getMessage(), 120);
            }
        }

        // 2. Fallback ke Imagen predict endpoint (Imagen 4 / Imagen 3)
        foreach (['imagen-4.0-generate-001', 'imagen-3.0-generate-002'] as $imagenModel) {
            try {
                $res = Http::timeout(45)
                    ->acceptJson()
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$imagenModel}:predict?key={$apiKey}", [
                        'instances' => [['prompt' => $imagePrompt]],
                        'parameters' => ['sampleCount' => 1, 'aspectRatio' => '16:9'],
                    ]);

                $b64 = $res->json('predictions.0.bytesBase64Encoded');
                if ($res->successful() && ! empty($b64)) {
                    $saved = $this->saveBase64CoverImage((string) $b64, 'image/png');
                    if ($saved) {
                        $lastError = null;
                        return $saved;
                    }
                } else {
                    $lastError = "{$imagenModel}: " . Str::limit((string) ($res->json('error.message') ?? $res->status()), 140);
                }
            } catch (\Throwable $e) {
                $lastError = "{$imagenModel}: " . Str::limit($e->getMessage(), 120);
            }
        }

        return null;
    }

    private function saveBase64CoverImage(string $base64Data, string $mimeType): ?string
    {
        $binary = base64_decode($base64Data, true);
        if ($binary === false || strlen($binary) < 512) {
            return null;
        }

        $dir = public_path('assets/blog');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $ext = str_contains($mimeType, 'jpeg') || str_contains($mimeType, 'jpg') ? 'jpg' : 'png';
        $filename = 'ai-' . Str::uuid()->toString() . '.' . $ext;
        file_put_contents($dir . DIRECTORY_SEPARATOR . $filename, $binary);

        return '/assets/blog/' . $filename;
    }

    /**
     * Fallback otomatis: buat thumbnail PNG 1200x630 (standar OpenGraph) dengan PHP GD
     * ketika API key Gemini tidak memiliki akses model image generation.
     */
    private function generateBrandedPngThumbnail(string $title, string $category, string $keyword): ?string
    {
        if (! function_exists('imagecreatetruecolor')) {
            return null;
        }

        $w = 1200;
        $h = 630;
        $im = imagecreatetruecolor($w, $h);
        if (! $im) {
            return null;
        }

        $bg = imagecolorallocate($im, 244, 247, 252);       // #F4F7FC
        $white = imagecolorallocate($im, 255, 255, 255);
        $navy = imagecolorallocate($im, 10, 30, 70);        // #0A1E46
        $blue = imagecolorallocate($im, 14, 58, 143);       // #0E3A8F
        $softBlue = imagecolorallocate($im, 238, 243, 252); // #EEF3FC
        $border = imagecolorallocate($im, 220, 229, 245);   // #DCE5F5
        $amber = imagecolorallocate($im, 245, 158, 11);     // #F59E0B
        $muted = imagecolorallocate($im, 100, 116, 139);    // #64748B

        imagefilledrectangle($im, 0, 0, $w, $h, $bg);

        // Decorative right geometric card
        imagefilledrectangle($im, 780, 60, 1140, 570, $blue);
        imagefilledellipse($im, 1080, 140, 180, 180, $navy);
        imagefilledrectangle($im, 825, 250, 1095, 360, $white);
        imagefilledrectangle($im, 825, 385, 1095, 495, $softBlue);
        imagefilledrectangle($im, 855, 285, 975, 302, $blue);
        imagefilledrectangle($im, 855, 318, 1045, 330, $border);
        imagefilledrectangle($im, 855, 420, 1015, 436, $navy);
        imagefilledrectangle($im, 855, 450, 1060, 462, $border);

        // Main left white card
        imagefilledrectangle($im, 60, 60, 750, 570, $white);
        imagerectangle($im, 60, 60, 750, 570, $border);
        imagefilledrectangle($im, 60, 60, 74, 570, $blue);

        // Category pill
        imagefilledrectangle($im, 110, 110, 390, 150, $softBlue);
        imagefilledrectangle($im, 110, 110, 118, 150, $amber);

        $fontPath = collect([
            '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
            '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
            '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
            '/System/Library/Fonts/Helvetica.ttc',
        ])->first(fn ($p) => is_file($p));

        $cleanTitle = trim(preg_replace('/\s+/', ' ', $title) ?? $title);
        $wrapped = explode("\n", wordwrap($cleanTitle, 26, "\n", true));
        $wrapped = array_slice($wrapped, 0, 4);

        if ($fontPath && function_exists('imagettftext')) {
            imagettftext($im, 14, 0, 132, 136, $blue, $fontPath, strtoupper(Str::limit($category, 26, '')));
            $y = 225;
            foreach ($wrapped as $line) {
                imagettftext($im, 28, 0, 110, $y, $navy, $fontPath, $line);
                $y += 50;
            }
            if ($keyword !== '') {
                imagettftext($im, 13, 0, 110, 495, $muted, $fontPath, 'Topik: ' . Str::limit($keyword, 42));
            }
            imagettftext($im, 15, 0, 110, 535, $blue, $fontPath, 'TepatHR.ID  |  tepathr.id/artikel');
        } else {
            imagestring($im, 4, 132, 122, strtoupper(Str::limit($category, 28, '')), $blue);
            $y = 210;
            foreach ($wrapped as $line) {
                imagestring($im, 5, 110, $y, $line, $navy);
                $y += 32;
            }
            imagestring($im, 4, 110, 520, 'TepatHR.ID | tepathr.id/artikel', $blue);
        }

        $dir = public_path('assets/blog');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $filename = 'cover-' . Str::uuid()->toString() . '.png';
        imagepng($im, $dir . DIRECTORY_SEPARATOR . $filename, 6);
        imagedestroy($im);

        return '/assets/blog/' . $filename;
    }

    private function syncArticleTags(int $articleId, array $tagsInput): void
    {
        DB::table('blog_article_tag')->where('blog_article_id', $articleId)->delete();

        $tagIds = [];
        foreach ($tagsInput as $item) {
            if (is_numeric($item)) {
                $tagIds[] = (int) $item;
            } elseif (is_string($item) && trim($item) !== '') {
                $tag = $this->storeTag($item);
                $tagIds[] = (int) $tag['id'];
            }
        }

        foreach (array_unique($tagIds) as $tagId) {
            DB::table('blog_article_tag')->insertOrIgnore([
                'blog_article_id' => $articleId,
                'blog_tag_id' => $tagId,
            ]);
        }
    }

    private function attachTagsToArticles($articles): array
    {
        $ids = collect($articles)->pluck('id')->all();
        $tagMap = [];

        if (! empty($ids)) {
            $tagRows = DB::table('blog_article_tag')
                ->join('blog_tags', 'blog_tags.id', '=', 'blog_article_tag.blog_tag_id')
                ->whereIn('blog_article_tag.blog_article_id', $ids)
                ->get(['blog_article_tag.blog_article_id', 'blog_tags.id', 'blog_tags.name', 'blog_tags.slug']);

            foreach ($tagRows as $tr) {
                $tagMap[$tr->blog_article_id][] = [
                    'id' => (int) $tr->id,
                    'name' => $tr->name,
                    'slug' => $tr->slug,
                ];
            }
        }

        return collect($articles)->map(function ($row) use ($tagMap) {
            $arr = (array) $row;
            $arr['tags'] = $tagMap[$row->id] ?? [];

            return $arr;
        })->all();
    }

    private function uniqueSlug(string $table, string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'artikel-' . Str::random(6);
        $slug = $base;
        $counter = 2;

        while (
            DB::table($table)
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
