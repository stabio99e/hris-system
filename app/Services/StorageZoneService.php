<?php

namespace App\Services;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StorageZoneService
{
    private static bool $schemaChecked = false;

    public function ensureSchema(): void
    {
        if (self::$schemaChecked) {
            return;
        }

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
                $table->string('driver', 30)->default('local_private');
                $table->string('role', 20)->default('primary');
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
                $table->string('health_status', 20)->default('healthy');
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
                $table->string('backup_status', 20)->default('pending');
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
                $table->string('type', 40);
                $table->unsignedBigInteger('source_zone_id')->nullable();
                $table->unsignedBigInteger('target_zone_id')->nullable();
                $table->string('status', 20)->default('completed');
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

        // Seed default Local Private Server zone bila tabel masih kosong
        if (DB::table('storage_zones')->count() === 0) {
            DB::table('storage_zones')->insert([
                'code' => 'local-server',
                'name' => 'Local Private Server (Default)',
                'driver' => 'local_private',
                'role' => 'primary',
                'is_active' => true,
                'priority' => 10,
                'auto_offload_threshold_percent' => 80,
                'max_quota_gb' => null,
                'used_bytes' => 0,
                'cdn_base_url' => config('platform.cdn_base_url') ?: null,
                'health_status' => 'healthy',
                'last_checked_at' => now(),
                'notes' => 'Penyimpanan privat bawaan di disk server (storage/app/private). Tambahkan zona Object Storage (R2/S3/MinIO) saat kapasitas mulai penuh.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Backfill SSO UUID untuk users & companies yang belum punya uuid
        if (Schema::hasTable('users') && Schema::hasColumn('users', 'uuid')) {
            DB::table('users')->whereNull('uuid')->select('id')->chunkById(200, function ($rows) {
                foreach ($rows as $row) {
                    DB::table('users')->where('id', $row->id)->update(['uuid' => (string) Str::uuid()]);
                }
            });
        }

        if (Schema::hasTable('companies') && Schema::hasColumn('companies', 'uuid')) {
            DB::table('companies')->whereNull('uuid')->select('id')->chunkById(200, function ($rows) {
                foreach ($rows as $row) {
                    DB::table('companies')->where('id', $row->id)->update(['uuid' => (string) Str::uuid()]);
                }
            });
        }

        self::$schemaChecked = true;
    }

    public function isS3DriverInstalled(): bool
    {
        return class_exists(\League\Flysystem\AwsS3V3\AwsS3V3Adapter::class);
    }

    public function buildDisk(object $zone): \Illuminate\Contracts\Filesystem\Filesystem
    {
        if ($zone->driver === 'local_private') {
            $root = storage_path('app/private');
            if (! is_dir($root)) {
                @mkdir($root, 0755, true);
            }

            return Storage::build([
                'driver' => 'local',
                'root' => $root,
                'visibility' => 'private',
                'throw' => true,
            ]);
        }

        if ($zone->driver === 's3') {
            if (! $this->isS3DriverInstalled()) {
                throw new \RuntimeException('Driver S3 belum terpasang di server. Jalankan: composer require league/flysystem-aws-s3-v3');
            }

            $key = $zone->access_key_encrypted ? Crypt::decryptString($zone->access_key_encrypted) : '';
            $secret = $zone->secret_key_encrypted ? Crypt::decryptString($zone->secret_key_encrypted) : '';

            return Storage::build([
                'driver' => 's3',
                'key' => $key,
                'secret' => $secret,
                'region' => $zone->region ?: 'auto',
                'bucket' => (string) $zone->bucket,
                'endpoint' => $zone->endpoint ?: null,
                'use_path_style_endpoint' => ! empty($zone->endpoint),
                'visibility' => 'private',
                'throw' => true,
            ]);
        }

        throw new \RuntimeException("Driver storage tidak dikenal: {$zone->driver}");
    }

    public function getLocalDiskMetrics(): array
    {
        $root = storage_path('app/private');
        if (! is_dir($root)) {
            @mkdir($root, 0755, true);
        }

        $total = @disk_total_space($root) ?: 0;
        $free = @disk_free_space($root) ?: 0;
        $used = max(0, $total - $free);
        $percent = $total > 0 ? round(($used / $total) * 100, 1) : 0.0;

        return [
            'path' => $root,
            'total_bytes' => (int) $total,
            'used_bytes' => (int) $used,
            'free_bytes' => (int) $free,
            'usage_percent' => $percent,
        ];
    }

    public function computeZoneUsagePercent(object $zone): float
    {
        if (! empty($zone->max_quota_gb) && (int) $zone->max_quota_gb > 0) {
            $maxBytes = (int) $zone->max_quota_gb * 1024 * 1024 * 1024;
            return $maxBytes > 0 ? round(((int) $zone->used_bytes / $maxBytes) * 100, 1) : 0.0;
        }

        if ($zone->driver === 'local_private') {
            return $this->getLocalDiskMetrics()['usage_percent'];
        }

        return 0.0;
    }

    /**
     * Memilih storage zone secara otomatis (tenant tidak perlu memilih manual).
     */
    public function resolveTargetZone(?int $companyId = null): object
    {
        $this->ensureSchema();

        // 1. Cek jika perusahaan Enterprise di-pin ke zona khusus
        if ($companyId) {
            $pinnedId = DB::table('companies')->where('id', $companyId)->value('pinned_storage_zone_id');
            if ($pinnedId) {
                $pinned = DB::table('storage_zones')
                    ->where('id', $pinnedId)
                    ->where('is_active', true)
                    ->where('health_status', '!=', 'offline')
                    ->first();
                if ($pinned) {
                    return $pinned;
                }
            }
        }

        // 2. Pilih zona primary aktif dengan prioritas tertinggi yang belum melewati threshold penuh
        $primaries = DB::table('storage_zones')
            ->where('role', 'primary')
            ->where('is_active', true)
            ->where('health_status', '!=', 'offline')
            ->orderBy('priority')
            ->orderBy('id')
            ->get();

        foreach ($primaries as $zone) {
            $threshold = (int) ($zone->auto_offload_threshold_percent ?: 80);
            if ($this->computeZoneUsagePercent($zone) < $threshold) {
                return $zone;
            }
        }

        // 3. Jika semua primary penuh/melewati threshold, alihkan otomatis ke zona failover
        $failover = DB::table('storage_zones')
            ->where('role', 'failover')
            ->where('is_active', true)
            ->where('health_status', '!=', 'offline')
            ->orderBy('priority')
            ->orderBy('id')
            ->first();

        if ($failover) {
            return $failover;
        }

        // 4. Fallback terakhir: primary pertama atau zona aktif pertama
        return $primaries->first()
            ?: DB::table('storage_zones')->where('is_active', true)->orderBy('priority')->first()
            ?: DB::table('storage_zones')->orderBy('id')->first();
    }

    /**
     * Simpan berkas sensitif ke zona privat yang dipilih otomatis.
     */
    public function storePrivateFile(UploadedFile $file, array $meta = []): array
    {
        $contents = (string) file_get_contents($file->getRealPath());
        $originalName = $file->getClientOriginalName() ?: ('file.' . ($file->extension() ?: 'bin'));
        $mimeType = $file->getClientMimeType() ?: 'application/octet-stream';

        return $this->storePrivateBytes($contents, $originalName, $mimeType, $meta);
    }

    /**
     * Simpan raw bytes (mis. hasil decode base64 dari Mobile) ke zona privat.
     */
    public function storePrivateBytes(string $contents, string $originalName, string $mimeType = 'application/octet-stream', array $meta = []): array
    {
        $this->ensureSchema();

        $companyId = isset($meta['company_id']) ? (int) $meta['company_id'] : null;
        $branchId = isset($meta['branch_id']) ? (int) $meta['branch_id'] : null;
        $uploadedBy = isset($meta['uploaded_by']) ? (int) $meta['uploaded_by'] : null;
        $module = preg_replace('/[^a-z0-9_\-]/i', '_', (string) ($meta['module'] ?? 'general')) ?: 'general';

        $zone = $this->resolveTargetZone($companyId);
        $disk = $this->buildDisk($zone);

        $uuid = (string) Str::uuid();
        $ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION) ?: 'bin');
        $tenantSegment = $companyId ? (string) $companyId : 'platform';
        $objectKey = sprintf(
            'tenants/%s/%s/%s/%s/%s.%s',
            $tenantSegment,
            $module,
            now()->format('Y'),
            now()->format('m'),
            $uuid,
            $ext
        );

        $sizeBytes = strlen($contents);
        $sha256 = hash('sha256', $contents);

        $disk->put($objectKey, $contents);

        $id = DB::table('stored_files')->insertGetId([
            'uuid' => $uuid,
            'company_id' => $companyId,
            'branch_id' => $branchId,
            'uploaded_by' => $uploadedBy,
            'module' => $module,
            'primary_zone_id' => $zone->id,
            'object_key' => $objectKey,
            'original_name' => basename($originalName),
            'mime_type' => $mimeType,
            'size_bytes' => $sizeBytes,
            'sha256_hash' => $sha256,
            'visibility' => 'private',
            'backup_status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('storage_zones')->where('id', $zone->id)->increment('used_bytes', $sizeBytes);

        return [
            'id' => $id,
            'uuid' => $uuid,
            'private_ref' => 'private://' . $uuid,
            'zone_code' => $zone->code,
            'object_key' => $objectKey,
            'size_bytes' => $sizeBytes,
            'signed_url' => $this->buildSignedMediaUrl($uuid, 120, $zone->cdn_base_url ?? null),
        ];
    }

    public function extractPrivateUuid(?string $value): ?string
    {
        $raw = trim((string) $value);
        if ($raw === '') {
            return null;
        }
        if (str_starts_with($raw, 'private://')) {
            return trim(substr($raw, 10)) ?: null;
        }
        if (preg_match('#/media/private/([0-9a-f\-]{36})#i', $raw, $m)) {
            return $m[1];
        }

        return null;
    }

    public function resolveMediaUrl(?string $value, int $ttlMinutes = 120): ?string
    {
        if ($value === null || trim($value) === '') {
            return $value;
        }

        $uuid = $this->extractPrivateUuid($value);
        if ($uuid !== null) {
            return $this->buildSignedMediaUrl($uuid, $ttlMinutes);
        }

        return $value;
    }

    public function buildSignedMediaUrl(string $uuid, int $ttlMinutes = 120, ?string $cdnBaseUrl = null): string
    {
        // Gunakan relative signature (absolute: false) agar valid saat diakses lewat https://cdn.tepathr.id
        $relativeSigned = URL::temporarySignedRoute(
            'media.private.show',
            now()->addMinutes($ttlMinutes),
            ['uuid' => $uuid],
            false
        );

        $cdn = rtrim((string) ($cdnBaseUrl ?: config('platform.cdn_base_url', '')), '/');
        if ($cdn === '') {
            // Fallback ke cdn_base_url zona primary di database jika .env belum diisi
            $zoneCdn = DB::table('storage_zones')->whereNotNull('cdn_base_url')->where('cdn_base_url', '!=', '')->orderBy('priority')->value('cdn_base_url');
            $cdn = rtrim((string) $zoneCdn, '/');
        }
        if ($cdn === '') {
            $cdn = rtrim((string) url('/'), '/');
        }

        return $cdn . '/' . ltrim($relativeSigned, '/');
    }

    public function streamPrivateFile(string $uuid): StreamedResponse
    {
        $this->ensureSchema();

        $record = DB::table('stored_files')
            ->where('uuid', $uuid)
            ->whereNull('deleted_at')
            ->first();

        if (! $record) {
            abort(404, 'Berkas privat tidak ditemukan.');
        }

        $zoneIds = array_values(array_filter([$record->primary_zone_id, $record->backup_zone_id]));
        $stream = null;

        foreach ($zoneIds as $zid) {
            $zone = DB::table('storage_zones')->where('id', $zid)->first();
            if (! $zone) {
                continue;
            }
            try {
                $disk = $this->buildDisk($zone);
                if ($disk->exists($record->object_key)) {
                    $stream = $disk->readStream($record->object_key);
                    break;
                }
            } catch (\Throwable $e) {
                continue;
            }
        }

        if (! is_resource($stream)) {
            abort(404, 'Objek berkas tidak tersedia pada storage zone aktif.');
        }

        $mime = $record->mime_type ?: 'application/octet-stream';
        $filename = addslashes((string) ($record->original_name ?: basename($record->object_key)));

        return response()->stream(function () use ($stream) {
            fpassthru($stream);
            if (is_resource($stream)) {
                fclose($stream);
            }
        }, 200, [
            'Content-Type' => $mime,
            'Content-Disposition' => 'inline; filename="' . $filename . '"',
            'X-Robots-Tag' => 'noindex, nofollow, noarchive',
            'Cache-Control' => 'private, no-store, max-age=0',
            'Access-Control-Allow-Origin' => '*',
        ]);
    }

    public function testZoneConnection(int $zoneId): array
    {
        $this->ensureSchema();

        $zone = DB::table('storage_zones')->where('id', $zoneId)->first();
        if (! $zone) {
            throw new \RuntimeException('Storage zone tidak ditemukan.');
        }

        $started = microtime(true);

        try {
            $disk = $this->buildDisk($zone);
            $probeKey = '.tepathr-healthcheck-' . Str::random(8);
            $disk->put($probeKey, 'ok:' . now()->toIso8601String());
            $disk->delete($probeKey);

            $latencyMs = (int) round((microtime(true) - $started) * 1000);
            $usage = $this->computeZoneUsagePercent($zone);
            $threshold = (int) ($zone->auto_offload_threshold_percent ?: 80);
            $status = $usage >= $threshold ? 'degraded' : 'healthy';

            DB::table('storage_zones')->where('id', $zoneId)->update([
                'health_status' => $status,
                'last_checked_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'ok' => true,
                'health_status' => $status,
                'latency_ms' => $latencyMs,
                'usage_percent' => $usage,
                'message' => $status === 'degraded'
                    ? "Koneksi berhasil ({$latencyMs} ms), namun kapasitas sudah {$usage}% (melewati ambang {$threshold}%)."
                    : "Koneksi zona {$zone->name} berhasil ({$latencyMs} ms).",
            ];
        } catch (\Throwable $e) {
            DB::table('storage_zones')->where('id', $zoneId)->update([
                'health_status' => 'offline',
                'last_checked_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'ok' => false,
                'health_status' => 'offline',
                'latency_ms' => (int) round((microtime(true) - $started) * 1000),
                'message' => 'Koneksi gagal: ' . $e->getMessage(),
            ];
        }
    }

    /**
     * Pindahkan berkas dari satu zona (mis. Local Server) ke zona tujuan (mis. Object Storage R2/S3/MinIO)
     * dengan verifikasi checksum SHA-256 tanpa merusak tautan file.
     */
    public function migrateZoneFiles(int $sourceZoneId, int $targetZoneId, ?int $triggeredBy = null, int $limit = 100): array
    {
        $this->ensureSchema();

        if ($sourceZoneId === $targetZoneId) {
            throw new \RuntimeException('Zona sumber dan zona tujuan tidak boleh sama.');
        }

        $sourceZone = DB::table('storage_zones')->where('id', $sourceZoneId)->first();
        $targetZone = DB::table('storage_zones')->where('id', $targetZoneId)->first();

        if (! $sourceZone || ! $targetZone) {
            throw new \RuntimeException('Zona sumber atau tujuan tidak ditemukan.');
        }

        $logId = DB::table('platform_backup_logs')->insertGetId([
            'type' => 'zone_migration',
            'source_zone_id' => $sourceZoneId,
            'target_zone_id' => $targetZoneId,
            'status' => 'running',
            'files_processed' => 0,
            'bytes_transferred' => 0,
            'triggered_by' => $triggeredBy,
            'started_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $processed = 0;
        $bytesTransferred = 0;

        try {
            $sourceDisk = $this->buildDisk($sourceZone);
            $targetDisk = $this->buildDisk($targetZone);

            $files = DB::table('stored_files')
                ->where('primary_zone_id', $sourceZoneId)
                ->whereNull('deleted_at')
                ->orderBy('id')
                ->limit($limit)
                ->get();

            foreach ($files as $file) {
                if (! $sourceDisk->exists($file->object_key)) {
                    continue;
                }

                $content = $sourceDisk->get($file->object_key);
                $computedHash = hash('sha256', $content);

                if ($file->sha256_hash && ! hash_equals($file->sha256_hash, $computedHash)) {
                    throw new \RuntimeException("Checksum tidak cocok untuk file {$file->uuid}.");
                }

                $targetDisk->put($file->object_key, $content);

                DB::table('stored_files')->where('id', $file->id)->update([
                    'primary_zone_id' => $targetZoneId,
                    'sha256_hash' => $computedHash,
                    'updated_at' => now(),
                ]);

                $sourceDisk->delete($file->object_key);

                $fileSize = (int) ($file->size_bytes ?: strlen($content));
                DB::table('storage_zones')->where('id', $targetZoneId)->increment('used_bytes', $fileSize);
                DB::table('storage_zones')
                    ->where('id', $sourceZoneId)
                    ->update(['used_bytes' => DB::raw('GREATEST(0, used_bytes - ' . $fileSize . ')')]);

                $processed++;
                $bytesTransferred += $fileSize;
            }

            $summary = $processed > 0
                ? "Berhasil memindahkan {$processed} berkas (" . $this->formatBytes($bytesTransferred) . ") dari {$sourceZone->name} ke {$targetZone->name}."
                : "Tidak ada berkas tersisa pada {$sourceZone->name} untuk dipindahkan.";

            DB::table('platform_backup_logs')->where('id', $logId)->update([
                'status' => 'completed',
                'files_processed' => $processed,
                'bytes_transferred' => $bytesTransferred,
                'summary' => $summary,
                'finished_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'ok' => true,
                'files_processed' => $processed,
                'bytes_transferred' => $bytesTransferred,
                'message' => $summary,
            ];
        } catch (\Throwable $e) {
            DB::table('platform_backup_logs')->where('id', $logId)->update([
                'status' => 'failed',
                'files_processed' => $processed,
                'bytes_transferred' => $bytesTransferred,
                'error_message' => $e->getMessage(),
                'finished_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'ok' => false,
                'files_processed' => $processed,
                'bytes_transferred' => $bytesTransferred,
                'message' => 'Migrasi gagal: ' . $e->getMessage(),
            ];
        }
    }

    /**
     * Replikasi berkas privat yang berstatus pending/failed ke zona Backup aktif.
     */
    public function syncPendingBackups(?int $triggeredBy = null, int $limit = 100): array
    {
        $this->ensureSchema();

        $backupZone = DB::table('storage_zones')
            ->where('role', 'backup')
            ->where('is_active', true)
            ->orderBy('priority')
            ->first();

        if (! $backupZone) {
            return [
                'ok' => false,
                'files_processed' => 0,
                'message' => 'Belum ada Storage Zone aktif dengan role Backup. Tambahkan zona Backup terlebih dahulu.',
            ];
        }

        $logId = DB::table('platform_backup_logs')->insertGetId([
            'type' => 'file_replication',
            'target_zone_id' => $backupZone->id,
            'status' => 'running',
            'files_processed' => 0,
            'bytes_transferred' => 0,
            'triggered_by' => $triggeredBy,
            'started_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $processed = 0;
        $bytes = 0;

        try {
            $targetDisk = $this->buildDisk($backupZone);
            $zonesById = DB::table('storage_zones')->get()->keyBy('id');

            $pending = DB::table('stored_files')
                ->whereIn('backup_status', ['pending', 'failed'])
                ->where('primary_zone_id', '!=', $backupZone->id)
                ->whereNull('deleted_at')
                ->orderBy('id')
                ->limit($limit)
                ->get();

            foreach ($pending as $file) {
                $srcZone = $zonesById->get($file->primary_zone_id);
                if (! $srcZone) {
                    continue;
                }
                $srcDisk = $this->buildDisk($srcZone);
                if (! $srcDisk->exists($file->object_key)) {
                    continue;
                }

                $content = $srcDisk->get($file->object_key);
                $targetDisk->put($file->object_key, $content);

                DB::table('stored_files')->where('id', $file->id)->update([
                    'backup_zone_id' => $backupZone->id,
                    'backup_status' => 'synced',
                    'backed_up_at' => now(),
                    'updated_at' => now(),
                ]);

                $fileSize = (int) ($file->size_bytes ?: strlen($content));
                DB::table('storage_zones')->where('id', $backupZone->id)->increment('used_bytes', $fileSize);
                $processed++;
                $bytes += $fileSize;
            }

            $summary = $processed > 0
                ? "Replikasi backup selesai: {$processed} berkas (" . $this->formatBytes($bytes) . ") disalin ke {$backupZone->name}."
                : "Semua berkas privat sudah tersinkronisasi ke zona backup {$backupZone->name}.";

            DB::table('platform_backup_logs')->where('id', $logId)->update([
                'status' => 'completed',
                'files_processed' => $processed,
                'bytes_transferred' => $bytes,
                'summary' => $summary,
                'finished_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'ok' => true,
                'files_processed' => $processed,
                'bytes_transferred' => $bytes,
                'message' => $summary,
            ];
        } catch (\Throwable $e) {
            DB::table('platform_backup_logs')->where('id', $logId)->update([
                'status' => 'failed',
                'files_processed' => $processed,
                'bytes_transferred' => $bytes,
                'error_message' => $e->getMessage(),
                'finished_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'ok' => false,
                'files_processed' => $processed,
                'message' => 'Backup gagal: ' . $e->getMessage(),
            ];
        }
    }

    public function getOpsDashboardData(): array
    {
        $this->ensureSchema();

        $localDisk = $this->getLocalDiskMetrics();

        $zonesRaw = DB::table('storage_zones')->orderBy('priority')->orderBy('id')->get();
        $fileCountsByZone = DB::table('stored_files')
            ->whereNull('deleted_at')
            ->selectRaw('primary_zone_id, COUNT(*) as total_files, COALESCE(SUM(size_bytes), 0) as total_bytes')
            ->groupBy('primary_zone_id')
            ->get()
            ->keyBy('primary_zone_id');

        $zones = $zonesRaw->map(function ($z) use ($fileCountsByZone) {
            $agg = $fileCountsByZone->get($z->id);
            $usagePercent = $this->computeZoneUsagePercent($z);

            return [
                'id' => (int) $z->id,
                'code' => $z->code,
                'name' => $z->name,
                'driver' => $z->driver,
                'role' => $z->role,
                'is_active' => (bool) $z->is_active,
                'priority' => (int) $z->priority,
                'auto_offload_threshold_percent' => (int) $z->auto_offload_threshold_percent,
                'max_quota_gb' => $z->max_quota_gb ? (int) $z->max_quota_gb : null,
                'used_bytes' => (int) $z->used_bytes,
                'used_formatted' => $this->formatBytes((int) $z->used_bytes),
                'usage_percent' => $usagePercent,
                'files_count' => (int) ($agg->total_files ?? 0),
                'endpoint' => $z->endpoint,
                'region' => $z->region,
                'bucket' => $z->bucket,
                'cdn_base_url' => $z->cdn_base_url,
                'has_credentials' => ! empty($z->access_key_encrypted) && ! empty($z->secret_key_encrypted),
                'health_status' => $z->health_status,
                'last_checked_at' => $z->last_checked_at,
                'notes' => $z->notes,
            ];
        })->values()->all();

        $empCounts = Schema::hasTable('employees')
            ? DB::table('employees')->selectRaw('company_id, COUNT(*) as cnt')->groupBy('company_id')->pluck('cnt', 'company_id')
            : collect();

        $branchCounts = Schema::hasTable('branches')
            ? DB::table('branches')->selectRaw('company_id, COUNT(*) as cnt')->groupBy('company_id')->pluck('cnt', 'company_id')
            : collect();

        $fileAggByCompany = DB::table('stored_files')
            ->whereNull('deleted_at')
            ->selectRaw('company_id, COUNT(*) as files_count, COALESCE(SUM(size_bytes), 0) as total_bytes')
            ->groupBy('company_id')
            ->get()
            ->keyBy('company_id');

        $ownersByCompany = (Schema::hasTable('company_users') && Schema::hasTable('users'))
            ? DB::table('company_users')
                ->join('users', 'users.id', '=', 'company_users.user_id')
                ->select('company_users.company_id', 'company_users.is_owner', 'users.name', 'users.email')
                ->orderByDesc('company_users.is_owner')
                ->orderBy('company_users.id')
                ->get()
                ->groupBy('company_id')
                ->map(fn ($rows) => $rows->first())
            : collect();

        $tenants = Schema::hasTable('companies')
            ? DB::table('companies')
                ->orderByDesc('id')
                ->limit(100)
                ->get()
                ->map(function ($c) use ($empCounts, $branchCounts, $fileAggByCompany, $ownersByCompany) {
                    $f = $fileAggByCompany->get($c->id);
                    $bytes = (int) ($f->total_bytes ?? 0);
                    $owner = $ownersByCompany->get($c->id);
                    $cSettings = is_string($c->settings ?? null)
                        ? (json_decode((string) $c->settings, true) ?: [])
                        : (is_array($c->settings ?? null) ? $c->settings : []);
                    $dueRaw = $c->subscription_ends_at ?: ($c->trial_ends_at ?? null);
                    $daysRemaining = $dueRaw
                        ? (int) now()->startOfDay()->diffInDays(\Illuminate\Support\Carbon::parse($dueRaw)->startOfDay(), false)
                        : null;
                    $activeEmpCount = (int) ($empCounts[$c->id] ?? 0);
                    $billingMode = (string) ($cSettings['billing_mode'] ?? ($c->billing_type === 'per_employee' ? 'per_employee' : 'flat'));
                    $billingPerEmployee = (float) ($cSettings['billing_per_employee'] ?? 0);
                    $flatBillingAmount = (float) ($cSettings['billing_amount'] ?? 0);
                    $effectiveBillingAmount = $billingMode === 'per_employee'
                        ? ($billingPerEmployee * $activeEmpCount)
                        : $flatBillingAmount;

                    return [
                        'id' => (int) $c->id,
                        'uuid' => $c->uuid ?? null,
                        'name' => $c->name,
                        'slug' => $c->slug ?? null,
                        'owner_name' => $owner->name ?? null,
                        'owner_email' => $owner->email ?? null,
                        'subscription_plan' => app(PricingService::class)->normalizePlan($c->subscription_plan ?? 'full_service'),
                        'subscription_status' => $c->subscription_status ?? null,
                        'subscription_starts_at' => $c->subscription_starts_at ?? null,
                        'subscription_ends_at' => $c->subscription_ends_at ?? null,
                        'trial_ends_at' => $c->trial_ends_at ?? null,
                        'effective_due_at' => $dueRaw ? substr((string) $dueRaw, 0, 10) : null,
                        'days_remaining' => $daysRemaining,
                        'billing_mode' => $billingMode,
                        'billing_per_employee' => $billingPerEmployee,
                        'billing_amount' => $effectiveBillingAmount,
                        'flat_billing_amount' => $flatBillingAmount,
                        'billing_cycle' => (string) ($cSettings['billing_cycle'] ?? 'monthly'),
                        'billing_notes' => (string) ($cSettings['billing_notes'] ?? ''),
                        'career_enabled' => array_key_exists('career_enabled', $cSettings) ? (bool) $cSettings['career_enabled'] : true,
                        'career_suspended_by_ops' => ! empty($cSettings['career_suspended_by_ops']),
                        'career_suspended_reason' => (string) ($cSettings['career_suspended_reason'] ?? ''),
                        'career_suspended_at' => $cSettings['career_suspended_at'] ?? null,
                        'max_employees' => $c->max_employees ? (int) $c->max_employees : null,
                        'employees_count' => $activeEmpCount,
                        'branches_count' => (int) ($branchCounts[$c->id] ?? 0),
                        'files_count' => (int) ($f->files_count ?? 0),
                        'storage_bytes' => $bytes,
                        'storage_formatted' => $this->formatBytes($bytes),
                        'pinned_storage_zone_id' => $c->pinned_storage_zone_id ? (int) $c->pinned_storage_zone_id : null,
                        'created_at' => $c->created_at,
                    ];
                })->values()->all()
            : [];

        $zoneNameMap = $zonesRaw->pluck('name', 'id');

        $backupLogs = DB::table('platform_backup_logs')
            ->orderByDesc('id')
            ->limit(30)
            ->get()
            ->map(fn ($log) => [
                'id' => (int) $log->id,
                'type' => $log->type,
                'source_zone_name' => $log->source_zone_id ? ($zoneNameMap[$log->source_zone_id] ?? ('Zone #' . $log->source_zone_id)) : '-',
                'target_zone_name' => $log->target_zone_id ? ($zoneNameMap[$log->target_zone_id] ?? ('Zone #' . $log->target_zone_id)) : '-',
                'status' => $log->status,
                'files_processed' => (int) $log->files_processed,
                'bytes_formatted' => $this->formatBytes((int) $log->bytes_transferred),
                'summary' => $log->summary,
                'error_message' => $log->error_message,
                'finished_at' => $log->finished_at ?: $log->created_at,
            ])->values()->all();

        $totalFiles = (int) DB::table('stored_files')->whereNull('deleted_at')->count();
        $totalStoredBytes = (int) DB::table('stored_files')->whereNull('deleted_at')->sum('size_bytes');
        $pendingBackupFiles = (int) DB::table('stored_files')->whereNull('deleted_at')->whereIn('backup_status', ['pending', 'failed'])->count();
        $pendingOrders = Schema::hasTable('registration_orders') && Schema::hasColumn('registration_orders', 'payment_status')
            ? (int) DB::table('registration_orders')->where('payment_status', 'pending')->count()
            : 0;

        $activePrimary = $this->resolveTargetZone(null);

        $transactions = Schema::hasTable('subscription_invoices')
            ? DB::table('subscription_invoices as si')
                ->leftJoin('companies as c', 'c.id', '=', 'si.company_id')
                ->leftJoin('users as u', 'u.id', '=', 'si.user_id')
                ->orderByDesc('si.id')
                ->limit(200)
                ->get([
                    'si.id',
                    'si.company_id',
                    'c.name as company_name',
                    'c.slug as company_slug',
                    'u.name as user_name',
                    'u.email as user_email',
                    'si.merchant_ref',
                    'si.tripay_reference',
                    'si.payment_method',
                    'si.payment_name',
                    'si.amount',
                    'si.total_fee',
                    'si.amount_received',
                    'si.billing_cycle',
                    'si.months',
                    'si.status',
                    'si.pay_code',
                    'si.checkout_url',
                    'si.expired_at',
                    'si.paid_at',
                    'si.created_at',
                ])
                ->map(fn ($r) => (array) $r)
                ->values()
                ->all()
            : [];

        $opsUsers = Schema::hasTable('users')
            ? DB::table('users')
                ->where('is_platform_admin', true)
                ->orderBy('id')
                ->get(['id', 'name', 'email', 'is_platform_admin', 'platform_role', 'created_at'])
                ->map(fn ($u) => [
                    'id' => (int) $u->id,
                    'name' => $u->name,
                    'email' => $u->email,
                    'platform_role' => ($u->platform_role ?? 'super_admin') === 'staff' ? 'staff' : 'super_admin',
                    'created_at' => $u->created_at,
                ])
                ->values()
                ->all()
            : [];

        return [
            'stats' => [
                'companies_count' => Schema::hasTable('companies') ? (int) DB::table('companies')->count() : 0,
                'users_count' => Schema::hasTable('users') ? (int) DB::table('users')->count() : 0,
                'employees_count' => Schema::hasTable('employees') ? (int) DB::table('employees')->count() : 0,
                'pending_orders_count' => $pendingOrders,
                'total_files' => $totalFiles,
                'total_stored_formatted' => $this->formatBytes($totalStoredBytes),
                'pending_backup_files' => $pendingBackupFiles,
                'active_target_zone' => $activePrimary ? $activePrimary->name : '-',
                'active_target_driver' => $activePrimary ? $activePrimary->driver : '-',
            ],
            'localDisk' => [
                ...$localDisk,
                'total_formatted' => $this->formatBytes($localDisk['total_bytes']),
                'used_formatted' => $this->formatBytes($localDisk['used_bytes']),
                'free_formatted' => $this->formatBytes($localDisk['free_bytes']),
            ],
            'serverTelemetry' => $this->getServerTelemetry(),
            'maintenanceMode' => app()->isDownForMaintenance(),
            'maintenanceMessage' => (string) (\Illuminate\Support\Facades\Cache::get('platform:maintenance_message') ?? ''),
            'tripay' => app(TripayService::class)->getOpsViewConfig(),
            'transactions' => $transactions,
            'opsUsers' => $opsUsers,
            'charts' => $this->getPlatformChartData(),
            'laravelLog' => $this->getLaravelLogTail(80),
            'zones' => $zones,
            'tenants' => $tenants,
            'backupLogs' => $backupLogs,
            's3DriverInstalled' => $this->isS3DriverInstalled(),
        ];
    }

    public function getServerTelemetry(): array
    {
        // 1. Uptime VPS (Linux /proc/uptime)
        $uptimeSeconds = null;
        if (@is_readable('/proc/uptime')) {
            $raw = trim((string) @file_get_contents('/proc/uptime'));
            if ($raw !== '') {
                $parts = explode(' ', $raw);
                $uptimeSeconds = (int) floor((float) ($parts[0] ?? 0));
            }
        }

        // 2. CPU Cores & Load Average
        $cpuCores = 1;
        if (@is_readable('/proc/cpuinfo')) {
            $cpuinfo = (string) @file_get_contents('/proc/cpuinfo');
            $matches = [];
            if (preg_match_all('/^processor\s*:/m', $cpuinfo, $matches) && count($matches[0]) > 0) {
                $cpuCores = count($matches[0]);
            }
        }
        $load = function_exists('sys_getloadavg') ? (@sys_getloadavg() ?: [0.0, 0.0, 0.0]) : [0.0, 0.0, 0.0];
        $load1m = round((float) ($load[0] ?? 0.0), 2);
        $load5m = round((float) ($load[1] ?? 0.0), 2);
        $load15m = round((float) ($load[2] ?? 0.0), 2);
        $cpuPercent = $cpuCores > 0 ? min(100, round(($load1m / $cpuCores) * 100, 1)) : 0.0;

        // 3. RAM Usage (Linux /proc/meminfo)
        $ramTotal = 0;
        $ramUsed = 0;
        $ramAvailable = 0;
        if (@is_readable('/proc/meminfo')) {
            $meminfo = (string) @file_get_contents('/proc/meminfo');
            if (preg_match('/MemTotal:\s+(\d+)\s+kB/i', $meminfo, $m)) {
                $ramTotal = (int) $m[1] * 1024;
            }
            if (preg_match('/MemAvailable:\s+(\d+)\s+kB/i', $meminfo, $m)) {
                $ramAvailable = (int) $m[1] * 1024;
            } elseif (preg_match('/MemFree:\s+(\d+)\s+kB/i', $meminfo, $m)) {
                $ramAvailable = (int) $m[1] * 1024;
            }
            $ramUsed = max(0, $ramTotal - $ramAvailable);
        }
        $ramPercent = $ramTotal > 0 ? round(($ramUsed / $ramTotal) * 100, 1) : 0.0;

        // 4. DB Latency
        $dbStart = microtime(true);
        $dbOnline = true;
        try {
            DB::select('SELECT 1');
        } catch (\Throwable) {
            $dbOnline = false;
        }
        $dbLatencyMs = round((microtime(true) - $dbStart) * 1000, 1);

        // 5. Queue Jobs
        $queuePending = Schema::hasTable('jobs') ? (int) DB::table('jobs')->count() : 0;
        $queueFailed = Schema::hasTable('failed_jobs') ? (int) DB::table('failed_jobs')->count() : 0;

        return [
            'hostname' => (string) (gethostname() ?: 'vps-server'),
            'os' => PHP_OS_FAMILY . ' ' . php_uname('r'),
            'php_version' => PHP_VERSION,
            'laravel_version' => app()->version(),
            'server_time' => now('Asia/Jakarta')->format('d M Y, H:i:s') . ' WIB',
            'uptime_seconds' => $uptimeSeconds,
            'uptime_formatted' => $uptimeSeconds !== null ? $this->formatUptime($uptimeSeconds) : 'N/A (Non-Linux)',
            'cpu_cores' => $cpuCores,
            'load_1m' => $load1m,
            'load_5m' => $load5m,
            'load_15m' => $load15m,
            'cpu_percent' => $cpuPercent,
            'ram_total_bytes' => $ramTotal,
            'ram_used_bytes' => $ramUsed,
            'ram_total_formatted' => $ramTotal > 0 ? $this->formatBytes($ramTotal) : 'N/A',
            'ram_used_formatted' => $ramTotal > 0 ? $this->formatBytes($ramUsed) : 'N/A',
            'ram_percent' => $ramPercent,
            'db_online' => $dbOnline,
            'db_latency_ms' => $dbLatencyMs,
            'queue_pending' => $queuePending,
            'queue_failed' => $queueFailed,
        ];
    }

    public function getPlatformChartData(): array
    {
        $days = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = now('Asia/Jakarta')->subDays($i);
            $key = $d->format('Y-m-d');
            $days[$key] = [
                'date' => $key,
                'label' => $d->format('d M'),
                'attendances' => 0,
                'files' => 0,
                'orders' => 0,
            ];
        }

        $startDate = array_key_first($days);

        if (Schema::hasTable('attendances')) {
            $attRows = DB::table('attendances')
                ->where('created_at', '>=', $startDate . ' 00:00:00')
                ->selectRaw('DATE(created_at) as d, COUNT(*) as cnt')
                ->groupBy('d')
                ->pluck('cnt', 'd');
            foreach ($attRows as $d => $cnt) {
                if (isset($days[$d])) {
                    $days[$d]['attendances'] = (int) $cnt;
                }
            }
        }

        if (Schema::hasTable('stored_files')) {
            $fileRows = DB::table('stored_files')
                ->whereNull('deleted_at')
                ->where('created_at', '>=', $startDate . ' 00:00:00')
                ->selectRaw('DATE(created_at) as d, COUNT(*) as cnt')
                ->groupBy('d')
                ->pluck('cnt', 'd');
            foreach ($fileRows as $d => $cnt) {
                if (isset($days[$d])) {
                    $days[$d]['files'] = (int) $cnt;
                }
            }
        }

        if (Schema::hasTable('registration_orders')) {
            $ordRows = DB::table('registration_orders')
                ->where('created_at', '>=', $startDate . ' 00:00:00')
                ->selectRaw('DATE(created_at) as d, COUNT(*) as cnt')
                ->groupBy('d')
                ->pluck('cnt', 'd');
            foreach ($ordRows as $d => $cnt) {
                if (isset($days[$d])) {
                    $days[$d]['orders'] = (int) $cnt;
                }
            }
        }

        return [
            'daily' => array_values($days),
        ];
    }

    private function formatUptime(int $seconds): string
    {
        if ($seconds < 60) {
            return $seconds . ' dtk';
        }
        $days = intdiv($seconds, 86400);
        $hours = intdiv($seconds % 86400, 3600);
        $mins = intdiv($seconds % 3600, 60);

        $parts = [];
        if ($days > 0) {
            $parts[] = $days . ' hari';
        }
        if ($hours > 0) {
            $parts[] = $hours . 'j';
        }
        $parts[] = $mins . 'm';

        return implode(' ', $parts);
    }

    /**
     * Membaca tail storage/logs/laravel.log secara aman (maks 256 KB terakhir) tanpa membebani memori.
     */
    public function getLaravelLogTail(int $maxEntries = 80): array
    {
        $path = storage_path('logs/laravel.log');
        if (! is_file($path) || ! is_readable($path)) {
            return [
                'exists' => false,
                'path' => $path,
                'size_bytes' => 0,
                'size_formatted' => '0 B',
                'updated_at' => null,
                'entries' => [],
            ];
        }

        $size = (int) (@filesize($path) ?: 0);
        $updatedAt = @filemtime($path) ? date('d M Y, H:i:s', (int) filemtime($path)) : null;

        $readBytes = min($size, 262144); // 256 KB terakhir
        $content = '';
        if ($readBytes > 0) {
            $fp = @fopen($path, 'rb');
            if ($fp) {
                if ($size > $readBytes) {
                    fseek($fp, -$readBytes, SEEK_END);
                }
                $content = (string) fread($fp, $readBytes);
                fclose($fp);
            }
        }

        // Parse entri log standar Laravel: [2026-12-25 14:00:00] production.ERROR: Message ...
        $pattern = '/^\[(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\]\s+([a-zA-Z0-9_\-]+)\.([A-Z]+):\s*(.*)$/m';
        $entries = [];

        if ($content !== '' && preg_match_all($pattern, $content, $matches, PREG_OFFSET_CAPTURE)) {
            $total = count($matches[0]);
            for ($i = 0; $i < $total; $i++) {
                $start = $matches[0][$i][1] + strlen($matches[0][$i][0]);
                $end = ($i + 1 < $total) ? $matches[0][$i + 1][1] : strlen($content);
                $stack = trim(substr($content, $start, max(0, $end - $start)));

                $entries[] = [
                    'id' => $i + 1,
                    'timestamp' => $matches[1][$i][0],
                    'env' => $matches[2][$i][0],
                    'level' => strtoupper($matches[3][$i][0]),
                    'message' => trim($matches[4][$i][0]),
                    'trace' => $stack !== '' ? mb_substr($stack, 0, 6000) : '',
                ];
            }
        }

        // Terbaru di atas
        $entries = array_slice(array_reverse($entries), 0, $maxEntries);

        return [
            'exists' => true,
            'path' => $path,
            'size_bytes' => $size,
            'size_formatted' => $this->formatBytes($size),
            'updated_at' => $updatedAt,
            'entries' => $entries,
        ];
    }

    public function clearLaravelLog(): void
    {
        $path = storage_path('logs/laravel.log');
        if (is_file($path) && is_writable($path)) {
            @file_put_contents($path, '');
        }
    }

    public function formatBytes(int $bytes): string
    {
        if ($bytes <= 0) {
            return '0 B';
        }
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $pow = (int) floor(log($bytes, 1024));
        $pow = min($pow, count($units) - 1);
        $val = $bytes / (1024 ** $pow);

        return round($val, $pow >= 2 ? 2 : 0) . ' ' . $units[$pow];
    }
}
