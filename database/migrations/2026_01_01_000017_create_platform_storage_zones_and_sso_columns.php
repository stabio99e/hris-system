<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (! Schema::hasColumn('users', 'uuid')) {
                    $table->char('uuid', 36)->nullable()->unique()->after('id');
                }
                if (! Schema::hasColumn('users', 'is_platform_admin')) {
                    $table->boolean('is_platform_admin')->default(false)->after('password');
                }
            });
        }

        if (Schema::hasTable('companies')) {
            Schema::table('companies', function (Blueprint $table) {
                if (! Schema::hasColumn('companies', 'uuid')) {
                    $table->char('uuid', 36)->nullable()->unique()->after('id');
                }
                if (! Schema::hasColumn('companies', 'pinned_storage_zone_id')) {
                    $table->unsignedBigInteger('pinned_storage_zone_id')->nullable()->after('slug');
                }
            });
        }

        if (! Schema::hasTable('storage_zones')) {
            Schema::create('storage_zones', function (Blueprint $table) {
                $table->id();
                $table->string('code', 60)->unique();
                $table->string('name', 150);
                $table->string('driver', 30)->default('local_private'); // local_private, s3
                $table->string('role', 20)->default('primary'); // primary, failover, backup
                $table->boolean('is_active')->default(true);
                $table->unsignedInteger('priority')->default(10);
                $table->unsignedTinyInteger('auto_offload_threshold_percent')->default(80);
                $table->unsignedInteger('max_quota_gb')->nullable();
                $table->unsignedBigInteger('used_bytes')->default(0);
                $table->string('endpoint', 255)->nullable();
                $table->string('region', 80)->nullable();
                $table->string('bucket', 150)->nullable();
                $table->string('cdn_base_url', 255)->nullable();
                $table->text('access_key_encrypted')->nullable();
                $table->text('secret_key_encrypted')->nullable();
                $table->string('health_status', 20)->default('healthy'); // healthy, degraded, offline
                $table->timestamp('last_checked_at')->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('stored_files')) {
            Schema::create('stored_files', function (Blueprint $table) {
                $table->id();
                $table->char('uuid', 36)->unique();
                $table->foreignId('company_id')->nullable()->constrained()->nullOnDelete();
                $table->unsignedBigInteger('branch_id')->nullable();
                $table->unsignedBigInteger('uploaded_by')->nullable();
                $table->string('module', 60)->default('general');
                $table->unsignedBigInteger('primary_zone_id');
                $table->unsignedBigInteger('backup_zone_id')->nullable();
                $table->string('object_key', 500);
                $table->string('original_name', 255)->nullable();
                $table->string('mime_type', 120)->nullable();
                $table->unsignedBigInteger('size_bytes')->default(0);
                $table->char('sha256_hash', 64)->nullable();
                $table->string('visibility', 20)->default('private');
                $table->string('backup_status', 20)->default('pending'); // pending, synced, failed
                $table->timestamp('backed_up_at')->nullable();
                $table->softDeletes();
                $table->timestamps();

                $table->index(['company_id', 'module']);
                $table->index(['primary_zone_id', 'backup_status']);
            });
        }

        if (! Schema::hasTable('platform_backup_logs')) {
            Schema::create('platform_backup_logs', function (Blueprint $table) {
                $table->id();
                $table->string('type', 40); // zone_migration, file_replication, database
                $table->unsignedBigInteger('source_zone_id')->nullable();
                $table->unsignedBigInteger('target_zone_id')->nullable();
                $table->string('status', 20)->default('completed'); // running, completed, failed
                $table->unsignedInteger('files_processed')->default(0);
                $table->unsignedBigInteger('bytes_transferred')->default(0);
                $table->text('summary')->nullable();
                $table->text('error_message')->nullable();
                $table->unsignedBigInteger('triggered_by')->nullable();
                $table->timestamp('started_at')->nullable();
                $table->timestamp('finished_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_backup_logs');
        Schema::dropIfExists('stored_files');
        Schema::dropIfExists('storage_zones');
    }
};
