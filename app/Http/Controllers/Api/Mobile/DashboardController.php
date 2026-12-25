<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Company;
use App\Services\AttendanceService;
use App\Services\EmployeeService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function __construct(
        private EmployeeService $employeeService,
        private AttendanceService $attendanceService,
    ) {}

    public function index(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $company = Company::withoutGlobalScopes()->find($companyId);
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $upcomingTrainings = DB::table('trainings')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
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
                    'name' => 'Belum Ada Jadwal Shift',
                    'start_time' => '-',
                    'end_time' => '-',
                    'is_day_off' => false,
                    'is_wfh' => false,
                    'has_schedule' => false,
                    'source' => 'unscheduled',
                ],
                'today_attendance' => null,
                'leave_balances' => [],
                'upcoming_trainings' => $upcomingTrainings,
                'announcements' => $announcements,
            ]);
        }

        $attConfig = $this->attendanceService->resolveEffectiveConfig($employee);
        $tz = $attConfig['branch']['timezone'] ?? 'Asia/Jakarta';
        $todayLocal = Carbon::now($tz)->toDateString();

        $todayAttendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $todayLocal)
            ->first();

        if ($todayAttendance) {
            $todayAttendance = $this->attendanceService->decorateAttendance($todayAttendance, $tz);
        }

        $todayShift = $this->attendanceService->resolveTodayShift($employee, $tz);
        $upcomingSchedules = $this->attendanceService->getUpcomingSchedules($employee, 7, $tz);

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
        $positionTitle = $employee->position_id
            ? DB::table('positions')->where('id', $employee->position_id)->whereNull('deleted_at')->value('title')
            : null;

        $empData = $employee->load(['branch', 'manager', 'user']);
        $empData->setAttribute('department_name', $departmentName);
        $empData->setAttribute('position_title', $positionTitle);
        $empData->setAttribute('company_name', $company?->name);
        $empData->setAttribute('photo_display_url', $this->employeeService->resolveEmployeePhotoUrl($employee));
        $empData->setAttribute('supervisor', $this->employeeService->resolveDirectSupervisor($employee));

        return response()->json([
            'company' => [
                'id' => $companyId,
                'name' => $company?->name ?? 'Workspace',
            ],
            'employee' => $empData,
            'shift' => $todayShift,
            'attendance_config' => $attConfig,
            'upcoming_schedules' => $upcomingSchedules,
            'today_attendance' => $todayAttendance,
            'leave_balances' => $leaveBalances,
            'upcoming_trainings' => $upcomingTrainings,
            'announcements' => $announcements,
        ]);
    }
}
