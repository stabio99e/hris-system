<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Services\AttendanceService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function __construct(private AttendanceService $attendanceService) {}

    public function index(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json([
                'data' => [],
                'config' => null,
                'today_shift' => null,
                'upcoming_schedules' => [],
            ]);
        }

        $employee = app('currentEmployee');
        $config = $this->attendanceService->resolveEffectiveConfig($employee);
        $tz = $config['branch']['timezone'] ?? 'Asia/Jakarta';
        $nowLocal = Carbon::now($tz);

        $month = $request->integer('month', $nowLocal->month);
        $year = $request->integer('year', $nowLocal->year);

        $records = Attendance::where('employee_id', $employee->id)
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->orderByDesc('date')
            ->get()
            ->map(fn (Attendance $a) => $this->attendanceService->decorateAttendance($a, $tz))
            ->values();

        return response()->json([
            'data' => $records,
            'config' => $config,
            'today_shift' => $this->attendanceService->resolveTodayShift($employee, $tz),
            'upcoming_schedules' => $this->attendanceService->getUpcomingSchedules($employee, 7, $tz),
        ]);
    }

    public function clockIn(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Akun Master Owner tidak perlu absen karyawan.'], 422);
        }

        $data = $request->validate([
            'lat' => 'nullable|numeric|between:-90,90',
            'lng' => 'nullable|numeric|between:-180,180',
            'photo_url' => 'nullable|string|max:500',
            'is_wfh' => 'nullable|boolean',
        ]);

        $attendance = $this->attendanceService->clockIn(app('currentEmployee'), $data);

        return response()->json([
            'message' => 'Check-in berhasil tercatat.',
            'data' => $attendance,
        ], 201);
    }

    public function clockOut(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Akun Master Owner tidak perlu absen karyawan.'], 422);
        }

        $data = $request->validate([
            'lat' => 'nullable|numeric|between:-90,90',
            'lng' => 'nullable|numeric|between:-180,180',
            'photo_url' => 'nullable|string|max:500',
        ]);

        $attendance = $this->attendanceService->clockOut(app('currentEmployee'), $data);

        return response()->json([
            'message' => 'Check-out berhasil tercatat.',
            'data' => $attendance,
        ]);
    }
}
