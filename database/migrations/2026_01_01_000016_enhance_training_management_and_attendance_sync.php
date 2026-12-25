<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('trainings')) {
            Schema::table('trainings', function (Blueprint $table) {
                if (! Schema::hasColumn('trainings', 'start_time')) {
                    $table->time('start_time')->nullable()->after('end_date');
                }
                if (! Schema::hasColumn('trainings', 'end_time')) {
                    $table->time('end_time')->nullable()->after('start_time');
                }
                if (! Schema::hasColumn('trainings', 'location')) {
                    // location already exists; add thumbnail_url right after it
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
    }

    public function down(): void
    {
        if (Schema::hasTable('trainings')) {
            Schema::table('trainings', function (Blueprint $table) {
                $drops = array_filter(
                    ['start_time', 'end_time', 'thumbnail_url', 'auto_record_attendance', 'require_attendance_proof', 'deleted_at'],
                    fn ($col) => Schema::hasColumn('trainings', $col)
                );
                if (! empty($drops)) {
                    $table->dropColumn($drops);
                }
            });
        }

        if (Schema::hasTable('training_enrollments')) {
            Schema::table('training_enrollments', function (Blueprint $table) {
                $drops = array_filter(
                    [
                        'attendance_status', 'claim_date', 'checked_in_at', 'check_in_lat',
                        'check_in_lng', 'proof_photo_url', 'attendance_note', 'is_late_report',
                        'attendance_synced_at', 'hr_note', 'reviewed_by', 'reviewed_at',
                    ],
                    fn ($col) => Schema::hasColumn('training_enrollments', $col)
                );
                if (! empty($drops)) {
                    $table->dropColumn($drops);
                }
            });
        }
    }
};
