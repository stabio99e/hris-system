<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Http\Middleware\EnsurePlatformAdmin;
use App\Models\Branch;
use App\Models\Company;
use App\Models\Employee;
use App\Models\PayrollRun;
use App\Services\DocumentService;
use App\Services\EmployeeService;
use App\Services\PayrollComplianceService;
use App\Services\PayrollService;
use App\Services\PayslipPdfService;
use App\Services\PricingService;
use App\Services\TrainingService;
use App\Services\WorkspaceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class HrPortalController extends Controller
{
    public function __construct(
        private PayrollService $payrollService,
        private PayrollComplianceService $payrollComplianceService,
        private PayslipPdfService $payslipPdfService,
        private EmployeeService $employeeService,
        private WorkspaceService $workspaceService,
        private PricingService $pricingService,
        private DocumentService $documentService,
        private TrainingService $trainingService,
    ) {}

    public function dashboard(): Response
    {
        $companyId = app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;

        $empQuery = Employee::where('employment_status', '!=', 'resigned')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId));

        $totalEmployees = (clone $empQuery)->count();
        $presentToday = DB::table('attendances')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->whereDate('date', today())
            ->count();

        // 7-day attendance trend in 1 single grouped query (no loop queries)
        $startDate = today()->subDays(6);
        $rawTrend = DB::table('attendances')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->whereBetween('date', [$startDate->toDateString(), today()->toDateString()])
            ->selectRaw('DATE(date) as att_date, status, COUNT(*) as total')
            ->groupBy('att_date', 'status')
            ->get()
            ->groupBy('att_date');

        $trend = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = today()->subDays($i);
            $dayRows = ($rawTrend[$d->toDateString()] ?? collect())->pluck('total', 'status');

            $trend[] = [
                'label' => $d->format('d M'),
                'present' => (int) ($dayRows['present'] ?? 0),
                'late' => (int) ($dayRows['late'] ?? 0),
                'wfh' => (int) ($dayRows['wfh'] ?? 0),
            ];
        }

        // Employment status distribution
        $statusCounts = (clone $empQuery)
            ->selectRaw('employment_status, COUNT(*) as total')
            ->groupBy('employment_status')
            ->pluck('total', 'employment_status');

        $recentAttendances = DB::table('attendances')
            ->join('employees', 'employees.id', '=', 'attendances.employee_id')
            ->leftJoin('branches', 'branches.id', '=', 'attendances.branch_id')
            ->where('attendances.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('attendances.branch_id', $branchId))
            ->whereDate('attendances.date', now('Asia/Jakarta')->toDateString())
            ->orderByDesc('attendances.clock_in_at')
            ->limit(5)
            ->select('attendances.id', 'employees.full_name', 'employees.employee_code', 'attendances.clock_in_at', 'attendances.status', 'branches.timezone as branch_timezone')
            ->get()
            ->map(function ($row) {
                $tz = $row->branch_timezone ?: 'Asia/Jakarta';
                $row->clock_in_local = \App\Services\AttendanceService::formatLocalTime($row->clock_in_at, $tz);
                $row->timezone_label = \App\Services\AttendanceService::timezoneLabel($tz);

                return $row;
            });

        $latestPayroll = PayrollRun::latest()->first(['period_month', 'period_year', 'status', 'total_net']);

        $lateToday = DB::table('attendances')
            ->where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->whereDate('date', now('Asia/Jakarta')->toDateString())
            ->where('status', 'late')
            ->count();

        $pendingLeaves = DB::table('leave_requests')
            ->join('employees', 'employees.id', '=', 'leave_requests.employee_id')
            ->where('leave_requests.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->where('leave_requests.status', 'pending')
            ->count();

        $pendingDocuments = \Illuminate\Support\Facades\Schema::hasTable('document_requests')
            ? DB::table('document_requests')
                ->join('employees', 'employees.id', '=', 'document_requests.employee_id')
                ->where('document_requests.company_id', $companyId)
                ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
                ->where('document_requests.status', 'pending')
                ->count()
            : 0;

        $pendingTrainingClaims = \Illuminate\Support\Facades\Schema::hasTable('training_late_claims')
            ? DB::table('training_late_claims')
                ->join('employees', 'employees.id', '=', 'training_late_claims.employee_id')
                ->where('training_late_claims.company_id', $companyId)
                ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
                ->where('training_late_claims.status', 'pending')
                ->count()
            : 0;

        return Inertia::render('Hr/HrDashboard', [
            'stats' => [
                'total_employees' => $totalEmployees,
                'present_today' => $presentToday,
                'late_today' => $lateToday,
                'open_jobs' => DB::table('job_postings')->where('company_id', $companyId)->where('status', 'open')->count(),
                'payroll_status' => $latestPayroll?->status ?? 'Draft',
                'payroll_period' => $latestPayroll ? ($latestPayroll->period_month . '/' . $latestPayroll->period_year) : '-',
                'payroll_net' => (float) ($latestPayroll?->total_net ?? 0),
                'pending_leaves' => $pendingLeaves,
                'pending_documents' => $pendingDocuments,
                'pending_training_claims' => $pendingTrainingClaims,
                'today_label' => now('Asia/Jakarta')->locale('id')->translatedFormat('l, d M Y'),
            ],
            'attendanceTrend' => $trend,
            'statusDistribution' => [
                'permanent' => (int) ($statusCounts['permanent'] ?? 0),
                'contract' => (int) ($statusCounts['contract'] ?? 0),
                'probation' => (int) ($statusCounts['probation'] ?? 0),
                'internship' => (int) ($statusCounts['internship'] ?? 0),
            ],
            'recentAttendances' => $recentAttendances,
        ]);
    }

    public function attendances(Request $request): Response
    {
        $companyId = app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;
        $date = $request->string('date')->toString() ?: now('Asia/Jakarta')->toDateString();
        $status = $request->string('status')->toString() ?: '';
        $search = $request->string('search')->toString() ?: '';

        $baseQuery = DB::table('attendances')
            ->join('employees', 'employees.id', '=', 'attendances.employee_id')
            ->leftJoin('branches', 'branches.id', '=', 'attendances.branch_id')
            ->where('attendances.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('attendances.branch_id', $branchId))
            ->whereDate('attendances.date', $date);

        $stats = [
            'present' => (clone $baseQuery)->where('attendances.status', 'present')->count(),
            'late' => (clone $baseQuery)->where('attendances.status', 'late')->count(),
            'wfh' => (clone $baseQuery)->where('attendances.status', 'wfh')->count(),
            'total_employees' => Employee::where('employment_status', '!=', 'resigned')
                ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
                ->count(),
        ];

        $records = (clone $baseQuery)
            ->when($status, fn ($q) => $q->where('attendances.status', $status))
            ->when($search, function ($q, $term) {
                $q->where(function ($sub) use ($term) {
                    $sub->where('employees.full_name', 'like', "%{$term}%")
                        ->orWhere('employees.employee_code', 'like', "%{$term}%");
                });
            })
            ->orderByDesc('attendances.clock_in_at')
            ->select(
                'attendances.id',
                'attendances.date',
                'attendances.clock_in_at',
                'attendances.clock_out_at',
                'attendances.clock_in_lat',
                'attendances.clock_in_lng',
                'attendances.clock_in_photo_url',
                'attendances.work_duration_minutes',
                'attendances.late_minutes',
                'attendances.status',
                'employees.employee_code',
                'employees.full_name',
                'branches.name as branch_name',
                'branches.timezone as branch_timezone'
            )
            ->paginate(15)
            ->withQueryString()
            ->through(function ($row) {
                $tz = $row->branch_timezone ?: 'Asia/Jakarta';
                $row->clock_in_local = \App\Services\AttendanceService::formatLocalTime($row->clock_in_at, $tz);
                $row->clock_out_local = \App\Services\AttendanceService::formatLocalTime($row->clock_out_at, $tz);
                $row->timezone_label = \App\Services\AttendanceService::timezoneLabel($tz);
                $row->late_formatted = (int) ($row->late_minutes ?? 0) > 0
                    ? \App\Services\AttendanceService::formatDurationMinutes((int) $row->late_minutes)
                    : null;

                return $row;
            });

        return Inertia::render('Hr/MonitoringAbsensi', [
            'attendances' => $records,
            'stats' => $stats,
            'filters' => compact('date', 'status', 'search'),
        ]);
    }

    public function employees(Request $request): Response
    {
        $companyId = app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;
        $search = $request->string('search')->toString() ?: null;
        $departmentId = $request->integer('department_id') ?: null;

        foreach (['hr_admin', 'manager', 'finance', 'employee'] as $defaultRole) {
            DB::table('roles')->updateOrInsert(
                ['company_id' => $companyId, 'name' => $defaultRole, 'guard_name' => 'web'],
                ['updated_at' => now(), 'created_at' => now()]
            );
        }

        return Inertia::render('Hr/EmployeeDatabase', [
            'employees' => $this->employeeService->list($branchId, $search, $departmentId, 15),
            'currentBranchId' => $branchId,
            'filters' => [
                'search' => $search ?? '',
                'department_id' => $departmentId ?? '',
            ],
            'branches' => Branch::select('id', 'code', 'name')->get(),
            'departments' => DB::table('departments')
                ->where('company_id', $companyId)
                ->whereNull('deleted_at')
                ->select('id', 'code', 'name')
                ->get(),
            'positions' => DB::table('positions')
                ->where('company_id', $companyId)
                ->whereNull('deleted_at')
                ->orderBy('title')
                ->select('id', 'title', 'department_id')
                ->get(),
            'managers' => Employee::where('employment_status', '!=', 'resigned')
                ->orderBy('full_name')
                ->select('id', 'employee_code', 'full_name', 'branch_id', 'department_id')
                ->get(),
            'roles' => DB::table('roles')
                ->where('company_id', $companyId)
                ->pluck('name'),
            'ptkpOptions' => EmployeeService::PTKP_OPTIONS,
        ]);
    }

    public function storeEmployee(Request $request): RedirectResponse
    {
        $companyId = app('currentCompanyId');
        $data = $request->validate($this->employeeService->rules($companyId));

        $employee = $this->employeeService->create($companyId, $data);

        app(\App\Services\AuditLogService::class)->record('employee.created', 'Employee', $employee->id, null, [
            'employee_code' => $employee->employee_code,
            'full_name' => $employee->full_name,
        ], (int) $companyId, $employee->branch_id);

        return back()->with('success', 'Karyawan berhasil ditambahkan.');
    }

    // Pakai int $id (bukan route-model binding) supaya query lewat global scope company
    // -> mencegah HR perusahaan A mengedit karyawan perusahaan B (IDOR).
    public function updateEmployee(Request $request, int $id): RedirectResponse
    {
        $employee = Employee::findOrFail($id);
        $data = $request->validate($this->employeeService->rules(app('currentCompanyId'), $employee->id));

        $this->employeeService->update($employee, $data);

        app(\App\Services\AuditLogService::class)->record('employee.updated', 'Employee', $employee->id, null, [
            'employee_code' => $employee->employee_code,
            'full_name' => $employee->full_name,
        ], $employee->company_id, $employee->branch_id);

        return back()->with('success', 'Data karyawan berhasil diperbarui.');
    }

    public function destroyEmployee(Request $request, int $id): RedirectResponse
    {
        $request->validate(['password' => 'required|string'], [
            'password.required' => 'Masukkan kata sandi Anda untuk menghapus data karyawan.',
        ]);

        if (! Hash::check($request->password, $request->user()->password)) {
            return back()->withErrors(['delete_password' => 'Kata sandi salah. Karyawan tidak dihapus.']);
        }

        $this->employeeService->delete(Employee::findOrFail($id));

        return back()->with('success', 'Karyawan dipindahkan ke Sampah.');
    }

    public function transferBranch(Request $request, int $id): RedirectResponse
    {
        $companyId = app('currentCompanyId');
        $employee = Employee::findOrFail($id);
        $data = $request->validate([
            'branch_id' => ['required', 'integer', Rule::exists('branches', 'id')->where('company_id', $companyId)->whereNull('deleted_at')],
        ]);

        $branch = Branch::where('company_id', $companyId)->findOrFail($data['branch_id']);
        $employee->update(['branch_id' => $branch->id]);

        if ($employee->user_id) {
            $cu = \App\Models\CompanyUser::where('company_id', $employee->company_id)
                ->where('user_id', $employee->user_id)
                ->first();

            if ($cu) {
                $cu->update(['default_branch_id' => $branch->id]);
                if (! $cu->is_owner) {
                    DB::table('branch_user')->where('company_user_id', $cu->id)->delete();
                    DB::table('branch_user')->insert([
                        'company_user_id' => $cu->id,
                        'branch_id' => $branch->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        return back()->with('success', "{$employee->full_name} berhasil dipindahkan ke cabang {$branch->name}.");
    }

    public function bulkAssignEmployees(Request $request): RedirectResponse
    {
        $sourceCompanyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'employee_ids' => 'required|array|min:1',
            'employee_ids.*' => [
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $sourceCompanyId)->whereNull('deleted_at'),
            ],
            'assignments' => 'required|array|min:1',
            'assignments.*.company_id' => 'required|integer|exists:companies,id',
            'assignments.*.branch_ids' => 'required|array|min:1',
            'assignments.*.branch_ids.*' => 'integer|exists:branches,id',
            'revoke_unchecked' => 'nullable|boolean',
        ]);

        $result = $this->employeeService->bulkAssignMultiWorkspaces(
            $request->user(),
            $sourceCompanyId,
            $data['employee_ids'],
            $data['assignments'],
            (bool) ($data['revoke_unchecked'] ?? false)
        );

        return back()->with(
            'success',
            "{$result['employee_count']} karyawan berhasil ditetapkan ke {$result['workspace_count']} perusahaan ({$result['total_branches']} cabang aktif)."
        );
    }

    public function provisionEmployeeAccount(Request $request, int $id): RedirectResponse
    {
        $employee = Employee::findOrFail($id);
        $data = $request->validate([
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($employee->user_id),
            ],
            'password' => $employee->user_id ? 'nullable|string|min:6' : 'required|string|min:6',
            'role' => [
                'required',
                'string',
                Rule::exists('roles', 'name')->where('company_id', app('currentCompanyId')),
            ],
        ], [
            'email.unique' => 'Email ini sudah digunakan oleh akun lain.',
            'password.required' => 'Password wajib diisi saat membuat akun baru.',
            'password.min' => 'Password minimal 6 karakter.',
        ]);

        $this->employeeService->provisionAccount($employee, $data);

        return back()->with('success', "Akun login untuk {$employee->full_name} berhasil disimpan (role: {$data['role']}).");
    }

    public function downloadEmployeeTemplate()
    {
        return response($this->employeeService->templateCsv(), 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_karyawan.csv"',
        ]);
    }

    public function importEmployees(Request $request): RedirectResponse
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt|max:5120']);

        $result = $this->employeeService->import(app('currentCompanyId'), $request->file('file'));

        return back()
            ->with('success', "Import selesai: {$result['created']} ditambahkan, {$result['updated']} diperbarui.")
            ->with('import_errors', $result['errors']);
    }

    private function ensureJobPostingsSchema(): void
    {
        if (\Illuminate\Support\Facades\Schema::hasTable('job_postings')) {
            \Illuminate\Support\Facades\Schema::table('job_postings', function (\Illuminate\Database\Schema\Blueprint $table) {
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_postings', 'thumbnail_url')) {
                    $table->string('thumbnail_url', 500)->nullable()->after('title');
                }
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_postings', 'slug')) {
                    $table->string('slug', 255)->nullable()->after('title');
                }
            });
        }
        if (\Illuminate\Support\Facades\Schema::hasTable('job_applications')) {
            \Illuminate\Support\Facades\Schema::table('job_applications', function (\Illuminate\Database\Schema\Blueprint $table) {
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_applications', 'onboarding_token')) {
                    $table->string('onboarding_token', 80)->nullable()->unique()->after('stage');
                }
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_applications', 'onboarding_data')) {
                    $table->json('onboarding_data')->nullable()->after('onboarding_token');
                }
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_applications', 'onboarding_submitted_at')) {
                    $table->timestamp('onboarding_submitted_at')->nullable()->after('onboarding_data');
                }
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_applications', 'onboarding_revision_note')) {
                    $table->text('onboarding_revision_note')->nullable()->after('onboarding_submitted_at');
                }
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_applications', 'onboarding_revision_requested_at')) {
                    $table->timestamp('onboarding_revision_requested_at')->nullable()->after('onboarding_revision_note');
                }
                if (! \Illuminate\Support\Facades\Schema::hasColumn('job_applications', 'migrated_employee_id')) {
                    $table->unsignedBigInteger('migrated_employee_id')->nullable()->after('onboarding_revision_requested_at');
                }
            });
        }
    }

    private function buildCareerConfig(?Company $company): array
    {
        $settings = is_array($company?->settings) ? $company->settings : [];
        $careerEnabled = array_key_exists('career_enabled', $settings) ? (bool) $settings['career_enabled'] : true;
        $careerSlug = (string) ($company?->slug ?: \Illuminate\Support\Str::slug((string) ($company?->name ?? 'perusahaan')));

        $appHost = parse_url((string) config('app.url', 'https://tepathr.id'), PHP_URL_HOST) ?: 'tepathr.id';
        $rootHost = preg_replace('/^www\./', '', $appHost);
        $scheme = app()->environment('production') ? 'https' : (request()->getScheme() ?: 'http');

        $template = (string) ($settings['career_template'] ?? 'classic');
        $primaryColor = (string) ($settings['career_primary_color'] ?? '');
        $accentColor = (string) ($settings['career_accent_color'] ?? '');

        return [
            'enabled' => $careerEnabled,
            'ops_suspended' => ! empty($settings['career_suspended_by_ops']),
            'ops_suspended_reason' => (string) ($settings['career_suspended_reason'] ?? ''),
            'slug' => $careerSlug,
            'slug_locked' => (bool) ($settings['career_slug_locked'] ?? false),
            'template' => in_array($template, ['classic', 'modern', 'minimal'], true) ? $template : 'classic',
            'primary_color' => preg_match('/^#[0-9A-Fa-f]{6}$/', $primaryColor) ? $primaryColor : '#0E3A8F',
            'accent_color' => preg_match('/^#[0-9A-Fa-f]{6}$/', $accentColor) ? $accentColor : '#10B981',
            'hero_title' => (string) ($settings['career_hero_title'] ?? ''),
            'hero_subtitle' => (string) ($settings['career_hero_subtitle'] ?? ''),
            'about_company' => (string) ($settings['career_about'] ?? ''),
            'logo_url' => app(\App\Services\StorageZoneService::class)->resolveMediaUrl($company?->logo_url, 180),
            'root_host' => $rootHost,
            'subdomain_url' => "{$scheme}://{$careerSlug}.{$rootHost}",
            'preview_url' => url("/karir/{$careerSlug}"),
        ];
    }

    public function recruitment(): Response
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');
        $company = Company::withoutGlobalScopes()->find($companyId);
        $careerConfig = $this->buildCareerConfig($company);
        $storageZone = app(\App\Services\StorageZoneService::class);

        $jobs = DB::table('job_postings')
            ->leftJoin('branches', 'branches.id', '=', 'job_postings.branch_id')
            ->leftJoin('departments', 'departments.id', '=', 'job_postings.department_id')
            ->where('job_postings.company_id', $companyId)
            ->whereNull('job_postings.deleted_at')
            ->orderByDesc('job_postings.id')
            ->get([
                'job_postings.*',
                'branches.name as branch_name',
                'departments.name as department_name',
            ]);

        $applications = DB::table('job_applications')
            ->join('applicants', 'applicants.id', '=', 'job_applications.applicant_id')
            ->join('job_postings', 'job_postings.id', '=', 'job_applications.job_posting_id')
            ->where('job_applications.company_id', $companyId)
            ->orderByDesc('job_applications.id')
            ->get([
                'job_applications.id',
                'job_applications.job_posting_id',
                'job_applications.stage',
                'job_applications.onboarding_token',
                'job_applications.onboarding_data',
                'job_applications.onboarding_submitted_at',
                'job_applications.onboarding_revision_note',
                'job_applications.onboarding_revision_requested_at',
                'job_applications.migrated_employee_id',
                'job_applications.notes',
                'job_applications.applied_at',
                'job_postings.title as job_title',
                'job_postings.branch_id as job_branch_id',
                'job_postings.department_id as job_department_id',
                'job_postings.salary_min as job_salary_min',
                'applicants.full_name',
                'applicants.email',
                'applicants.phone',
                'applicants.linkedin_url',
                'applicants.resume_url',
            ])
            ->map(function ($app) use ($careerConfig, $storageZone) {
                $onboardingData = is_string($app->onboarding_data)
                    ? (json_decode($app->onboarding_data, true) ?: null)
                    : (is_array($app->onboarding_data) ? $app->onboarding_data : null);

                if (is_array($onboardingData) && ! empty($onboardingData['photo_url'])) {
                    $onboardingData['photo_preview_url'] = $storageZone->resolveMediaUrl((string) $onboardingData['photo_url'], 180);
                }

                $app->onboarding_data = $onboardingData;
                $app->onboarding_url = $app->onboarding_token
                    ? (app()->environment('production')
                        ? "{$careerConfig['subdomain_url']}/onboarding/{$app->onboarding_token}"
                        : "{$careerConfig['preview_url']}/onboarding/{$app->onboarding_token}")
                    : null;

                return $app;
            });

        $branches = Branch::where('company_id', $companyId)->orderBy('name')->get(['id', 'name']);
        $departments = DB::table('departments')->where('company_id', $companyId)->whereNull('deleted_at')->orderBy('name')->get(['id', 'name']);
        $positions = DB::table('positions')->where('company_id', $companyId)->whereNull('deleted_at')->orderBy('title')->get(['id', 'title']);

        return Inertia::render('Hr/Recruitment', [
            'jobs' => $jobs,
            'applications' => $applications,
            'branches' => $branches,
            'departments' => $departments,
            'positions' => $positions,
            'careerConfig' => $careerConfig,
        ]);
    }

    public function createRecruitment(): Response
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');

        return Inertia::render('Hr/RecruitmentForm', [
            'job' => null,
            'branches' => Branch::where('company_id', $companyId)->orderBy('name')->get(['id', 'name']),
            'departments' => DB::table('departments')->where('company_id', $companyId)->whereNull('deleted_at')->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function editRecruitment(int $id): Response
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');
        $job = DB::table('job_postings')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        abort_if(! $job, 404);

        if (! empty($job->thumbnail_url)) {
            $job->thumbnail_url = app(\App\Services\StorageZoneService::class)->resolveMediaUrl((string) $job->thumbnail_url, 180);
        }

        return Inertia::render('Hr/RecruitmentForm', [
            'job' => $job,
            'branches' => Branch::where('company_id', $companyId)->orderBy('name')->get(['id', 'name']),
            'departments' => DB::table('departments')->where('company_id', $companyId)->whereNull('deleted_at')->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function saveCareerConfig(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $company = Company::withoutGlobalScopes()->findOrFail($companyId);
        $settings = is_array($company->settings) ? $company->settings : [];
        $slugLocked = (bool) ($settings['career_slug_locked'] ?? false);

        $rules = [
            'enabled' => 'required|boolean',
            'template' => 'nullable|in:classic,modern,minimal',
            'primary_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'accent_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'hero_title' => 'nullable|string|max:160',
            'hero_subtitle' => 'nullable|string|max:320',
            'about_company' => 'nullable|string|max:3000',
            'logo' => 'nullable|image|max:3072',
        ];

        if (! $slugLocked) {
            $rules['slug'] = [
                'required',
                'string',
                'min:3',
                'max:60',
                'regex:/^[a-z0-9-]+$/',
                Rule::notIn(['www', 'ops', 'cdn', 'api', 'account', 'mail', 'admin']),
                Rule::unique('companies', 'slug')->ignore($company->id),
            ];
        }

        $data = $request->validate($rules, [
            'slug.regex' => 'Subdomain hanya boleh huruf kecil, angka, dan tanda hubung (-).',
            'slug.not_in' => 'Nama subdomain tersebut dicadangkan oleh sistem.',
            'slug.unique' => 'Subdomain tersebut sudah digunakan perusahaan lain.',
            'primary_color.regex' => 'Format warna utama harus hex 6 digit (contoh: #0E3A8F).',
            'accent_color.regex' => 'Format warna aksen harus hex 6 digit (contoh: #10B981).',
        ]);

        $isOpsSuspended = ! empty($settings['career_suspended_by_ops']);
        if ($isOpsSuspended && (bool) $data['enabled']) {
            return back()->withErrors([
                'enabled' => 'Portal karir perusahaan Anda sedang ditangguhkan oleh operator platform dan tidak dapat diaktifkan kembali. Hubungi tim support TepatHR.ID.',
            ]);
        }

        $settings['career_enabled'] = $isOpsSuspended ? false : (bool) $data['enabled'];
        $settings['career_slug_locked'] = true;
        $settings['career_template'] = $data['template'] ?? ($settings['career_template'] ?? 'classic');
        $settings['career_primary_color'] = $data['primary_color'] ?? ($settings['career_primary_color'] ?? '#0E3A8F');
        $settings['career_accent_color'] = $data['accent_color'] ?? ($settings['career_accent_color'] ?? '#10B981');
        $settings['career_hero_title'] = $data['hero_title'] ?: null;
        $settings['career_hero_subtitle'] = $data['hero_subtitle'] ?: null;
        $settings['career_about'] = $data['about_company'] ?: null;

        $updatePayload = ['settings' => $settings];
        if (! $slugLocked && ! empty($data['slug'])) {
            $updatePayload['slug'] = strtolower($data['slug']);
        }
        if ($request->hasFile('logo')) {
            $storedLogo = app(\App\Services\StorageZoneService::class)->storePrivateFile($request->file('logo'), [
                'company_id' => $companyId,
                'uploaded_by' => $request->user()?->id,
                'module' => 'company_logos',
            ]);
            $updatePayload['logo_url'] = 'private://' . $storedLogo['uuid'];
        }

        $company->update($updatePayload);

        app(\App\Services\AuditLogService::class)->record('career_portal.updated', 'Company', $companyId, null, [
            'slug' => $updatePayload['slug'] ?? $company->slug,
            'enabled' => $settings['career_enabled'],
            'template' => $settings['career_template'],
        ], $companyId);

        return back()->with('success', $slugLocked
            ? 'Pengaturan tampilan Portal Karir berhasil disimpan.'
            : 'Subdomain Portal Karir berhasil disimpan & dikunci permanen.');
    }

    public function storeRecruitment(Request $request): RedirectResponse
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'branch_id' => 'nullable|integer',
            'department_id' => 'nullable|integer',
            'description' => 'nullable|string|max:20000',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0',
            'employment_type' => 'required|in:full_time,part_time,contract,internship,freelance',
            'status' => 'required|in:draft,open,closed',
            'thumbnail' => 'nullable|image|max:3072',
        ]);

        unset($data['thumbnail']);
        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_url'] = $this->storeJobThumbnail($request->file('thumbnail'), $companyId);
        }

        $data['slug'] = $this->generateUniqueJobSlug($companyId, $data['title']);

        $jobId = DB::table('job_postings')->insertGetId(array_merge($data, [
            'company_id' => $companyId,
            'published_at' => $data['status'] === 'open' ? now() : null,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        app(\App\Services\AuditLogService::class)->record('job_posting.created', 'JobPosting', $jobId, null, [
            'title' => $data['title'],
            'status' => $data['status'],
        ], $companyId);

        return redirect('/portal/hr/recruitment')->with('success', 'Lowongan berhasil dibuat.');
    }

    public function updateRecruitment(Request $request, int $id): RedirectResponse
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'branch_id' => 'nullable|integer',
            'department_id' => 'nullable|integer',
            'description' => 'nullable|string|max:20000',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0',
            'employment_type' => 'required|in:full_time,part_time,contract,internship,freelance',
            'status' => 'required|in:draft,open,closed',
            'thumbnail' => 'nullable|image|max:3072',
        ]);

        unset($data['thumbnail']);
        $existing = DB::table('job_postings')->where('id', $id)->where('company_id', $companyId)->first();

        if ($request->hasFile('thumbnail')) {
            if ($existing && ! empty($existing->thumbnail_url) && str_starts_with((string) $existing->thumbnail_url, '/assets/careers/')) {
                $oldPath = public_path(ltrim((string) $existing->thumbnail_url, '/'));
                if (is_file($oldPath)) {
                    @unlink($oldPath);
                }
            }
            $data['thumbnail_url'] = $this->storeJobThumbnail($request->file('thumbnail'), $companyId);
        }

        $data['slug'] = $this->generateUniqueJobSlug($companyId, $data['title'], $id);

        DB::table('job_postings')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update(array_merge($data, ['updated_at' => now()]));

        app(\App\Services\AuditLogService::class)->record('job_posting.updated', 'JobPosting', $id, null, [
            'title' => $data['title'],
            'status' => $data['status'],
        ], $companyId);

        return redirect('/portal/hr/recruitment')->with('success', 'Lowongan berhasil diperbarui.');
    }

    private function generateUniqueJobSlug(int $companyId, string $title, ?int $ignoreId = null): string
    {
        $base = \Illuminate\Support\Str::slug($title) ?: 'lowongan';
        $slug = $base;
        $counter = 2;

        while (
            DB::table('job_postings')
                ->where('company_id', $companyId)
                ->where('slug', $slug)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function storeJobThumbnail(\Illuminate\Http\UploadedFile $file, int $companyId): string
    {
        $stored = app(\App\Services\StorageZoneService::class)->storePrivateFile($file, [
            'company_id' => $companyId,
            'uploaded_by' => auth()->id(),
            'module' => 'career_thumbnails',
        ]);

        return 'private://' . $stored['uuid'];
    }

    public function updateApplicationStage(Request $request, int $id): RedirectResponse
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'stage' => 'required|in:applied,screening,interview,offering,hired,rejected',
        ]);

        $appRow = DB::table('job_applications')
            ->join('applicants', 'applicants.id', '=', 'job_applications.applicant_id')
            ->where('job_applications.id', $id)
            ->where('job_applications.company_id', $companyId)
            ->first(['job_applications.id', 'job_applications.onboarding_token', 'applicants.full_name']);

        abort_unless($appRow !== null, 404);

        $update = [
            'stage' => $data['stage'],
            'updated_at' => now(),
        ];

        if ($data['stage'] === 'hired' && empty($appRow->onboarding_token)) {
            $base = \Illuminate\Support\Str::slug((string) ($appRow->full_name ?: 'kandidat'));
            $update['onboarding_token'] = substr($base, 0, 32) . '-' . strtolower(\Illuminate\Support\Str::random(8));
        }

        DB::table('job_applications')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update($update);

        app(\App\Services\AuditLogService::class)->record('application.stage_changed', 'JobApplication', $id, null, [
            'stage' => $data['stage'],
            'applicant' => $appRow->full_name,
        ], $companyId);

        return back()->with('success', $data['stage'] === 'hired'
            ? 'Kandidat berstatus Hired. Link onboarding siap dibagikan.'
            : 'Tahap pelamar berhasil diperbarui.');
    }

    public function migrateApplicationToEmployee(Request $request, int $id): RedirectResponse
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');

        $appRow = DB::table('job_applications')
            ->join('applicants', 'applicants.id', '=', 'job_applications.applicant_id')
            ->where('job_applications.id', $id)
            ->where('job_applications.company_id', $companyId)
            ->first([
                'job_applications.*',
                'applicants.full_name as applicant_name',
                'applicants.email as applicant_email',
                'applicants.phone as applicant_phone',
            ]);

        abort_unless($appRow !== null, 404);
        if (! empty($appRow->migrated_employee_id)) {
            return back()->withErrors(['migrate' => 'Kandidat ini sudah dimigrasikan ke Data Karyawan.']);
        }

        $onboarding = is_string($appRow->onboarding_data)
            ? (json_decode($appRow->onboarding_data, true) ?: [])
            : (is_array($appRow->onboarding_data) ? $appRow->onboarding_data : []);

        $validated = $request->validate([
            'employee_code' => [
                'required', 'string', 'max:50',
                Rule::unique('employees', 'employee_code')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'branch_id' => ['required', 'integer', Rule::exists('branches', 'id')->where('company_id', $companyId)],
            'department_id' => ['nullable', 'integer'],
            'position_id' => ['nullable', 'integer'],
            'employment_status' => ['required', Rule::in(EmployeeService::STATUS_OPTIONS)],
            'join_date' => ['nullable', 'date'],
            'basic_salary' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'ptkp_status' => ['required', Rule::in(EmployeeService::PTKP_OPTIONS)],
        ]);

        $payload = [
            'employee_code' => trim($validated['employee_code']),
            'branch_id' => (int) $validated['branch_id'],
            'department_id' => ! empty($validated['department_id']) ? (int) $validated['department_id'] : null,
            'position_id' => ! empty($validated['position_id']) ? (int) $validated['position_id'] : null,
            'employment_status' => $validated['employment_status'],
            'join_date' => $validated['join_date'] ?: now()->toDateString(),
            'basic_salary' => (float) $validated['basic_salary'],
            'full_name' => $onboarding['full_name'] ?? $appRow->applicant_name,
            'email' => $onboarding['email'] ?? $appRow->applicant_email,
            'phone' => $onboarding['phone'] ?? $appRow->applicant_phone,
            'nik_ktp' => $onboarding['nik_ktp'] ?? null,
            'gender' => $onboarding['gender'] ?? null,
            'birth_date' => $onboarding['birth_date'] ?? null,
            'marital_status' => $onboarding['marital_status'] ?? null,
            'address' => $onboarding['address'] ?? null,
            'npwp' => $onboarding['npwp'] ?? null,
            'ptkp_status' => $validated['ptkp_status'],
            'bpjs_kes_number' => $onboarding['bpjs_kes_number'] ?? null,
            'bpjs_tk_number' => $onboarding['bpjs_tk_number'] ?? null,
            'is_bpjs_kes_active' => ! empty($onboarding['bpjs_kes_number']),
            'is_bpjs_tk_active' => ! empty($onboarding['bpjs_tk_number']),
            'bank_name' => $onboarding['bank_name'] ?? null,
            'bank_account_number' => $onboarding['bank_account_number'] ?? null,
            'bank_account_holder' => $onboarding['bank_account_holder'] ?? null,
        ];

        $employee = $this->employeeService->create($companyId, $payload);

        if (! empty($onboarding['photo_url'])) {
            $employee->update(['photo_url' => $onboarding['photo_url']]);
        }

        DB::table('job_applications')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update([
                'migrated_employee_id' => $employee->id,
                'updated_at' => now(),
            ]);

        app(\App\Services\AuditLogService::class)->record('application.migrated_to_employee', 'Employee', $employee->id, null, [
            'application_id' => $id,
            'employee_code' => $employee->employee_code,
            'full_name' => $employee->full_name,
        ], $companyId, $employee->branch_id);

        return back()->with('success', "Data {$employee->full_name} berhasil dimigrasikan ke Data Karyawan ({$employee->employee_code}).");
    }

    public function rejectOnboarding(Request $request, int $id): RedirectResponse
    {
        $this->ensureJobPostingsSchema();
        $companyId = (int) app('currentCompanyId');

        $data = $request->validate([
            'revision_note' => 'required|string|max:500',
        ]);

        $appRow = DB::table('job_applications')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->where('stage', 'hired')
            ->first();

        abort_unless($appRow !== null, 404);
        if (! empty($appRow->migrated_employee_id)) {
            return back()->withErrors(['revision_note' => 'Kandidat sudah dimigrasikan ke Data Karyawan.']);
        }

        DB::table('job_applications')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update([
                'onboarding_revision_note' => trim($data['revision_note']),
                'onboarding_revision_requested_at' => now(),
                'updated_at' => now(),
            ]);

        app(\App\Services\AuditLogService::class)->record('application.onboarding_revision_requested', 'JobApplication', $id, null, [
            'revision_note' => trim($data['revision_note']),
        ], $companyId);

        return back()->with('success', 'Permintaan revisi dikirim. Link onboarding aktif kembali untuk kandidat.');
    }

    public function downloadApplicantResume(int $id): HttpResponse|RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $row = DB::table('job_applications')
            ->join('applicants', 'applicants.id', '=', 'job_applications.applicant_id')
            ->where('job_applications.id', $id)
            ->where('job_applications.company_id', $companyId)
            ->first(['applicants.resume_url', 'applicants.full_name']);

        abort_unless($row && ! empty($row->resume_url), 404, 'File CV tidak ditemukan.');

        $storageZone = app(\App\Services\StorageZoneService::class);
        if ($storageZone->extractPrivateUuid((string) $row->resume_url) !== null) {
            return redirect()->away((string) $storageZone->resolveMediaUrl((string) $row->resume_url, 60));
        }

        $fullPath = storage_path('app/private/' . ltrim((string) $row->resume_url, '/'));
        abort_unless(is_file($fullPath), 404, 'File CV tidak ditemukan di penyimpanan.');

        return response()->download($fullPath, 'CV-' . \Illuminate\Support\Str::slug($row->full_name) . '.' . pathinfo($fullPath, PATHINFO_EXTENSION));
    }

    public function destroyRecruitment(int $id): RedirectResponse
    {
        DB::table('job_postings')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(['deleted_at' => now()]);

        return back()->with('success', 'Lowongan dipindahkan ke Sampah.');
    }

    public function organization(): Response
    {
        $companyId = (int) app('currentCompanyId');

        $departments = DB::table('departments')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderBy('name')
            ->get();

        $posCounts = DB::table('employees')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->whereNotNull('position_id')
            ->selectRaw('position_id, COUNT(*) as total')
            ->groupBy('position_id')
            ->pluck('total', 'position_id');

        $positions = DB::table('positions')
            ->leftJoin('departments', 'departments.id', '=', 'positions.department_id')
            ->where('positions.company_id', $companyId)
            ->whereNull('positions.deleted_at')
            ->orderBy('positions.title')
            ->select(
                'positions.id',
                'positions.code',
                'positions.title',
                'positions.department_id',
                'departments.name as department_name'
            )
            ->get()
            ->map(function ($p) use ($posCounts) {
                $p->employees_count = (int) ($posCounts[$p->id] ?? 0);

                return $p;
            });

        return Inertia::render('Hr/Organization', [
            'departments' => $departments,
            'positions' => $positions,
        ]);
    }

    public function storeOrganization(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => 'nullable|string|max:50',
            'name' => 'required|string|max:255',
        ]);

        DB::table('departments')->insert(array_merge($data, [
            'company_id' => app('currentCompanyId'),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return back();
    }

    public function updateOrganization(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'code' => 'nullable|string|max:50',
            'name' => 'required|string|max:255',
        ]);

        DB::table('departments')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(array_merge($data, ['updated_at' => now()]));

        return back();
    }

    public function destroyOrganization(int $id): RedirectResponse
    {
        DB::table('departments')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(['deleted_at' => now()]);

        return back()->with('success', 'Departemen dipindahkan ke Sampah.');
    }

    public function downloadOrganizationTemplate()
    {
        $csv = "code,name\nIT,Information Technology\nHR,Human Resources\nFIN,Finance\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="template_departemen.csv"',
        ]);
    }

    public function importOrganization(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt',
        ]);

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $header = fgetcsv($handle);

        while (($row = fgetcsv($handle)) !== false) {
            if (empty($row[1])) {
                continue;
            }

            DB::table('departments')->insert([
                'company_id' => app('currentCompanyId'),
                'code' => trim($row[0] ?? ''),
                'name' => trim($row[1]),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        fclose($handle);

        return back()->with('success', 'Import departemen berhasil.');
    }

    public function storePosition(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'code' => 'nullable|string|max:50',
            'title' => 'required|string|max:255',
            'department_id' => ['nullable', 'integer', Rule::exists('departments', 'id')->where('company_id', $companyId)->whereNull('deleted_at')],
        ]);

        DB::table('positions')->insert([
            'company_id' => $companyId,
            'code' => ! empty($data['code']) ? strtoupper(trim($data['code'])) : null,
            'title' => trim($data['title']),
            'department_id' => $data['department_id'] ?: null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Jabatan / Posisi berhasil ditambahkan.');
    }

    public function updatePosition(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'code' => 'nullable|string|max:50',
            'title' => 'required|string|max:255',
            'department_id' => ['nullable', 'integer', Rule::exists('departments', 'id')->where('company_id', $companyId)->whereNull('deleted_at')],
        ]);

        $updated = DB::table('positions')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->update([
                'code' => ! empty($data['code']) ? strtoupper(trim($data['code'])) : null,
                'title' => trim($data['title']),
                'department_id' => $data['department_id'] ?: null,
                'updated_at' => now(),
            ]);

        abort_unless($updated >= 0, 404);

        return back()->with('success', 'Jabatan / Posisi berhasil diperbarui.');
    }

    public function destroyPosition(int $id): RedirectResponse
    {
        DB::table('positions')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->whereNull('deleted_at')
            ->update(['deleted_at' => now(), 'updated_at' => now()]);

        return back()->with('success', 'Jabatan / Posisi berhasil dihapus.');
    }

    public function downloadPositionTemplate()
    {
        $csv = "\xEF\xBB\xBFcode,title,department_code\nMGR-FIN,Finance Manager,FIN\nSTF-FIN,Staff Finance,FIN\nSWE,Software Engineer,IT\nHR-SPV,HR Supervisor,HR\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_jabatan.csv"',
        ]);
    }

    public function importPositions(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:5120',
        ]);

        $companyId = (int) app('currentCompanyId');
        $deptByCode = DB::table('departments')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->whereNotNull('code')
            ->get(['id', 'code'])
            ->mapWithKeys(fn ($d) => [strtoupper(trim($d->code)) => $d->id])
            ->all();

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $firstLine = (string) fgets($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        rewind($handle);
        fgetcsv($handle, 0, $delimiter);

        $count = 0;
        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            $title = trim((string) ($row[1] ?? ''));
            if ($title === '') {
                continue;
            }
            $code = strtoupper(trim((string) ($row[0] ?? '')));
            $deptCode = strtoupper(trim((string) ($row[2] ?? '')));

            DB::table('positions')->insert([
                'company_id' => $companyId,
                'code' => $code !== '' ? $code : null,
                'title' => $title,
                'department_id' => $deptCode !== '' ? ($deptByCode[$deptCode] ?? null) : null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $count++;
        }

        fclose($handle);

        return back()->with('success', "{$count} jabatan berhasil diimpor.");
    }

    public function attendanceConfig(): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;

        $globalConfig = DB::table('attendance_configs')
            ->where('company_id', $companyId)
            ->whereNull('branch_id')
            ->first();

        $branchConfigs = DB::table('attendance_configs')
            ->where('company_id', $companyId)
            ->whereNotNull('branch_id')
            ->get()
            ->keyBy('branch_id');

        $branches = DB::table('branches')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderByDesc('is_headquarters')
            ->orderBy('name')
            ->get()
            ->map(function ($b) use ($branchConfigs) {
                $b->id = (int) $b->id;
                $b->latitude = $b->latitude !== null ? (float) $b->latitude : null;
                $b->longitude = $b->longitude !== null ? (float) $b->longitude : null;
                $b->radius_meters = (int) ($b->radius_meters ?? 100);
                $b->is_headquarters = (bool) $b->is_headquarters;
                $b->has_custom_config = isset($branchConfigs[$b->id]);
                $b->custom_config = $branchConfigs[$b->id] ?? null;

                return $b;
            })
            ->values();

        $activeBranchConfig = ($branchId && isset($branchConfigs[$branchId]))
            ? $branchConfigs[$branchId]
            : null;

        return Inertia::render('Hr/AttendanceConfig', [
            'config' => $activeBranchConfig ?? $globalConfig,
            'globalConfig' => $globalConfig,
            'branches' => $branches,
            'selectedBranchId' => $branchId ?: null,
            'hasBranchOverride' => $activeBranchConfig !== null,
        ]);
    }

    public function saveAttendanceConfig(Request $request): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'branch_id' => [
                'nullable',
                'integer',
                Rule::exists('branches', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'use_global' => 'nullable|boolean',
            'require_selfie' => 'required|boolean',
            'require_gps' => 'required|boolean',
            'allow_wfh' => 'required|boolean',
            'max_radius_meters' => 'required|integer|min:10|max:50000',
            'late_tolerance_minutes' => 'required|integer|min:0|max:240',
            'auto_checkout_time' => 'nullable|date_format:H:i',
        ]);

        $targetBranchId = ! empty($data['branch_id']) ? (int) $data['branch_id'] : null;

        if ($targetBranchId && ! empty($data['use_global'])) {
            DB::table('attendance_configs')
                ->where('company_id', $companyId)
                ->where('branch_id', $targetBranchId)
                ->delete();

            return back()->with('success', 'Cabang dikembalikan mengikuti konfigurasi default perusahaan.');
        }

        $payload = [
            'require_selfie' => (bool) $data['require_selfie'],
            'require_gps' => (bool) $data['require_gps'],
            'allow_wfh' => (bool) $data['allow_wfh'],
            'max_radius_meters' => (int) $data['max_radius_meters'],
            'late_tolerance_minutes' => (int) $data['late_tolerance_minutes'],
            'auto_checkout_time' => ! empty($data['auto_checkout_time']) ? $data['auto_checkout_time'] . ':00' : null,
            'updated_at' => now(),
        ];

        $existing = DB::table('attendance_configs')
            ->where('company_id', $companyId)
            ->when(
                $targetBranchId === null,
                fn ($q) => $q->whereNull('branch_id'),
                fn ($q) => $q->where('branch_id', $targetBranchId)
            )
            ->first();

        if ($existing) {
            DB::table('attendance_configs')->where('id', $existing->id)->update($payload);
        } else {
            DB::table('attendance_configs')->insert(array_merge($payload, [
                'company_id' => $companyId,
                'branch_id' => $targetBranchId,
                'created_at' => now(),
            ]));
        }

        // Sinkronkan radius cabang bila menyimpan aturan khusus cabang
        if ($targetBranchId) {
            DB::table('branches')
                ->where('id', $targetBranchId)
                ->where('company_id', $companyId)
                ->update([
                    'radius_meters' => (int) $data['max_radius_meters'],
                    'updated_at' => now(),
                ]);
        }

        $label = $targetBranchId ? 'cabang' : 'default perusahaan';

        return back()->with('success', "Konfigurasi absensi ({$label}) berhasil disimpan.");
    }

    public function updateBranchLocation(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');

        $branch = DB::table('branches')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $branch) {
            abort(404, 'Cabang tidak ditemukan.');
        }

        $data = $request->validate([
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius_meters' => 'required|integer|min:10|max:50000',
            'timezone' => 'required|in:Asia/Jakarta,Asia/Makassar,Asia/Jayapura',
            'city' => 'nullable|string|max:120',
            'address' => 'nullable|string|max:500',
        ], [
            'latitude.required' => 'Latitude wajib diisi.',
            'latitude.between' => 'Latitude harus antara -90 sampai 90.',
            'longitude.required' => 'Longitude wajib diisi.',
            'longitude.between' => 'Longitude harus antara -180 sampai 180.',
            'radius_meters.min' => 'Radius minimal 10 meter.',
        ]);

        DB::table('branches')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update([
                'latitude' => round((float) $data['latitude'], 7),
                'longitude' => round((float) $data['longitude'], 7),
                'radius_meters' => (int) $data['radius_meters'],
                'timezone' => $data['timezone'],
                'city' => $data['city'] ?? $branch->city,
                'address' => $data['address'] ?? $branch->address,
                'updated_at' => now(),
            ]);

        return back()->with('success', "Koordinat GPS cabang {$branch->name} berhasil disimpan.");
    }

    public function shifts(Request $request): Response
    {
        $companyId = app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? app('currentBranchId') : null;
        $shiftTab = $request->string('shift_tab')->toString() ?: 'all';

        $baseQuery = DB::table('employee_schedules')
            ->join('employees', 'employees.id', '=', 'employee_schedules.employee_id')
            ->leftJoin('shifts', 'shifts.id', '=', 'employee_schedules.shift_id')
            ->where('employee_schedules.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->whereDate('employee_schedules.date', '>=', today());

        $recentSchedules = (clone $baseQuery)
            ->when($shiftTab === 'off', fn ($q) => $q->where('employee_schedules.is_day_off', true))
            ->when($shiftTab !== 'all' && $shiftTab !== 'off', fn ($q) => $q->where('employee_schedules.is_day_off', false)->where('employee_schedules.shift_id', (int) $shiftTab))
            ->orderBy('employee_schedules.date')
            ->select('employee_schedules.id', 'employees.full_name', 'employees.employee_code', 'shifts.id as shift_id', 'shifts.name as shift_name', 'employee_schedules.date', 'employee_schedules.is_day_off')
            ->paginate(15)
            ->withQueryString();

        $counts = (clone $baseQuery)
            ->selectRaw('employee_schedules.is_day_off, employee_schedules.shift_id, COUNT(*) as total')
            ->groupBy('employee_schedules.is_day_off', 'employee_schedules.shift_id')
            ->get();

        $shiftsQuery = DB::table('shifts')
            ->leftJoin('branches', 'branches.id', '=', 'shifts.branch_id')
            ->where('shifts.company_id', $companyId)
            ->whereNull('shifts.deleted_at')
            ->when($branchId, fn ($q) => $q->where(function ($sub) use ($branchId) {
                $sub->where('shifts.branch_id', $branchId)->orWhereNull('shifts.branch_id');
            }))
            ->select('shifts.*', 'branches.name as branch_name')
            ->orderByRaw('shifts.branch_id IS NULL')
            ->orderBy('shifts.id');

        return Inertia::render('Hr/Shifts', [
            'shifts' => $shiftsQuery->get(),
            'currentBranchId' => $branchId,
            'departments' => DB::table('departments')->where('company_id', $companyId)->whereNull('deleted_at')->select('id', 'name')->get(),
            'branches' => Branch::select('id', 'name')->get(),
            'employees' => Employee::where('employment_status', '!=', 'resigned')
                ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
                ->select('id', 'employee_code', 'full_name')
                ->get(),
            'recentSchedules' => $recentSchedules,
            'shiftTab' => $shiftTab,
            'scheduleCounts' => [
                'all' => $counts->sum('total'),
                'off' => $counts->where('is_day_off', true)->sum('total'),
                'by_shift' => $counts->where('is_day_off', false)->pluck('total', 'shift_id'),
            ],
        ]);
    }

    public function storeShift(Request $request): RedirectResponse
    {
        $companyId = app('currentCompanyId');
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'start_time' => 'required',
            'end_time' => 'required',
            'branch_id' => ['nullable', 'integer', Rule::exists('branches', 'id')->where('company_id', $companyId)],
        ]);

        if (! $request->exists('branch_id')) {
            $data['branch_id'] = app()->bound('currentBranchId') ? app('currentBranchId') : null;
        }

        DB::table('shifts')->insert(array_merge($data, [
            'company_id' => $companyId,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return back()->with('success', 'Shift berhasil ditambahkan.');
    }

    public function updateShift(Request $request, int $id): RedirectResponse
    {
        $companyId = app('currentCompanyId');
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'start_time' => 'required',
            'end_time' => 'required',
            'branch_id' => ['nullable', 'integer', Rule::exists('branches', 'id')->where('company_id', $companyId)],
        ]);

        DB::table('shifts')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update(array_merge($data, ['updated_at' => now()]));

        return back()->with('success', 'Shift berhasil diperbarui.');
    }

    public function destroyShift(int $id): RedirectResponse
    {
        DB::table('shifts')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(['deleted_at' => now()]);

        return back()->with('success', 'Shift dipindahkan ke Sampah.');
    }

    public function downloadShiftTemplate()
    {
        $csv = "\xEF\xBB\xBFname,start_time,end_time,is_overnight\nShift Pagi,08:00,17:00,0\nShift Siang,13:00,22:00,0\nShift Malam,22:00,06:00,1\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_shift.csv"',
        ]);
    }

    public function importShifts(Request $request): RedirectResponse
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt|max:5120']);

        $companyId = app('currentCompanyId');
        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $firstLine = fgets($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        rewind($handle);
        fgetcsv($handle, 0, $delimiter);

        $count = 0;
        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            if (empty(trim((string) ($row[0] ?? '')))) {
                continue;
            }
            DB::table('shifts')->insert([
                'company_id' => $companyId,
                'branch_id' => app()->bound('currentBranchId') ? app('currentBranchId') : null,
                'name' => trim((string) $row[0]),
                'start_time' => trim((string) ($row[1] ?? '08:00')),
                'end_time' => trim((string) ($row[2] ?? '17:00')),
                'is_overnight' => (bool) ((int) ($row[3] ?? 0)),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $count++;
        }
        fclose($handle);

        return back()->with('success', "{$count} shift berhasil diimpor.");
    }

    public function autoScheduleShifts(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'mode' => 'required|in:specific,auto_rotate',
            'shift_id' => ['required_if:mode,specific', 'nullable', 'integer', Rule::exists('shifts', 'id')->where('company_id', app('currentCompanyId'))->whereNull('deleted_at')],
            'employee_id' => 'nullable|integer',
            'department_id' => 'nullable|integer',
            'branch_id' => 'nullable|integer',
            'start_date' => 'required|date',
            'end_date' => ['bail', 'required', 'date', 'after_or_equal:start_date', function ($attribute, $value, $fail) use ($request) {
                try {
                    if (\Carbon\Carbon::parse($request->input('start_date'))->diffInDays(\Carbon\Carbon::parse($value)) > 62) {
                        $fail('Rentang jadwal maksimal 62 hari per proses.');
                    }
                } catch (\Throwable $e) {
                    $fail('Tanggal tidak valid.');
                }
            }],
            'work_days' => 'required|array|min:1',
        ]);

        $companyId = app('currentCompanyId');
        $employees = Employee::where('company_id', $companyId)
            ->where('employment_status', '!=', 'resigned')
            ->when(! empty($data['employee_id']), fn ($q) => $q->where('id', $data['employee_id']))
            ->when(! empty($data['department_id']), fn ($q) => $q->where('department_id', $data['department_id']))
            ->when(! empty($data['branch_id']), fn ($q) => $q->where('branch_id', $data['branch_id']))
            ->get(['id', 'branch_id']);

        $allShifts = DB::table('shifts')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->get(['id', 'branch_id']);

        if ($data['mode'] === 'auto_rotate' && $allShifts->isEmpty()) {
            return back()->withErrors(['shift_id' => 'Buat minimal 1 shift terlebih dahulu.']);
        }

        $start = \Carbon\Carbon::parse($data['start_date']);
        $end = \Carbon\Carbon::parse($data['end_date']);
        $workDays = array_map('intval', $data['work_days']);
        $totalAssigned = 0;

        DB::transaction(function () use ($companyId, $employees, $allShifts, $start, $end, $workDays, $data, &$totalAssigned) {
            foreach ($employees as $empIndex => $emp) {
                $empShiftIds = $allShifts
                    ->filter(fn ($s) => $s->branch_id === null || (int) $s->branch_id === (int) $emp->branch_id)
                    ->pluck('id')
                    ->values()
                    ->all();

                if ($data['mode'] === 'auto_rotate' && empty($empShiftIds)) {
                    continue;
                }

                for ($date = $start->copy(); $date->lte($end); $date->addDay()) {
                    $isDayOff = ! in_array($date->dayOfWeekIso, $workDays, true);
                    $weekOffset = (int) floor($start->diffInDays($date) / 7);
                    $assignedShiftId = $data['mode'] === 'auto_rotate'
                        ? $empShiftIds[($empIndex + $weekOffset) % count($empShiftIds)]
                        : $data['shift_id'];

                    DB::table('employee_schedules')->updateOrInsert(
                        ['employee_id' => $emp->id, 'date' => $date->toDateString()],
                        [
                            'company_id' => $companyId,
                            'shift_id' => $isDayOff ? null : $assignedShiftId,
                            'is_day_off' => $isDayOff,
                            'updated_at' => now(),
                            'created_at' => now(),
                        ]
                    );
                    $totalAssigned++;
                }
            }
        });

        return back()->with('success', "Berhasil auto-generate {$totalAssigned} jadwal untuk {$employees->count()} karyawan.");
    }

    public function leavePolicies(): Response
    {
        $companyId = app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? app('currentBranchId') : null;

        $types = DB::table('leave_types')->where('company_id', $companyId)->whereNull('deleted_at')->get();
        $balances = DB::table('leave_balances')
            ->join('employees', 'employees.id', '=', 'leave_balances.employee_id')
            ->join('leave_types', 'leave_types.id', '=', 'leave_balances.leave_type_id')
            ->where('leave_balances.company_id', $companyId)
            ->where('leave_balances.year', now()->year)
            ->whereNull('leave_types.deleted_at')
            ->where('leave_types.is_active', true)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->orderBy('employees.full_name')
            ->select(
                'leave_balances.id',
                'employees.employee_code',
                'employees.full_name',
                'leave_types.name as leave_type_name',
                'leave_balances.year',
                'leave_balances.entitled_days',
                'leave_balances.used_days',
                'leave_balances.remaining_days'
            )
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Hr/LeavePolicies', [
            'leaveTypes' => $types,
            'leaveBalances' => $balances,
        ]);
    }

    public function storeLeavePolicy(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:30',
            'name' => 'required|string|max:255',
            'max_days_per_year' => 'required|integer|min:1',
            'is_paid' => 'boolean',
            'requires_attachment' => 'boolean',
        ]);

        DB::table('leave_types')->insert(array_merge($data, [
            'company_id' => app('currentCompanyId'),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return back()->with('success', 'Jenis cuti berhasil ditambahkan.');
    }

    public function updateLeavePolicy(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:30',
            'name' => 'required|string|max:255',
            'max_days_per_year' => 'required|integer|min:1',
            'is_paid' => 'boolean',
            'requires_attachment' => 'boolean',
        ]);

        DB::table('leave_types')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(array_merge($data, ['updated_at' => now()]));

        return back()->with('success', 'Jenis cuti berhasil diperbarui.');
    }

    public function destroyLeavePolicy(int $id): RedirectResponse
    {
        DB::table('leave_types')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(['deleted_at' => now()]);

        return back()->with('success', 'Jenis cuti dipindahkan ke Sampah.');
    }

    public function downloadLeavePolicyTemplate()
    {
        $csv = "\xEF\xBB\xBFcode,name,max_days_per_year,is_paid,requires_attachment\nANNUAL,Cuti Tahunan,12,1,0\nSICK,Cuti Sakit,14,1,1\nMATERNITY,Cuti Melahirkan,90,1,1\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_cuti.csv"',
        ]);
    }

    public function importLeavePolicies(Request $request): RedirectResponse
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt|max:5120']);

        $companyId = app('currentCompanyId');
        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $firstLine = fgets($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        rewind($handle);
        fgetcsv($handle, 0, $delimiter);

        $count = 0;
        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            if (empty(trim((string) ($row[1] ?? '')))) {
                continue;
            }
            DB::table('leave_types')->insert([
                'company_id' => $companyId,
                'code' => strtoupper(trim((string) ($row[0] ?? 'LEAVE'))),
                'name' => trim((string) $row[1]),
                'max_days_per_year' => (int) ($row[2] ?? 12) ?: 12,
                'is_paid' => (bool) ((int) ($row[3] ?? 1)),
                'requires_attachment' => (bool) ((int) ($row[4] ?? 0)),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $count++;
        }
        fclose($handle);

        return back()->with('success', "{$count} jenis cuti berhasil diimpor.");
    }

    public function generateLeaveBalances(): RedirectResponse
    {
        $companyId = app('currentCompanyId');
        $year = now()->year;
        $employees = Employee::where('company_id', $companyId)->where('employment_status', '!=', 'resigned')->pluck('id');
        $leaveTypes = DB::table('leave_types')
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->whereNull('deleted_at')
            ->get();

        $total = 0;
        DB::transaction(function () use ($companyId, $year, $employees, $leaveTypes, &$total) {
            foreach ($employees as $empId) {
                foreach ($leaveTypes as $lt) {
                    $exists = DB::table('leave_balances')
                        ->where('employee_id', $empId)
                        ->where('leave_type_id', $lt->id)
                        ->where('year', $year)
                        ->exists();

                    if (! $exists) {
                        DB::table('leave_balances')->insert([
                            'company_id' => $companyId,
                            'employee_id' => $empId,
                            'leave_type_id' => $lt->id,
                            'year' => $year,
                            'entitled_days' => $lt->max_days_per_year,
                            'used_days' => 0,
                            'remaining_days' => $lt->max_days_per_year,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        $total++;
                    }
                }
            }
        });

        return back()->with('success', "Berhasil generate {$total} saldo cuti karyawan untuk tahun {$year}.");
    }

    public function payroll(Request $request): Response
    {
        $companyId = app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') && app('currentBranchId') ? (int) app('currentBranchId') : null;
        $selectedYear = (int) ($request->query('year') ?: now()->year);

        $this->payrollService->ensureSchema();

        $runs = PayrollRun::with([
            'payslips.employee:id,company_id,user_id,branch_id,department_id,employee_code,full_name,employment_status',
        ])
            ->when($branchId, function ($q) use ($branchId) {
                $q->where(function ($sub) use ($branchId) {
                    $sub->where('payroll_runs.branch_id', $branchId)
                        ->orWhere(function ($nb) use ($branchId) {
                            $nb->whereNull('payroll_runs.branch_id')
                                ->where(function ($hasEmp) use ($branchId) {
                                    $hasEmp->whereExists(function ($ex) use ($branchId) {
                                        $ex->select(DB::raw(1))
                                            ->from('payslips')
                                            ->join('employees', 'employees.id', '=', 'payslips.employee_id')
                                            ->whereColumn('payslips.payroll_run_id', 'payroll_runs.id')
                                            ->where('employees.branch_id', $branchId);
                                    })->orWhereNotExists(function ($empty) {
                                        $empty->select(DB::raw(1))
                                            ->from('payslips')
                                            ->whereColumn('payslips.payroll_run_id', 'payroll_runs.id');
                                    });
                                });
                        });
                });
            })
            ->latest()
            ->get();

        $allPayslipEmployees = $runs
            ->flatMap(fn (PayrollRun $r) => $r->payslips->pluck('employee'))
            ->filter()
            ->unique('id')
            ->values();

        $placementMap = $this->employeeService->buildPlacementDetailsMap($allPayslipEmployees, (int) $companyId);
        $revisionNotesMap = $this->payrollService->getRevisionNotesMap((int) $companyId);

        foreach ($runs as $run) {
            $run->setAttribute('revision_info', $revisionNotesMap[(string) $run->id] ?? null);
            foreach ($run->payslips as $ps) {
                if ($ps->employee) {
                    $ps->employee->setAttribute('placement_info', $placementMap[$ps->employee->id] ?? null);
                }
            }
        }

        $config = DB::table('payroll_configs')
            ->where('company_id', $companyId)
            ->whereNull('branch_id')
            ->first();

        $employees = Employee::where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->orderBy('full_name')
            ->get(['id', 'employee_code', 'full_name', 'ptkp_status', 'employment_status']);

        $severances = $this->payrollService->listSeverances((int) $companyId);
        $annual1721 = $this->payrollComplianceService->getAnnual1721Summary((int) $companyId, $selectedYear, $branchId);

        return Inertia::render('Hr/PayrollProcessing', [
            'runs' => $runs,
            'config' => $config,
            'employees' => $employees,
            'severances' => $severances,
            'annual1721' => $annual1721,
            'selectedYear' => $selectedYear,
        ]);
    }

    public function savePayrollConfig(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'jkk_risk_rate' => 'required|numeric|min:0|max:0.05',
            'bpjs_kes_max_wage' => 'required|numeric|min:0',
            'bpjs_jp_max_wage' => 'required|numeric|min:0',
            'pph21_method' => 'required|in:ter_gross,ter_gross_up,net',
            'default_meal_allowance' => 'required|numeric|min:0',
            'meal_based_on_attendance' => 'required|boolean',
        ]);

        DB::table('payroll_configs')->updateOrInsert(
            ['company_id' => app('currentCompanyId'), 'branch_id' => null],
            array_merge($data, ['updated_at' => now(), 'created_at' => now()])
        );

        return back()->with('success', 'Konfigurasi Payroll (BPJS, PPh 21 TER & Uang Makan) berhasil disimpan.');
    }

    public function submitPayrollToFinance(int $id): RedirectResponse
    {
        $run = PayrollRun::findOrFail($id);

        if ($run->status !== 'draft') {
            return back()->withErrors(['payroll' => 'Hanya payroll berstatus draft yang dapat dikirim ke Finance.']);
        }

        $run->update(['status' => 'pending_finance']);
        $this->payrollService->markResubmittedToFinance($run);

        return back()->with('success', 'Payroll berhasil dikirim ke Finance Portal untuk verifikasi.');
    }

    public function recalculatePayroll(int $id): RedirectResponse
    {
        $run = PayrollRun::findOrFail($id);

        if ($run->status !== 'draft') {
            return back()->withErrors(['payroll' => 'Hanya payroll berstatus Draft yang dapat dihitung ulang (re-run).']);
        }

        $this->payrollService->recalculatePayrollRun($run);

        return back()->with('success', "Payroll periode {$run->period_month}/{$run->period_year} berhasil dihitung ulang dari data gaji, absensi, dan konfigurasi terbaru.");
    }

    public function revisePayslip(Request $request, int $runId, int $payslipId): RedirectResponse
    {
        $data = $request->validate([
            'attendance_days' => 'required|integer|min:0|max:31',
            'basic_salary' => 'required|numeric|min:0',
            'meal_allowance_amount' => 'required|numeric|min:0',
            'overtime_amount' => 'nullable|numeric|min:0',
            'bonus_amount' => 'nullable|numeric|min:0',
            'bonus_label' => 'nullable|string|max:100',
        ]);

        $run = PayrollRun::findOrFail($runId);
        $payslip = \App\Models\Payslip::where('payroll_run_id', $run->id)->findOrFail($payslipId);

        $this->payrollService->reviseEmployeePayslip($run, $payslip, $data);

        return back()->with('success', 'Slip gaji karyawan berhasil direvisi (Lembur, Bonus, BPJS, PPh 21 TER & total payroll otomatis diperbarui).');
    }

    public function applyPayrollBonus(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'mode' => 'nullable|string|in:fixed,thr_auto,salary_multiplier',
            'bonus_amount' => 'nullable|numeric|min:0',
            'multiplier' => 'nullable|numeric|min:0|max:24',
            'bonus_label' => 'required|string|max:100',
            'employee_id' => 'nullable|integer|exists:employees,id',
        ]);

        $run = PayrollRun::findOrFail($id);
        $count = $this->payrollService->applyBonusToRun(
            $run,
            (float) ($data['bonus_amount'] ?? 0),
            (string) $data['bonus_label'],
            ! empty($data['employee_id']) ? (int) $data['employee_id'] : null,
            (string) ($data['mode'] ?? 'fixed'),
            (float) ($data['multiplier'] ?? 1.0)
        );

        return back()->with('success', "{$data['bonus_label']} berhasil diterapkan ke {$count} slip gaji & PPh 21 TER diperbarui.");
    }

    public function storeSeverance(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'employee_id' => 'required|integer|exists:employees,id',
            'termination_date' => 'required|date',
            'termination_type' => 'required|string|in:efficiency,redundancy,retirement,death,resignation,misconduct,contract_end',
            'years_of_service' => 'required|numeric|min:0|max:60',
            'monthly_wage' => 'nullable|numeric|min:0',
            'up_amount' => 'nullable|numeric|min:0',
            'upmk_amount' => 'nullable|numeric|min:0',
            'uph_amount' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string|max:500',
        ]);

        $this->payrollService->calculateAndStoreSeverance(
            (int) app('currentCompanyId'),
            $data,
            (int) $request->user()->id
        );

        return back()->with('success', 'Perhitungan Pesangon & PPh 21 Final berhasil disimpan. Slip Pesangon siap diunduh.');
    }

    public function downloadSeverancePdf(int $id): HttpResponse
    {
        $companyId = (int) app('currentCompanyId');
        $severance = $this->payrollService->findSeverance($companyId, $id);
        abort_unless($severance !== null, 404, 'Data pesangon tidak ditemukan.');

        $employee = Employee::withoutGlobalScopes()->find($severance->employee_id);
        $company = Company::withoutGlobalScopes()->find($companyId);
        $pdf = $this->payslipPdfService->renderSeverancePdf($severance, $employee, $company);

        return response($pdf, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="slip-pesangon-' . $severance->id . '.pdf"',
        ]);
    }

    public function download1721A1Pdf(int $employeeId, int $year): HttpResponse
    {
        $companyId = (int) app('currentCompanyId');
        $pdf = $this->payrollComplianceService->render1721A1Pdf($companyId, $employeeId, $year);

        return response($pdf, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "attachment; filename=\"formulir-1721-a1-{$employeeId}-{$year}.pdf\"",
        ]);
    }

    public function exportPph21Report(Request $request): HttpResponse
    {
        $month = (int) ($request->query('month') ?: now()->month);
        $year = (int) ($request->query('year') ?: now()->year);
        $companyId = (int) app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') && app('currentBranchId') ? (int) app('currentBranchId') : null;

        $csv = $this->payrollComplianceService->exportPph21Csv($companyId, $month, $year, $branchId);

        return response($csv['content'], 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $csv['filename'] . '"',
        ]);
    }

    public function exportBpjsReport(Request $request): HttpResponse
    {
        $month = (int) ($request->query('month') ?: now()->month);
        $year = (int) ($request->query('year') ?: now()->year);
        $companyId = (int) app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') && app('currentBranchId') ? (int) app('currentBranchId') : null;

        $csv = $this->payrollComplianceService->exportBpjsCsv($companyId, $month, $year, $branchId);

        return response($csv['content'], 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $csv['filename'] . '"',
        ]);
    }

    public function runPayroll(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'period_month' => 'required|integer|min:1|max:12',
            'period_year' => 'required|integer|min:2020',
            'cutoff_start' => 'required|date',
            'cutoff_end' => 'required|date|after_or_equal:cutoff_start',
        ]);

        $branchScope = app()->bound('currentBranchId') && app('currentBranchId') ? (int) app('currentBranchId') : null;

        $existingRuns = PayrollRun::where('period_month', $data['period_month'])
            ->where('period_year', $data['period_year'])
            ->where('status', '!=', 'cancelled')
            ->when($branchScope, function ($q) use ($branchScope) {
                $q->where(function ($sub) use ($branchScope) {
                    $sub->where('branch_id', $branchScope)->orWhereNull('branch_id');
                });
            })
            ->latest()
            ->get();

        $lockedRun = $existingRuns->first(fn (PayrollRun $r) => $r->status !== 'draft');
        if ($lockedRun) {
            return back()->withErrors([
                'period_month' => "Payroll periode {$data['period_month']}/{$data['period_year']} sedang berstatus '{$lockedRun->status}'. Jika perlu revisi, minta Finance klik 'Kembalikan ke HR' terlebih dahulu.",
            ]);
        }

        // Jika sudah ada batch Draft (misal dikembalikan dari Finance untuk revisi), otomatis lakukan Re-run pada batch Draft tersebut tanpa duplikasi baris
        $draftRun = $existingRuns->first(fn (PayrollRun $r) => $r->status === 'draft');
        if ($draftRun) {
            $this->payrollService->recalculatePayrollRun($draftRun, $data);

            return back()->with('success', "Batch Draft periode {$data['period_month']}/{$data['period_year']} berhasil dihitung ulang (re-run) dengan data terbaru.");
        }

        $this->payrollService->runPayroll(
            app('currentCompanyId'),
            $branchScope,
            $data,
            $request->user()->id
        );

        return back()->with('success', "Payroll periode {$data['period_month']}/{$data['period_year']} berhasil diproses.");
    }

    public function performance(): Response
    {
        $companyId = app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;

        $cycles = DB::table('kpi_cycles')->where('company_id', $companyId)->whereNull('deleted_at')->latest()->get();
        $employees = Employee::where('employment_status', '!=', 'resigned')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->select('id', 'employee_code', 'full_name')
            ->get();

        $kpis = DB::table('employee_kpis')
            ->join('employees', 'employees.id', '=', 'employee_kpis.employee_id')
            ->join('kpi_cycles', 'kpi_cycles.id', '=', 'employee_kpis.kpi_cycle_id')
            ->where('employee_kpis.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->orderByDesc('employee_kpis.id')
            ->select(
                'employee_kpis.id',
                'employee_kpis.title',
                'employee_kpis.weight_percentage',
                'employee_kpis.target_value',
                'employee_kpis.actual_value',
                'employee_kpis.score',
                'employees.employee_code',
                'employees.full_name',
                'kpi_cycles.name as cycle_name'
            )
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Hr/Performance', [
            'cycles' => $cycles,
            'employees' => $employees,
            'kpis' => $kpis,
        ]);
    }

    public function storeKpiCycle(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'status' => 'required|in:draft,active,closed',
        ]);

        DB::table('kpi_cycles')->insert(array_merge($data, [
            'company_id' => app('currentCompanyId'),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return back()->with('success', 'Periode KPI berhasil ditambahkan.');
    }

    public function updateKpiCycle(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'status' => 'required|in:draft,active,closed',
        ]);

        DB::table('kpi_cycles')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(array_merge($data, ['updated_at' => now()]));

        return back()->with('success', 'Periode KPI berhasil diperbarui.');
    }

    public function destroyKpiCycle(int $id): RedirectResponse
    {
        DB::table('kpi_cycles')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(['deleted_at' => now()]);

        return back()->with('success', 'Periode KPI dipindahkan ke Sampah.');
    }

    public function storeEmployeeKpi(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'kpi_cycle_id' => ['required', 'integer', Rule::exists('kpi_cycles', 'id')->where('company_id', app('currentCompanyId'))->whereNull('deleted_at')],
            'employee_id' => ['required', 'integer', Rule::exists('employees', 'id')->where('company_id', app('currentCompanyId'))->whereNull('deleted_at')],
            'title' => 'required|string|max:255',
            'weight_percentage' => 'required|numeric|min:1|max:100',
            'target_value' => 'required|numeric|min:0',
            'actual_value' => 'nullable|numeric|min:0',
        ]);

        $usedWeight = (float) DB::table('employee_kpis')
            ->where('company_id', app('currentCompanyId'))
            ->where('kpi_cycle_id', $data['kpi_cycle_id'])
            ->where('employee_id', $data['employee_id'])
            ->sum('weight_percentage');

        if ($usedWeight + (float) $data['weight_percentage'] > 100) {
            $remaining = max(0, 100 - $usedWeight);
            return back()->withErrors(['weight_percentage' => "Total bobot KPI karyawan pada periode ini melebihi 100%. Sisa bobot tersedia: {$remaining}%."]);
        }

        $actual = (float) ($data['actual_value'] ?? 0);
        $target = (float) $data['target_value'];
        $score = $target > 0 ? min(100, round(($actual / $target) * 100, 2)) : 0;

        DB::table('employee_kpis')->insert([
            'company_id' => app('currentCompanyId'),
            'kpi_cycle_id' => $data['kpi_cycle_id'],
            'employee_id' => $data['employee_id'],
            'title' => $data['title'],
            'weight_percentage' => $data['weight_percentage'],
            'target_value' => $target,
            'actual_value' => $actual,
            'score' => $score,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Target KPI karyawan berhasil ditambahkan.');
    }

    public function downloadKpiTemplate()
    {
        $csv = "\xEF\xBB\xBFemployee_code,cycle_name,title,weight_percentage,target_value,actual_value\nIT-001,Q1 2026,Penyelesaian Tiket SLA,40,100,90\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_kpi.csv"',
        ]);
    }

    public function importKpis(Request $request): RedirectResponse
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt|max:5120']);

        $companyId = app('currentCompanyId');
        $employees = Employee::where('company_id', $companyId)->pluck('id', 'employee_code');
        $cycles = DB::table('kpi_cycles')->where('company_id', $companyId)->pluck('id', 'name');

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $firstLine = fgets($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        rewind($handle);
        fgetcsv($handle, 0, $delimiter);

        $count = 0;
        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            $empCode = trim((string) ($row[0] ?? ''));
            $cycleName = trim((string) ($row[1] ?? ''));
            $title = trim((string) ($row[2] ?? ''));

            if (! $empCode || ! $title || ! isset($employees[$empCode], $cycles[$cycleName])) {
                continue;
            }

            $weight = (float) ($row[3] ?? 25);
            $target = (float) ($row[4] ?? 100);
            $actual = (float) ($row[5] ?? 0);
            $score = $target > 0 ? min(100, round(($actual / $target) * 100, 2)) : 0;

            DB::table('employee_kpis')->insert([
                'company_id' => $companyId,
                'kpi_cycle_id' => $cycles[$cycleName],
                'employee_id' => $employees[$empCode],
                'title' => $title,
                'weight_percentage' => $weight,
                'target_value' => $target,
                'actual_value' => $actual,
                'score' => $score,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $count++;
        }
        fclose($handle);

        return back()->with('success', "{$count} target KPI karyawan berhasil diimpor.");
    }

    public function trainings(): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;

        return Inertia::render('Hr/TrainingManagement', $this->trainingService->getHrOverview($companyId, $branchId));
    }

    public function storeTraining(Request $request): RedirectResponse
    {
        $this->trainingService->ensureSchema();
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:3000',
            'provider' => 'nullable|string|max:255',
            'type' => ['required', Rule::in(array_keys(TrainingService::TRAINING_TYPES))],
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'location' => 'nullable|string|max:255',
            'thumbnail' => 'nullable|image|max:3072',
            'max_participants' => 'nullable|integer|min:1|max:10000',
            'auto_record_attendance' => 'boolean',
            'require_attendance_proof' => 'boolean',
        ]);

        $thumbnailUrl = null;
        if ($request->hasFile('thumbnail')) {
            $stored = app(\App\Services\StorageZoneService::class)->storePrivateFile($request->file('thumbnail'), [
                'company_id' => $companyId,
                'uploaded_by' => $request->user()?->id,
                'module' => 'training_thumbnails',
            ]);
            $thumbnailUrl = $stored['signed_url'];
        }

        DB::table('trainings')->insert([
            'company_id' => $companyId,
            'title' => trim($data['title']),
            'description' => $data['description'] ?? null,
            'provider' => $data['provider'] ?? null,
            'type' => $data['type'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'start_time' => ! empty($data['start_time']) ? $data['start_time'] : null,
            'end_time' => ! empty($data['end_time']) ? $data['end_time'] : null,
            'location' => $data['location'] ?? null,
            'thumbnail_url' => $thumbnailUrl,
            'max_participants' => $data['max_participants'] ?? null,
            'auto_record_attendance' => (bool) ($data['auto_record_attendance'] ?? true),
            'require_attendance_proof' => (bool) ($data['require_attendance_proof'] ?? true),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Program training / kegiatan berhasil ditambahkan.');
    }

    public function updateTraining(Request $request, int $id): RedirectResponse
    {
        $this->trainingService->ensureSchema();
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:3000',
            'provider' => 'nullable|string|max:255',
            'type' => ['required', Rule::in(array_keys(TrainingService::TRAINING_TYPES))],
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'location' => 'nullable|string|max:255',
            'thumbnail' => 'nullable|image|max:3072',
            'remove_thumbnail' => 'boolean',
            'max_participants' => 'nullable|integer|min:1|max:10000',
            'auto_record_attendance' => 'boolean',
            'require_attendance_proof' => 'boolean',
        ]);

        $updates = [
            'title' => trim($data['title']),
            'description' => $data['description'] ?? null,
            'provider' => $data['provider'] ?? null,
            'type' => $data['type'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'start_time' => ! empty($data['start_time']) ? $data['start_time'] : null,
            'end_time' => ! empty($data['end_time']) ? $data['end_time'] : null,
            'location' => $data['location'] ?? null,
            'max_participants' => $data['max_participants'] ?? null,
            'auto_record_attendance' => (bool) ($data['auto_record_attendance'] ?? true),
            'require_attendance_proof' => (bool) ($data['require_attendance_proof'] ?? true),
            'updated_at' => now(),
        ];

        if ($request->hasFile('thumbnail')) {
            $stored = app(\App\Services\StorageZoneService::class)->storePrivateFile($request->file('thumbnail'), [
                'company_id' => $companyId,
                'uploaded_by' => $request->user()?->id,
                'module' => 'training_thumbnails',
            ]);
            $updates['thumbnail_url'] = $stored['signed_url'];
        } elseif ($request->boolean('remove_thumbnail')) {
            $updates['thumbnail_url'] = null;
        }

        DB::table('trainings')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->update($updates);

        return back()->with('success', 'Program training / kegiatan berhasil diperbarui.');
    }

    public function destroyTraining(int $id): RedirectResponse
    {
        $this->trainingService->ensureSchema();
        DB::table('trainings')
            ->where('id', $id)
            ->where('company_id', (int) app('currentCompanyId'))
            ->whereNull('deleted_at')
            ->update(['deleted_at' => now(), 'updated_at' => now()]);

        return back()->with('success', 'Program training berhasil dihapus.');
    }

    public function addTrainingParticipant(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'employee_id' => 'required|integer',
            'mark_attended' => 'boolean',
            'claim_date' => 'nullable|date',
            'hr_note' => 'nullable|string|max:1000',
        ]);

        $res = $this->trainingService->addAndMaybeMarkParticipant(
            (int) app('currentCompanyId'),
            $id,
            (int) $data['employee_id'],
            (bool) ($data['mark_attended'] ?? true),
            $data['claim_date'] ?? null,
            $data['hr_note'] ?? null,
            (int) $request->user()->id,
        );

        $msg = $res['synced']
            ? "{$res['employee_name']} ditandai hadir & absensi harian ({$res['date']}) otomatis tersinkron."
            : "{$res['employee_name']} berhasil ditambahkan sebagai peserta.";

        return back()->with('success', $msg);
    }

    public function reviewTrainingAttendance(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $data = $request->validate([
            'decision' => ['required', Rule::in(['approved', 'rejected', 'sync_only'])],
            'claim_date' => 'nullable|date',
            'hr_note' => 'nullable|string|max:1000',
            'certificate_url' => 'nullable|string|max:500',
            'certificate_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'score' => 'nullable|numeric|min:0|max:100',
        ]);

        $certUrl = $data['certificate_url'] ?? null;
        if ($request->hasFile('certificate_file')) {
            $stored = app(\App\Services\StorageZoneService::class)->storePrivateFile($request->file('certificate_file'), [
                'company_id' => $companyId,
                'uploaded_by' => $request->user()?->id,
                'module' => 'training_certificates',
            ]);
            $certUrl = $stored['signed_url'];
        }

        $res = $this->trainingService->reviewAttendance(
            $companyId,
            $id,
            $data['decision'],
            $data['claim_date'] ?? null,
            $data['hr_note'] ?? null,
            $certUrl,
            isset($data['score']) && $data['score'] !== '' ? (float) $data['score'] : null,
            (int) $request->user()->id,
        );

        $msg = $res['status'] === 'rejected'
            ? "Klaim kehadiran {$res['employee_name']} ditolak."
            : "Kehadiran {$res['employee_name']} disetujui & absensi harian ({$res['date']}) tersinkron otomatis.";

        return back()->with('success', $msg);
    }

    public function documents(Request $request): Response
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;

        $search = trim((string) $request->query('search', ''));
        $categoryFilter = trim((string) $request->query('category', ''));
        $scopeFilter = trim((string) $request->query('scope', ''));
        $reqStatusFilter = trim((string) $request->query('request_status', ''));

        $categories = $this->documentService->listCategories($companyId);

        $documents = DB::table('documents')
            ->leftJoin('employees', 'employees.id', '=', 'documents.employee_id')
            ->leftJoin('branches', 'branches.id', '=', 'documents.branch_id')
            ->leftJoin('users as uploader', 'uploader.id', '=', 'documents.uploaded_by')
            ->where('documents.company_id', $companyId)
            ->whereNull('documents.deleted_at')
            ->when($branchId, function ($q) use ($branchId) {
                $q->where(function ($sub) use ($branchId) {
                    $sub->where('documents.is_company_wide', true)
                        ->orWhere('documents.branch_id', $branchId)
                        ->orWhere('employees.branch_id', $branchId);
                });
            })
            ->when($categoryFilter !== '', fn ($q) => $q->where('documents.category', $categoryFilter))
            ->when($scopeFilter === 'company', fn ($q) => $q->where('documents.is_company_wide', true))
            ->when($scopeFilter === 'employee', fn ($q) => $q->where('documents.is_company_wide', false))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('documents.title', 'like', "%{$search}%")
                        ->orWhere('documents.category', 'like', "%{$search}%")
                        ->orWhere('employees.full_name', 'like', "%{$search}%")
                        ->orWhere('employees.employee_code', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('documents.created_at')
            ->select(
                'documents.*',
                'employees.full_name as employee_name',
                'employees.employee_code as employee_code',
                'branches.name as branch_name',
                'uploader.name as uploader_name'
            )
            ->paginate(15, ['*'], 'doc_page')
            ->withQueryString();

        $requests = DB::table('document_requests')
            ->join('employees', 'employees.id', '=', 'document_requests.employee_id')
            ->leftJoin('branches', 'branches.id', '=', 'document_requests.branch_id')
            ->leftJoin('document_categories', 'document_categories.id', '=', 'document_requests.category_id')
            ->leftJoin('documents', 'documents.id', '=', 'document_requests.document_id')
            ->leftJoin('users as processor', 'processor.id', '=', 'document_requests.processed_by')
            ->where('document_requests.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->when($reqStatusFilter !== '', fn ($q) => $q->where('document_requests.status', $reqStatusFilter))
            ->orderByRaw("CASE WHEN document_requests.status = 'pending' THEN 0 WHEN document_requests.status = 'processing' THEN 1 ELSE 2 END")
            ->orderByDesc('document_requests.created_at')
            ->select(
                'document_requests.*',
                'employees.full_name as employee_name',
                'employees.employee_code as employee_code',
                'branches.name as branch_name',
                'document_categories.name as category_name',
                'document_categories.code as category_code',
                'documents.title as issued_document_title',
                'processor.name as processor_name'
            )
            ->paginate(15, ['*'], 'req_page')
            ->withQueryString();

        $employees = Employee::where('company_id', $companyId)
            ->where('employment_status', '!=', 'resigned')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->orderBy('full_name')
            ->select('id', 'employee_code', 'full_name', 'branch_id')
            ->get();

        $baseDocQuery = DB::table('documents')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at');

        $baseReqQuery = DB::table('document_requests')
            ->join('employees', 'employees.id', '=', 'document_requests.employee_id')
            ->where('document_requests.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId));

        return Inertia::render('Hr/DocumentManagement', [
            'documents' => $documents,
            'requests' => $requests,
            'categories' => $categories,
            'employees' => $employees,
            'summary' => [
                'total_documents' => (clone $baseDocQuery)->count(),
                'company_documents' => (clone $baseDocQuery)->where('is_company_wide', true)->count(),
                'pending_requests' => (clone $baseReqQuery)->whereIn('document_requests.status', ['pending', 'processing'])->count(),
                'completed_requests' => (clone $baseReqQuery)->where('document_requests.status', 'completed')->count(),
            ],
            'filters' => [
                'search' => $search,
                'category' => $categoryFilter,
                'scope' => $scopeFilter,
                'request_status' => $reqStatusFilter,
            ],
        ]);
    }

    public function storeDocument(Request $request): RedirectResponse
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:120',
            'description' => 'nullable|string|max:1000',
            'is_company_wide' => 'boolean',
            'employee_id' => [
                'nullable',
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
            ],
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:10240',
        ], [
            'title.required' => 'Judul dokumen wajib diisi.',
            'category.required' => 'Kategori dokumen wajib dipilih.',
            'file.required' => 'File dokumen wajib diunggah.',
            'file.mimes' => 'Format file harus PDF, JPG, PNG, DOC, atau DOCX.',
            'file.max' => 'Ukuran file maksimal 10 MB.',
        ]);

        $isCompanyWide = (bool) ($data['is_company_wide'] ?? false);
        if (! $isCompanyWide && empty($data['employee_id'])) {
            return back()->withErrors(['employee_id' => 'Pilih karyawan penerima atau centang berlaku untuk seluruh perusahaan.']);
        }

        $branchId = app()->bound('currentBranchId') ? (int) app('currentBranchId') : null;
        if (! $isCompanyWide && ! empty($data['employee_id'])) {
            $empBranch = Employee::withoutGlobalScopes()->where('id', $data['employee_id'])->value('branch_id');
            if ($empBranch) {
                $branchId = (int) $empBranch;
            }
        }

        $stored = $this->documentService->storeUploadedFile($companyId, $request->file('file'), 'documents');

        DB::table('documents')->insert([
            'company_id' => $companyId,
            'branch_id' => $isCompanyWide ? null : $branchId,
            'employee_id' => $isCompanyWide ? null : (int) $data['employee_id'],
            'category' => trim($data['category']),
            'title' => trim($data['title']),
            'description' => $data['description'] ?? null,
            'file_url' => $stored['file_url'],
            'file_size' => $stored['file_size'],
            'is_company_wide' => $isCompanyWide,
            'uploaded_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', "Dokumen \"{$data['title']}\" berhasil diunggah.");
    }

    public function destroyDocument(int $id): RedirectResponse
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');

        DB::table('documents')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update(['deleted_at' => now(), 'updated_at' => now()]);

        return back()->with('success', 'Dokumen berhasil dihapus dari arsip aktif.');
    }

    public function downloadDocument(int $id)
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');

        $doc = DB::table('documents')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $doc) {
            abort(404, 'Dokumen tidak ditemukan.');
        }

        $resolved = $this->documentService->resolveDownloadFile($doc);
        if (! $resolved) {
            abort(404, 'File dokumen tidak ditemukan di server.');
        }

        if (isset($resolved['external_url'])) {
            return redirect()->away($resolved['external_url']);
        }

        return response()->download($resolved['path'], $resolved['filename']);
    }

    public function storeDocumentCategory(Request $request): RedirectResponse
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');

        $data = $request->validate([
            'name' => 'required|string|max:120',
            'code' => 'required|string|max:40',
            'description' => 'nullable|string|max:500',
            'allow_employee_request' => 'boolean',
            'requires_note' => 'boolean',
            'is_active' => 'boolean',
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
            'code.required' => 'Kode kategori wajib diisi.',
        ]);

        DB::table('document_categories')->insert([
            'company_id' => $companyId,
            'name' => trim($data['name']),
            'code' => strtoupper(preg_replace('/\s+/', '_', trim($data['code']))),
            'description' => $data['description'] ?? null,
            'allow_employee_request' => (bool) ($data['allow_employee_request'] ?? false),
            'requires_note' => (bool) ($data['requires_note'] ?? true),
            'is_active' => (bool) ($data['is_active'] ?? true),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', "Kategori \"{$data['name']}\" berhasil ditambahkan.");
    }

    public function updateDocumentCategory(Request $request, int $id): RedirectResponse
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');

        $data = $request->validate([
            'name' => 'required|string|max:120',
            'code' => 'required|string|max:40',
            'description' => 'nullable|string|max:500',
            'allow_employee_request' => 'boolean',
            'requires_note' => 'boolean',
            'is_active' => 'boolean',
        ]);

        DB::table('document_categories')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->update([
                'name' => trim($data['name']),
                'code' => strtoupper(preg_replace('/\s+/', '_', trim($data['code']))),
                'description' => $data['description'] ?? null,
                'allow_employee_request' => (bool) ($data['allow_employee_request'] ?? false),
                'requires_note' => (bool) ($data['requires_note'] ?? true),
                'is_active' => (bool) ($data['is_active'] ?? true),
                'updated_at' => now(),
            ]);

        return back()->with('success', 'Kategori dokumen berhasil diperbarui.');
    }

    public function destroyDocumentCategory(int $id): RedirectResponse
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');

        DB::table('document_categories')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->update(['deleted_at' => now(), 'updated_at' => now()]);

        return back()->with('success', 'Kategori dokumen berhasil dihapus.');
    }

    public function processDocumentRequest(Request $request, int $id): RedirectResponse
    {
        $this->documentService->ensureSchema();
        $companyId = (int) app('currentCompanyId');

        $docReq = DB::table('document_requests')
            ->where('id', $id)
            ->where('company_id', $companyId)
            ->first();

        if (! $docReq) {
            abort(404, 'Pengajuan surat tidak ditemukan.');
        }

        $data = $request->validate([
            'action' => 'required|in:processing,complete,reject',
            'hr_notes' => 'nullable|string|max:1000',
            'title' => 'nullable|string|max:255',
            'file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:10240',
        ]);

        if ($data['action'] === 'processing') {
            DB::table('document_requests')
                ->where('id', $id)
                ->update([
                    'status' => 'processing',
                    'hr_notes' => $data['hr_notes'] ?? $docReq->hr_notes,
                    'processed_by' => $request->user()->id,
                    'processed_at' => now(),
                    'updated_at' => now(),
                ]);

            return back()->with('success', "Pengajuan {$docReq->request_number} ditandai sedang diproses.");
        }

        if ($data['action'] === 'reject') {
            if (trim((string) ($data['hr_notes'] ?? '')) === '') {
                return back()->withErrors(['hr_notes' => 'Alasan penolakan wajib diisi.']);
            }

            DB::table('document_requests')
                ->where('id', $id)
                ->update([
                    'status' => 'rejected',
                    'hr_notes' => trim((string) $data['hr_notes']),
                    'processed_by' => $request->user()->id,
                    'processed_at' => now(),
                    'updated_at' => now(),
                ]);

            return back()->with('success', "Pengajuan {$docReq->request_number} telah ditolak.");
        }

        // Complete: require uploaded file (or existing linked document)
        if (! $request->hasFile('file') && ! $docReq->document_id) {
            return back()->withErrors(['file' => 'Unggah file surat jadi (PDF, JPG, PNG, DOC, DOCX) untuk menyelesaikan pengajuan.']);
        }

        DB::transaction(function () use ($request, $companyId, $docReq, $data) {
            $documentId = $docReq->document_id;

            if ($request->hasFile('file')) {
                $catName = $docReq->category_id
                    ? (DB::table('document_categories')->where('id', $docReq->category_id)->value('name') ?? 'Surat Karyawan')
                    : 'Surat Karyawan';

                $stored = $this->documentService->storeUploadedFile($companyId, $request->file('file'), 'documents');
                $empBranch = Employee::withoutGlobalScopes()->where('id', $docReq->employee_id)->value('branch_id');

                $documentId = DB::table('documents')->insertGetId([
                    'company_id' => $companyId,
                    'branch_id' => $empBranch ?: $docReq->branch_id,
                    'employee_id' => $docReq->employee_id,
                    'category' => $catName,
                    'title' => trim((string) ($data['title'] ?? '')) ?: $docReq->title,
                    'description' => "Diterbitkan dari pengajuan {$docReq->request_number}",
                    'file_url' => $stored['file_url'],
                    'file_size' => $stored['file_size'],
                    'is_company_wide' => false,
                    'uploaded_by' => $request->user()->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            DB::table('document_requests')
                ->where('id', $docReq->id)
                ->update([
                    'status' => 'completed',
                    'document_id' => $documentId,
                    'hr_notes' => $data['hr_notes'] ?? null,
                    'processed_by' => $request->user()->id,
                    'processed_at' => now(),
                    'updated_at' => now(),
                ]);
        });

        return back()->with('success', "Surat untuk pengajuan {$docReq->request_number} berhasil diterbitkan dan tersedia di aplikasi karyawan.");
    }

    public function reports(Request $request): Response
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') && app('currentBranchId') ? (int) app('currentBranchId') : null;
        $month = (int) ($request->query('month') ?: now('Asia/Jakarta')->month);
        $year = (int) ($request->query('year') ?: now('Asia/Jakarta')->year);

        $empBase = Employee::where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId));

        $activeCount = (clone $empBase)->where('employment_status', '!=', 'resigned')->count();
        $resignedMonthCount = (clone $empBase)
            ->where('employment_status', 'resigned')
            ->whereMonth('resign_date', $month)
            ->whereYear('resign_date', $year)
            ->count();

        $attendanceSummary = DB::table('attendances')
            ->join('employees', 'employees.id', '=', 'attendances.employee_id')
            ->leftJoin('branches', 'branches.id', '=', 'employees.branch_id')
            ->where('attendances.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->whereMonth('attendances.date', $month)
            ->whereYear('attendances.date', $year)
            ->groupBy('employees.id', 'employees.employee_code', 'employees.full_name', 'branches.name')
            ->orderBy('employees.full_name')
            ->selectRaw("
                employees.id as employee_id,
                employees.employee_code,
                employees.full_name,
                COALESCE(branches.name, '-') as branch_name,
                SUM(CASE WHEN attendances.status = 'present' THEN 1 ELSE 0 END) as present_days,
                SUM(CASE WHEN attendances.status = 'late' THEN 1 ELSE 0 END) as late_days,
                SUM(CASE WHEN attendances.status = 'wfh' THEN 1 ELSE 0 END) as wfh_days,
                COUNT(*) as total_days
            ")
            ->get();

        $overtimeByEmployee = DB::table('overtime_requests')
            ->where('company_id', $companyId)
            ->where('status', 'approved')
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->groupBy('employee_id')
            ->selectRaw('employee_id, SUM(duration_minutes) as total_minutes')
            ->pluck('total_minutes', 'employee_id');

        $attendanceRows = $attendanceSummary->map(function ($row) use ($overtimeByEmployee) {
            $mins = (int) ($overtimeByEmployee[$row->employee_id] ?? 0);
            return [
                'employee_id' => (int) $row->employee_id,
                'employee_code' => $row->employee_code,
                'full_name' => $row->full_name,
                'branch_name' => $row->branch_name,
                'present_days' => (int) $row->present_days,
                'late_days' => (int) $row->late_days,
                'wfh_days' => (int) $row->wfh_days,
                'total_days' => (int) $row->total_days,
                'overtime_hours' => round($mins / 60, 1),
            ];
        })->values();

        $payrollRuns = PayrollRun::where('company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where(function ($sub) use ($branchId) {
                $sub->where('branch_id', $branchId)->orWhereNull('branch_id');
            }))
            ->where('period_year', $year)
            ->orderByDesc('period_month')
            ->get(['id', 'period_month', 'period_year', 'total_gross', 'total_deductions', 'total_net', 'status']);

        $branchDistribution = DB::table('employees')
            ->leftJoin('branches', 'branches.id', '=', 'employees.branch_id')
            ->where('employees.company_id', $companyId)
            ->where('employees.employment_status', '!=', 'resigned')
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->groupBy('branches.name')
            ->selectRaw("COALESCE(branches.name, 'Tanpa Cabang') as branch_name, COUNT(*) as total")
            ->orderByDesc('total')
            ->get();

        $totalPresentAll = (int) $attendanceRows->sum('total_days');
        $totalLateAll = (int) $attendanceRows->sum('late_days');
        $totalOvertimeHours = round($attendanceRows->sum('overtime_hours'), 1);

        return Inertia::render('Hr/ReportsAnalytics', [
            'filters' => ['month' => $month, 'year' => $year],
            'summary' => [
                'active_employees' => $activeCount,
                'resigned_month' => $resignedMonthCount,
                'total_checkins' => $totalPresentAll,
                'total_late' => $totalLateAll,
                'total_overtime_hours' => $totalOvertimeHours,
                'year_net_payroll' => (float) $payrollRuns->sum('total_net'),
            ],
            'attendanceRows' => $attendanceRows,
            'payrollRuns' => $payrollRuns,
            'branchDistribution' => $branchDistribution,
        ]);
    }

    public function exportAttendanceReport(Request $request): HttpResponse
    {
        $companyId = (int) app('currentCompanyId');
        $branchId = app()->bound('currentBranchId') && app('currentBranchId') ? (int) app('currentBranchId') : null;
        $month = (int) ($request->query('month') ?: now('Asia/Jakarta')->month);
        $year = (int) ($request->query('year') ?: now('Asia/Jakarta')->year);

        $rows = DB::table('attendances')
            ->join('employees', 'employees.id', '=', 'attendances.employee_id')
            ->leftJoin('branches', 'branches.id', '=', 'employees.branch_id')
            ->where('attendances.company_id', $companyId)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->whereMonth('attendances.date', $month)
            ->whereYear('attendances.date', $year)
            ->groupBy('employees.employee_code', 'employees.full_name', 'branches.name')
            ->orderBy('employees.full_name')
            ->selectRaw("
                employees.employee_code,
                employees.full_name,
                COALESCE(branches.name, '-') as branch_name,
                SUM(CASE WHEN attendances.status = 'present' THEN 1 ELSE 0 END) as present_days,
                SUM(CASE WHEN attendances.status = 'late' THEN 1 ELSE 0 END) as late_days,
                SUM(CASE WHEN attendances.status = 'wfh' THEN 1 ELSE 0 END) as wfh_days,
                COUNT(*) as total_days
            ")
            ->get();

        $handle = fopen('php://temp', 'r+');
        fputcsv($handle, ['NIK / Kode', 'Nama Karyawan', 'Cabang', 'Tepat Waktu', 'Terlambat', 'WFH', 'Total Hadir']);
        foreach ($rows as $r) {
            fputcsv($handle, [$r->employee_code, $r->full_name, $r->branch_name, $r->present_days, $r->late_days, $r->wfh_days, $r->total_days]);
        }
        rewind($handle);
        $csv = "\xEF\xBB\xBF" . (stream_get_contents($handle) ?: '');
        fclose($handle);

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => sprintf('attachment; filename="rekap-absensi-%04d-%02d.csv"', $year, $month),
        ]);
    }

    public function roles(): Response
    {
        $companyId = (int) app('currentCompanyId');
        $rbac = app(\App\Services\RbacService::class);
        $rbac->syncPermissionsCatalog($companyId);

        $catalogByName = collect(\App\Services\RbacService::catalog())->keyBy('name');
        $permissions = DB::table('permissions')
            ->where('guard_name', 'web')
            ->get()
            ->map(function ($p) use ($catalogByName) {
                $meta = $catalogByName[$p->name] ?? null;
                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'module' => $meta['module'] ?? $p->module,
                    'portal' => $meta['portal'] ?? 'hr',
                    'label' => $meta['label'] ?? $p->name,
                    'desc' => $meta['desc'] ?? '',
                ];
            })
            ->sortBy(fn ($p) => array_search($p['name'], $catalogByName->keys()->all(), true))
            ->values();

        $permNameById = $permissions->pluck('name', 'id');

        $roles = DB::table('roles')
            ->where('company_id', $companyId)
            ->get()
            ->map(function ($role) use ($rbac, $permNameById) {
                $permIds = DB::table('role_has_permissions')
                    ->where('role_id', $role->id)
                    ->pluck('permission_id')
                    ->map(fn ($id) => (int) $id)
                    ->values()
                    ->all();

                $permNames = collect($permIds)->map(fn ($id) => $permNameById[$id] ?? null)->filter()->values()->all();
                $role->permission_ids = $permIds;
                $role->portal = $role->name === 'employee'
                    ? 'mobile'
                    : ($rbac->detectRolePortal($role->name, $permNames) ?? 'hr');

                return $role;
            });

        $companyUsers = DB::table('company_users')
            ->join('users', 'users.id', '=', 'company_users.user_id')
            ->leftJoin('model_has_roles', function ($join) use ($companyId) {
                $join->on('model_has_roles.model_id', '=', 'users.id')
                    ->where('model_has_roles.company_id', $companyId)
                    ->where('model_has_roles.model_type', \App\Models\User::class);
            })
            ->leftJoin('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('company_users.company_id', $companyId)
            ->select(
                'company_users.id',
                'users.name',
                'users.email',
                'company_users.is_owner',
                'company_users.status',
                'roles.name as role_name'
            )
            ->get();

        return Inertia::render('Hr/RolesPermissions', [
            'roles' => $roles,
            'permissions' => $permissions,
            'companyUsers' => $companyUsers,
        ]);
    }

    public function storeRole(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:50',
            'portal' => 'required|in:hr,manager,finance',
        ]);

        $companyId = (int) app('currentCompanyId');
        $name = strtolower(str_replace(' ', '_', trim($data['name'])));

        $exists = DB::table('roles')->where('company_id', $companyId)->where('name', $name)->exists();
        if ($exists) {
            return back()->withErrors(['name' => "Role '{$name}' sudah ada."]);
        }

        $rbac = app(\App\Services\RbacService::class);
        $rbac->syncPermissionsCatalog($companyId);
        $siblingCompanyIds = $rbac->getSiblingCompanyIds($companyId);

        DB::transaction(function () use ($siblingCompanyIds, $name, $data) {
            $portalPermNames = collect(\App\Services\RbacService::catalog())
                ->where('portal', $data['portal'])
                ->pluck('name')
                ->all();

            $permIds = DB::table('permissions')
                ->whereIn('name', $portalPermNames)
                ->pluck('id');

            $now = now();
            foreach ($siblingCompanyIds as $cid) {
                $existingId = DB::table('roles')->where('company_id', $cid)->where('name', $name)->value('id');
                $roleId = $existingId ?: DB::table('roles')->insertGetId([
                    'company_id' => $cid,
                    'name' => $name,
                    'guard_name' => 'web',
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                DB::table('role_has_permissions')->where('role_id', $roleId)->delete();
                foreach ($permIds as $pid) {
                    DB::table('role_has_permissions')->insert([
                        'role_id' => $roleId,
                        'permission_id' => (int) $pid,
                    ]);
                }
            }
        });

        return back()->with('success', "Role '{$name}' ({$data['portal']}) berhasil ditambahkan. Silakan sesuaikan modulnya pada tombol Permissions.");
    }

    public function updateRolePermissions(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'permission_ids' => 'array',
            'permission_ids.*' => 'integer|exists:permissions,id',
        ]);

        $companyId = (int) app('currentCompanyId');
        $role = DB::table('roles')->where('id', $id)->where('company_id', $companyId)->firstOrFail();

        if ($role->name === 'hr_admin') {
            return back()->withErrors(['role' => 'Role sistem hr_admin memiliki akses penuh HR Portal dan tidak dapat dikurangi.']);
        }

        $rbac = app(\App\Services\RbacService::class);
        $targetCompanyIds = in_array($role->name, \App\Services\RbacService::SYSTEM_ROLES, true)
            ? [$companyId]
            : $rbac->getSiblingCompanyIds($companyId);

        DB::transaction(function () use ($role, $data, $targetCompanyIds) {
            $now = now();
            $uniquePermIds = array_values(array_unique(array_map('intval', $data['permission_ids'] ?? [])));

            foreach ($targetCompanyIds as $cid) {
                $targetRoleId = DB::table('roles')
                    ->where('company_id', $cid)
                    ->where('name', $role->name)
                    ->value('id');

                if (! $targetRoleId) {
                    $targetRoleId = DB::table('roles')->insertGetId([
                        'company_id' => $cid,
                        'name' => $role->name,
                        'guard_name' => 'web',
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                } else {
                    DB::table('roles')->where('id', $targetRoleId)->update(['updated_at' => $now]);
                }

                DB::table('role_has_permissions')->where('role_id', $targetRoleId)->delete();
                foreach ($uniquePermIds as $permId) {
                    DB::table('role_has_permissions')->insert([
                        'role_id' => $targetRoleId,
                        'permission_id' => $permId,
                    ]);
                }
            }
        });

        return back()->with('success', "Permissions untuk role '{$role->name}' berhasil diperbarui.");
    }

    public function destroyRole(Request $request, int $id): RedirectResponse
    {
        $request->validate(['password' => 'required|string'], [
            'password.required' => 'Masukkan kata sandi Anda untuk menghapus role.',
        ]);

        if (! Hash::check($request->password, $request->user()->password)) {
            return back()->withErrors(['delete_password' => 'Kata sandi salah. Role tidak dihapus.']);
        }

        $role = DB::table('roles')->where('id', $id)->where('company_id', app('currentCompanyId'))->firstOrFail();
        if (in_array($role->name, ['hr_admin', 'manager', 'finance', 'employee'], true)) {
            return back()->withErrors(['role' => "Role sistem '{$role->name}' tidak dapat dihapus."]);
        }

        $inUse = DB::table('model_has_roles')->where('role_id', $id)->count();
        if ($inUse > 0) {
            return back()->withErrors(['role' => "Role '{$role->name}' masih dipakai {$inUse} akun. Pindahkan akun tersebut ke role lain terlebih dahulu."]);
        }

        DB::table('roles')->where('id', $id)->delete();

        return back()->with('success', "Role '{$role->name}' berhasil dihapus.");
    }

    public function toggleCompanyUserStatus(Request $request, int $id): RedirectResponse
    {
        $cu = DB::table('company_users')->where('id', $id)->where('company_id', app('currentCompanyId'))->firstOrFail();
        if ($cu->is_owner) {
            return back()->withErrors(['status' => 'Akun Owner perusahaan tidak dapat dinonaktifkan.']);
        }
        if ((int) $cu->user_id === (int) $request->user()->id) {
            return back()->withErrors(['status' => 'Anda tidak dapat menonaktifkan akun Anda sendiri.']);
        }

        $nextStatus = $cu->status === 'active' ? 'suspended' : 'active';
        DB::table('company_users')->where('id', $id)->update(['status' => $nextStatus, 'updated_at' => now()]);

        return back()->with('success', "Status akun berhasil diubah menjadi {$nextStatus}.");
    }

    public function changeCompanyUserRole(Request $request, int $id): RedirectResponse
    {
        $companyId = app('currentCompanyId');
        $cu = DB::table('company_users')->where('id', $id)->where('company_id', $companyId)->firstOrFail();

        if ($cu->is_owner) {
            return back()->withErrors(['role' => 'Role Owner perusahaan selalu hr_admin dan tidak dapat diubah.']);
        }
        if ((int) $cu->user_id === (int) $request->user()->id) {
            return back()->withErrors(['role' => 'Anda tidak dapat mengubah role akun Anda sendiri.']);
        }

        $data = $request->validate([
            'role_id' => ['required', 'integer', Rule::exists('roles', 'id')->where('company_id', $companyId)],
        ]);

        $selectedRole = DB::table('roles')->where('id', (int) $data['role_id'])->where('company_id', $companyId)->firstOrFail();
        $siblingCompanyIds = app(\App\Services\RbacService::class)->getSiblingCompanyIds((int) $companyId);

        DB::transaction(function () use ($cu, $selectedRole, $siblingCompanyIds) {
            // Sync role across all workspaces in this Owner's group where this user is an active non-owner member
            $userMemberships = DB::table('company_users')
                ->where('user_id', $cu->user_id)
                ->whereIn('company_id', $siblingCompanyIds)
                ->where('is_owner', false)
                ->pluck('company_id');

            foreach ($userMemberships as $cid) {
                $targetRoleId = DB::table('roles')
                    ->where('company_id', $cid)
                    ->where('name', $selectedRole->name)
                    ->value('id');

                if (! $targetRoleId) {
                    $targetRoleId = DB::table('roles')->insertGetId([
                        'company_id' => $cid,
                        'name' => $selectedRole->name,
                        'guard_name' => 'web',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }

                DB::table('model_has_roles')
                    ->where('company_id', $cid)
                    ->where('model_type', \App\Models\User::class)
                    ->where('model_id', $cu->user_id)
                    ->delete();

                DB::table('model_has_roles')->insert([
                    'role_id' => (int) $targetRoleId,
                    'company_id' => $cid,
                    'model_type' => \App\Models\User::class,
                    'model_id' => $cu->user_id,
                ]);
            }
        });

        return back()->with('success', 'Role akun berhasil diperbarui.');
    }

    public function settings(Request $request): Response
    {
        $company = Company::findOrFail(app('currentCompanyId'));
        $activeEmployees = Employee::where('employment_status', '!=', 'resigned')->count();
        $billingType = $company->billing_type ?? 'per_employee';
        $companySettings = is_array($company->settings) ? $company->settings : [];
        $billingMode = (string) ($companySettings['billing_mode'] ?? ($billingType === 'per_employee' ? 'per_employee' : 'flat'));
        $perEmployeePrice = (float) ($companySettings['billing_per_employee'] ?? 0);
        $negotiatedAmount = $billingMode === 'per_employee'
            ? ($perEmployeePrice * $activeEmployees)
            : (float) ($companySettings['billing_amount'] ?? 0);
        $nextRenewalAmount = $negotiatedAmount > 0
            ? $negotiatedAmount
            : $this->pricingService->calculateOrderAmount(
                $company->subscription_plan ?? 'business',
                $billingType,
                max(1, $activeEmployees)
            );

        return Inertia::render('Hr/CompanySettings', [
            'company' => $company,
            'branches' => Branch::latest()->get(),
            'limits' => $this->pricingService->getLimits($company->subscription_plan ?? 'starter', $billingType),
            'activeEmployees' => $activeEmployees,
            'nextRenewalAmount' => $nextRenewalAmount,
            'canRenew' => EnsurePlatformAdmin::allows($request->user()),
            'careerConfig' => $this->buildCareerConfig($company),
        ]);
    }

    public function billing(Request $request): Response
    {
        $company = Company::findOrFail(app('currentCompanyId'));
        $activeEmployees = Employee::where('employment_status', '!=', 'resigned')->count();
        $billingType = $company->billing_type ?? 'per_employee';
        $planName = $this->pricingService->normalizePlan($company->subscription_plan ?? 'full_service');
        $settings = is_array($company->settings) ? $company->settings : [];

        $startsAt = $company->subscription_starts_at;
        $endsAt = $company->subscription_ends_at ?: $company->trial_ends_at;
        $daysRemaining = $endsAt
            ? (int) now()->startOfDay()->diffInDays($endsAt->copy()->startOfDay(), false)
            : null;

        $billingMode = (string) ($settings['billing_mode'] ?? ($billingType === 'per_employee' ? 'per_employee' : 'flat'));
        $perEmployeePrice = (float) ($settings['billing_per_employee'] ?? 0);
        $computedAmount = $billingMode === 'per_employee'
            ? ($perEmployeePrice * $activeEmployees)
            : (float) ($settings['billing_amount'] ?? 0);
        $isExpired = \App\Http\Middleware\EnsureActiveSubscription::isCompanyExpired($company);
        $tripayService = app(\App\Services\TripayService::class);
        $tripayCfg = $tripayService->getConfig();
        $invoices = \Illuminate\Support\Facades\Schema::hasTable('subscription_invoices')
            ? \App\Models\SubscriptionInvoice::where('company_id', $company->id)
                ->latest()
                ->limit(15)
                ->get()
            : collect();

        return Inertia::render('Hr/Billing', [
            'company' => $company,
            'limits' => $this->pricingService->getLimits($planName, $billingType),
            'activeEmployees' => $activeEmployees,
            'canRenew' => EnsurePlatformAdmin::allows($request->user()),
            'billing' => [
                'plan_label' => $this->pricingService->planDisplayName($planName),
                'billing_mode' => $billingMode,
                'per_employee_price' => $perEmployeePrice,
                'amount' => $computedAmount,
                'billing_cycle' => (string) ($settings['billing_cycle'] ?? 'monthly'),
                'billing_notes' => (string) ($settings['billing_notes'] ?? ''),
                'starts_at' => $startsAt ? $startsAt->format('Y-m-d') : null,
                'ends_at' => $endsAt ? $endsAt->format('Y-m-d') : null,
                'days_remaining' => $daysRemaining,
                'is_expired' => $isExpired,
                'raw_status' => strtolower((string) ($company->subscription_status ?? 'trial')),
            ],
            'tripay' => [
                'enabled' => (bool) $tripayCfg['enabled'],
                'channels' => $tripayService->getActiveChannels(),
            ],
            'invoices' => $invoices,
        ]);
    }

    public function checkoutTripay(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'payment_method' => 'required|string|max:40',
            'months' => 'required|integer|in:1,3,6,12',
        ]);

        $company = Company::findOrFail(app('currentCompanyId'));
        $activeEmployees = Employee::where('employment_status', '!=', 'resigned')->count();
        $settings = is_array($company->settings) ? $company->settings : [];
        $billingType = $company->billing_type ?? 'per_employee';
        $billingMode = (string) ($settings['billing_mode'] ?? ($billingType === 'per_employee' ? 'per_employee' : 'flat'));
        $billingCycle = (string) ($settings['billing_cycle'] ?? 'monthly');
        $perEmployeePrice = (float) ($settings['billing_per_employee'] ?? 0);
        $baseAmount = $billingMode === 'per_employee'
            ? ($perEmployeePrice * $activeEmployees)
            : (float) ($settings['billing_amount'] ?? 0);

        $months = (int) $data['months'];
        $multiplier = $billingCycle === 'yearly' ? max(1, (int) ceil($months / 12)) : $months;
        $totalAmount = (int) round($baseAmount * $multiplier);

        if ($totalAmount < 1000) {
            return back()->withErrors([
                'billing' => 'Nominal tagihan perusahaan belum diset oleh tim Sales/Ops (minimal Rp 1.000). Silakan hubungi Sales terlebih dahulu.',
            ]);
        }

        try {
            $invoice = app(\App\Services\TripayService::class)->createTransaction(
                $company,
                $request->user(),
                $data['payment_method'],
                $billingCycle === 'yearly' ? ($multiplier * 12) : $months,
                $totalAmount,
                $billingCycle
            );

            return back()->with('success', "Invoice {$invoice->merchant_ref} berhasil dibuat. Silakan selesaikan pembayaran sesuai instruksi.");
        } catch (\Throwable $e) {
            return back()->withErrors(['billing' => $e->getMessage()]);
        }
    }

    public function checkTripayInvoice(Request $request, int $id): RedirectResponse
    {
        $companyId = (int) app('currentCompanyId');
        $invoice = \App\Models\SubscriptionInvoice::where('company_id', $companyId)->findOrFail($id);

        try {
            $updated = app(\App\Services\TripayService::class)->checkTransactionStatus($invoice);
            if ($updated->status === 'PAID') {
                return back()->with('success', "Pembayaran {$updated->merchant_ref} terkonfirmasi LUNAS. Masa aktif langganan telah diperpanjang otomatis.");
            }

            return back()->with('success', "Status invoice {$updated->merchant_ref} saat ini: {$updated->status}.");
        } catch (\Throwable $e) {
            return back()->withErrors(['billing' => $e->getMessage()]);
        }
    }

    public function renewSubscription(Request $request): RedirectResponse
    {
        // Perpanjangan harus melalui pembayaran. Self-renew tanpa bayar hanya diizinkan untuk operator platform.
        abort_unless(EnsurePlatformAdmin::allows($request->user()), 403, 'Perpanjangan langganan memerlukan konfirmasi pembayaran oleh operator platform.');

        $data = $request->validate(['months' => 'nullable|integer|min:1|max:12']);
        $months = (int) ($data['months'] ?? 1);

        $company = Company::findOrFail(app('currentCompanyId'));
        $baseDate = $company->subscription_ends_at && $company->subscription_ends_at->isFuture()
            ? $company->subscription_ends_at
            : now();

        $company->update([
            'subscription_status' => 'active',
            'subscription_starts_at' => $company->subscription_starts_at ?? now(),
            'subscription_ends_at' => $baseDate->copy()->addMonths($months),
        ]);

        return back()->with('success', "Langganan berhasil diperpanjang {$months} bulan hingga " . $company->subscription_ends_at->format('d M Y') . '.');
    }

    public function trash(): Response
    {
        $companyId = app('currentCompanyId');

        return Inertia::render('Hr/Trash', [
            'employees' => Employee::onlyTrashed()->select('id', 'employee_code', 'full_name', 'deleted_at')->latest('deleted_at')->get(),
            'departments' => DB::table('departments')->where('company_id', $companyId)->whereNotNull('deleted_at')->select('id', 'code', 'name', 'deleted_at')->get(),
            'shifts' => DB::table('shifts')->where('company_id', $companyId)->whereNotNull('deleted_at')->select('id', 'name', 'start_time', 'end_time', 'deleted_at')->get(),
            'leaveTypes' => DB::table('leave_types')->where('company_id', $companyId)->whereNotNull('deleted_at')->select('id', 'code', 'name', 'deleted_at')->get(),
            'jobs' => DB::table('job_postings')->where('company_id', $companyId)->whereNotNull('deleted_at')->select('id', 'title', 'deleted_at')->get(),
            'kpiCycles' => DB::table('kpi_cycles')->where('company_id', $companyId)->whereNotNull('deleted_at')->select('id', 'name', 'deleted_at')->get(),
        ]);
    }

    public function restoreTrash(string $type, int $id): RedirectResponse
    {
        $table = $this->resolveTrashTable($type);

        DB::table($table)
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(['deleted_at' => null]);

        return back()->with('success', 'Data berhasil dipulihkan dari Sampah.');
    }

    public function forceDeleteTrash(Request $request, string $type, int $id): RedirectResponse
    {
        $request->validate(['password' => 'required|string']);

        if (! Hash::check($request->password, $request->user()->password)) {
            return back()->withErrors(['password' => 'Kata sandi salah. Data tidak dihapus.']);
        }

        $table = $this->resolveTrashTable($type);

        // Jangan hapus permanen data yang sudah menjadi riwayat transaksi (payroll, cuti, KPI, pelamar).
        $historyGuards = [
            'employees' => ['payslips', 'employee_id', 'karyawan ini sudah memiliki riwayat slip gaji (wajib diarsipkan)'],
            'leave_types' => ['leave_requests', 'leave_type_id', 'jenis cuti ini sudah dipakai pada pengajuan cuti'],
            'kpi_cycles' => ['employee_kpis', 'kpi_cycle_id', 'periode ini sudah memiliki target KPI karyawan'],
            'job_postings' => ['job_applications', 'job_posting_id', 'lowongan ini sudah memiliki data pelamar'],
        ];

        if (isset($historyGuards[$table])) {
            [$relTable, $fk, $reason] = $historyGuards[$table];
            if (DB::table($relTable)->where($fk, $id)->exists()) {
                return back()->withErrors(['force' => "Tidak dapat dihapus permanen: {$reason}."]);
            }
        }

        DB::table($table)
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->whereNotNull('deleted_at')
            ->delete();

        return back()->with('success', 'Data berhasil dihapus secara permanen dari database.');
    }

    private function resolveTrashTable(string $type): string
    {
        return match ($type) {
            'employees' => 'employees',
            'departments' => 'departments',
            'shifts' => 'shifts',
            'leave_types' => 'leave_types',
            'jobs' => 'job_postings',
            'kpi_cycles' => 'kpi_cycles',
            default => abort(404),
        };
    }

    public function storeCompany(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'industry' => 'nullable|string|max:100',
        ]);

        $currentCompany = Company::findOrFail(app('currentCompanyId'));
        $company = $this->workspaceService->createCompany($request->user(), $currentCompany, $data);

        return back()->with('success', "Workspace {$company->name} berhasil dibuat dan diaktifkan.");
    }

    public function storeBranch(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'city' => 'nullable|string|max:100',
            'address' => 'nullable|string|max:500',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'radius_meters' => 'nullable|integer|min:10',
        ]);

        $company = Company::findOrFail(app('currentCompanyId'));
        $branch = $this->workspaceService->createBranch($company, $data);

        return back()->with('success', "Cabang {$branch->name} berhasil ditambahkan.");
    }

    public function downloadBranchTemplate()
    {
        $csv = "\xEF\xBB\xBFcode,name,city,address,radius_meters\nSBY,Cabang Surabaya,Surabaya,Jl. Basuki Rahmat No. 10,150\nBDG,Cabang Bandung,Bandung,Jl. Asia Afrika No. 5,100\n";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_cabang.csv"',
        ]);
    }

    public function importBranches(Request $request): RedirectResponse
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt|max:5120']);

        $company = Company::findOrFail(app('currentCompanyId'));
        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $firstLine = fgets($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        rewind($handle);
        fgetcsv($handle, 0, $delimiter);

        $count = 0;
        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            if (empty(trim((string) ($row[1] ?? '')))) {
                continue;
            }
            $this->workspaceService->createBranch($company, [
                'code' => trim((string) ($row[0] ?? '')) ?: null,
                'name' => trim((string) $row[1]),
                'city' => trim((string) ($row[2] ?? '')) ?: null,
                'address' => trim((string) ($row[3] ?? '')) ?: null,
                'radius_meters' => (int) ($row[4] ?? 100) ?: 100,
            ]);
            $count++;
        }
        fclose($handle);

        return back()->with('success', "{$count} cabang berhasil diimpor.");
    }

    public function switchWorkspace(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
            'branch_id' => 'nullable|integer|exists:branches,id',
        ]);

        $membership = $this->workspaceService->switchWorkspace(
            $request->user(),
            (int) $data['company_id'],
            $data['branch_id'] ?? null,
            $request->exists('branch_id')
        );

        /** @var \App\Services\RbacService $rbac */
        $rbac = app(\App\Services\RbacService::class);
        $isOwner = (bool) $membership->is_owner;
        $home = $rbac->resolveHomePortal($request->user(), $membership, $isOwner);

        if (! $home) {
            return redirect('/');
        }

        $prevPath = trim((string) parse_url(url()->previous(), PHP_URL_PATH), '/');
        $expectedPrefix = 'portal/' . $home['portal'] . '/';

        // 1. Jika role user di perusahaan tujuan berada di portal yang berbeda (mis. Manager -> HR), arahkan langsung ke dashboard portal barunya
        if ($prevPath === '' || ! str_starts_with($prevPath, $expectedPrefix)) {
            return redirect($home['url']);
        }

        // 2. Jika portalnya sama tetapi role di perusahaan tujuan tidak memiliki permission untuk halaman saat ini, arahkan ke dashboard portalnya
        $ctx = $rbac->getUserAccessContext($request->user(), (int) $membership->company_id, $isOwner);
        if ($ctx['enforce_granular'] && ! in_array('*', $ctx['permissions'], true)) {
            $simulatedReq = Request::create('/' . $prevPath, 'GET');
            $requiredPerm = $rbac->requiredPermissionForRequest($simulatedReq, $home['portal']);
            if ($requiredPerm !== null && ! in_array($requiredPerm, $ctx['permissions'], true)) {
                return redirect($home['url']);
            }
        }

        return back();
    }
}
