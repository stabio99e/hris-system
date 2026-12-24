<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Services\AttendanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function __construct(private AttendanceService $attendanceService) {}

    public function index(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['data' => []]);
        }
        $employee = app('currentEmployee');
        $month = $request->integer('month', now()->month);
        $year = $request->integer('year', now()->year);

        $records = Attendance::where('employee_id', $employee->id)
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->orderByDesc('date')
            ->get();

        return response()->json(['data' => $records]);
    }

    public function clockIn(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Akun Master Owner tidak perlu absen karyawan.'], 422);
        }
        $data = $request->validate([
            'lat' => 'nullable|numeric',
            'lng' => 'nullable|numeric',
            'photo_url' => 'nullable|string',
            'is_wfh' => 'nullable|boolean',
        ]);

        $attendance = $this->attendanceService->clockIn(app('currentEmployee'), $data);

        return response()->json(['message' => 'Clock-in successful.', 'data' => $attendance], 201);
    }

    public function clockOut(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Akun Master Owner tidak perlu absen karyawan.'], 422);
        }
        $data = $request->validate([
            'lat' => 'nullable|numeric',
            'lng' => 'nullable|numeric',
            'photo_url' => 'nullable|string',
        ]);

        $attendance = $this->attendanceService->clockOut(app('currentEmployee'), $data);

        return response()->json(['message' => 'Clock-out successful.', 'data' => $attendance]);
    }
}
