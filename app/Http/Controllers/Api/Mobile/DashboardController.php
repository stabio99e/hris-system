<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Company;
use App\Services\EmployeeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function __construct(private EmployeeService $employeeService) {}

    public function index(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $company = Company::withoutGlobalScopes()->find($companyId);
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $upcomingTrainings = DB::table('trainings')
            ->where('company_id', $companyId)
            ->orderBy('start_date')
            ->limit(3)
            ->get();

        $announcements = DB::table('announcements')
            ->where('company_id', $companyId)
            ->whereNotNull('published_at')
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->limit(5)
            ->get();

        if (! $employee) {
            $user = request()->user();

            return response()->json([
                'company' => [
                    'id' => $companyId,
                    'name' => $company?->name ?? 'Workspace',
                ],
                'employee' => [
                    'id' => null,
                    'company_id' => $companyId,
                    'employee_code' => 'OWNER',
                    'full_name' => $user?->name ?? 'Owner',
                    'employment_status' => 'permanent',
                    'department_name' => 'Executive / Owner',
                    'user' => $user,
                    'branch' => null,
                ],
                'shift' => [
                    'name' => 'Regular Shift',
                    'start_time' => '08:00',
                    'end_time' => '17:00',
                ],
                'today_attendance' => null,
                'leave_balances' => [],
                'upcoming_trainings' => $upcomingTrainings,
                'announcements' => $announcements,
            ]);
        }

        $todayAttendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', today())
            ->first();

        $shiftRow = DB::table('employee_schedules')
            ->join('shifts', 'shifts.id', '=', 'employee_schedules.shift_id')
            ->where('employee_schedules.employee_id', $employee->id)
            ->orderByDesc('employee_schedules.date')
            ->select('shifts.name', 'shifts.start_time', 'shifts.end_time')
            ->first();

        if (! $shiftRow) {
            $shiftRow = DB::table('shifts')
                ->where('company_id', $companyId)
                ->whereNull('deleted_at')
                ->select('name', 'start_time', 'end_time')
                ->first();
        }

        $leaveBalances = DB::table('leave_balances')
            ->join('leave_types', 'leave_types.id', '=', 'leave_balances.leave_type_id')
            ->where('leave_balances.employee_id', $employee->id)
            ->where('leave_balances.year', now()->year)
            ->where('leave_types.is_active', true)
            ->whereNull('leave_types.deleted_at')
            ->select('leave_types.id', 'leave_types.code', 'leave_types.name', 'leave_balances.remaining_days')
            ->get();

        $departmentName = $employee->department_id
            ? DB::table('departments')->where('id', $employee->department_id)->value('name')
            : null;

        $empData = $employee->load(['branch', 'manager', 'user']);
        $empData->setAttribute('department_name', $departmentName);
        $empData->setAttribute('company_name', $company?->name);
        $empData->setAttribute('photo_display_url', $this->employeeService->resolveEmployeePhotoUrl($employee));
        $empData->setAttribute('supervisor', $this->employeeService->resolveDirectSupervisor($employee));

        return response()->json([
            'company' => [
                'id' => $companyId,
                'name' => $company?->name ?? 'Workspace',
            ],
            'employee' => $empData,
            'shift' => [
                'name' => $shiftRow->name ?? 'Regular Shift',
                'start_time' => isset($shiftRow->start_time) ? substr((string) $shiftRow->start_time, 0, 5) : '08:00',
                'end_time' => isset($shiftRow->end_time) ? substr((string) $shiftRow->end_time, 0, 5) : '17:00',
            ],
            'today_attendance' => $todayAttendance,
            'leave_balances' => $leaveBalances,
            'upcoming_trainings' => $upcomingTrainings,
            'announcements' => $announcements,
        ]);
    }
}
