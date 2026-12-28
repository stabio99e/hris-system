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
    public function resolveEffectiveConfig(Employee $employee): array
    {
        $row = DB::table('attendance_configs')
            ->where('company_id', $employee->company_id)
            ->where(function ($q) use ($employee) {
                $q->where('branch_id', $employee->branch_id)->orWhereNull('branch_id');
            })
            ->orderByRaw('branch_id IS NULL')
            ->first();

        $branch = Branch::withoutGlobalScopes()->find($employee->branch_id);
        $radius = (int) ($branch?->radius_meters ?: ($row?->max_radius_meters ?? 100));

        return [
            'require_selfie' => (bool) ($row?->require_selfie ?? true),
            'require_gps' => (bool) ($row?->require_gps ?? true),
            'allow_wfh' => (bool) ($row?->allow_wfh ?? false),
            'max_radius_meters' => $radius,
            'late_tolerance_minutes' => (int) ($row?->late_tolerance_minutes ?? 15),
            'auto_checkout_time' => $row?->auto_checkout_time ? substr((string) $row->auto_checkout_time, 0, 5) : null,
            'is_branch_override' => $row !== null && $row->branch_id !== null,
            'branch' => $branch ? [
                'id' => (int) $branch->id,
                'name' => (string) $branch->name,
                'latitude' => $branch->latitude !== null ? (float) $branch->latitude : null,
                'longitude' => $branch->longitude !== null ? (float) $branch->longitude : null,
                'radius_meters' => (int) ($branch->radius_meters ?: $radius),
                'timezone' => (string) ($branch->timezone ?: 'Asia/Jakarta'),
            ] : null,
        ];
    }

    public function resolveTodayShift(Employee $employee, ?string $timezone = null): array
    {
        $tz = $timezone ?: (Branch::withoutGlobalScopes()->where('id', $employee->branch_id)->value('timezone') ?: 'Asia/Jakarta');
        $tzLabel = self::timezoneLabel($tz);
        $nowLocal = Carbon::now($tz);
        $todayLocal = $nowLocal->toDateString();

        $sched = DB::table('employee_schedules')
            ->leftJoin('shifts', 'shifts.id', '=', 'employee_schedules.shift_id')
            ->where('employee_schedules.company_id', $employee->company_id)
            ->where('employee_schedules.employee_id', $employee->id)
            ->whereDate('employee_schedules.date', $todayLocal)
            ->select(
                'employee_schedules.id as schedule_id',
                'employee_schedules.date',
                'employee_schedules.is_day_off',
                'employee_schedules.is_wfh',
                'shifts.id as shift_id',
                'shifts.name',
                'shifts.start_time',
                'shifts.end_time',
                'shifts.is_overnight'
            )
            ->first();

        if ($sched) {
            if ($sched->is_day_off) {
                return [
                    'id' => null,
                    'date' => $todayLocal,
                    'name' => 'Hari Libur (Day Off)',
                    'start_time' => '-',
                    'end_time' => '-',
                    'is_day_off' => true,
                    'is_wfh' => false,
                    'has_schedule' => true,
                    'is_overnight' => false,
                    'check_in_open_at' => null,
                    'check_in_close_at' => null,
                    'can_check_in' => false,
                    'check_in_block_reason' => 'Hari ini terjadwal sebagai Hari Libur (Day Off).',
                    'source' => 'schedule',
                ];
            }

            $shiftName = (string) ($sched->name ?? 'Shift Kerja');
            $startHm = $sched->start_time ? substr((string) $sched->start_time, 0, 5) : '08:00';
            $endHm = $sched->end_time ? substr((string) $sched->end_time, 0, 5) : '17:00';
            $startAt = Carbon::parse("{$todayLocal} {$startHm}", $tz);
            $endAt = Carbon::parse("{$todayLocal} {$endHm}", $tz);
            $isOvernight = (bool) ($sched->is_overnight ?? false) || $endAt->lessThanOrEqualTo($startAt);
            if ($isOvernight) {
                $endAt->addDay();
            }

            $openAt = $startAt->copy();
            $canCheckIn = true;
            $blockReason = null;

            if ($nowLocal->lessThan($openAt)) {
                $canCheckIn = false;
                $blockReason = "Belum masuk jam check-in untuk {$shiftName} ({$startHm} - {$endHm} {$tzLabel}). Check-in dibuka mulai pukul {$openAt->format('H:i')} {$tzLabel}.";
            } elseif ($nowLocal->greaterThan($endAt)) {
                $canCheckIn = false;
                $blockReason = "Jam kerja {$shiftName} ({$startHm} - {$endHm} {$tzLabel}) sudah berakhir pada {$endAt->format('H:i')} {$tzLabel}.";
            }

            return [
                'id' => $sched->shift_id ? (int) $sched->shift_id : null,
                'date' => $todayLocal,
                'name' => $shiftName,
                'start_time' => $startHm,
                'end_time' => $endHm,
                'is_day_off' => false,
                'is_wfh' => (bool) $sched->is_wfh,
                'has_schedule' => true,
                'is_overnight' => $isOvernight,
                'check_in_open_at' => $openAt->format('H:i'),
                'check_in_close_at' => $endAt->format('H:i'),
                'can_check_in' => $canCheckIn,
                'check_in_block_reason' => $blockReason,
                'source' => 'schedule',
            ];
        }

        // Do NOT auto-assign shifts from company/other branches when the employee has no schedule yet.
        return [
            'id' => null,
            'date' => $todayLocal,
            'name' => 'Belum Ada Jadwal Shift',
            'start_time' => '-',
            'end_time' => '-',
            'is_day_off' => false,
            'is_wfh' => false,
            'has_schedule' => false,
            'is_overnight' => false,
            'check_in_open_at' => null,
            'check_in_close_at' => null,
            'can_check_in' => true,
            'check_in_block_reason' => null,
            'source' => 'unscheduled',
        ];
    }

    public function getUpcomingSchedules(Employee $employee, int $days = 7, ?string $timezone = null): array
    {
        $tz = $timezone ?: (Branch::withoutGlobalScopes()->where('id', $employee->branch_id)->value('timezone') ?: 'Asia/Jakarta');
        $start = Carbon::now($tz)->toDateString();
        $end = Carbon::now($tz)->addDays($days - 1)->toDateString();

        return DB::table('employee_schedules')
            ->leftJoin('shifts', 'shifts.id', '=', 'employee_schedules.shift_id')
            ->where('employee_schedules.company_id', $employee->company_id)
            ->where('employee_schedules.employee_id', $employee->id)
            ->whereBetween('employee_schedules.date', [$start, $end])
            ->orderBy('employee_schedules.date')
            ->select(
                'employee_schedules.date',
                'employee_schedules.is_day_off',
                'employee_schedules.is_wfh',
                'shifts.id as shift_id',
                'shifts.name',
                'shifts.start_time',
                'shifts.end_time'
            )
            ->get()
            ->map(fn ($r) => [
                'date' => (string) $r->date,
                'is_day_off' => (bool) $r->is_day_off,
                'is_wfh' => (bool) $r->is_wfh,
                'shift_id' => $r->shift_id ? (int) $r->shift_id : null,
                'name' => $r->is_day_off ? 'Libur' : (string) ($r->name ?? 'Shift Kerja'),
                'start_time' => $r->start_time ? substr((string) $r->start_time, 0, 5) : '-',
                'end_time' => $r->end_time ? substr((string) $r->end_time, 0, 5) : '-',
            ])
            ->values()
            ->all();
    }

    public static function timezoneLabel(?string $timezone = 'Asia/Jakarta'): string
    {
        return match ($timezone ?: 'Asia/Jakarta') {
            'Asia/Makassar' => 'WITA',
            'Asia/Jayapura' => 'WIT',
            default => 'WIB',
        };
    }

    public static function formatLocalTime(?string $utcDateTime, ?string $timezone = 'Asia/Jakarta'): ?string
    {
        if (! $utcDateTime) {
            return null;
        }

        try {
            return Carbon::parse($utcDateTime, 'UTC')
                ->timezone($timezone ?: 'Asia/Jakarta')
                ->format('H:i');
        } catch (\Throwable) {
            return substr($utcDateTime, 11, 5) ?: null;
        }
    }

    public static function formatDurationMinutes(int $minutes): string
    {
        $total = max(0, $minutes);
        if ($total < 60) {
            return "{$total}m";
        }

        $hours = intdiv($total, 60);
        $mins = $total % 60;

        return $mins > 0 ? "{$hours}j {$mins}m" : "{$hours}j";
    }

    public function decorateAttendance(Attendance $attendance, string $timezone = 'Asia/Jakarta'): Attendance
    {
        $tzLabel = self::timezoneLabel($timezone);

        $attendance->setAttribute(
            'clock_in_local',
            $attendance->clock_in_at ? $attendance->clock_in_at->copy()->timezone($timezone)->format('H:i') : null
        );
        $attendance->setAttribute(
            'clock_out_local',
            $attendance->clock_out_at ? $attendance->clock_out_at->copy()->timezone($timezone)->format('H:i') : null
        );
        $attendance->setAttribute('timezone_label', $tzLabel);

        return $attendance;
    }

    public function clockIn(Employee $employee, array $data): Attendance
    {
        $cfg = $this->resolveEffectiveConfig($employee);
        $branchInfo = $cfg['branch'];
        $tz = $branchInfo['timezone'] ?? 'Asia/Jakarta';
        $nowLocal = Carbon::now($tz);
        $todayLocal = $nowLocal->toDateString();

        $existing = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $todayLocal)
            ->first();

        if ($existing && $existing->clock_in_at) {
            throw ValidationException::withMessages([
                'attendance' => ['Anda sudah melakukan check-in hari ini.'],
            ]);
        }

        $todayShift = $this->resolveTodayShift($employee, $tz);
        if ($todayShift['is_day_off']) {
            throw ValidationException::withMessages([
                'attendance' => ['Hari ini terjadwal sebagai Hari Libur (Day Off) pada jadwal kerja Anda.'],
            ]);
        }

        if (array_key_exists('can_check_in', $todayShift) && ! $todayShift['can_check_in']) {
            throw ValidationException::withMessages([
                'attendance' => [$todayShift['check_in_block_reason'] ?: 'Saat ini di luar jam check-in shift Anda.'],
            ]);
        }

        $isWfh = ! empty($data['is_wfh']) || $todayShift['is_wfh'];
        if ($isWfh && ! $cfg['allow_wfh']) {
            throw ValidationException::withMessages([
                'is_wfh' => ['Mode WFH saat ini tidak diizinkan oleh kebijakan absensi perusahaan.'],
            ]);
        }

        if ($cfg['require_selfie'] && empty($data['photo_url'])) {
            throw ValidationException::withMessages([
                'photo_url' => ['Foto selfie wajib diunggah untuk melakukan check-in.'],
            ]);
        }

        $hasBranchCoords = $branchInfo && $branchInfo['latitude'] !== null && $branchInfo['longitude'] !== null;
        if ($cfg['require_gps'] && $hasBranchCoords && ! $isWfh) {
            if (! isset($data['lat'], $data['lng'])) {
                throw ValidationException::withMessages([
                    'location' => ['Lokasi GPS wajib diaktifkan untuk absensi di cabang ini.'],
                ]);
            }

            $distance = $this->calculateDistanceMeters(
                $branchInfo['latitude'],
                $branchInfo['longitude'],
                (float) $data['lat'],
                (float) $data['lng']
            );

            $maxRadius = (int) ($branchInfo['radius_meters'] ?: $cfg['max_radius_meters']);
            if ($distance > $maxRadius) {
                throw ValidationException::withMessages([
                    'location' => ["Anda berada {$distance}m dari titik cabang {$branchInfo['name']} (maksimal {$maxRadius}m)."],
                ]);
            }
        }

        // Hitung keterlambatan berdasarkan shift hari ini & toleransi telat cabang
        $lateMinutes = 0;
        if (! empty($todayShift['start_time']) && $todayShift['start_time'] !== '-') {
            $shiftStart = Carbon::parse($todayLocal . ' ' . $todayShift['start_time'], $tz);
            $tolerance = (int) $cfg['late_tolerance_minutes'];
            if ($nowLocal->greaterThan($shiftStart->copy()->addMinutes($tolerance))) {
                $lateMinutes = (int) $shiftStart->diffInMinutes($nowLocal);
            }
        }

        $status = $isWfh ? 'wfh' : ($lateMinutes > 0 ? 'late' : 'present');

        $attendance = Attendance::updateOrCreate(
            ['employee_id' => $employee->id, 'date' => $todayLocal],
            [
                'company_id' => $employee->company_id,
                'branch_id' => $employee->branch_id,
                'shift_id' => $todayShift['id'],
                'clock_in_at' => now(),
                'clock_in_lat' => $data['lat'] ?? null,
                'clock_in_lng' => $data['lng'] ?? null,
                'clock_in_photo_url' => $data['photo_url'] ?? null,
                'late_minutes' => $lateMinutes,
                'status' => $status,
            ]
        );

        return $this->decorateAttendance($attendance, $tz);
    }

    public function clockOut(Employee $employee, array $data): Attendance
    {
        $cfg = $this->resolveEffectiveConfig($employee);
        $tz = $cfg['branch']['timezone'] ?? 'Asia/Jakarta';
        $todayLocal = Carbon::now($tz)->toDateString();

        $attendance = Attendance::where('employee_id', $employee->id)
            ->whereDate('date', $todayLocal)
            ->first();

        if (! $attendance || ! $attendance->clock_in_at) {
            throw ValidationException::withMessages([
                'attendance' => ['Anda belum melakukan check-in hari ini.'],
            ]);
        }

        if ($attendance->clock_out_at) {
            throw ValidationException::withMessages([
                'attendance' => ['Anda sudah melakukan check-out hari ini.'],
            ]);
        }

        $branchInfo = $cfg['branch'];
        $hasBranchCoords = $branchInfo && $branchInfo['latitude'] !== null && $branchInfo['longitude'] !== null;
        if ($cfg['require_gps'] && $hasBranchCoords && $attendance->status !== 'wfh') {
            if (! isset($data['lat'], $data['lng'])) {
                throw ValidationException::withMessages([
                    'location' => ['Lokasi GPS wajib diaktifkan untuk check-out di cabang ini.'],
                ]);
            }

            $distance = $this->calculateDistanceMeters(
                $branchInfo['latitude'],
                $branchInfo['longitude'],
                (float) $data['lat'],
                (float) $data['lng']
            );

            $maxRadius = (int) ($branchInfo['radius_meters'] ?: $cfg['max_radius_meters']);
            if ($distance > $maxRadius) {
                throw ValidationException::withMessages([
                    'location' => ["Anda berada {$distance}m dari titik cabang {$branchInfo['name']} (maksimal {$maxRadius}m)."],
                ]);
            }
        }

        $clockOutAt = now();
        $workMinutes = (int) $attendance->clock_in_at->diffInMinutes($clockOutAt);

        $attendance->update([
            'clock_out_at' => $clockOutAt,
            'clock_out_lat' => $data['lat'] ?? null,
            'clock_out_lng' => $data['lng'] ?? null,
            'clock_out_photo_url' => $data['photo_url'] ?? null,
            'work_duration_minutes' => $workMinutes,
        ]);

        return $this->decorateAttendance($attendance->fresh(), $tz);
    }

    public function calculateDistanceMeters(float $lat1, float $lon1, float $lat2, float $lon2): int
    {
        $earthRadius = 6371000;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) ** 2;

        return (int) round($earthRadius * 2 * atan2(sqrt($a), sqrt(1 - $a)));
    }
}
