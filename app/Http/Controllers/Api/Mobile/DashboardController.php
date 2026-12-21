<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $employee = app('currentEmployee');

        $todayAttendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', today())
            ->first();

        $leaveBalances = DB::table('leave_balances')
            ->join('leave_types', 'leave_types.id', '=', 'leave_balances.leave_type_id')
            ->where('leave_balances.employee_id', $employee->id)
            ->where('leave_balances.year', now()->year)
            ->select('leave_types.name', 'leave_balances.remaining_days')
            ->get();

        $announcements = DB::table('announcements')
            ->where('company_id', $employee->company_id)
            ->whereNotNull('published_at')
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->limit(5)
            ->get();

        return response()->json([
            'employee' => $employee->load(['branch', 'user']),
            'today_attendance' => $todayAttendance,
            'leave_balances' => $leaveBalances,
            'announcements' => $announcements,
        ]);
    }
}
