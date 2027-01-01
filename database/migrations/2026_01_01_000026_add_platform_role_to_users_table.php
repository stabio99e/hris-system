<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'platform_role')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('platform_role', 30)->nullable()->after('is_platform_admin');
            });

            DB::table('users')
                ->where('is_platform_admin', true)
                ->whereNull('platform_role')
                ->update(['platform_role' => 'super_admin']);
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('users', 'platform_role')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('platform_role');
            });
        }
    }
};
