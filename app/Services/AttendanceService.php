<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Branch;
use App\Models\Employee;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AttendanceService
{
    public function clockIn(Employee $employee, array $data): Attendance
    {
        $today = Carbon::today();

        $existing = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $today)
            ->first();

        if ($existing && $existing->clock_in_at) {
            throw ValidationException::withMessages([
                'attendance' => ['You have already clocked in today.'],
            ]);
        }

        $config = DB::table('attendance_configs')
            ->where('company_id', $employee->company_id)
            ->where(function ($q) use ($employee) {
                $q->where('branch_id', $employee->branch_id)->orWhereNull('branch_id');
            })
            ->orderByRaw('branch_id IS NULL')
            ->first();

        if ($config?->require_selfie && empty($data['photo_url'])) {
            throw ValidationException::withMessages([
                'photo_url' => ['Selfie photo is required for attendance.'],
            ]);
        }

        $branch = Branch::findOrFail($employee->branch_id);
        if (($config?->require_gps ?? true) && isset($data['lat'], $data['lng']) && $branch->latitude && $branch->longitude) {
            $distance = $this->calculateDistanceMeters(
                (float) $branch->latitude,
                (float) $branch->longitude,
                (float) $data['lat'],
                (float) $data['lng']
            );

            if ($distance > $branch->radius_meters && empty($data['is_wfh'])) {
                throw ValidationException::withMessages([
                    'location' => ["You are {$distance}m away from the branch (max {$branch->radius_meters}m)."],
                ]);
            }
        }

        return Attendance::updateOrCreate(
            ['employee_id' => $employee->id, 'date' => $today],
            [
                'company_id' => $employee->company_id,
                'branch_id' => $employee->branch_id,
                'clock_in_at' => now(),
                'clock_in_lat' => $data['lat'] ?? null,
                'clock_in_lng' => $data['lng'] ?? null,
                'clock_in_photo_url' => $data['photo_url'] ?? null,
                'status' => ! empty($data['is_wfh']) ? 'wfh' : 'present',
            ]
        );
    }

    public function clockOut(Employee $employee, array $data): Attendance
    {
        $attendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', Carbon::today())
            ->firstOrFail();

        $clockOutAt = now();
        $workMinutes = $attendance->clock_in_at
            ? (int) $attendance->clock_in_at->diffInMinutes($clockOutAt)
            : 0;

        $attendance->update([
            'clock_out_at' => $clockOutAt,
            'clock_out_lat' => $data['lat'] ?? null,
            'clock_out_lng' => $data['lng'] ?? null,
            'clock_out_photo_url' => $data['photo_url'] ?? null,
            'work_duration_minutes' => $workMinutes,
        ]);

        return $attendance->fresh();
    }

    private function calculateDistanceMeters(float $lat1, float $lon1, float $lat2, float $lon2): int
    {
        $earthRadius = 6371000;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) ** 2;

        return (int) round($earthRadius * 2 * atan2(sqrt($a), sqrt(1 - $a)));
    }
}
