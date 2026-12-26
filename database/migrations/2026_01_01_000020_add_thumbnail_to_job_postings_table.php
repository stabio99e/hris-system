<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('job_postings') && ! Schema::hasColumn('job_postings', 'thumbnail_url')) {
            Schema::table('job_postings', function (Blueprint $table) {
                $table->string('thumbnail_url', 500)->nullable()->after('title');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('job_postings') && Schema::hasColumn('job_postings', 'thumbnail_url')) {
            Schema::table('job_postings', function (Blueprint $table) {
                $table->dropColumn('thumbnail_url');
            });
        }
    }
};
