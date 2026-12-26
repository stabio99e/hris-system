<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('job_applications')) {
            Schema::table('job_applications', function (Blueprint $table) {
                if (! Schema::hasColumn('job_applications', 'onboarding_token')) {
                    $table->string('onboarding_token', 80)->nullable()->unique()->after('stage');
                }
                if (! Schema::hasColumn('job_applications', 'onboarding_data')) {
                    $table->json('onboarding_data')->nullable()->after('onboarding_token');
                }
                if (! Schema::hasColumn('job_applications', 'onboarding_submitted_at')) {
                    $table->timestamp('onboarding_submitted_at')->nullable()->after('onboarding_data');
                }
                if (! Schema::hasColumn('job_applications', 'migrated_employee_id')) {
                    $table->unsignedBigInteger('migrated_employee_id')->nullable()->after('onboarding_submitted_at');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('job_applications')) {
            Schema::table('job_applications', function (Blueprint $table) {
                foreach (['migrated_employee_id', 'onboarding_submitted_at', 'onboarding_data', 'onboarding_token'] as $col) {
                    if (Schema::hasColumn('job_applications', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
