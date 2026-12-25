<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('payslips')) {
            Schema::table('payslips', function (Blueprint $table) {
                if (! Schema::hasColumn('payslips', 'overtime_minutes')) {
                    $table->unsignedInteger('overtime_minutes')->default(0)->after('attendance_days');
                }
                if (! Schema::hasColumn('payslips', 'overtime_amount')) {
                    $table->decimal('overtime_amount', 15, 2)->default(0)->after('overtime_minutes');
                }
                if (! Schema::hasColumn('payslips', 'bonus_amount')) {
                    $table->decimal('bonus_amount', 15, 2)->default(0)->after('overtime_amount');
                }
                if (! Schema::hasColumn('payslips', 'bonus_label')) {
                    $table->string('bonus_label', 120)->nullable()->after('bonus_amount');
                }
            });
        }

        if (! Schema::hasTable('severance_payouts')) {
            Schema::create('severance_payouts', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_id')->constrained()->cascadeOnDelete();
                $table->unsignedBigInteger('branch_id')->nullable();
                $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
                $table->date('termination_date');
                $table->string('reason', 40)->default('phk_efisiensi');
                $table->decimal('years_of_service', 5, 2)->default(0);
                $table->decimal('base_salary', 15, 2)->default(0);
                $table->decimal('uang_pesangon', 15, 2)->default(0);
                $table->decimal('uang_penghargaan', 15, 2)->default(0);
                $table->decimal('uang_penggantian_hak', 15, 2)->default(0);
                $table->decimal('gross_severance', 15, 2)->default(0);
                $table->decimal('pph21_final_amount', 15, 2)->default(0);
                $table->decimal('net_severance', 15, 2)->default(0);
                $table->string('status', 20)->default('approved');
                $table->text('notes')->nullable();
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();

                $table->index(['company_id', 'termination_date']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('severance_payouts');
    }
};
