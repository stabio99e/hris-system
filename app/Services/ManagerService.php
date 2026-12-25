<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\Reimbursement;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ManagerService
{
    public function resolveManagerEmployee(int $companyId, User $user): ?Employee
    {
        $emp = Employee::query()
            ->where('company_id', $companyId)
            ->where('user_id', $user->id)
            ->first();

        if (! $emp && $user->email) {
            $emp = Employee::query()
                ->where('company_id', $companyId)
                ->where('email', $user->email)
                ->first();
        }

        return $emp;
    }

    /**
     * Build the base Eloquent query for employees managed by this Manager.
     * Priority:
     * 1. Explicit direct reports (manager_id = managerEmp->id) OR members in manager's department.
     * 2. Fallback (if manager has neither direct reports nor department assigned yet): active employees in current branch/company.
     * Always excludes the manager themselves from approval/review targets.
     */
    public function teamEmployeesQuery(
        int $companyId,
        ?int $branchId,
        ?Employee $managerEmp,
        string $scope = 'all'
    ): Builder {
        $base = Employee::query()
            ->where('company_id', $companyId)
            ->where('employment_status', '!=', 'resigned')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->when($managerEmp, fn ($q) => $q->where('id', '!=', $managerEmp->id));

        if (! $managerEmp) {
            return $base;
        }

        if ($scope === 'direct') {
            return $base->where('manager_id', $managerEmp->id);
        }

        $hasDirectReports = Employee::query()
            ->where('company_id', $companyId)
            ->where('manager_id', $managerEmp->id)
            ->exists();

        if ($hasDirectReports || $managerEmp->department_id) {
            return $base->where(function (Builder $sub) use ($managerEmp) {
                $sub->where('manager_id', $managerEmp->id);
                if ($managerEmp->department_id) {
                    $sub->orWhere('department_id', $managerEmp->department_id);
                }
            });
        }

        return $base;
    }

    public function teamEmployeeIds(int $companyId, ?int $branchId, ?Employee $managerEmp): array
    {
        return $this->teamEmployeesQuery($companyId, $branchId, $managerEmp)
            ->pluck('id')
            ->all();
    }

    // =========================================================================
    // 1. TEAM DASHBOARD
    // =========================================================================

    public function getDashboardData(int $companyId, ?int $branchId, ?Employee $managerEmp): array
    {
        $teamIds = $this->teamEmployeeIds($companyId, $branchId, $managerEmp);
        $totalTeam = count($teamIds);

        if ($totalTeam === 0) {
            $emptyTrend = [];
            for ($i = 6; $i >= 0; $i--) {
                $emptyTrend[] = [
                    'label' => today()->subDays($i)->format('d M'),
                    'present' => 0,
                    'late' => 0,
                    'wfh' => 0,
                ];
            }

            return [
                'stats' => [
                    'present' => 0,
                    'pending_leaves' => 0,
                    'pending_reimbursements' => 0,
                    'total_team' => 0,
                ],
                'attendanceTrend' => $emptyTrend,
                'todayBreakdown' => ['present' => 0, 'late' => 0, 'wfh' => 0, 'unrecorded' => 0],
                'pendingLeaves' => [],
                'pendingReimbursements' => [],
            ];
        }

        $todayCounts = DB::table('attendances')
            ->where('company_id', $companyId)
            ->whereIn('employee_id', $teamIds)
            ->whereDate('date', today())
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $presentCount = (int) ($todayCounts['present'] ?? 0);
        $lateCount = (int) ($todayCounts['late'] ?? 0);
        $wfhCount = (int) (($todayCounts['wfh'] ?? 0) + ($todayCounts['leave'] ?? 0));
        $activeToday = $presentCount + $lateCount + (int) ($todayCounts['wfh'] ?? 0);

        $pendingLeavesCount = DB::table('leave_requests')
            ->where('company_id', $companyId)
            ->whereIn('employee_id', $teamIds)
            ->where('status', 'pending')
            ->count();

        $pendingReimbCount = DB::table('reimbursements')
            ->where('company_id', $companyId)
            ->whereIn('employee_id', $teamIds)
            ->where('status', 'pending')
            ->count();

        // 7-day attendance trend (1 single grouped query -> zero N+1)
        $startDate = today()->subDays(6);
        $rawTrend = DB::table('attendances')
            ->where('company_id', $companyId)
            ->whereIn('employee_id', $teamIds)
            ->whereBetween('date', [$startDate->toDateString(), today()->toDateString()])
            ->selectRaw('DATE(date) as att_date, status, COUNT(*) as total')
            ->groupBy('att_date', 'status')
            ->get()
            ->groupBy('att_date');

        $attendanceTrend = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = today()->subDays($i);
            $dayRows = ($rawTrend[$d->toDateString()] ?? collect())->pluck('total', 'status');
            $attendanceTrend[] = [
                'label' => $d->format('d M'),
                'present' => (int) ($dayRows['present'] ?? 0),
                'late' => (int) ($dayRows['late'] ?? 0),
                'wfh' => (int) ($dayRows['wfh'] ?? 0),
            ];
        }

        $pendingLeaves = DB::table('leave_requests')
            ->join('employees', 'employees.id', '=', 'leave_requests.employee_id')
            ->join('leave_types', 'leave_types.id', '=', 'leave_requests.leave_type_id')
            ->where('leave_requests.company_id', $companyId)
            ->whereIn('leave_requests.employee_id', $teamIds)
            ->where('leave_requests.status', 'pending')
            ->orderBy('leave_requests.start_date')
            ->limit(5)
            ->select(
                'leave_requests.id',
                'leave_requests.start_date',
                'leave_requests.end_date',
                'leave_requests.total_days',
                'employees.full_name',
                'employees.employee_code',
                'leave_types.name as leave_type_name'
            )
            ->get();

        $pendingReimbursements = DB::table('reimbursements')
            ->join('employees', 'employees.id', '=', 'reimbursements.employee_id')
            ->leftJoin('reimbursement_categories', 'reimbursement_categories.id', '=', 'reimbursements.category_id')
            ->where('reimbursements.company_id', $companyId)
            ->whereIn('reimbursements.employee_id', $teamIds)
            ->where('reimbursements.status', 'pending')
            ->orderByDesc('reimbursements.claim_date')
            ->limit(5)
            ->select(
                'reimbursements.id',
                'reimbursements.claim_number',
                'reimbursements.title',
                'reimbursements.total_amount',
                'employees.full_name',
                'employees.employee_code',
                'reimbursement_categories.name as category_name'
            )
            ->get();

        return [
            'stats' => [
                'present' => $activeToday,
                'pending_leaves' => $pendingLeavesCount,
                'pending_reimbursements' => $pendingReimbCount,
                'total_team' => $totalTeam,
            ],
            'attendanceTrend' => $attendanceTrend,
            'todayBreakdown' => [
                'present' => $presentCount,
                'late' => $lateCount,
                'wfh' => $wfhCount,
                'unrecorded' => max(0, $totalTeam - ($presentCount + $lateCount + $wfhCount)),
            ],
            'pendingLeaves' => $pendingLeaves,
            'pendingReimbursements' => $pendingReimbursements,
        ];
    }

    // =========================================================================
    // 2. TEAM DIRECTORY
    // =========================================================================

    public function listTeamDirectory(int $companyId, ?int $branchId, ?Employee $managerEmp, array $filters): array
    {
        $scope = (string) ($filters['scope'] ?? 'all');
        $deptId = ! empty($filters['department_id']) ? (int) $filters['department_id'] : null;
        $empStatus = (string) ($filters['employment_status'] ?? '');
        $search = trim((string) ($filters['search'] ?? ''));

        $paginator = $this->teamEmployeesQuery($companyId, $branchId, $managerEmp, $scope)
            ->with(['branch:id,name', 'department:id,code,name'])
            ->when($deptId, fn ($q) => $q->where('department_id', $deptId))
            ->when($empStatus !== '', fn ($q) => $q->where('employment_status', $empStatus))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('full_name', 'like', "%{$search}%")
                        ->orWhere('employee_code', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->orderBy('full_name')
            ->paginate(15)
            ->withQueryString();

        $ids = collect($paginator->items())->pluck('id')->all();

        $todayAtt = empty($ids)
            ? collect()
            : DB::table('attendances')
                ->leftJoin('branches', 'branches.id', '=', 'attendances.branch_id')
                ->where('attendances.company_id', $companyId)
                ->whereIn('attendances.employee_id', $ids)
                ->whereDate('attendances.date', now('Asia/Jakarta')->toDateString())
                ->select('attendances.employee_id', 'attendances.clock_in_at', 'attendances.clock_out_at', 'attendances.status', 'branches.timezone as branch_timezone')
                ->get()
                ->keyBy('employee_id');

        $leaveBalances = empty($ids)
            ? collect()
            : DB::table('leave_balances')
                ->join('leave_types', 'leave_types.id', '=', 'leave_balances.leave_type_id')
                ->where('leave_balances.company_id', $companyId)
                ->where('leave_balances.year', now()->year)
                ->whereIn('leave_balances.employee_id', $ids)
                ->select(
                    'leave_balances.employee_id',
                    'leave_types.name as leave_name',
                    'leave_balances.entitled_days',
                    'leave_balances.used_days',
                    'leave_balances.remaining_days'
                )
                ->get()
                ->groupBy('employee_id');

        $kpiAvgMap = empty($ids)
            ? collect()
            : DB::table('employee_kpis')
                ->where('company_id', $companyId)
                ->whereIn('employee_id', $ids)
                ->selectRaw('employee_id, ROUND(SUM(score * weight_percentage) / NULLIF(SUM(weight_percentage), 0), 1) as weighted_score')
                ->groupBy('employee_id')
                ->pluck('weighted_score', 'employee_id');

        $paginator->through(function (Employee $e) use ($managerEmp, $todayAtt, $leaveBalances, $kpiAvgMap) {
            $att = $todayAtt[$e->id] ?? null;

            return [
                'id' => $e->id,
                'employee_code' => $e->employee_code,
                'full_name' => $e->full_name,
                'photo_url' => $e->photo_url,
                'email' => $e->email,
                'phone' => $e->phone,
                'employment_status' => $e->employment_status,
                'join_date' => $e->join_date?->format('Y-m-d'),
                'branch_name' => $e->branch?->name ?? '-',
                'department_name' => $e->department?->name ?? '-',
                'department_code' => $e->department?->code ?? null,
                'is_direct_report' => $managerEmp && (int) $e->manager_id === (int) $managerEmp->id,
                'today_attendance' => $att ? [
                    'status' => $att->status,
                    'clock_in_at' => $att->clock_in_at,
                    'clock_out_at' => $att->clock_out_at,
                    'clock_in_local' => AttendanceService::formatLocalTime($att->clock_in_at, $att->branch_timezone ?: 'Asia/Jakarta'),
                    'clock_out_local' => AttendanceService::formatLocalTime($att->clock_out_at, $att->branch_timezone ?: 'Asia/Jakarta'),
                    'timezone_label' => AttendanceService::timezoneLabel($att->branch_timezone ?: 'Asia/Jakarta'),
                ] : null,
                'leave_balances' => ($leaveBalances[$e->id] ?? collect())->values()->all(),
                'kpi_weighted_score' => isset($kpiAvgMap[$e->id]) ? (float) $kpiAvgMap[$e->id] : null,
            ];
        });

        // Candidates in company/branch that can be assigned as direct report to this manager
        $candidateEmployees = $managerEmp
            ? Employee::query()
                ->where('company_id', $companyId)
                ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
                ->where('employment_status', '!=', 'resigned')
                ->where('id', '!=', $managerEmp->id)
                ->where(function ($q) use ($managerEmp) {
                    $q->whereNull('manager_id')->orWhere('manager_id', '!=', $managerEmp->id);
                })
                ->orderBy('full_name')
                ->get(['id', 'employee_code', 'full_name', 'department_id'])
            : collect();

        $departments = DB::table('departments')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        return [
            'members' => $paginator,
            'departments' => $departments,
            'candidates' => $candidateEmployees,
            'hasManagerProfile' => (bool) $managerEmp,
        ];
    }

    // =========================================================================
    // 3. TEAM ATTENDANCE & OVERTIME
    // =========================================================================

    public function getTeamAttendanceData(int $companyId, ?int $branchId, ?Employee $managerEmp, array $filters): array
    {
        $teamIds = $this->teamEmployeeIds($companyId, $branchId, $managerEmp);
        $date = ! empty($filters['date']) ? (string) $filters['date'] : today()->toDateString();
        $status = (string) ($filters['status'] ?? '');
        $search = trim((string) ($filters['search'] ?? ''));

        $statsCounts = empty($teamIds)
            ? collect()
            : DB::table('attendances')
                ->where('company_id', $companyId)
                ->whereIn('employee_id', $teamIds)
                ->whereDate('date', $date)
                ->selectRaw('status, COUNT(*) as cnt')
                ->groupBy('status')
                ->pluck('cnt', 'status');

        $present = (int) ($statsCounts['present'] ?? 0);
        $late = (int) ($statsCounts['late'] ?? 0);
        $wfh = (int) ($statsCounts['wfh'] ?? 0);
        $recorded = $present + $late + $wfh + (int) ($statsCounts['leave'] ?? 0);

        $attendances = DB::table('attendances')
            ->join('employees', 'employees.id', '=', 'attendances.employee_id')
            ->leftJoin('shifts', 'shifts.id', '=', 'attendances.shift_id')
            ->leftJoin('branches', 'branches.id', '=', 'attendances.branch_id')
            ->where('attendances.company_id', $companyId)
            ->whereIn('attendances.employee_id', empty($teamIds) ? [0] : $teamIds)
            ->whereDate('attendances.date', $date)
            ->when($status !== '', fn ($q) => $q->where('attendances.status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('employees.full_name', 'like', "%{$search}%")
                        ->orWhere('employees.employee_code', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('attendances.clock_in_at')
            ->select(
                'attendances.id',
                'attendances.clock_in_at',
                'attendances.clock_out_at',
                'attendances.clock_in_lat',
                'attendances.clock_in_lng',
                'attendances.clock_in_photo_url',
                'attendances.work_duration_minutes',
                'attendances.late_minutes',
                'attendances.overtime_minutes',
                'attendances.status',
                'employees.full_name',
                'employees.employee_code',
                'shifts.name as shift_name',
                'branches.name as branch_name',
                'branches.timezone as branch_timezone'
            )
            ->paginate(15)
            ->withQueryString()
            ->through(function ($row) {
                $tz = $row->branch_timezone ?: 'Asia/Jakarta';
                $row->clock_in_local = AttendanceService::formatLocalTime($row->clock_in_at, $tz);
                $row->clock_out_local = AttendanceService::formatLocalTime($row->clock_out_at, $tz);
                $row->timezone_label = AttendanceService::timezoneLabel($tz);
                $row->late_formatted = (int) ($row->late_minutes ?? 0) > 0
                    ? AttendanceService::formatDurationMinutes((int) $row->late_minutes)
                    : null;

                return $row;
            });

        $overtimes = DB::table('overtime_requests')
            ->join('employees', 'employees.id', '=', 'overtime_requests.employee_id')
            ->where('overtime_requests.company_id', $companyId)
            ->whereIn('overtime_requests.employee_id', empty($teamIds) ? [0] : $teamIds)
            ->orderByRaw("CASE WHEN overtime_requests.status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('overtime_requests.date')
            ->limit(30)
            ->select(
                'overtime_requests.id',
                'overtime_requests.date',
                'overtime_requests.start_time',
                'overtime_requests.end_time',
                'overtime_requests.duration_minutes',
                'overtime_requests.reason',
                'overtime_requests.status',
                'employees.id as employee_id',
                'employees.full_name',
                'employees.employee_code'
            )
            ->get();

        $teamOptions = empty($teamIds)
            ? collect()
            : Employee::whereIn('id', $teamIds)->orderBy('full_name')->get(['id', 'employee_code', 'full_name']);

        return [
            'attendances' => $attendances,
            'overtimes' => $overtimes,
            'teamOptions' => $teamOptions,
            'stats' => [
                'present' => $present,
                'late' => $late,
                'wfh' => $wfh,
                'unrecorded' => max(0, count($teamIds) - $recorded),
                'pending_overtimes' => $overtimes->where('status', 'pending')->count(),
            ],
        ];
    }

    // =========================================================================
    // 4. LEAVE APPROVAL
    // =========================================================================

    public function listLeaveRequests(int $companyId, ?int $branchId, ?Employee $managerEmp, array $filters): array
    {
        $teamIds = $this->teamEmployeeIds($companyId, $branchId, $managerEmp);
        $status = (string) ($filters['status'] ?? '');
        $leaveTypeId = ! empty($filters['leave_type_id']) ? (int) $filters['leave_type_id'] : null;
        $search = trim((string) ($filters['search'] ?? ''));

        $paginator = DB::table('leave_requests')
            ->join('employees', 'employees.id', '=', 'leave_requests.employee_id')
            ->join('leave_types', 'leave_types.id', '=', 'leave_requests.leave_type_id')
            ->leftJoin('departments', 'departments.id', '=', 'employees.department_id')
            ->where('leave_requests.company_id', $companyId)
            ->whereIn('leave_requests.employee_id', empty($teamIds) ? [0] : $teamIds)
            ->when($status !== '', function ($q) use ($status) {
                if ($status === 'approved') {
                    $q->whereIn('leave_requests.status', ['approved_manager', 'approved_hr']);
                } else {
                    $q->where('leave_requests.status', $status);
                }
            })
            ->when($leaveTypeId, fn ($q) => $q->where('leave_requests.leave_type_id', $leaveTypeId))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('employees.full_name', 'like', "%{$search}%")
                        ->orWhere('employees.employee_code', 'like', "%{$search}%")
                        ->orWhere('leave_requests.reason', 'like', "%{$search}%");
                });
            })
            ->orderByRaw("CASE WHEN leave_requests.status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('leave_requests.start_date')
            ->select(
                'leave_requests.id',
                'leave_requests.employee_id',
                'leave_requests.leave_type_id',
                'leave_requests.start_date',
                'leave_requests.end_date',
                'leave_requests.total_days',
                'leave_requests.reason',
                'leave_requests.attachment_url',
                'leave_requests.status',
                'leave_requests.created_at',
                'employees.full_name',
                'employees.employee_code',
                'departments.name as department_name',
                'leave_types.name as leave_type_name',
                'leave_types.code as leave_type_code',
                'leave_types.is_paid'
            )
            ->paginate(15)
            ->withQueryString();

        $reqEmployeeIds = collect($paginator->items())->pluck('employee_id')->unique()->all();
        $reqIds = collect($paginator->items())->pluck('id')->all();

        $balancesMap = empty($reqEmployeeIds)
            ? collect()
            : DB::table('leave_balances')
                ->where('company_id', $companyId)
                ->where('year', now()->year)
                ->whereIn('employee_id', $reqEmployeeIds)
                ->get()
                ->keyBy(fn ($b) => $b->employee_id . ':' . $b->leave_type_id);

        $notesMap = empty($reqIds)
            ? collect()
            : DB::table('leave_approvals')
                ->whereIn('leave_request_id', $reqIds)
                ->where('level', 1)
                ->orderByDesc('id')
                ->get()
                ->keyBy('leave_request_id');

        $paginator->through(function ($r) use ($balancesMap, $notesMap) {
            $bal = $balancesMap[$r->employee_id . ':' . $r->leave_type_id] ?? null;
            $noteRow = $notesMap[$r->id] ?? null;
            $r->total_days = (float) $r->total_days;
            $r->remaining_balance = $bal !== null ? (float) $bal->remaining_days : null;
            $r->entitled_balance = $bal !== null ? (float) $bal->entitled_days : null;
            $r->approval_notes = $noteRow->notes ?? null;

            return $r;
        });

        $pendingTotal = empty($teamIds)
            ? 0
            : DB::table('leave_requests')
                ->where('company_id', $companyId)
                ->whereIn('employee_id', $teamIds)
                ->where('status', 'pending')
                ->count();

        $approvedMonth = empty($teamIds)
            ? 0
            : DB::table('leave_requests')
                ->where('company_id', $companyId)
                ->whereIn('employee_id', $teamIds)
                ->whereIn('status', ['approved_manager', 'approved_hr'])
                ->whereYear('start_date', now()->year)
                ->whereMonth('start_date', now()->month)
                ->count();

        $onLeaveToday = empty($teamIds)
            ? 0
            : DB::table('leave_requests')
                ->where('company_id', $companyId)
                ->whereIn('employee_id', $teamIds)
                ->whereIn('status', ['approved_manager', 'approved_hr'])
                ->whereDate('start_date', '<=', today())
                ->whereDate('end_date', '>=', today())
                ->count();

        $leaveTypes = DB::table('leave_types')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        return [
            'requests' => $paginator,
            'leaveTypes' => $leaveTypes,
            'summary' => [
                'pending' => $pendingTotal,
                'approved_month' => $approvedMonth,
                'on_leave_today' => $onLeaveToday,
            ],
        ];
    }

    public function decideLeaveRequest(
        int $companyId,
        LeaveRequest $leaveRequest,
        ?Employee $managerEmp,
        string $decision,
        ?string $notes = null
    ): void {
        if ($managerEmp && (int) $leaveRequest->employee_id === (int) $managerEmp->id) {
            throw ValidationException::withMessages([
                'leave' => ['Anda tidak dapat menyetujui pengajuan cuti milik Anda sendiri.'],
            ]);
        }

        if ($leaveRequest->status !== 'pending') {
            throw ValidationException::withMessages([
                'leave' => ['Pengajuan cuti ini sudah diproses sebelumnya.'],
            ]);
        }

        DB::transaction(function () use ($companyId, $leaveRequest, $managerEmp, $decision, $notes) {
            $approved = $decision === 'approve';
            $year = (int) Carbon::parse($leaveRequest->start_date)->year;
            $days = (float) $leaveRequest->total_days;

            $balance = null;
            $quota = null;
            if ($approved) {
                $balance = DB::table('leave_balances')
                    ->where('company_id', $companyId)
                    ->where('employee_id', $leaveRequest->employee_id)
                    ->where('leave_type_id', $leaveRequest->leave_type_id)
                    ->where('year', $year)
                    ->lockForUpdate()
                    ->first();

                if ($balance) {
                    $available = (float) $balance->remaining_days;
                    if ($days > $available) {
                        $sisaLabel = rtrim(rtrim(number_format($available, 2, '.', ''), '0'), '.');
                        $daysLabel = rtrim(rtrim(number_format($days, 2, '.', ''), '0'), '.');
                        throw ValidationException::withMessages([
                            'leave' => ["Saldo cuti karyawan tidak mencukupi (tersisa {$sisaLabel} hari, pengajuan {$daysLabel} hari). Tolak pengajuan ini atau minta karyawan merevisi rentang tanggal."],
                        ]);
                    }
                } else {
                    $quota = (float) (DB::table('leave_types')
                        ->where('id', $leaveRequest->leave_type_id)
                        ->value('max_days_per_year') ?? 12);

                    if ($days > $quota) {
                        $quotaLabel = rtrim(rtrim(number_format($quota, 2, '.', ''), '0'), '.');
                        $daysLabel = rtrim(rtrim(number_format($days, 2, '.', ''), '0'), '.');
                        throw ValidationException::withMessages([
                            'leave' => ["Durasi pengajuan ({$daysLabel} hari) melebihi kuota tahunan jenis cuti ini ({$quotaLabel} hari)."],
                        ]);
                    }
                }
            }

            $leaveRequest->update([
                'status' => $approved ? 'approved_manager' : 'rejected',
            ]);

            if ($managerEmp) {
                DB::table('leave_approvals')->insert([
                    'leave_request_id' => $leaveRequest->id,
                    'approver_id' => $managerEmp->id,
                    'level' => 1,
                    'status' => $approved ? 'approved' : 'rejected',
                    'notes' => $notes,
                    'acted_at' => now(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            if ($approved) {
                if ($balance) {
                    $newUsed = (float) $balance->used_days + $days;
                    $newRem = max(0, (float) $balance->entitled_days - $newUsed);
                    DB::table('leave_balances')
                        ->where('id', $balance->id)
                        ->update([
                            'used_days' => $newUsed,
                            'remaining_days' => $newRem,
                            'updated_at' => now(),
                        ]);
                } else {
                    DB::table('leave_balances')->insert([
                        'company_id' => $companyId,
                        'employee_id' => $leaveRequest->employee_id,
                        'leave_type_id' => $leaveRequest->leave_type_id,
                        'year' => $year,
                        'entitled_days' => $quota,
                        'used_days' => $days,
                        'remaining_days' => max(0, $quota - $days),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        });
    }

    // =========================================================================
    // 5. REIMBURSEMENT APPROVAL (LEVEL 1 MANAGER)
    // =========================================================================

    public function listTeamReimbursements(int $companyId, ?int $branchId, ?Employee $managerEmp, array $filters): array
    {
        $teamIds = $this->teamEmployeeIds($companyId, $branchId, $managerEmp);
        $status = (string) ($filters['status'] ?? '');
        $categoryId = ! empty($filters['category_id']) ? (int) $filters['category_id'] : null;
        $search = trim((string) ($filters['search'] ?? ''));

        $categories = DB::table('reimbursement_categories')
            ->where('company_id', $companyId)
            ->orderBy('name')
            ->get();
        $catMap = $categories->keyBy('id');

        $paginator = Reimbursement::query()
            ->with(['employee:id,company_id,employee_code,full_name,department_id'])
            ->where('company_id', $companyId)
            ->whereIn('employee_id', empty($teamIds) ? [0] : $teamIds)
            ->when($status !== '', function ($q) use ($status) {
                if ($status === 'forwarded') {
                    $q->whereIn('status', ['approved_manager', 'verified_finance']);
                } else {
                    $q->where('status', $status);
                }
            })
            ->when($categoryId, fn ($q) => $q->where('category_id', $categoryId))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('claim_number', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%")
                        ->orWhereHas('employee', function ($eq) use ($search) {
                            $eq->where('full_name', 'like', "%{$search}%")
                                ->orWhere('employee_code', 'like', "%{$search}%");
                        });
                });
            })
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('claim_date')
            ->paginate(15)
            ->withQueryString();

        $ids = collect($paginator->items())->pluck('id')->all();
        $itemsByClaim = empty($ids)
            ? collect()
            : DB::table('reimbursement_items')
                ->whereIn('reimbursement_id', $ids)
                ->orderBy('expense_date')
                ->get()
                ->groupBy('reimbursement_id');

        $paginator->through(function (Reimbursement $r) use ($catMap, $itemsByClaim) {
            $cat = $catMap[$r->category_id] ?? null;

            return [
                'id' => $r->id,
                'claim_number' => $r->claim_number,
                'title' => $r->title,
                'claim_date' => $r->claim_date?->format('Y-m-d'),
                'total_amount' => (float) $r->total_amount,
                'status' => $r->status,
                'category_name' => $cat->name ?? '-',
                'category_limit' => $cat?->max_limit_per_claim ? (float) $cat->max_limit_per_claim : null,
                'employee' => $r->employee ? [
                    'id' => $r->employee->id,
                    'employee_code' => $r->employee->employee_code,
                    'full_name' => $r->employee->full_name,
                ] : null,
                'items' => ($itemsByClaim[$r->id] ?? collect())->values()->all(),
            ];
        });

        $statsRows = empty($teamIds)
            ? collect()
            : DB::table('reimbursements')
                ->where('company_id', $companyId)
                ->whereIn('employee_id', $teamIds)
                ->selectRaw('status, COUNT(*) as cnt, COALESCE(SUM(total_amount), 0) as amt')
                ->groupBy('status')
                ->get()
                ->keyBy('status');

        return [
            'reimbursements' => $paginator,
            'categories' => $categories,
            'summary' => [
                'pending_count' => (int) ($statsRows['pending']->cnt ?? 0),
                'pending_amount' => (float) ($statsRows['pending']->amt ?? 0),
                'forwarded_count' => (int) (($statsRows['approved_manager']->cnt ?? 0) + ($statsRows['verified_finance']->cnt ?? 0)),
                'paid_count' => (int) ($statsRows['paid']->cnt ?? 0),
                'paid_amount' => (float) ($statsRows['paid']->amt ?? 0),
            ],
        ];
    }

    // =========================================================================
    // 6. PERFORMANCE REVIEW & TEAM KPI
    // =========================================================================

    public function getPerformanceData(int $companyId, ?int $branchId, ?Employee $managerEmp, array $filters): array
    {
        $cycles = DB::table('kpi_cycles')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderByRaw("CASE WHEN status = 'active' THEN 0 ELSE 1 END")
            ->orderByDesc('start_date')
            ->get();

        $selectedCycleId = ! empty($filters['cycle_id'])
            ? (int) $filters['cycle_id']
            : (int) ($cycles->first()->id ?? 0);

        $search = trim((string) ($filters['search'] ?? ''));

        $paginator = $this->teamEmployeesQuery($companyId, $branchId, $managerEmp)
            ->with(['department:id,code,name'])
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('full_name', 'like', "%{$search}%")
                        ->orWhere('employee_code', 'like', "%{$search}%");
                });
            })
            ->orderBy('full_name')
            ->paginate(15)
            ->withQueryString();

        $empIds = collect($paginator->items())->pluck('id')->all();

        $kpisByEmp = ($selectedCycleId && ! empty($empIds))
            ? DB::table('employee_kpis')
                ->where('company_id', $companyId)
                ->where('kpi_cycle_id', $selectedCycleId)
                ->whereIn('employee_id', $empIds)
                ->orderBy('id')
                ->get()
                ->groupBy('employee_id')
            : collect();

        $reviewsByEmp = ($selectedCycleId && ! empty($empIds))
            ? DB::table('performance_reviews')
                ->where('company_id', $companyId)
                ->where('kpi_cycle_id', $selectedCycleId)
                ->whereIn('employee_id', $empIds)
                ->get()
                ->keyBy('employee_id')
            : collect();

        $paginator->through(function (Employee $e) use ($kpisByEmp, $reviewsByEmp) {
            $items = ($kpisByEmp[$e->id] ?? collect())->map(fn ($k) => [
                'id' => $k->id,
                'title' => $k->title,
                'description' => $k->description,
                'weight_percentage' => (float) $k->weight_percentage,
                'target_value' => (float) $k->target_value,
                'actual_value' => (float) $k->actual_value,
                'score' => (float) $k->score,
            ]);

            $totalWeight = (float) $items->sum('weight_percentage');
            $weightedKpiScore = $totalWeight > 0
                ? round($items->sum(fn ($i) => $i['score'] * $i['weight_percentage']) / $totalWeight, 2)
                : 0.0;

            $rev = $reviewsByEmp[$e->id] ?? null;

            return [
                'id' => $e->id,
                'employee_code' => $e->employee_code,
                'full_name' => $e->full_name,
                'department_name' => $e->department?->name ?? '-',
                'kpi_items' => $items->values()->all(),
                'total_weight' => $totalWeight,
                'weighted_kpi_score' => $weightedKpiScore,
                'review' => $rev ? [
                    'id' => $rev->id,
                    'self_rating' => $rev->self_rating !== null ? (float) $rev->self_rating : null,
                    'manager_rating' => $rev->manager_rating !== null ? (float) $rev->manager_rating : null,
                    'final_score' => $rev->final_score !== null ? (float) $rev->final_score : null,
                    'feedback' => $rev->feedback,
                    'status' => $rev->status,
                ] : null,
            ];
        });

        // Summary across all team members in selectedCycleId
        $allTeamIds = $this->teamEmployeeIds($companyId, $branchId, $managerEmp);
        $completedReviews = ($selectedCycleId && ! empty($allTeamIds))
            ? DB::table('performance_reviews')
                ->where('company_id', $companyId)
                ->where('kpi_cycle_id', $selectedCycleId)
                ->whereIn('employee_id', $allTeamIds)
                ->where('status', 'completed')
                ->count()
            : 0;

        $avgScore = ($selectedCycleId && ! empty($allTeamIds))
            ? (float) (DB::table('performance_reviews')
                ->where('company_id', $companyId)
                ->where('kpi_cycle_id', $selectedCycleId)
                ->whereIn('employee_id', $allTeamIds)
                ->whereNotNull('final_score')
                ->avg('final_score') ?? 0)
            : 0.0;

        return [
            'cycles' => $cycles,
            'selectedCycleId' => $selectedCycleId,
            'teamMembers' => $paginator,
            'summary' => [
                'total_team' => count($allTeamIds),
                'completed_reviews' => $completedReviews,
                'avg_final_score' => round($avgScore, 1),
            ],
        ];
    }
}
