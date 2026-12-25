<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Branch;
use App\Models\Employee;
use Carbon\Carbon;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class TrainingService
{
    private static bool $schemaChecked = false;

    public const TRAINING_TYPES = [
        'internal' => 'Internal Training',
        'external' => 'External / Vendor',
        'online' => 'Online / Webinar',
        'workshop' => 'Workshop',
        'event' => 'Kegiatan / Event Lapangan',
        'certification' => 'Sertifikasi',
    ];

    /**
     * Zero-downtime safeguard so Training Management works even before artisan migrate runs.
     */
    public function ensureSchema(): void
    {
        if (self::$schemaChecked) {
            return;
        }
        self::$schemaChecked = true;

        try {
            if (Schema::hasTable('trainings')) {
                Schema::table('trainings', function (Blueprint $table) {
                    if (! Schema::hasColumn('trainings', 'start_time')) {
                        $table->time('start_time')->nullable()->after('end_date');
                    }
                    if (! Schema::hasColumn('trainings', 'end_time')) {
                        $table->time('end_time')->nullable()->after('start_time');
                    }
                    if (! Schema::hasColumn('trainings', 'thumbnail_url')) {
                        $table->string('thumbnail_url', 500)->nullable()->after('location');
                    }
                    if (! Schema::hasColumn('trainings', 'auto_record_attendance')) {
                        $table->boolean('auto_record_attendance')->default(true)->after('max_participants');
                    }
                    if (! Schema::hasColumn('trainings', 'require_attendance_proof')) {
                        $table->boolean('require_attendance_proof')->default(true)->after('auto_record_attendance');
                    }
                    if (! Schema::hasColumn('trainings', 'deleted_at')) {
                        $table->softDeletes();
                    }
                });
            }

            if (Schema::hasTable('training_enrollments')) {
                Schema::table('training_enrollments', function (Blueprint $table) {
                    if (! Schema::hasColumn('training_enrollments', 'attendance_status')) {
                        $table->string('attendance_status', 30)->default('none')->after('status');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'claim_date')) {
                        $table->date('claim_date')->nullable()->after('attendance_status');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'checked_in_at')) {
                        $table->timestamp('checked_in_at')->nullable()->after('claim_date');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'check_in_lat')) {
                        $table->decimal('check_in_lat', 10, 7)->nullable()->after('checked_in_at');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'check_in_lng')) {
                        $table->decimal('check_in_lng', 10, 7)->nullable()->after('check_in_lat');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'proof_photo_url')) {
                        $table->string('proof_photo_url', 500)->nullable()->after('check_in_lng');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'attendance_note')) {
                        $table->text('attendance_note')->nullable()->after('proof_photo_url');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'is_late_report')) {
                        $table->boolean('is_late_report')->default(false)->after('attendance_note');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'attendance_synced_at')) {
                        $table->timestamp('attendance_synced_at')->nullable()->after('is_late_report');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'hr_note')) {
                        $table->text('hr_note')->nullable()->after('attendance_synced_at');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'reviewed_by')) {
                        $table->unsignedBigInteger('reviewed_by')->nullable()->after('hr_note');
                    }
                    if (! Schema::hasColumn('training_enrollments', 'reviewed_at')) {
                        $table->timestamp('reviewed_at')->nullable()->after('reviewed_by');
                    }
                });
            }
        } catch (\Throwable) {
            // Keep running gracefully if ALTER permission is restricted in current environment
        }
    }

    public function getHrOverview(int $companyId, ?int $branchId = null): array
    {
        $this->ensureSchema();

        $trainings = DB::table('trainings')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->get();

        $trainingIds = $trainings->pluck('id')->all();

        $enrollments = empty($trainingIds)
            ? collect()
            : DB::table('training_enrollments')
                ->join('employees', 'employees.id', '=', 'training_enrollments.employee_id')
                ->leftJoin('branches', 'branches.id', '=', 'employees.branch_id')
                ->leftJoin('departments', 'departments.id', '=', 'employees.department_id')
                ->join('trainings', 'trainings.id', '=', 'training_enrollments.training_id')
                ->whereIn('training_enrollments.training_id', $trainingIds)
                ->where('employees.company_id', $companyId)
                ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
                ->orderByRaw("CASE WHEN training_enrollments.attendance_status = 'pending_claim' THEN 0 ELSE 1 END")
                ->orderByDesc('training_enrollments.updated_at')
                ->select(
                    'training_enrollments.*',
                    'employees.employee_code',
                    'employees.full_name',
                    'employees.branch_id',
                    'branches.name as branch_name',
                    'branches.timezone as branch_timezone',
                    'departments.name as department_name',
                    'trainings.title as training_title',
                    'trainings.start_date as training_start_date',
                    'trainings.end_date as training_end_date',
                    'trainings.auto_record_attendance'
                )
                ->get()
                ->map(function ($row) {
                    $tz = $row->branch_timezone ?: 'Asia/Jakarta';
                    $row->checked_in_local = AttendanceService::formatLocalTime($row->checked_in_at, $tz);
                    $row->timezone_label = AttendanceService::timezoneLabel($tz);
                    $row->proof_preview_url = $this->resolveHrPreviewUrl($row->proof_photo_url);
                    $row->certificate_preview_url = $this->resolveHrPreviewUrl($row->certificate_url);

                    return $row;
                });

        $statsByTraining = $enrollments->groupBy('training_id');

        $trainingItems = $trainings->map(function ($tr) use ($statsByTraining) {
            $list = $statsByTraining->get($tr->id, collect());
            $tr->start_time = $tr->start_time ? substr((string) $tr->start_time, 0, 5) : null;
            $tr->end_time = $tr->end_time ? substr((string) $tr->end_time, 0, 5) : null;
            $tr->enrolled_count = $list->count();
            $tr->attended_count = $list->whereIn('attendance_status', ['approved', 'checked_in'])->count();
            $tr->pending_claim_count = $list->where('attendance_status', 'pending_claim')->count();
            $tr->synced_count = $list->whereNotNull('attendance_synced_at')->count();
            $tr->auto_record_attendance = (bool) ($tr->auto_record_attendance ?? true);
            $tr->require_attendance_proof = (bool) ($tr->require_attendance_proof ?? true);
            $tr->thumbnail_preview_url = $this->resolveHrPreviewUrl($tr->thumbnail_url ?? null);

            return $tr;
        })->values();

        $pendingClaims = $enrollments->where('attendance_status', 'pending_claim')->values();

        $otherBranchPending = 0;
        $otherBranchNames = [];
        if ($branchId && ! empty($trainingIds)) {
            $otherRows = DB::table('training_enrollments')
                ->join('employees', 'employees.id', '=', 'training_enrollments.employee_id')
                ->leftJoin('branches', 'branches.id', '=', 'employees.branch_id')
                ->whereIn('training_enrollments.training_id', $trainingIds)
                ->where('employees.company_id', $companyId)
                ->where('employees.branch_id', '!=', $branchId)
                ->where('training_enrollments.attendance_status', 'pending_claim')
                ->selectRaw("COALESCE(branches.name, 'Cabang Lain') as branch_name, COUNT(*) as total")
                ->groupBy('branches.name')
                ->get();

            $otherBranchPending = (int) $otherRows->sum('total');
            $otherBranchNames = $otherRows->pluck('branch_name')->values()->all();
        }

        $employees = Employee::where('employment_status', '!=', 'resigned')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->orderBy('full_name')
            ->select('id', 'employee_code', 'full_name', 'branch_id')
            ->get();

        return [
            'trainings' => $trainingItems,
            'enrollments' => $enrollments->values(),
            'pendingClaims' => $pendingClaims,
            'employees' => $employees,
            'typeOptions' => self::TRAINING_TYPES,
            'stats' => [
                'total_trainings' => $trainingItems->count(),
                'total_participants' => $enrollments->count(),
                'total_synced' => $enrollments->whereNotNull('attendance_synced_at')->count(),
                'pending_claims' => $pendingClaims->count(),
                'other_branch_pending_claims' => $otherBranchPending,
                'other_branch_claim_names' => $otherBranchNames,
            ],
        ];
    }

    public function syncAttendanceRecord(
        object $training,
        Employee $employee,
        string $date,
        ?string $photoUrl = null,
        ?float $lat = null,
        ?float $lng = null,
        ?Carbon $checkInMomentUtc = null,
    ): Attendance {
        $branchTz = Branch::withoutGlobalScopes()
            ->where('id', $employee->branch_id)
            ->value('timezone') ?: 'Asia/Jakarta';

        $eventStartHm = $training->start_time ? substr((string) $training->start_time, 0, 5) : '08:00';
        $eventEndHm = $training->end_time ? substr((string) $training->end_time, 0, 5) : null;

        $clockInAt = $checkInMomentUtc
            ? $checkInMomentUtc->copy()->utc()
            : Carbon::parse("{$date} {$eventStartHm}", $branchTz)->utc();

        $existing = Attendance::withoutGlobalScopes()
            ->where('employee_id', $employee->id)
            ->whereDate('date', $date)
            ->first();

        if ($existing) {
            $updates = [];
            if (! $existing->clock_in_at) {
                $updates['clock_in_at'] = $clockInAt;
            }
            if ($existing->status === 'absent' || $existing->status === 'late') {
                $updates['status'] = 'present';
                $updates['late_minutes'] = 0;
            }
            if (! $existing->clock_in_photo_url && $photoUrl) {
                $updates['clock_in_photo_url'] = $photoUrl;
            }
            if ($existing->clock_in_lat === null && $lat !== null) {
                $updates['clock_in_lat'] = $lat;
                $updates['clock_in_lng'] = $lng;
            }
            if (! empty($updates)) {
                $existing->update($updates);
            }

            return $existing->fresh();
        }

        $clockOutAt = null;
        $workMinutes = 0;
        if ($eventEndHm) {
            $candidateOut = Carbon::parse("{$date} {$eventEndHm}", $branchTz)->utc();
            if ($candidateOut->greaterThan($clockInAt) && $candidateOut->lessThanOrEqualTo(now()->utc())) {
                $clockOutAt = $candidateOut;
                $workMinutes = (int) $clockInAt->diffInMinutes($clockOutAt);
            }
        }

        return Attendance::withoutGlobalScopes()->create([
            'company_id' => $employee->company_id,
            'branch_id' => $employee->branch_id,
            'employee_id' => $employee->id,
            'shift_id' => null,
            'date' => $date,
            'clock_in_at' => $clockInAt,
            'clock_out_at' => $clockOutAt,
            'clock_in_lat' => $lat,
            'clock_in_lng' => $lng,
            'clock_in_photo_url' => $photoUrl,
            'work_duration_minutes' => $workMinutes,
            'late_minutes' => 0,
            'status' => 'present',
        ]);
    }

    public function addAndMaybeMarkParticipant(
        int $companyId,
        int $trainingId,
        int $employeeId,
        bool $markAttended,
        ?string $claimDate,
        ?string $hrNote,
        int $reviewerUserId,
    ): array {
        $this->ensureSchema();

        $training = DB::table('trainings')
            ->where('id', $trainingId)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $training) {
            throw ValidationException::withMessages(['training_id' => ['Program training tidak ditemukan.']]);
        }

        $employee = Employee::where('company_id', $companyId)->findOrFail($employeeId);
        $tz = Branch::withoutGlobalScopes()->where('id', $employee->branch_id)->value('timezone') ?: 'Asia/Jakarta';
        $effectiveDate = $claimDate ?: $this->resolveDefaultClaimDate($training, $tz);

        $existing = DB::table('training_enrollments')
            ->where('training_id', $trainingId)
            ->where('employee_id', $employee->id)
            ->first();

        $synced = false;
        DB::transaction(function () use ($training, $employee, $existing, $markAttended, $effectiveDate, $hrNote, $reviewerUserId, &$synced) {
            $payload = [
                'status' => $markAttended ? 'completed' : ($existing->status ?? 'enrolled'),
                'attendance_status' => $markAttended ? 'approved' : ($existing->attendance_status ?? 'none'),
                'claim_date' => $markAttended ? $effectiveDate : ($existing->claim_date ?? null),
                'checked_in_at' => $markAttended ? ($existing->checked_in_at ?? now()) : ($existing->checked_in_at ?? null),
                'is_late_report' => $existing ? (bool) $existing->is_late_report : $markAttended,
                'hr_note' => $hrNote ?: ($existing->hr_note ?? null),
                'reviewed_by' => $markAttended ? $reviewerUserId : ($existing->reviewed_by ?? null),
                'reviewed_at' => $markAttended ? now() : ($existing->reviewed_at ?? null),
                'completed_at' => $markAttended ? ($existing->completed_at ?? now()) : ($existing->completed_at ?? null),
                'updated_at' => now(),
            ];

            if ($markAttended) {
                $this->syncAttendanceRecord($training, $employee, $effectiveDate);
                $payload['attendance_synced_at'] = now();
                $synced = true;
            }

            if ($existing) {
                DB::table('training_enrollments')->where('id', $existing->id)->update($payload);
            } else {
                DB::table('training_enrollments')->insert(array_merge($payload, [
                    'training_id' => $training->id,
                    'employee_id' => $employee->id,
                    'created_at' => now(),
                ]));
            }
        });

        return [
            'synced' => $synced,
            'date' => $effectiveDate,
            'employee_name' => $employee->full_name,
        ];
    }

    public function reviewAttendance(
        int $companyId,
        int $enrollmentId,
        string $decision, // 'approved' | 'rejected' | 'sync_only'
        ?string $claimDate,
        ?string $hrNote,
        ?string $certificateUrl,
        ?float $score,
        int $reviewerUserId,
    ): array {
        $this->ensureSchema();

        $enrollment = DB::table('training_enrollments')
            ->join('trainings', 'trainings.id', '=', 'training_enrollments.training_id')
            ->where('training_enrollments.id', $enrollmentId)
            ->where('trainings.company_id', $companyId)
            ->select(
                'training_enrollments.*',
                'trainings.start_date as training_start_date',
                'trainings.end_date as training_end_date',
                'trainings.start_time as training_start_time',
                'trainings.end_time as training_end_time',
                'trainings.title as training_title'
            )
            ->first();

        if (! $enrollment) {
            throw ValidationException::withMessages(['enrollment' => ['Data peserta training tidak ditemukan.']]);
        }

        $employee = Employee::where('company_id', $companyId)->findOrFail($enrollment->employee_id);
        $trainingObj = (object) [
            'id' => $enrollment->training_id,
            'title' => $enrollment->training_title,
            'start_date' => $enrollment->training_start_date,
            'end_date' => $enrollment->training_end_date,
            'start_time' => $enrollment->training_start_time,
            'end_time' => $enrollment->training_end_time,
        ];

        $tz = Branch::withoutGlobalScopes()->where('id', $employee->branch_id)->value('timezone') ?: 'Asia/Jakarta';
        $effectiveDate = $claimDate ?: ($enrollment->claim_date ?: $this->resolveDefaultClaimDate($trainingObj, $tz));

        $updates = [
            'hr_note' => $hrNote,
            'reviewed_by' => $reviewerUserId,
            'reviewed_at' => now(),
            'updated_at' => now(),
        ];

        if ($certificateUrl !== null && trim($certificateUrl) !== '') {
            $updates['certificate_url'] = trim($certificateUrl);
        }
        if ($score !== null) {
            $updates['score'] = $score;
        }

        if ($decision === 'rejected') {
            $updates['attendance_status'] = 'rejected';
            DB::table('training_enrollments')->where('id', $enrollmentId)->update($updates);

            return ['status' => 'rejected', 'date' => $effectiveDate, 'employee_name' => $employee->full_name];
        }

        // Approve & auto-sync attendance record
        $this->syncAttendanceRecord(
            $trainingObj,
            $employee,
            $effectiveDate,
            $enrollment->proof_photo_url,
            $enrollment->check_in_lat !== null ? (float) $enrollment->check_in_lat : null,
            $enrollment->check_in_lng !== null ? (float) $enrollment->check_in_lng : null,
            $enrollment->checked_in_at && ! $enrollment->is_late_report
                ? Carbon::parse($enrollment->checked_in_at, 'UTC')
                : null,
        );

        $updates['attendance_status'] = 'approved';
        $updates['status'] = 'completed';
        $updates['claim_date'] = $effectiveDate;
        $updates['attendance_synced_at'] = now();
        $updates['completed_at'] = $enrollment->completed_at ?? now();

        DB::table('training_enrollments')->where('id', $enrollmentId)->update($updates);

        return ['status' => 'approved', 'date' => $effectiveDate, 'employee_name' => $employee->full_name];
    }

    public function listForMobile(int $companyId, ?Employee $employee): Collection
    {
        $this->ensureSchema();

        $allTrainings = DB::table('trainings')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->get();

        $trainingIds = $allTrainings->pluck('id')->all();

        $countsByTraining = empty($trainingIds)
            ? collect()
            : DB::table('training_enrollments')
                ->whereIn('training_id', $trainingIds)
                ->selectRaw('training_id, COUNT(*) as total')
                ->groupBy('training_id')
                ->pluck('total', 'training_id');

        $enrolledByTrainingId = $employee
            ? DB::table('training_enrollments')
                ->where('employee_id', $employee->id)
                ->get()
                ->keyBy('training_id')
            : collect();

        return $allTrainings->map(function ($tr) use ($enrolledByTrainingId, $countsByTraining) {
            $enr = $enrolledByTrainingId[$tr->id] ?? null;

            return [
                'id' => (int) $tr->id,
                'title' => $tr->title,
                'description' => $tr->description ?? '',
                'type' => $tr->type ?? 'internal',
                'type_label' => self::TRAINING_TYPES[$tr->type ?? 'internal'] ?? ucfirst((string) ($tr->type ?? 'internal')),
                'trainer_name' => $tr->provider ?? null,
                'location' => $tr->location ?? 'Online',
                'thumbnail_url' => $this->resolveMobileCertificateUrl($tr->thumbnail_url ?? null),
                'start_date' => $tr->start_date,
                'end_date' => $tr->end_date,
                'start_time' => $tr->start_time ? substr((string) $tr->start_time, 0, 5) : null,
                'end_time' => $tr->end_time ? substr((string) $tr->end_time, 0, 5) : null,
                'max_participants' => $tr->max_participants !== null ? (int) $tr->max_participants : null,
                'enrolled_count' => (int) ($countsByTraining[$tr->id] ?? 0),
                'auto_record_attendance' => (bool) ($tr->auto_record_attendance ?? true),
                'require_attendance_proof' => (bool) ($tr->require_attendance_proof ?? true),
                'is_registered' => $enr !== null,
                'enrollment_status' => $enr->status ?? null,
                'attendance_status' => $enr->attendance_status ?? 'none',
                'claim_date' => $enr->claim_date ?? null,
                'is_late_report' => (bool) ($enr->is_late_report ?? false),
                'attendance_synced_at' => $enr->attendance_synced_at ?? null,
                'attendance_note' => $enr->attendance_note ?? null,
                'hr_note' => $enr->hr_note ?? null,
                'proof_photo_url' => $enr->proof_photo_url ?? null,
                'score' => $enr && $enr->score !== null ? (float) $enr->score : null,
                'certificate_url' => $enr ? $this->resolveMobileCertificateUrl($enr->certificate_url) : null,
            ];
        })->values();
    }

    public function checkInFromMobile(int $companyId, Employee $employee, int $trainingId, array $data): array
    {
        $this->ensureSchema();

        $training = DB::table('trainings')
            ->where('id', $trainingId)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $training) {
            throw ValidationException::withMessages(['training' => ['Program training tidak ditemukan.']]);
        }

        if (($training->require_attendance_proof ?? true) && empty($data['photo_url'])) {
            throw ValidationException::withMessages([
                'photo_url' => ['Foto selfie / bukti kehadiran wajib diambil untuk absen kegiatan ini.'],
            ]);
        }

        $tz = Branch::withoutGlobalScopes()->where('id', $employee->branch_id)->value('timezone') ?: 'Asia/Jakarta';
        $todayLocal = Carbon::now($tz)->toDateString();

        $existing = DB::table('training_enrollments')
            ->where('training_id', $trainingId)
            ->where('employee_id', $employee->id)
            ->first();

        $autoSync = (bool) ($training->auto_record_attendance ?? true);
        $nowUtc = now()->utc();

        $payload = [
            'status' => $autoSync ? 'completed' : ($existing->status ?? 'enrolled'),
            'attendance_status' => $autoSync ? 'approved' : 'pending_claim',
            'claim_date' => $todayLocal,
            'checked_in_at' => $nowUtc,
            'check_in_lat' => $data['lat'] ?? null,
            'check_in_lng' => $data['lng'] ?? null,
            'proof_photo_url' => $data['photo_url'] ?? ($existing->proof_photo_url ?? null),
            'attendance_note' => $data['note'] ?? null,
            'is_late_report' => false,
            'updated_at' => now(),
        ];

        if ($autoSync) {
            $this->syncAttendanceRecord(
                $training,
                $employee,
                $todayLocal,
                $payload['proof_photo_url'],
                isset($data['lat']) ? (float) $data['lat'] : null,
                isset($data['lng']) ? (float) $data['lng'] : null,
                $nowUtc,
            );
            $payload['attendance_synced_at'] = now();
            $payload['completed_at'] = $existing->completed_at ?? now();
        }

        if ($existing) {
            DB::table('training_enrollments')->where('id', $existing->id)->update($payload);
        } else {
            DB::table('training_enrollments')->insert(array_merge($payload, [
                'training_id' => $trainingId,
                'employee_id' => $employee->id,
                'created_at' => now(),
            ]));
        }

        return [
            'synced' => $autoSync,
            'message' => $autoSync
                ? "Absen kegiatan {$training->title} berhasil & otomatis tercatat pada absensi harian ({$todayLocal})."
                : "Absen kegiatan {$training->title} terkirim dan menunggu verifikasi HR.",
        ];
    }

    public function submitLateClaimFromMobile(int $companyId, Employee $employee, int $trainingId, array $data): array
    {
        $this->ensureSchema();

        $training = DB::table('trainings')
            ->where('id', $trainingId)
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->first();

        if (! $training) {
            throw ValidationException::withMessages(['training' => ['Program training tidak ditemukan.']]);
        }

        $claimDate = (string) ($data['claim_date'] ?? $training->start_date);
        if ($claimDate < $training->start_date || $claimDate > $training->end_date) {
            throw ValidationException::withMessages([
                'claim_date' => ["Tanggal hadir harus berada dalam rentang kegiatan ({$training->start_date} s/d {$training->end_date})."],
            ]);
        }

        if (($training->require_attendance_proof ?? true) && empty($data['photo_url'])) {
            throw ValidationException::withMessages([
                'photo_url' => ['Upload bukti kehadiran (foto di lokasi / sertifikat / daftar hadir) wajib dilampirkan.'],
            ]);
        }

        $existing = DB::table('training_enrollments')
            ->where('training_id', $trainingId)
            ->where('employee_id', $employee->id)
            ->first();

        $payload = [
            'status' => $existing->status ?? 'enrolled',
            'attendance_status' => 'pending_claim',
            'claim_date' => $claimDate,
            'checked_in_at' => now(),
            'proof_photo_url' => $data['photo_url'] ?? ($existing->proof_photo_url ?? null),
            'attendance_note' => $data['note'] ?? null,
            'is_late_report' => true,
            'hr_note' => null,
            'reviewed_by' => null,
            'reviewed_at' => null,
            'updated_at' => now(),
        ];

        if ($existing) {
            DB::table('training_enrollments')->where('id', $existing->id)->update($payload);
        } else {
            DB::table('training_enrollments')->insert(array_merge($payload, [
                'training_id' => $trainingId,
                'employee_id' => $employee->id,
                'created_at' => now(),
            ]));
        }

        return [
            'message' => "Laporan hadir susulan untuk {$training->title} ({$claimDate}) terkirim ke HR. Setelah disetujui, absensi harian otomatis tersinkron.",
        ];
    }

    private function resolveDefaultClaimDate(object $training, string $tz): string
    {
        $today = Carbon::now($tz)->toDateString();
        if ($today >= $training->start_date && $today <= $training->end_date) {
            return $today;
        }

        return (string) $training->start_date;
    }

    private function resolveHrPreviewUrl(?string $raw): ?string
    {
        if (! $raw) {
            return null;
        }
        $trimmed = trim($raw);
        if (str_starts_with($trimmed, 'http://') || str_starts_with($trimmed, 'https://') || str_starts_with($trimmed, '/storage/')) {
            return $trimmed;
        }

        return '/storage/' . ltrim($trimmed, '/');
    }

    private function resolveMobileCertificateUrl(?string $raw): ?string
    {
        if (! $raw) {
            return null;
        }
        $trimmed = trim($raw);
        if (str_starts_with($trimmed, 'http://') || str_starts_with($trimmed, 'https://')) {
            return $trimmed;
        }

        return '/api/v1/mobile/media/attachments?path=' . rawurlencode(ltrim(preg_replace('#^/?storage/#', '', $trimmed), '/'));
    }
}
