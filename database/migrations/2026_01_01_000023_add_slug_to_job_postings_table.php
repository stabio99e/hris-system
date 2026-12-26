<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('job_postings') && ! Schema::hasColumn('job_postings', 'slug')) {
            Schema::table('job_postings', function (Blueprint $table) {
                $table->string('slug', 255)->nullable()->after('title');
                $table->index(['company_id', 'slug']);
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('job_postings') && Schema::hasColumn('job_postings', 'slug')) {
            Schema::table('job_postings', function (Blueprint $table) {
                $table->dropIndex(['company_id', 'slug']);
                $table->dropColumn('slug');
            });
        }
    }
};
