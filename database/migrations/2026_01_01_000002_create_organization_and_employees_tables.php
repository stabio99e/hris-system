<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('departments')->nullOnDelete();
            $table->string('name');
            $table->string('code', 50)->nullable();
            $table->unsignedBigInteger('head_employee_id')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'branch_id']);
            $table->index('parent_id');
        });

        Schema::create('job_levels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->unsignedInteger('rank_order')->default(1);
            $table->timestamps();

            $table->index(['company_id', 'rank_order']);
        });

        Schema::create('positions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('job_level_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('code', 50)->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'department_id']);
        });

        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('position_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('manager_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->string('employee_code', 50);
            $table->string('full_name');
            $table->string('email')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('nik_ktp', 30)->nullable();
            $table->string('npwp', 30)->nullable();
            $table->string('ptkp_status', 10)->default('TK/0'); // TK/0, K/0, K/1, K/2, K/3
            $table->string('bpjs_kes_number', 30)->nullable();
            $table->string('bpjs_tk_number', 30)->nullable();
            $table->boolean('is_bpjs_kes_active')->default(true);
            $table->boolean('is_bpjs_tk_active')->default(true);
            $table->string('gender', 15)->nullable();
            $table->date('birth_date')->nullable();
            $table->string('marital_status', 20)->nullable();
            $table->text('address')->nullable();
            $table->string('employment_status')->default('probation'); // probation, permanent, contract, internship, resigned
            $table->date('join_date')->nullable();
            $table->date('resign_date')->nullable();
            $table->string('bank_name')->nullable();
            $table->string('bank_account_number', 50)->nullable();
            $table->string('bank_account_holder')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['company_id', 'employee_code']);
            $table->index(['company_id', 'branch_id', 'employment_status']);
            $table->index(['company_id', 'department_id']);
            $table->index(['company_id', 'manager_id']);
            $table->index('user_id');
        });

        Schema::create('employee_emergency_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('relationship');
            $table->string('phone', 30);
            $table->text('address')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'employee_id']);
        });

        Schema::create('employee_contracts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
            $table->string('contract_number');
            $table->string('type'); // PKWT, PKWTT, Internship
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->string('document_url')->nullable();
            $table->string('status')->default('active'); // active, expired, terminated
            $table->timestamps();

            $table->index(['company_id', 'employee_id', 'status']);
        });

        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('employee_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('category'); // contract, policy, certificate, id_card, other
            $table->string('title');
            $table->string('file_url');
            $table->unsignedBigInteger('file_size')->default(0);
            $table->boolean('is_company_wide')->default(false);
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['company_id', 'employee_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
        Schema::dropIfExists('employee_contracts');
        Schema::dropIfExists('employee_emergency_contacts');
        Schema::dropIfExists('employees');
        Schema::dropIfExists('positions');
        Schema::dropIfExists('job_levels');
        Schema::dropIfExists('departments');
    }
};
