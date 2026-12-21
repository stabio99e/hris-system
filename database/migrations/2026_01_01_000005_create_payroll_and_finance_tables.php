<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('salary_components', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('code', 50);
            $table->string('type'); // earning, deduction, benefit
            $table->string('calculation_type')->default('fixed'); // fixed, per_attendance_day, percentage
            $table->boolean('is_taxable')->default(true);
            $table->boolean('is_bpjs_base')->default(false);
            $table->timestamps();

            $table->unique(['company_id', 'code']);
        });

        Schema::create('payroll_configs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained()->cascadeOnDelete();
            $table->decimal('jkk_risk_rate', 5, 4)->default(0.0024); // 0.24% - 1.74%
            $table->decimal('bpjs_kes_max_wage', 15, 2)->default(12000000);
            $table->decimal('bpjs_jp_max_wage', 15, 2)->default(10042300);
            $table->string('pph21_method')->default('ter_gross'); // ter_gross, ter_gross_up, net
            $table->decimal('default_meal_allowance', 12, 2)->default(0);
            $table->boolean('meal_based_on_attendance')->default(true);
            $table->timestamps();

            $table->index(['company_id', 'branch_id']);
        });

        Schema::create('pph21_ter_rates', function (Blueprint $table) {
            $table->id();
            $table->string('category', 2); // A, B, C
            $table->decimal('min_income', 15, 2);
            $table->decimal('max_income', 15, 2)->nullable(); // null = unlimited
            $table->decimal('rate_percentage', 6, 4); // e.g. 0.0500 for 5%
            $table->timestamps();

            $table->index(['category', 'min_income', 'max_income']);
        });

        Schema::create('employee_salaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
            $table->foreignId('salary_component_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 15, 2);
            $table->date('effective_date');
            $table->timestamps();

            $table->index(['company_id', 'employee_id']);
        });

        Schema::create('payroll_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedTinyInteger('period_month');
            $table->unsignedSmallInteger('period_year');
            $table->date('cutoff_start');
            $table->date('cutoff_end');
            $table->boolean('is_december_recalc')->default(false);
            $table->decimal('total_gross', 18, 2)->default(0);
            $table->decimal('total_deductions', 18, 2)->default(0);
            $table->decimal('total_net', 18, 2)->default(0);
            $table->string('status')->default('draft'); // draft, pending_finance, verified, paid, cancelled
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'period_year', 'period_month']);
            $table->index(['company_id', 'status']);
        });

        Schema::create('payslips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('payroll_run_id')->constrained()->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('attendance_days')->default(0);
            $table->decimal('meal_allowance_amount', 15, 2)->default(0);
            $table->decimal('basic_salary', 15, 2)->default(0);
            $table->decimal('total_earnings', 15, 2)->default(0);
            $table->decimal('total_deductions', 15, 2)->default(0);
            $table->string('ptkp_status', 10)->default('TK/0');
            $table->string('ter_category', 2)->nullable();
            $table->decimal('ter_rate', 6, 4)->default(0);
            $table->decimal('gross_taxable_income', 15, 2)->default(0);
            $table->decimal('pph21_amount', 15, 2)->default(0);
            $table->decimal('bpjs_kes_company', 15, 2)->default(0);
            $table->decimal('bpjs_kes_employee', 15, 2)->default(0);
            $table->decimal('bpjs_jht_company', 15, 2)->default(0);
            $table->decimal('bpjs_jht_employee', 15, 2)->default(0);
            $table->decimal('bpjs_jkk_company', 15, 2)->default(0);
            $table->decimal('bpjs_jkm_company', 15, 2)->default(0);
            $table->decimal('bpjs_jp_company', 15, 2)->default(0);
            $table->decimal('bpjs_jp_employee', 15, 2)->default(0);
            $table->decimal('net_salary', 15, 2)->default(0);
            $table->string('payment_status')->default('unpaid'); // unpaid, processing, paid, failed
            $table->timestamp('paid_at')->nullable();
            $table->string('pdf_url')->nullable();
            $table->timestamps();

            $table->unique(['payroll_run_id', 'employee_id']);
            $table->index(['company_id', 'employee_id']);
        });

        Schema::create('payslip_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payslip_id')->constrained()->cascadeOnDelete();
            $table->foreignId('salary_component_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('type'); // earning, deduction, benefit
            $table->decimal('amount', 15, 2);
            $table->timestamps();

            $table->index('payslip_id');
        });

        Schema::create('payment_batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('payroll_run_id')->nullable()->constrained()->nullOnDelete();
            $table->string('reference_number')->unique();
            $table->string('payment_method'); // bank_transfer, virtual_account, disbursement_api
            $table->decimal('total_amount', 18, 2);
            $table->string('status')->default('pending'); // pending, processing, completed, failed
            $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_batches');
        Schema::dropIfExists('payslip_items');
        Schema::dropIfExists('payslips');
        Schema::dropIfExists('payroll_runs');
        Schema::dropIfExists('employee_salaries');
        Schema::dropIfExists('pph21_ter_rates');
        Schema::dropIfExists('payroll_configs');
        Schema::dropIfExists('salary_components');
    }
};
