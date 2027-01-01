<?php

use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\CareerPortalController;
use App\Http\Controllers\Portal\FinancePortalController;
use App\Http\Controllers\Portal\HrPortalController;
use App\Http\Controllers\Portal\ManagerPortalController;
use App\Http\Controllers\PlatformOpsController;
use App\Http\Controllers\RegistrationOrderController;
use App\Http\Controllers\SeoTopicController;
use App\Http\Controllers\TripayCallbackController;
use App\Http\Middleware\EnsureActiveSubscription;
use App\Http\Middleware\EnsurePlanFeature;
use App\Http\Middleware\EnsurePlatformAdmin;
use App\Http\Middleware\EnsurePortalRole;
use App\Http\Middleware\ForceNoIndexHeader;
use App\Http\Middleware\ResolveWorkspaceContext;
use App\Models\CompanyUser;
use App\Services\PricingService;
use App\Services\PublicFeatureCatalog;
use App\Services\PublicSolutionCatalog;
use App\Services\RbacService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Inertia\Inertia;

// Subdomain Central Operator Portal (mis. https://ops.tepathr.id) dalam 1 sistem Laravel yang sama.
// Harus didaftarkan SEBELUM Route::get('/') agar host ops.tepathr.id langsung membuka Operator Panel.
$opsDomain = trim((string) env('OPS_DOMAIN', 'ops.tepathr.id'));
if ($opsDomain !== '') {
    Route::domain($opsDomain)->middleware(ForceNoIndexHeader::class)->group(function () {
        Route::get('/login', [PlatformOpsController::class, 'showLogin']);
        Route::post('/login', [PlatformOpsController::class, 'login']);
        Route::post('/logout', [PlatformOpsController::class, 'logout']);

        Route::middleware(EnsurePlatformAdmin::class)->group(function () {
            Route::get('/', [PlatformOpsController::class, 'dashboard']);
            Route::post('/zones', [PlatformOpsController::class, 'storeZone']);
            Route::put('/zones/{id}', [PlatformOpsController::class, 'updateZone'])->whereNumber('id');
            Route::post('/zones/{id}/test', [PlatformOpsController::class, 'testZone'])->whereNumber('id');
            Route::post('/zones/{id}/set-primary', [PlatformOpsController::class, 'setPrimaryZone'])->whereNumber('id');
            Route::post('/zones/migrate', [PlatformOpsController::class, 'migrateZone']);
            Route::post('/backups/run', [PlatformOpsController::class, 'runBackup']);
            Route::post('/logs/clear', [PlatformOpsController::class, 'clearLaravelLog']);
            Route::put('/tenants/{id}/zone', [PlatformOpsController::class, 'pinTenantZone'])->whereNumber('id');
            Route::put('/tenants/{id}/plan', [PlatformOpsController::class, 'updateTenantPlan'])->whereNumber('id');
            Route::post('/tenants/{id}/billing', [PlatformOpsController::class, 'updateTenantBilling'])->whereNumber('id');
            Route::post('/tenants/{id}/career-portal', [PlatformOpsController::class, 'updateTenantCareerPortal'])->whereNumber('id');
            Route::post('/tenants/{id}/employees', [PlatformOpsController::class, 'storeTenantEmployeeAccount'])->whereNumber('id');
            Route::post('/maintenance', [PlatformOpsController::class, 'toggleMaintenance']);
            Route::post('/tripay/config', [PlatformOpsController::class, 'saveTripayConfig']);
            Route::post('/tripay/sync-channels', [PlatformOpsController::class, 'syncTripayChannels']);
            Route::post('/transactions/{id}/check', [PlatformOpsController::class, 'checkInvoiceStatus'])->whereNumber('id');
            Route::post('/ops-users', [PlatformOpsController::class, 'storeOpsUser']);
            Route::put('/ops-users/{id}/role', [PlatformOpsController::class, 'updateOpsUserRole'])->whereNumber('id');
            Route::delete('/ops-users/{id}', [PlatformOpsController::class, 'removeOpsUser'])->whereNumber('id');
            Route::get('/registration-orders', [RegistrationOrderController::class, 'index']);
            Route::post('/registration-orders/{order}/approve', [RegistrationOrderController::class, 'approve']);
            Route::post('/registration-orders/{order}/reject', [RegistrationOrderController::class, 'reject']);

            Route::post('/blog/articles', [BlogController::class, 'storeArticle']);
            Route::post('/blog/articles/{id}', [BlogController::class, 'updateArticle'])->whereNumber('id');
            Route::delete('/blog/articles/{id}', [BlogController::class, 'deleteArticle'])->whereNumber('id');
            Route::post('/blog/categories', [BlogController::class, 'storeCategory']);
            Route::delete('/blog/categories/{id}', [BlogController::class, 'deleteCategory'])->whereNumber('id');
            Route::post('/blog/tags', [BlogController::class, 'storeTag']);
            Route::delete('/blog/tags/{id}', [BlogController::class, 'deleteTag'])->whereNumber('id');
            Route::post('/blog/ai-generate', [BlogController::class, 'generateAi']);

            Route::post('/announcements', [PlatformOpsController::class, 'storeAnnouncement']);
            Route::put('/announcements/{id}', [PlatformOpsController::class, 'updateAnnouncement'])->whereNumber('id');
            Route::post('/announcements/{id}/toggle', [PlatformOpsController::class, 'toggleAnnouncement'])->whereNumber('id');
            Route::delete('/announcements/{id}', [PlatformOpsController::class, 'deleteAnnouncement'])->whereNumber('id');
        });
    });
}

// Wildcard Subdomain Career Portal per Perusahaan (mis. https://perusahaan-a.tepathr.id)
$appHost = parse_url((string) config('app.url', 'https://tepathr.id'), PHP_URL_HOST) ?: 'tepathr.id';
$rootDomain = preg_replace('/^www\./', '', $appHost);
if ($rootDomain !== '' && ! in_array($rootDomain, ['localhost', '127.0.0.1'], true)) {
    Route::domain('{careerSlug}.' . $rootDomain)
        ->where(['careerSlug' => '^(?!www$|ops$|cdn$|api$|account$|mail$)[a-z0-9-]+$'])
        ->group(function () {
            Route::get('/', [CareerPortalController::class, 'index']);
            Route::get('/lowongan/{jobSlug}', [CareerPortalController::class, 'show'])->where('jobSlug', '[a-z0-9-]+');
            Route::post('/apply/{jobId}', [CareerPortalController::class, 'apply'])->whereNumber('jobId');
            Route::get('/onboarding/{token}', [CareerPortalController::class, 'showOnboarding'])
                ->middleware(ForceNoIndexHeader::class)
                ->where('token', '[a-zA-Z0-9-]+');
            Route::post('/onboarding/{token}', [CareerPortalController::class, 'submitOnboarding'])
                ->middleware(ForceNoIndexHeader::class)
                ->where('token', '[a-zA-Z0-9-]+');
            Route::get('/sitemap.xml', [CareerPortalController::class, 'sitemap']);
        });
}

Route::get('/karir/{careerSlug}', [CareerPortalController::class, 'index'])->where('careerSlug', '[a-z0-9-]+');
Route::get('/karir/{careerSlug}/lowongan/{jobSlug}', [CareerPortalController::class, 'show'])->where(['careerSlug' => '[a-z0-9-]+', 'jobSlug' => '[a-z0-9-]+']);
Route::post('/karir/{careerSlug}/apply/{jobId}', [CareerPortalController::class, 'apply'])->where(['careerSlug' => '[a-z0-9-]+', 'jobId' => '[0-9]+']);
Route::get('/karir/{careerSlug}/onboarding/{token}', [CareerPortalController::class, 'showOnboarding'])
    ->middleware(ForceNoIndexHeader::class)
    ->where(['careerSlug' => '[a-z0-9-]+', 'token' => '[a-zA-Z0-9-]+']);
Route::post('/karir/{careerSlug}/onboarding/{token}', [CareerPortalController::class, 'submitOnboarding'])
    ->middleware(ForceNoIndexHeader::class)
    ->where(['careerSlug' => '[a-z0-9-]+', 'token' => '[a-zA-Z0-9-]+']);

Route::get('/', function (PricingService $pricingService) {
    return Inertia::render('Landing', [
        'plans' => $pricingService->getPlans(),
    ]);
});

Route::get('/produk', function (PricingService $pricingService) {
    return Inertia::render('Public/Products', [
        'plans' => $pricingService->getPlans(),
    ]);
});

Route::get('/solusi', function () {
    return Inertia::render('Public/Solutions');
});

Route::get('/solusi/{slug}', function (string $slug) {
    $solution = PublicSolutionCatalog::find($slug);
    if (! $solution) {
        abort(404);
    }

    $related = array_values(array_filter(
        PublicSolutionCatalog::all(),
        fn ($item) => $item['slug'] !== $slug
    ));

    return Inertia::render('Public/SolutionDetail', [
        'solution' => $solution,
        'related' => array_slice($related, 0, 3),
    ]);
});

Route::get('/harga', function (PricingService $pricingService) {
    return Inertia::render('Public/Pricing', [
        'plans' => $pricingService->getPlans(),
    ]);
});

Route::get('/fitur/{slug}', function (string $slug) {
    $feature = PublicFeatureCatalog::find($slug);
    if (! $feature) {
        abort(404);
    }

    $related = array_values(array_filter(
        PublicFeatureCatalog::all(),
        fn ($item) => $item['slug'] !== $slug && $item['module'] === $feature['module']
    ));

    return Inertia::render('Public/FeatureDetail', [
        'feature' => $feature,
        'related' => array_slice($related, 0, 3),
    ]);
});

Route::get('/solusi-hris', [SeoTopicController::class, 'hub']);
Route::get('/solusi-hris/{slug}', [SeoTopicController::class, 'show'])->where('slug', '[a-z0-9-]+');

Route::get('/sitemap.xml', function () {
    $baseUrl = rtrim((string) config('app.url', url('/')), '/');
    $lastmod = now()->toAtomString();
    $urls = [
        ['loc' => "{$baseUrl}/", 'priority' => '1.0'],
        ['loc' => "{$baseUrl}/produk", 'priority' => '0.9'],
        ['loc' => "{$baseUrl}/solusi", 'priority' => '0.9'],
        ['loc' => "{$baseUrl}/harga", 'priority' => '0.9'],
        ['loc' => "{$baseUrl}/konsultasi", 'priority' => '0.8'],
        ['loc' => "{$baseUrl}/login", 'priority' => '0.7'],
        ['loc' => "{$baseUrl}/register", 'priority' => '0.8'],
    ];

    foreach (PublicFeatureCatalog::slugs() as $slug) {
        $urls[] = ['loc' => "{$baseUrl}/fitur/{$slug}", 'priority' => '0.8'];
    }

    foreach (PublicSolutionCatalog::slugs() as $slug) {
        $urls[] = ['loc' => "{$baseUrl}/solusi/{$slug}", 'priority' => '0.8'];
    }

    $urls[] = ['loc' => "{$baseUrl}/solusi-hris", 'priority' => '0.9'];
    foreach (app(\App\Services\SeoLandingCatalog::class)->all() as $topic) {
        $urls[] = ['loc' => "{$baseUrl}/solusi-hris/{$topic['slug']}", 'priority' => '0.9'];
    }

    $urls[] = ['loc' => "{$baseUrl}/artikel", 'priority' => '0.9'];
    foreach (app(\App\Services\BlogService::class)->publishedSlugs() as $slug) {
        $urls[] = ['loc' => "{$baseUrl}/artikel/{$slug}", 'priority' => '0.8'];
    }

    // Active Company Career Portals & Open Job Postings
    $appHost = parse_url($baseUrl, PHP_URL_HOST) ?: 'tepathr.id';
    $rootDomain = preg_replace('/^www\./', '', $appHost);
    $companies = \App\Models\Company::withoutGlobalScopes()
        ->whereNotNull('slug')
        ->where('slug', '!=', '')
        ->get(['id', 'slug', 'settings']);

    foreach ($companies as $comp) {
        $cSettings = is_array($comp->settings) ? $comp->settings : [];
        $enabled = array_key_exists('career_enabled', $cSettings) ? (bool) $cSettings['career_enabled'] : true;
        $suspendedByOps = ! empty($cSettings['career_suspended_by_ops']);
        if (! $enabled || $suspendedByOps) {
            continue;
        }
        $careerBase = in_array($rootDomain, ['localhost', '127.0.0.1'], true)
            ? "{$baseUrl}/karir/{$comp->slug}"
            : "https://{$comp->slug}.{$rootDomain}";
        $urls[] = ['loc' => $careerBase, 'priority' => '0.8'];

        $openJobs = DB::table('job_postings')
            ->where('company_id', $comp->id)
            ->whereNull('deleted_at')
            ->where('status', 'open')
            ->get(['id', 'slug']);
        foreach ($openJobs as $jRow) {
            $jSeg = ! empty($jRow->slug) ? $jRow->slug : $jRow->id;
            $urls[] = ['loc' => "{$careerBase}/lowongan/{$jSeg}", 'priority' => '0.7'];
        }
    }

    $items = '';
    foreach ($urls as $u) {
        $items .= "    <url>\n"
            . "        <loc>{$u['loc']}</loc>\n"
            . "        <lastmod>{$lastmod}</lastmod>\n"
            . "        <changefreq>weekly</changefreq>\n"
            . "        <priority>{$u['priority']}</priority>\n"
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
});

Route::get('/artikel', [BlogController::class, 'index']);
Route::get('/artikel/{slug}', [BlogController::class, 'show']);
Route::get('/pengumuman/{slug}', [AnnouncementController::class, 'show'])->where('slug', '[a-z0-9-]+');

Route::get('/login', function () {
    return Inertia::render('Auth/Login');
})->name('login');

Route::post('/login', function (Request $request) {
    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    // Anti brute-force: maks 5 percobaan per email+IP, lalu terkunci 1 menit.
    $throttleKey = Str::lower($credentials['email']) . '|' . $request->ip();
    if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
        $seconds = RateLimiter::availableIn($throttleKey);
        return back()->withErrors([
            'email' => "Terlalu banyak percobaan login. Coba lagi dalam {$seconds} detik.",
        ]);
    }

    if (! Auth::attempt($credentials, $request->boolean('remember'))) {
        RateLimiter::hit($throttleKey, 60);
        return back()->withErrors(['email' => 'Email atau kata sandi salah.']);
    }

    RateLimiter::clear($throttleKey);
    $request->session()->regenerate();
    $user = $request->user();

    // Akun yang dinonaktifkan di semua workspace tidak boleh masuk.
    $activeMemberships = CompanyUser::where('user_id', $user->id)->where('status', 'active')->get();
    if ($activeMemberships->isEmpty()) {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return back()->withErrors(['email' => 'Akun Anda tidak aktif atau belum terdaftar pada workspace manapun.']);
    }

    // Arahkan ke portal sesuai role & permissions pada workspace aktif yang memiliki akses web portal
    $rbac = app(RbacService::class);
    $resolvedHome = null;
    $chosenMembership = null;

    foreach ($activeMemberships->sortByDesc('last_switched_at') as $cand) {
        $homeCandidate = $rbac->resolveHomePortal($user, $cand, (bool) $cand->is_owner);
        if ($homeCandidate !== null) {
            $resolvedHome = $homeCandidate;
            $chosenMembership = $cand;
            break;
        }
    }

    if ($resolvedHome === null) {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return back()->withErrors([
            'email' => 'Role Employee hanya dapat mengakses aplikasi mobile, bukan portal web.',
        ]);
    }

    if ($chosenMembership) {
        $chosenMembership->update(['last_switched_at' => now()]);
    }

    // Hindari redirect->intended() ke URL portal role akun sebelumnya yang menyebabkan 403
    $request->session()->forget('url.intended');

    return redirect($resolvedHome['url']);
});

Route::post('/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();
    return redirect('/login');
});

Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
Route::post('/register', [RegisteredUserController::class, 'store']);
Route::get('/konsultasi', [RegisteredUserController::class, 'createConsultation'])->name('consultation');
Route::post('/konsultasi', [RegisteredUserController::class, 'storeConsultation']);
Route::redirect('/booking-demo', '/konsultasi');

// Fallback path /platform-ops untuk testing lokal (http://127.0.0.1:8000/platform-ops).
// Di produksi, set OPS_SUBDOMAIN_ONLY=true di .env agar hanya bisa diakses via https://ops.tepathr.id.
if (! filter_var(env('OPS_SUBDOMAIN_ONLY', false), FILTER_VALIDATE_BOOLEAN)) {
    Route::prefix('platform-ops')->middleware(ForceNoIndexHeader::class)->group(function () {
        Route::get('/login', [PlatformOpsController::class, 'showLogin'])->name('ops.login');
        Route::post('/login', [PlatformOpsController::class, 'login']);
        Route::post('/logout', [PlatformOpsController::class, 'logout']);

        Route::middleware(EnsurePlatformAdmin::class)->group(function () {
            Route::get('/', [PlatformOpsController::class, 'dashboard'])->name('ops.dashboard');
            Route::post('/zones', [PlatformOpsController::class, 'storeZone']);
            Route::put('/zones/{id}', [PlatformOpsController::class, 'updateZone'])->whereNumber('id');
            Route::post('/zones/{id}/test', [PlatformOpsController::class, 'testZone'])->whereNumber('id');
            Route::post('/zones/{id}/set-primary', [PlatformOpsController::class, 'setPrimaryZone'])->whereNumber('id');
            Route::post('/zones/migrate', [PlatformOpsController::class, 'migrateZone']);
            Route::post('/backups/run', [PlatformOpsController::class, 'runBackup']);
            Route::post('/logs/clear', [PlatformOpsController::class, 'clearLaravelLog']);
            Route::put('/tenants/{id}/zone', [PlatformOpsController::class, 'pinTenantZone'])->whereNumber('id');
            Route::put('/tenants/{id}/plan', [PlatformOpsController::class, 'updateTenantPlan'])->whereNumber('id');
            Route::post('/tenants/{id}/billing', [PlatformOpsController::class, 'updateTenantBilling'])->whereNumber('id');
            Route::post('/tenants/{id}/career-portal', [PlatformOpsController::class, 'updateTenantCareerPortal'])->whereNumber('id');
            Route::post('/tenants/{id}/employees', [PlatformOpsController::class, 'storeTenantEmployeeAccount'])->whereNumber('id');
            Route::post('/maintenance', [PlatformOpsController::class, 'toggleMaintenance']);
            Route::post('/tripay/config', [PlatformOpsController::class, 'saveTripayConfig']);
            Route::post('/tripay/sync-channels', [PlatformOpsController::class, 'syncTripayChannels']);
            Route::post('/transactions/{id}/check', [PlatformOpsController::class, 'checkInvoiceStatus'])->whereNumber('id');
            Route::post('/ops-users', [PlatformOpsController::class, 'storeOpsUser']);
            Route::put('/ops-users/{id}/role', [PlatformOpsController::class, 'updateOpsUserRole'])->whereNumber('id');
            Route::delete('/ops-users/{id}', [PlatformOpsController::class, 'removeOpsUser'])->whereNumber('id');

            Route::post('/blog/articles', [BlogController::class, 'storeArticle']);
            Route::post('/blog/articles/{id}', [BlogController::class, 'updateArticle'])->whereNumber('id');
            Route::delete('/blog/articles/{id}', [BlogController::class, 'deleteArticle'])->whereNumber('id');
            Route::post('/blog/categories', [BlogController::class, 'storeCategory']);
            Route::delete('/blog/categories/{id}', [BlogController::class, 'deleteCategory'])->whereNumber('id');
            Route::post('/blog/tags', [BlogController::class, 'storeTag']);
            Route::delete('/blog/tags/{id}', [BlogController::class, 'deleteTag'])->whereNumber('id');
            Route::post('/blog/ai-generate', [BlogController::class, 'generateAi']);

            Route::post('/announcements', [PlatformOpsController::class, 'storeAnnouncement']);
            Route::put('/announcements/{id}', [PlatformOpsController::class, 'updateAnnouncement'])->whereNumber('id');
            Route::post('/announcements/{id}/toggle', [PlatformOpsController::class, 'toggleAnnouncement'])->whereNumber('id');
            Route::delete('/announcements/{id}', [PlatformOpsController::class, 'deleteAnnouncement'])->whereNumber('id');
        });
    });
}

// Signed Private Media Gateway (siap diproksi via https://cdn.tepathr.id/media/private/{uuid})
Route::get('/media/private/{uuid}', [PlatformOpsController::class, 'streamPrivateMedia'])
    ->middleware(ForceNoIndexHeader::class)
    ->name('media.private.show');

// Halaman operator platform: terbuka di APP_ENV=local, wajib login + PLATFORM_ADMIN_EMAILS di production.
Route::middleware([ForceNoIndexHeader::class, EnsurePlatformAdmin::class])->group(function () {
    Route::get('/registration-orders', [RegistrationOrderController::class, 'index']);
    Route::post('/registration-orders/{order}/approve', [RegistrationOrderController::class, 'approve']);
    Route::post('/registration-orders/{order}/reject', [RegistrationOrderController::class, 'reject']);
});

Route::post('/callbacks/tripay', [TripayCallbackController::class, 'handle']);

Route::prefix('portal')->middleware(['auth', ResolveWorkspaceContext::class, EnsureActiveSubscription::class, ForceNoIndexHeader::class])->group(function () {
    // Shared Workspace & Branch Switcher (accessible by HR, Manager, and Finance portals)
    Route::post('switch-workspace', [HrPortalController::class, 'switchWorkspace']);

    // Manager Portal (Business & Enterprise)
    Route::prefix('manager')->middleware([EnsurePortalRole::class . ':manager', EnsurePlanFeature::class . ':manager_portal'])->group(function () {
        Route::get('dashboard', [ManagerPortalController::class, 'dashboard']);

        Route::get('directory', [ManagerPortalController::class, 'directory']);
        Route::post('directory/assign', [ManagerPortalController::class, 'assignTeamMember']);
        Route::delete('directory/{id}/unassign', [ManagerPortalController::class, 'unassignTeamMember'])->whereNumber('id');

        Route::get('attendance', [ManagerPortalController::class, 'attendance']);
        Route::post('attendance/overtime', [ManagerPortalController::class, 'storeOvertime']);
        Route::post('attendance/overtime/{id}/decide', [ManagerPortalController::class, 'decideOvertime'])->whereNumber('id');

        Route::get('leave-approvals', [ManagerPortalController::class, 'leaveApprovals']);
        Route::post('leave-approvals/{id}', [ManagerPortalController::class, 'updateLeaveApproval'])->whereNumber('id');

        Route::middleware(EnsurePlanFeature::class . ':reimbursement')->group(function () {
            Route::get('reimbursements', [ManagerPortalController::class, 'reimbursements']);
            Route::post('reimbursements/{id}/decide', [ManagerPortalController::class, 'decideReimbursement'])->whereNumber('id');
        });

        Route::middleware(EnsurePlanFeature::class . ':performance')->group(function () {
            Route::get('performance', [ManagerPortalController::class, 'performance']);
            Route::post('performance/kpis', [ManagerPortalController::class, 'storeTeamKpi']);
            Route::put('performance/kpis/{id}', [ManagerPortalController::class, 'updateTeamKpi'])->whereNumber('id');
            Route::delete('performance/kpis/{id}', [ManagerPortalController::class, 'destroyTeamKpi'])->whereNumber('id');
            Route::post('performance/reviews', [ManagerPortalController::class, 'savePerformanceReview']);
        });
    });

    // HR & Admin Portal
    Route::prefix('hr')->middleware(EnsurePortalRole::class . ':hr_admin')->group(function () {
        Route::get('dashboard', [HrPortalController::class, 'dashboard']);
        Route::get('employees', [HrPortalController::class, 'employees']);
        Route::get('employees/template', [HrPortalController::class, 'downloadEmployeeTemplate']);
        Route::post('employees/import', [HrPortalController::class, 'importEmployees']);
        Route::post('employees', [HrPortalController::class, 'storeEmployee']);
        Route::put('employees/{id}', [HrPortalController::class, 'updateEmployee'])->whereNumber('id');
        Route::delete('employees/{id}', [HrPortalController::class, 'destroyEmployee'])->whereNumber('id');
        Route::post('employees/{id}/transfer-branch', [HrPortalController::class, 'transferBranch'])->whereNumber('id');
        Route::post('employees/bulk-assign', [HrPortalController::class, 'bulkAssignEmployees']);
        Route::post('employees/{id}/account', [HrPortalController::class, 'provisionEmployeeAccount'])->whereNumber('id');

        Route::middleware(EnsurePlanFeature::class . ':recruitment')->group(function () {
            Route::get('recruitment', [HrPortalController::class, 'recruitment']);
            Route::get('recruitment/create', [HrPortalController::class, 'createRecruitment']);
            Route::post('recruitment/career-config', [HrPortalController::class, 'saveCareerConfig']);
            Route::post('recruitment', [HrPortalController::class, 'storeRecruitment']);
            Route::get('recruitment/{id}/edit', [HrPortalController::class, 'editRecruitment'])->whereNumber('id');
            Route::put('recruitment/{id}', [HrPortalController::class, 'updateRecruitment'])->whereNumber('id');
            Route::delete('recruitment/{id}', [HrPortalController::class, 'destroyRecruitment'])->whereNumber('id');
            Route::post('recruitment/applications/{id}/stage', [HrPortalController::class, 'updateApplicationStage'])->whereNumber('id');
            Route::post('recruitment/applications/{id}/migrate', [HrPortalController::class, 'migrateApplicationToEmployee'])->whereNumber('id');
            Route::post('recruitment/applications/{id}/onboarding-reject', [HrPortalController::class, 'rejectOnboarding'])->whereNumber('id');
            Route::get('recruitment/applications/{id}/resume', [HrPortalController::class, 'downloadApplicantResume'])->whereNumber('id');
        });

        Route::get('organization', [HrPortalController::class, 'organization']);
        Route::post('organization', [HrPortalController::class, 'storeOrganization']);
        Route::put('organization/{id}', [HrPortalController::class, 'updateOrganization'])->whereNumber('id');
        Route::delete('organization/{id}', [HrPortalController::class, 'destroyOrganization'])->whereNumber('id');
        Route::get('organization/template', [HrPortalController::class, 'downloadOrganizationTemplate']);
        Route::post('organization/import', [HrPortalController::class, 'importOrganization']);

        Route::post('organization/positions', [HrPortalController::class, 'storePosition']);
        Route::put('organization/positions/{id}', [HrPortalController::class, 'updatePosition'])->whereNumber('id');
        Route::delete('organization/positions/{id}', [HrPortalController::class, 'destroyPosition'])->whereNumber('id');
        Route::get('organization/positions/template', [HrPortalController::class, 'downloadPositionTemplate']);
        Route::post('organization/positions/import', [HrPortalController::class, 'importPositions']);

        Route::middleware(EnsurePlanFeature::class . ':attendance')->group(function () {
            Route::get('attendances', [HrPortalController::class, 'attendances']);
            Route::get('attendance-config', [HrPortalController::class, 'attendanceConfig']);
            Route::post('attendance-config', [HrPortalController::class, 'saveAttendanceConfig']);
            Route::put('attendance-config/branches/{id}', [HrPortalController::class, 'updateBranchLocation'])->whereNumber('id');
        });

        Route::middleware(EnsurePlanFeature::class . ':shift')->group(function () {
            Route::get('shifts', [HrPortalController::class, 'shifts']);
            Route::post('shifts', [HrPortalController::class, 'storeShift']);
            Route::put('shifts/{id}', [HrPortalController::class, 'updateShift'])->whereNumber('id');
            Route::delete('shifts/{id}', [HrPortalController::class, 'destroyShift'])->whereNumber('id');
            Route::get('shifts/template', [HrPortalController::class, 'downloadShiftTemplate']);
            Route::post('shifts/import', [HrPortalController::class, 'importShifts']);
            Route::post('shifts/auto-schedule', [HrPortalController::class, 'autoScheduleShifts']);
        });

        Route::middleware(EnsurePlanFeature::class . ':leave')->group(function () {
            Route::get('leave-policies', [HrPortalController::class, 'leavePolicies']);
            Route::post('leave-policies', [HrPortalController::class, 'storeLeavePolicy']);
            Route::put('leave-policies/{id}', [HrPortalController::class, 'updateLeavePolicy'])->whereNumber('id');
            Route::delete('leave-policies/{id}', [HrPortalController::class, 'destroyLeavePolicy'])->whereNumber('id');
            Route::get('leave-policies/template', [HrPortalController::class, 'downloadLeavePolicyTemplate']);
            Route::post('leave-policies/import', [HrPortalController::class, 'importLeavePolicies']);
            Route::post('leave-policies/generate-balances', [HrPortalController::class, 'generateLeaveBalances']);
        });
        Route::middleware(EnsurePlanFeature::class . ':payroll')->group(function () {
            Route::get('payroll', [HrPortalController::class, 'payroll']);
            Route::post('payroll/run', [HrPortalController::class, 'runPayroll']);
            Route::post('payroll/config', [HrPortalController::class, 'savePayrollConfig']);
            Route::post('payroll/{id}/recalculate', [HrPortalController::class, 'recalculatePayroll'])->whereNumber('id');
            Route::post('payroll/{id}/bonus', [HrPortalController::class, 'applyPayrollBonus'])->whereNumber('id');
            Route::post('payroll/{runId}/payslips/{payslipId}', [HrPortalController::class, 'revisePayslip'])->whereNumber(['runId', 'payslipId']);
            Route::post('payroll/{id}/submit-finance', [HrPortalController::class, 'submitPayrollToFinance'])->whereNumber('id');
            Route::post('payroll/severance', [HrPortalController::class, 'storeSeverance']);
            Route::get('payroll/severance/{id}/pdf', [HrPortalController::class, 'downloadSeverancePdf'])->whereNumber('id');
            Route::get('payroll/1721-a1/{employeeId}/{year}/pdf', [HrPortalController::class, 'download1721A1Pdf'])->whereNumber(['employeeId', 'year']);
            Route::get('payroll/reports/pph21-csv', [HrPortalController::class, 'exportPph21Report']);
            Route::get('payroll/reports/bpjs-csv', [HrPortalController::class, 'exportBpjsReport']);
        });
        Route::middleware(EnsurePlanFeature::class . ':performance')->group(function () {
            Route::get('performance', [HrPortalController::class, 'performance']);
            Route::post('performance/cycles', [HrPortalController::class, 'storeKpiCycle']);
            Route::put('performance/cycles/{id}', [HrPortalController::class, 'updateKpiCycle'])->whereNumber('id');
            Route::delete('performance/cycles/{id}', [HrPortalController::class, 'destroyKpiCycle'])->whereNumber('id');
            Route::post('performance/kpis', [HrPortalController::class, 'storeEmployeeKpi']);
            Route::get('performance/kpis/template', [HrPortalController::class, 'downloadKpiTemplate']);
            Route::post('performance/kpis/import', [HrPortalController::class, 'importKpis']);
        });
        Route::middleware(EnsurePlanFeature::class . ':training')->group(function () {
            Route::get('trainings', [HrPortalController::class, 'trainings']);
            Route::post('trainings', [HrPortalController::class, 'storeTraining']);
            Route::put('trainings/{id}', [HrPortalController::class, 'updateTraining'])->whereNumber('id');
            Route::delete('trainings/{id}', [HrPortalController::class, 'destroyTraining'])->whereNumber('id');
            Route::post('trainings/{id}/participants', [HrPortalController::class, 'addTrainingParticipant'])->whereNumber('id');
            Route::post('trainings/enrollments/{id}/review', [HrPortalController::class, 'reviewTrainingAttendance'])->whereNumber('id');
        });
        Route::get('documents', [HrPortalController::class, 'documents']);
        Route::post('documents', [HrPortalController::class, 'storeDocument']);
        Route::delete('documents/{id}', [HrPortalController::class, 'destroyDocument'])->whereNumber('id');
        Route::get('documents/{id}/download', [HrPortalController::class, 'downloadDocument'])->whereNumber('id');
        Route::post('documents/categories', [HrPortalController::class, 'storeDocumentCategory']);
        Route::put('documents/categories/{id}', [HrPortalController::class, 'updateDocumentCategory'])->whereNumber('id');
        Route::delete('documents/categories/{id}', [HrPortalController::class, 'destroyDocumentCategory'])->whereNumber('id');
        Route::post('documents/requests/{id}/process', [HrPortalController::class, 'processDocumentRequest'])->whereNumber('id');
        Route::get('reports', [HrPortalController::class, 'reports']);
        Route::get('reports/attendance-csv', [HrPortalController::class, 'exportAttendanceReport']);
        Route::get('roles', [HrPortalController::class, 'roles']);
        Route::post('roles', [HrPortalController::class, 'storeRole']);
        Route::post('roles/{id}/permissions', [HrPortalController::class, 'updateRolePermissions'])->whereNumber('id');
        Route::delete('roles/{id}', [HrPortalController::class, 'destroyRole'])->whereNumber('id');
        Route::post('company-users/{id}/toggle-status', [HrPortalController::class, 'toggleCompanyUserStatus'])->whereNumber('id');
        Route::post('company-users/{id}/role', [HrPortalController::class, 'changeCompanyUserRole'])->whereNumber('id');
        Route::get('settings', [HrPortalController::class, 'settings']);
        Route::get('billing', [HrPortalController::class, 'billing']);
        Route::post('billing/checkout', [HrPortalController::class, 'checkoutTripay']);
        Route::post('billing/invoices/{id}/check', [HrPortalController::class, 'checkTripayInvoice'])->whereNumber('id');
        Route::get('trash', [HrPortalController::class, 'trash']);
        Route::post('trash/{type}/{id}/restore', [HrPortalController::class, 'restoreTrash'])->whereNumber('id');
        Route::delete('trash/{type}/{id}/force', [HrPortalController::class, 'forceDeleteTrash'])->whereNumber('id');
        Route::post('subscription/renew', [HrPortalController::class, 'renewSubscription']);
        Route::post('workspaces', [HrPortalController::class, 'storeCompany']);
        Route::post('branches', [HrPortalController::class, 'storeBranch']);
        Route::get('branches/template', [HrPortalController::class, 'downloadBranchTemplate']);
        Route::post('branches/import', [HrPortalController::class, 'importBranches']);
        Route::post('switch-workspace', [HrPortalController::class, 'switchWorkspace']);
    });

    // Finance Portal (Business & Enterprise)
    Route::prefix('finance')->middleware([EnsurePortalRole::class . ':finance', EnsurePlanFeature::class . ':finance_portal'])->group(function () {
        Route::get('dashboard', [FinancePortalController::class, 'dashboard']);

        Route::get('reimbursements', [FinancePortalController::class, 'reimbursements']);
        Route::post('reimbursements', [FinancePortalController::class, 'storeReimbursement']);
        Route::post('reimbursements/{id}/verify', [FinancePortalController::class, 'verifyReimbursement'])->whereNumber('id');
        Route::post('reimbursements/{id}/pay', [FinancePortalController::class, 'payReimbursement'])->whereNumber('id');
        Route::post('reimbursements/categories', [FinancePortalController::class, 'storeReimbursementCategory']);
        Route::delete('reimbursements/categories/{id}', [FinancePortalController::class, 'destroyReimbursementCategory'])->whereNumber('id');

        Route::get('expenses', [FinancePortalController::class, 'expenses']);
        Route::get('expenses/template', [FinancePortalController::class, 'downloadExpenseTemplate']);
        Route::post('expenses/import', [FinancePortalController::class, 'importExpenses']);
        Route::post('expenses', [FinancePortalController::class, 'storeExpense']);
        Route::post('expenses/{id}/update', [FinancePortalController::class, 'updateExpense'])->whereNumber('id');
        Route::post('expenses/{id}/reconcile', [FinancePortalController::class, 'toggleReconcileExpense'])->whereNumber('id');
        Route::delete('expenses/{id}', [FinancePortalController::class, 'destroyExpense'])->whereNumber('id');
        Route::post('expenses/{id}/restore', [FinancePortalController::class, 'restoreExpense'])->whereNumber('id');
        Route::delete('expenses/{id}/force', [FinancePortalController::class, 'forceDeleteExpense'])->whereNumber('id');

        Route::get('payroll-verification', [FinancePortalController::class, 'payrollVerification']);
        Route::post('payroll-verification/{id}/verify', [FinancePortalController::class, 'verifyPayroll'])->whereNumber('id');
        Route::post('payroll-verification/{id}/reject', [FinancePortalController::class, 'rejectPayroll'])->whereNumber('id');

        Route::get('payments', [FinancePortalController::class, 'payments']);
        Route::post('payments', [FinancePortalController::class, 'storePaymentBatch']);
        Route::post('payments/{id}/status', [FinancePortalController::class, 'updatePaymentStatus'])->whereNumber('id');
        Route::get('payments/{id}/export-csv', [FinancePortalController::class, 'exportPaymentBatchCsv'])->whereNumber('id');
        Route::get('payments/{id}/export-kopra', [FinancePortalController::class, 'exportKopraMandiri'])->whereNumber('id');

        Route::get('reports', [FinancePortalController::class, 'reports']);
        Route::get('reports/export', [FinancePortalController::class, 'exportFinancialReportCsv']);
    });
});

// Route::fallback dipindahkan ke bootstrap/app.php (setelah subdomain api.tepathr.id) agar tidak menelan route API.
