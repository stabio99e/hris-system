<?php

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CareerPortalController extends Controller
{
    private function ensureSchema(): void
    {
        if (Schema::hasTable('job_postings')) {
            Schema::table('job_postings', function (Blueprint $table) {
                if (! Schema::hasColumn('job_postings', 'thumbnail_url')) {
                    $table->string('thumbnail_url', 500)->nullable()->after('title');
                }
                if (! Schema::hasColumn('job_postings', 'slug')) {
                    $table->string('slug', 255)->nullable()->after('title');
                }
            });

            $missingSlugJobs = DB::table('job_postings')->whereNull('slug')->orWhere('slug', '')->get(['id', 'company_id', 'title']);
            foreach ($missingSlugJobs as $mj) {
                $base = Str::slug((string) $mj->title) ?: 'lowongan';
                $slug = $base;
                $counter = 2;
                while (DB::table('job_postings')->where('company_id', $mj->company_id)->where('slug', $slug)->where('id', '!=', $mj->id)->exists()) {
                    $slug = "{$base}-{$counter}";
                    $counter++;
                }
                DB::table('job_postings')->where('id', $mj->id)->update(['slug' => $slug]);
            }
        }
        if (Schema::hasTable('job_applications')) {
            Schema::table('job_applications', function (Blueprint $table) {
                if (! Schema::hasColumn('job_applications', 'onboarding_token')) {
                    $table->string('onboarding_token', 80)->nullable()->unique()->after('stage');
                }
                if (! Schema::hasColumn('job_applications', 'onboarding_data')) {
                    $table->json('onboarding_data')->nullable()->after('onboarding_token');
                }
                if (! Schema::hasColumn('job_applications', 'onboarding_submitted_at')) {
                    $table->timestamp('onboarding_submitted_at')->nullable()->after('onboarding_data');
                }
                if (! Schema::hasColumn('job_applications', 'onboarding_revision_note')) {
                    $table->text('onboarding_revision_note')->nullable()->after('onboarding_submitted_at');
                }
                if (! Schema::hasColumn('job_applications', 'onboarding_revision_requested_at')) {
                    $table->timestamp('onboarding_revision_requested_at')->nullable()->after('onboarding_revision_note');
                }
                if (! Schema::hasColumn('job_applications', 'migrated_employee_id')) {
                    $table->unsignedBigInteger('migrated_employee_id')->nullable()->after('onboarding_revision_requested_at');
                }
            });
        }
    }

    private function careerTheme(Company $company): array
    {
        $settings = is_array($company->settings) ? $company->settings : [];
        $template = (string) ($settings['career_template'] ?? 'classic');
        $primaryColor = (string) ($settings['career_primary_color'] ?? '');
        $accentColor = (string) ($settings['career_accent_color'] ?? '');

        return [
            'template' => in_array($template, ['classic', 'modern', 'minimal'], true) ? $template : 'classic',
            'primary_color' => preg_match('/^#[0-9A-Fa-f]{6}$/', $primaryColor) ? $primaryColor : '#0E3A8F',
            'accent_color' => preg_match('/^#[0-9A-Fa-f]{6}$/', $accentColor) ? $accentColor : '#10B981',
            'hero_title' => (string) ($settings['career_hero_title'] ?? ''),
            'hero_subtitle' => (string) ($settings['career_hero_subtitle'] ?? ''),
            'about_company' => (string) ($settings['career_about'] ?? ''),
        ];
    }

    public function index(string $careerSlug): Response|RedirectResponse
    {
        $this->ensureSchema();
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404, 'Portal karir perusahaan tidak ditemukan atau sedang nonaktif.');

        if ($redirect = $this->redirectToSubdomainIfMainHost($company, '/')) {
            return $redirect;
        }

        $jobs = DB::table('job_postings')
            ->leftJoin('branches', 'branches.id', '=', 'job_postings.branch_id')
            ->leftJoin('departments', 'departments.id', '=', 'job_postings.department_id')
            ->where('job_postings.company_id', $company->id)
            ->whereNull('job_postings.deleted_at')
            ->where('job_postings.status', 'open')
            ->orderByDesc('job_postings.id')
            ->get([
                'job_postings.id',
                'job_postings.slug',
                'job_postings.title',
                'job_postings.thumbnail_url',
                'job_postings.description',
                'job_postings.employment_type',
                'job_postings.salary_min',
                'job_postings.salary_max',
                'job_postings.created_at',
                'branches.name as branch_name',
                'branches.city as branch_city',
                'departments.name as department_name',
            ]);

        $storageZone = app(\App\Services\StorageZoneService::class);
        $jobs = $jobs->map(function ($job) use ($storageZone) {
            if (! empty($job->thumbnail_url)) {
                $job->thumbnail_url = $storageZone->resolveMediaUrl((string) $job->thumbnail_url, 180);
            }
            return $job;
        });

        $resolvedLogo = $storageZone->resolveMediaUrl($company->logo_url, 180);

        $branches = DB::table('branches')
            ->where('company_id', $company->id)
            ->orderByDesc('is_headquarters')
            ->orderBy('name')
            ->get(['id', 'name', 'city', 'is_headquarters']);

        $departments = DB::table('departments')
            ->where('company_id', $company->id)
            ->whereNull('deleted_at')
            ->orderBy('name')
            ->pluck('name')
            ->all();

        $canonicalUrl = request()->getHost() === $this->subdomainHost($company->slug)
            ? url('/')
            : "https://{$this->subdomainHost($company->slug)}/";

        $theme = $this->careerTheme($company);
        $seoTitle = "Karir di {$company->name} — Portal Lowongan Resmi";
        $heroSub = $theme['hero_subtitle'] ?: ($theme['about_company'] ?: 'Temukan peluang karir terbaik sesuai minat dan keahlian Anda. Kirimkan CV langsung ke tim HR kami tanpa perantara.');
        $seoDesc = \Illuminate\Support\Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($heroSub))) . ' Tersedia ' . $jobs->count() . ' lowongan kerja terbaru di ' . $company->name . '.', 160);
        $ogImage = $resolvedLogo ?: url('/assets/images/ilustrasi.jpg');

        return Inertia::render('Public/CareerPortal', [
            'company' => [
                'id' => $company->id,
                'name' => $company->name,
                'slug' => $company->slug,
                'industry' => $company->industry,
                'logo_url' => $resolvedLogo,
            ],
            'jobs' => $jobs,
            'branches' => $branches,
            'departments' => $departments,
            'theme' => $theme,
            'seo' => [
                'title' => $seoTitle,
                'description' => $seoDesc,
                'keywords' => "karir {$company->name}, lowongan kerja {$company->name}, rekrutmen {$company->name}, portal karir",
                'site_name' => $company->name,
                'og_type' => 'website',
                'canonical_url' => $canonicalUrl,
                'og_image' => $ogImage,
                'json_ld' => [
                    '@context' => 'https://schema.org',
                    '@type' => 'CollectionPage',
                    'name' => $seoTitle,
                    'description' => $seoDesc,
                    'url' => $canonicalUrl,
                    'publisher' => [
                        '@type' => 'Organization',
                        'name' => $company->name,
                        'logo' => $resolvedLogo ?: $ogImage,
                    ],
                ],
            ],
            'applyBasePath' => request()->getHost() === $this->subdomainHost($company->slug)
                ? ''
                : "/karir/{$company->slug}",
        ]);
    }

    public function show(string $careerSlug, string $jobSlug): Response|RedirectResponse
    {
        $this->ensureSchema();
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404);

        if ($redirect = $this->redirectToSubdomainIfMainHost($company, "/lowongan/{$jobSlug}")) {
            return $redirect;
        }

        $selectCols = [
            'job_postings.id',
            'job_postings.slug',
            'job_postings.department_id',
            'job_postings.title',
            'job_postings.thumbnail_url',
            'job_postings.description',
            'job_postings.employment_type',
            'job_postings.salary_min',
            'job_postings.salary_max',
            'job_postings.created_at',
            'branches.name as branch_name',
            'branches.city as branch_city',
            'departments.name as department_name',
        ];

        $job = DB::table('job_postings')
            ->leftJoin('branches', 'branches.id', '=', 'job_postings.branch_id')
            ->leftJoin('departments', 'departments.id', '=', 'job_postings.department_id')
            ->where('job_postings.company_id', $company->id)
            ->where('job_postings.slug', $jobSlug)
            ->whereNull('job_postings.deleted_at')
            ->where('job_postings.status', 'open')
            ->first($selectCols);

        if (! $job && ctype_digit($jobSlug)) {
            $job = DB::table('job_postings')
                ->leftJoin('branches', 'branches.id', '=', 'job_postings.branch_id')
                ->leftJoin('departments', 'departments.id', '=', 'job_postings.department_id')
                ->where('job_postings.company_id', $company->id)
                ->where('job_postings.id', (int) $jobSlug)
                ->whereNull('job_postings.deleted_at')
                ->where('job_postings.status', 'open')
                ->first($selectCols);
        }

        abort_unless($job !== null, 404, 'Lowongan tidak ditemukan atau sudah ditutup.');

        $relatedJobs = DB::table('job_postings')
            ->leftJoin('branches', 'branches.id', '=', 'job_postings.branch_id')
            ->leftJoin('departments', 'departments.id', '=', 'job_postings.department_id')
            ->where('job_postings.company_id', $company->id)
            ->where('job_postings.id', '!=', $job->id)
            ->whereNull('job_postings.deleted_at')
            ->where('job_postings.status', 'open')
            ->orderByRaw('CASE WHEN job_postings.department_id = ? THEN 0 ELSE 1 END', [$job->department_id ?? 0])
            ->orderByDesc('job_postings.id')
            ->limit(4)
            ->get([
                'job_postings.id',
                'job_postings.slug',
                'job_postings.title',
                'job_postings.thumbnail_url',
                'job_postings.employment_type',
                'job_postings.salary_min',
                'job_postings.salary_max',
                'branches.name as branch_name',
                'departments.name as department_name',
            ]);

        $storageZone = app(\App\Services\StorageZoneService::class);
        if (! empty($job->thumbnail_url)) {
            $job->thumbnail_url = $storageZone->resolveMediaUrl((string) $job->thumbnail_url, 180);
        }
        $relatedJobs = $relatedJobs->map(function ($item) use ($storageZone) {
            if (! empty($item->thumbnail_url)) {
                $item->thumbnail_url = $storageZone->resolveMediaUrl((string) $item->thumbnail_url, 180);
            }
            return $item;
        });
        $resolvedLogo = $storageZone->resolveMediaUrl($company->logo_url, 180);

        $jobPathSegment = $job->slug ?: $job->id;
        $canonicalUrl = request()->getHost() === $this->subdomainHost($company->slug)
            ? url("/lowongan/{$jobPathSegment}")
            : "https://{$this->subdomainHost($company->slug)}/lowongan/{$jobPathSegment}";

        $seoTitle = "{$job->title} — Karir {$company->name}";
        $plainDesc = \Illuminate\Support\Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags((string) ($job->description ?? '')))), 160)
            ?: "Lamar posisi {$job->title} di {$company->name}.";
        $ogImage = $job->thumbnail_url ?: ($resolvedLogo ?: url('/assets/images/ilustrasi.jpg'));
        $employmentMap = [
            'full_time' => 'FULL_TIME',
            'part_time' => 'PART_TIME',
            'contract' => 'CONTRACTOR',
            'internship' => 'INTERN',
            'freelance' => 'TEMPORARY',
        ];
        $jobSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'JobPosting',
            'title' => $job->title,
            'description' => $job->description ?: $plainDesc,
            'datePosted' => $job->created_at ? substr((string) $job->created_at, 0, 10) : now()->toDateString(),
            'employmentType' => $employmentMap[$job->employment_type] ?? 'FULL_TIME',
            'hiringOrganization' => [
                '@type' => 'Organization',
                'name' => $company->name,
                'logo' => $resolvedLogo ?: $ogImage,
            ],
            'jobLocation' => [
                '@type' => 'Place',
                'address' => [
                    '@type' => 'PostalAddress',
                    'addressLocality' => $job->branch_city ?: ($job->branch_name ?: 'Indonesia'),
                    'addressCountry' => 'ID',
                ],
            ],
        ];
        if ($job->salary_min || $job->salary_max) {
            $jobSchema['baseSalary'] = [
                '@type' => 'MonetaryAmount',
                'currency' => 'IDR',
                'value' => array_filter([
                    '@type' => 'QuantitativeValue',
                    'minValue' => $job->salary_min ? (float) $job->salary_min : null,
                    'maxValue' => $job->salary_max ? (float) $job->salary_max : null,
                    'unitText' => 'MONTH',
                ], fn ($v) => $v !== null),
            ];
        }

        return Inertia::render('Public/CareerJobDetail', [
            'company' => [
                'id' => $company->id,
                'name' => $company->name,
                'slug' => $company->slug,
                'industry' => $company->industry,
                'logo_url' => $resolvedLogo,
            ],
            'job' => $job,
            'relatedJobs' => $relatedJobs,
            'theme' => $this->careerTheme($company),
            'seo' => [
                'title' => $seoTitle,
                'description' => $plainDesc,
                'keywords' => "lowongan {$job->title}, karir {$company->name}, " . ($job->department_name ?: 'loker'),
                'site_name' => $company->name,
                'og_type' => 'article',
                'canonical_url' => $canonicalUrl,
                'og_image' => $ogImage,
                'json_ld' => $jobSchema,
            ],
            'basePath' => request()->getHost() === $this->subdomainHost($company->slug)
                ? ''
                : "/karir/{$company->slug}",
        ]);
    }

    public function sitemap(string $careerSlug): \Illuminate\Http\Response
    {
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404);

        $baseUrl = 'https://' . $this->subdomainHost($company->slug);
        if (request()->getHost() !== $this->subdomainHost($company->slug)) {
            $baseUrl = url("/karir/{$company->slug}");
        }

        $jobs = DB::table('job_postings')
            ->where('company_id', $company->id)
            ->whereNull('deleted_at')
            ->where('status', 'open')
            ->orderByDesc('id')
            ->get(['id', 'slug', 'updated_at']);

        $items = "    <url>\n"
            . "        <loc>{$baseUrl}</loc>\n"
            . "        <lastmod>" . now()->toAtomString() . "</lastmod>\n"
            . "        <changefreq>daily</changefreq>\n"
            . "        <priority>1.0</priority>\n"
            . "    </url>\n";

        foreach ($jobs as $job) {
            $lastmod = $job->updated_at ? \Illuminate\Support\Carbon::parse($job->updated_at)->toAtomString() : now()->toAtomString();
            $jSeg = $job->slug ?: $job->id;
            $items .= "    <url>\n"
                . "        <loc>{$baseUrl}/lowongan/{$jSeg}</loc>\n"
                . "        <lastmod>{$lastmod}</lastmod>\n"
                . "        <changefreq>weekly</changefreq>\n"
                . "        <priority>0.8</priority>\n"
                . "    </url>\n";
        }

        $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
            . "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n"
            . $items
            . "</urlset>";

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    public function apply(Request $request, string $careerSlug, int $jobId): RedirectResponse
    {
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404);

        $job = DB::table('job_postings')
            ->where('id', $jobId)
            ->where('company_id', $company->id)
            ->whereNull('deleted_at')
            ->where('status', 'open')
            ->first();

        abort_unless($job !== null, 404, 'Lowongan tidak ditemukan atau sudah ditutup.');

        $data = $request->validate([
            'full_name' => 'required|string|max:150',
            'email' => 'required|email|max:150',
            'phone' => 'nullable|string|max:30',
            'linkedin_url' => 'nullable|url|max:255',
            'resume' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
            'notes' => 'nullable|string|max:1000',
        ]);

        $resumePath = null;
        if ($request->hasFile('resume')) {
            $storedResume = app(\App\Services\StorageZoneService::class)->storePrivateFile($request->file('resume'), [
                'company_id' => $company->id,
                'module' => 'career_resumes',
            ]);
            $resumePath = 'private://' . $storedResume['uuid'];
        }

        $existingApplicant = DB::table('applicants')
            ->where('company_id', $company->id)
            ->where('email', $data['email'])
            ->first();

        if ($existingApplicant) {
            $applicantId = $existingApplicant->id;
            DB::table('applicants')->where('id', $applicantId)->update([
                'full_name' => $data['full_name'],
                'phone' => $data['phone'] ?? $existingApplicant->phone,
                'linkedin_url' => $data['linkedin_url'] ?? $existingApplicant->linkedin_url,
                'resume_url' => $resumePath ?: $existingApplicant->resume_url,
                'updated_at' => now(),
            ]);
        } else {
            $applicantId = DB::table('applicants')->insertGetId([
                'company_id' => $company->id,
                'full_name' => $data['full_name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'resume_url' => $resumePath,
                'linkedin_url' => $data['linkedin_url'] ?? null,
                'source' => 'career_portal',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $alreadyApplied = DB::table('job_applications')
            ->where('company_id', $company->id)
            ->where('job_posting_id', $job->id)
            ->where('applicant_id', $applicantId)
            ->exists();

        if ($alreadyApplied) {
            return back()->withErrors(['email' => 'Email Anda sudah terdaftar melamar pada posisi ini.']);
        }

        $applicationId = DB::table('job_applications')->insertGetId([
            'company_id' => $company->id,
            'job_posting_id' => $job->id,
            'applicant_id' => $applicantId,
            'stage' => 'applied',
            'notes' => $data['notes'] ?? null,
            'applied_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        app(\App\Services\AuditLogService::class)->record('application.submitted', 'JobApplication', $applicationId, null, [
            'job_title' => $job->title,
            'applicant' => $data['full_name'],
            'email' => $data['email'],
        ], $company->id);

        return back()->with('success', "Lamaran Anda untuk posisi {$job->title} berhasil dikirim ke {$company->name}.");
    }

    public function showOnboarding(string $careerSlug, string $token): Response|RedirectResponse
    {
        $this->ensureSchema();
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404);

        if ($redirect = $this->redirectToSubdomainIfMainHost($company, "/onboarding/{$token}")) {
            return $redirect;
        }

        $row = DB::table('job_applications')
            ->join('applicants', 'applicants.id', '=', 'job_applications.applicant_id')
            ->join('job_postings', 'job_postings.id', '=', 'job_applications.job_posting_id')
            ->where('job_applications.company_id', $company->id)
            ->where('job_applications.onboarding_token', $token)
            ->where('job_applications.stage', 'hired')
            ->first([
                'job_applications.id',
                'job_applications.onboarding_token',
                'job_applications.onboarding_data',
                'job_applications.onboarding_submitted_at',
                'job_applications.onboarding_revision_note',
                'job_applications.onboarding_revision_requested_at',
                'job_applications.migrated_employee_id',
                'job_postings.title as job_title',
                'applicants.full_name',
                'applicants.email',
                'applicants.phone',
            ]);

        abort_unless($row !== null, 404, 'Tautan onboarding tidak ditemukan atau belum berstatus Hired.');
        abort_if(! empty($row->migrated_employee_id), 404);

        $isLocked = ! empty($row->onboarding_submitted_at) && empty($row->onboarding_revision_requested_at);

        $storageZone = app(\App\Services\StorageZoneService::class);
        $existing = is_string($row->onboarding_data)
            ? (json_decode($row->onboarding_data, true) ?: [])
            : (is_array($row->onboarding_data) ? $row->onboarding_data : []);

        $photoPreview = ! $isLocked && ! empty($existing['photo_url'])
            ? $storageZone->resolveMediaUrl((string) $existing['photo_url'], 180)
            : null;

        return Inertia::render('Public/CandidateOnboarding', [
            'company' => [
                'id' => $company->id,
                'name' => $company->name,
                'slug' => $company->slug,
                'industry' => $company->industry,
                'logo_url' => $storageZone->resolveMediaUrl($company->logo_url, 180),
            ],
            'theme' => $this->careerTheme($company),
            'token' => $token,
            'jobTitle' => $row->job_title,
            'submittedAt' => $row->onboarding_submitted_at,
            'alreadyMigrated' => ! empty($row->migrated_employee_id),
            'isLocked' => $isLocked,
            'revisionNote' => ! empty($row->onboarding_revision_requested_at) ? $row->onboarding_revision_note : null,
            'existingData' => $isLocked ? [] : array_merge([
                'full_name' => $row->full_name,
                'email' => $row->email,
                'phone' => $row->phone,
                'nik_ktp' => '',
                'gender' => 'male',
                'birth_date' => '',
                'marital_status' => 'single',
                'address' => '',
                'ptkp_status' => 'TK/0',
                'npwp' => '',
                'bpjs_kes_number' => '',
                'bpjs_tk_number' => '',
                'bank_name' => '',
                'bank_account_number' => '',
                'bank_account_holder' => '',
            ], $existing, ['photo_preview_url' => $photoPreview]),
            'submitUrl' => request()->getHost() === $this->subdomainHost($company->slug)
                ? "/onboarding/{$token}"
                : "/karir/{$company->slug}/onboarding/{$token}",
        ]);
    }

    public function submitOnboarding(Request $request, string $careerSlug, string $token): RedirectResponse
    {
        $this->ensureSchema();
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404);

        $row = DB::table('job_applications')
            ->where('company_id', $company->id)
            ->where('onboarding_token', $token)
            ->where('stage', 'hired')
            ->first();

        abort_unless($row !== null, 404);
        abort_if(! empty($row->migrated_employee_id), 404);
        if (! empty($row->onboarding_submitted_at) && empty($row->onboarding_revision_requested_at)) {
            return back()->withErrors(['onboarding' => 'Data onboarding sudah terkirim dan terkunci. Hubungi HR jika perlu revisi.']);
        }

        $data = $request->validate([
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:30',
            'photo' => 'nullable|image|max:2048',
            'nik_ktp' => 'required|digits:16',
            'gender' => 'required|in:male,female',
            'birth_date' => 'required|date|before:today',
            'marital_status' => 'required|in:single,married,divorced,widowed',
            'address' => 'required|string|max:1000',
            'ptkp_status' => 'required|in:TK/0,TK/1,TK/2,TK/3,K/0,K/1,K/2,K/3',
            'npwp' => 'nullable|string|max:25',
            'bpjs_kes_number' => 'nullable|string|max:25',
            'bpjs_tk_number' => 'nullable|string|max:25',
            'bank_name' => 'required|string|max:100',
            'bank_account_number' => 'required|string|max:50',
            'bank_account_holder' => 'required|string|max:255',
        ]);

        $existing = is_string($row->onboarding_data)
            ? (json_decode($row->onboarding_data, true) ?: [])
            : (is_array($row->onboarding_data) ? $row->onboarding_data : []);

        unset($data['photo']);
        $photoUrl = $existing['photo_url'] ?? null;
        if ($request->hasFile('photo')) {
            $storedPhoto = app(\App\Services\StorageZoneService::class)->storePrivateFile($request->file('photo'), [
                'company_id' => $company->id,
                'module' => 'employee_photos',
            ]);
            $photoUrl = 'private://' . $storedPhoto['uuid'];
        }
        $data['photo_url'] = $photoUrl;

        DB::table('job_applications')
            ->where('id', $row->id)
            ->update([
                'onboarding_data' => json_encode($data),
                'onboarding_submitted_at' => now(),
                'onboarding_revision_requested_at' => null,
                'onboarding_revision_note' => null,
                'updated_at' => now(),
            ]);

        app(\App\Services\AuditLogService::class)->record('application.onboarding_submitted', 'JobApplication', $row->id, null, [
            'full_name' => $data['full_name'],
            'email' => $data['email'],
        ], $company->id);

        return back()->with('success', 'Data karyawan Anda berhasil dikirim! Tim HR akan memverifikasi dan memigrasikan data Anda.');
    }

    private function resolveCompanyBySlug(string $careerSlug): ?Company
    {
        $slug = strtolower(trim($careerSlug));
        if ($slug === '') {
            return null;
        }

        $company = Company::withoutGlobalScopes()
            ->where('slug', $slug)
            ->first();

        if (! $company) {
            return null;
        }

        $settings = is_array($company->settings) ? $company->settings : [];
        if (! empty($settings['career_suspended_by_ops'])) {
            throw new \Illuminate\Http\Exceptions\HttpResponseException(
                response('Portal karir perusahaan ini sedang ditangguhkan oleh operator platform.', 410, [
                    'X-Robots-Tag' => 'noindex, nofollow, noarchive',
                    'Cache-Control' => 'no-store, no-cache, must-revalidate',
                ])
            );
        }

        if (array_key_exists('career_enabled', $settings) && ! $settings['career_enabled']) {
            return null;
        }

        return $company;
    }

    private function redirectToSubdomainIfMainHost(Company $company, string $subPath = '/'): ?RedirectResponse
    {
        $currentHost = strtolower((string) request()->getHost());
        if (in_array($currentHost, ['localhost', '127.0.0.1'], true) || app()->environment('local')) {
            return null;
        }

        $targetHost = strtolower($this->subdomainHost($company->slug));
        if ($currentHost === $targetHost) {
            return null;
        }

        $scheme = app()->environment('production') ? 'https' : (request()->getScheme() ?: 'https');
        $path = '/' . ltrim($subPath, '/');

        return redirect()->away("{$scheme}://{$targetHost}{$path}", 301);
    }

    private function subdomainHost(string $slug): string
    {
        $appHost = parse_url((string) config('app.url', 'https://tepathr.id'), PHP_URL_HOST) ?: 'tepathr.id';
        $rootHost = preg_replace('/^www\./', '', $appHost);

        return "{$slug}.{$rootHost}";
    }
}
