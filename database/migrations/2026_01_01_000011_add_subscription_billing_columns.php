<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            $table->string('billing_type')->default('per_employee')->after('subscription_plan');
            $table->unsignedInteger('max_employees')->nullable()->after('billing_type');
            $table->timestamp('subscription_starts_at')->nullable()->after('trial_ends_at');
            $table->timestamp('subscription_ends_at')->nullable()->after('subscription_starts_at');
        });

        Schema::table('registration_orders', function (Blueprint $table) {
            $table->string('billing_type')->default('per_employee')->after('subscription_plan');
            $table->unsignedInteger('employee_count')->default(10)->after('billing_type');
        });
    }

    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            $table->dropColumn(['billing_type', 'max_employees', 'subscription_starts_at', 'subscription_ends_at']);
        });

        Schema::table('registration_orders', function (Blueprint $table) {
            $table->dropColumn(['billing_type', 'employee_count']);
        });
    }
};
