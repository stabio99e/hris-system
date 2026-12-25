<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('document_categories')) {
            Schema::create('document_categories', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_id')->constrained()->cascadeOnDelete();
                $table->string('name');
                $table->string('code', 40);
                $table->string('description', 500)->nullable();
                $table->boolean('allow_employee_request')->default(false);
                $table->boolean('requires_note')->default(true);
                $table->boolean('is_active')->default(true);
                $table->softDeletes();
                $table->timestamps();

                $table->index(['company_id', 'is_active']);
            });
        }

        if (! Schema::hasTable('document_requests')) {
            Schema::create('document_requests', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_id')->constrained()->cascadeOnDelete();
                $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete();
                $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
                $table->foreignId('category_id')->nullable()->constrained('document_categories')->nullOnDelete();
                $table->string('request_number', 40)->unique();
                $table->string('title');
                $table->text('purpose')->nullable();
                $table->string('status', 30)->default('pending'); // pending, processing, completed, rejected
                $table->foreignId('document_id')->nullable()->constrained('documents')->nullOnDelete();
                $table->text('hr_notes')->nullable();
                $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('processed_at')->nullable();
                $table->timestamps();

                $table->index(['company_id', 'status', 'created_at']);
                $table->index(['employee_id', 'status']);
            });
        }

        if (Schema::hasTable('documents')) {
            Schema::table('documents', function (Blueprint $table) {
                if (! Schema::hasColumn('documents', 'description')) {
                    $table->text('description')->nullable()->after('title');
                }
                if (! Schema::hasColumn('documents', 'deleted_at')) {
                    $table->softDeletes();
                }
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('document_requests');
        Schema::dropIfExists('document_categories');

        if (Schema::hasTable('documents')) {
            Schema::table('documents', function (Blueprint $table) {
                if (Schema::hasColumn('documents', 'deleted_at')) {
                    $table->dropSoftDeletes();
                }
                if (Schema::hasColumn('documents', 'description')) {
                    $table->dropColumn('description');
                }
            });
        }
    }
};
