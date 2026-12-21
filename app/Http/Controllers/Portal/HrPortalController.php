<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\Company;
use App\Models\Employee;
use App\Models\PayrollRun;
use App\Services\EmployeeService;
use App\Services\PayrollService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class HrPortalController extends Controller
{
    public function __construct(
        private PayrollService $payrollService,
        private EmployeeService $employeeService,
    ) {}

    public function dashboard(): Response
    {
        return Inertia::render('Hr/HrDashboard', [
            'stats' => [
                'total_employees' => Employee::count(),
                'present_today' => DB::table('attendances')->where('company_id', app('currentCompanyId'))->whereDate('date', today())->count(),
                'open_jobs' => DB::table('job_postings')->where('company_id', app('currentCompanyId'))->where('status', 'open')->count(),
                'payroll_status' => PayrollRun::latest()->value('status') ?? 'Draft',
            ],
        ]);
    }

    public function employees(): Response
    {
        return Inertia::render('Hr/EmployeeDatabase', [
            'employees' => $this->employeeService->list(),
            'branches' => Branch::select('id', 'code', 'name')->get(),
            'departments' => DB::table('departments')
                ->where('company_id', app('currentCompanyId'))
                ->whereNull('deleted_at')
                ->select('id', 'code', 'name')
                ->get(),
            'ptkpOptions' => EmployeeService::PTKP_OPTIONS,
        ]);
    }

    public function storeEmployee(Request $request): RedirectResponse
    {
        $companyId = app('currentCompanyId');
        $data = $request->validate($this->employeeService->rules($companyId));

        $this->employeeService->create($companyId, $data);

        return back()->with('success', 'Karyawan berhasil ditambahkan.');
    }

    // Pakai int $id (bukan route-model binding) supaya query lewat global scope company
    // -> mencegah HR perusahaan A mengedit karyawan perusahaan B (IDOR).
    public function updateEmployee(Request $request, int $id): RedirectResponse
    {
        $employee = Employee::findOrFail($id);
        $data = $request->validate($this->employeeService->rules(app('currentCompanyId'), $employee->id));

        $this->employeeService->update($employee, $data);

        return back()->with('success', 'Data karyawan berhasil diperbarui.');
    }

    public function destroyEmployee(int $id): RedirectResponse
    {
        $this->employeeService->delete(Employee::findOrFail($id));

        return back()->with('success', 'Karyawan berhasil dihapus.');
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

    public function recruitment(): Response
    {
        $jobs = DB::table('job_postings')->where('company_id', app('currentCompanyId'))->latest()->get();
        return Inertia::render('Hr/Recruitment', ['jobs' => $jobs]);
    }

    public function storeRecruitment(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'employment_type' => 'required|in:full_time,part_time,contract,internship',
            'status' => 'required|in:draft,open,closed',
        ]);

        DB::table('job_postings')->insert(array_merge($data, [
            'company_id' => app('currentCompanyId'),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return back();
    }

    public function updateRecruitment(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'employment_type' => 'required|in:full_time,part_time,contract,internship',
            'status' => 'required|in:draft,open,closed',
        ]);

        DB::table('job_postings')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(array_merge($data, ['updated_at' => now()]));

        return back();
    }

    public function destroyRecruitment(int $id): RedirectResponse
    {
        DB::table('job_postings')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->delete();

        return back();
    }

    public function organization(): Response
    {
        $departments = DB::table('departments')
            ->where('company_id', app('currentCompanyId'))
            ->whereNull('deleted_at')
            ->get();
        return Inertia::render('Hr/Organization', ['departments' => $departments]);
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

        return back();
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

        return back();
    }

    public function attendanceConfig(): Response
    {
        $config = DB::table('attendance_configs')->where('company_id', app('currentCompanyId'))->first();
        return Inertia::render('Hr/AttendanceConfig', ['config' => $config]);
    }

    public function saveAttendanceConfig(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'require_selfie' => 'required|boolean',
            'require_gps' => 'required|boolean',
            'allow_wfh' => 'required|boolean',
            'max_radius_meters' => 'required|integer|min:10',
            'late_tolerance_minutes' => 'required|integer|min:0',
        ]);

        DB::table('attendance_configs')->updateOrInsert(
            ['company_id' => app('currentCompanyId'), 'branch_id' => null],
            array_merge($data, ['updated_at' => now(), 'created_at' => now()])
        );

        return back();
    }

    public function shifts(): Response
    {
        $shifts = DB::table('shifts')->where('company_id', app('currentCompanyId'))->get();
        return Inertia::render('Hr/Shifts', ['shifts' => $shifts]);
    }

    public function storeShift(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'start_time' => 'required',
            'end_time' => 'required',
        ]);

        DB::table('shifts')->insert(array_merge($data, [
            'company_id' => app('currentCompanyId'),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return back();
    }

    public function updateShift(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'start_time' => 'required',
            'end_time' => 'required',
        ]);

        DB::table('shifts')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(array_merge($data, ['updated_at' => now()]));

        return back();
    }

    public function destroyShift(int $id): RedirectResponse
    {
        DB::table('shifts')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->delete();

        return back();
    }

    public function leavePolicies(): Response
    {
        $types = DB::table('leave_types')->where('company_id', app('currentCompanyId'))->get();
        return Inertia::render('Hr/LeavePolicies', ['leaveTypes' => $types]);
    }

    public function storeLeavePolicy(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:30',
            'name' => 'required|string|max:255',
            'max_days_per_year' => 'required|integer|min:1',
        ]);

        DB::table('leave_types')->insert(array_merge($data, [
            'company_id' => app('currentCompanyId'),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return back();
    }

    public function updateLeavePolicy(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:30',
            'name' => 'required|string|max:255',
            'max_days_per_year' => 'required|integer|min:1',
        ]);

        DB::table('leave_types')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->update(array_merge($data, ['updated_at' => now()]));

        return back();
    }

    public function destroyLeavePolicy(int $id): RedirectResponse
    {
        DB::table('leave_types')
            ->where('id', $id)
            ->where('company_id', app('currentCompanyId'))
            ->delete();

        return back();
    }

    public function payroll(): Response
    {
        return Inertia::render('Hr/PayrollProcessing', [
            'runs' => PayrollRun::latest()->get(),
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

        $this->payrollService->runPayroll(
            app('currentCompanyId'),
            app('currentBranchId'),
            $data,
            $request->user()->id
        );

        return back();
    }

    public function performance(): Response
    {
        $cycles = DB::table('kpi_cycles')->where('company_id', app('currentCompanyId'))->get();
        return Inertia::render('Hr/ModuleOverview', [
            'title' => 'Performance Management',
            'description' => 'Periode penilaian KPI dan performance review.',
            'items' => $cycles,
            'columns' => ['name' => 'Periode', 'start_date' => 'Mulai', 'end_date' => 'Selesai', 'status' => 'Status'],
        ]);
    }

    public function trainings(): Response
    {
        $trainings = DB::table('trainings')->where('company_id', app('currentCompanyId'))->get();
        return Inertia::render('Hr/ModuleOverview', [
            'title' => 'Training Management',
            'description' => 'Program pelatihan dan sertifikasi karyawan.',
            'items' => $trainings,
            'columns' => ['title' => 'Judul Training', 'type' => 'Tipe', 'start_date' => 'Tanggal'],
        ]);
    }

    public function documents(): Response
    {
        $docs = DB::table('documents')->where('company_id', app('currentCompanyId'))->get();
        return Inertia::render('Hr/ModuleOverview', [
            'title' => 'Document Management',
            'description' => 'Arsip kontrak kerja (PKWT/PKWTT) dan kebijakan perusahaan.',
            'items' => $docs,
            'columns' => ['title' => 'Judul Dokumen', 'category' => 'Kategori'],
        ]);
    }

    public function reports(): Response
    {
        return Inertia::render('Hr/ModuleOverview', [
            'title' => 'Reports & Analytics',
            'description' => 'Laporan kehadiran, turnover, dan rekap payroll.',
            'items' => [],
            'columns' => ['title' => 'Laporan', 'status' => 'Status'],
        ]);
    }

    public function roles(): Response
    {
        $roles = DB::table('roles')->where('company_id', app('currentCompanyId'))->orWhereNull('company_id')->get();
        return Inertia::render('Hr/ModuleOverview', [
            'title' => 'User Roles & Permissions',
            'description' => 'Pengaturan hak akses HR, Manager, Finance, dan Employee.',
            'items' => $roles,
            'columns' => ['name' => 'Role', 'guard_name' => 'Guard'],
        ]);
    }

    public function settings(): Response
    {
        $company = Company::find(app('currentCompanyId'));
        return Inertia::render('Hr/ModuleOverview', [
            'title' => 'Company Settings',
            'description' => "Pengaturan workspace untuk {$company?->name}.",
            'items' => Branch::select('code', 'name', 'city')->get(),
            'columns' => ['code' => 'Kode Cabang', 'name' => 'Nama Cabang', 'city' => 'Kota'],
        ]);
    }
}
