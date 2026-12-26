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
                if (! Schema::hasColumn('job_applications', 'onboarding_revision_note')) {
                    $table->text('onboarding_revision_note')->nullable()->after('onboarding_submitted_at');
                }
                if (! Schema::hasColumn('job_applications', 'onboarding_revision_requested_at')) {
                    $table->timestamp('onboarding_revision_requested_at')->nullable()->after('onboarding_revision_note');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('job_applications')) {
            Schema::table('job_applications', function (Blueprint $table) {
                foreach (['onboarding_revision_requested_at', 'onboarding_revision_note'] as $col) {
                    if (Schema::hasColumn('job_applications', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
