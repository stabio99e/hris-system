<?php

namespace App\Services;

use App\Models\Employee;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class DocumentService
{
    private static bool $schemaChecked = false;

    /**
     * Zero-downtime schema safeguard so Document Management works immediately
     * even before php artisan migrate is executed manually.
     */
    public function ensureSchema(): void
    {
        if (self::$schemaChecked) {
            return;
        }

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
                $table->string('status', 30)->default('pending');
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

        self::$schemaChecked = true;
    }

    /**
     * Store uploaded document safely on public disk.
     *
     * @return array{file_url: string, file_size: int, original_name: string}
     */
    public function storeUploadedFile(int $companyId, UploadedFile $file, string $subFolder = 'documents'): array
    {
        $stored = app(StorageZoneService::class)->storePrivateFile($file, [
            'company_id' => $companyId,
            'uploaded_by' => auth()->id(),
            'module' => $subFolder,
        ]);

        return [
            'file_url' => $stored['private_ref'],
            'file_size' => (int) ($stored['size_bytes'] ?: ($file->getSize() ?: 0)),
            'original_name' => $file->getClientOriginalName(),
        ];
    }

    public function listCategories(int $companyId, bool $onlyActive = false, bool $onlyRequestable = false)
    {
        $this->ensureSchema();

        return DB::table('document_categories')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->when($onlyActive, fn ($q) => $q->where('is_active', true))
            ->when($onlyRequestable, fn ($q) => $q->where('allow_employee_request', true))
            ->orderBy('name')
            ->get()
            ->map(function ($cat) {
                $cat->id = (int) $cat->id;
                $cat->allow_employee_request = (bool) $cat->allow_employee_request;
                $cat->requires_note = (bool) $cat->requires_note;
                $cat->is_active = (bool) $cat->is_active;

                return $cat;
            })
            ->values();
    }

    public function resolveDownloadFile(object $document): ?array
    {
        $raw = trim((string) ($document->file_url ?? ''));
        if ($raw === '') {
            return null;
        }

        $storageZone = app(StorageZoneService::class);
        $privateUuid = $storageZone->extractPrivateUuid($raw);
        if ($privateUuid !== null) {
            return [
                'external_url' => $storageZone->buildSignedMediaUrl($privateUuid, 30),
            ];
        }

        if (str_starts_with($raw, 'http://') || str_starts_with($raw, 'https://')) {
            return ['external_url' => $raw];
        }

        $relative = ltrim(preg_replace('#^/?storage/#', '', $raw), '/');
        if ($relative === '' || str_contains($relative, '..') || ! Storage::disk('public')->exists($relative)) {
            return null;
        }

        $ext = strtolower(pathinfo($relative, PATHINFO_EXTENSION));
        $slug = Str::slug((string) ($document->title ?? 'dokumen')) ?: 'dokumen';
        $filename = $ext !== '' ? "{$slug}.{$ext}" : $slug;

        return [
            'path' => Storage::disk('public')->path($relative),
            'filename' => $filename,
        ];
    }

    public function createEmployeeRequest(Employee $employee, int $categoryId, string $purpose, ?string $customTitle = null): object
    {
        $this->ensureSchema();

        $category = DB::table('document_categories')
            ->where('id', $categoryId)
            ->where('company_id', $employee->company_id)
            ->where('is_active', true)
            ->where('allow_employee_request', true)
            ->whereNull('deleted_at')
            ->first();

        if (! $category) {
            throw ValidationException::withMessages([
                'category_id' => ['Jenis surat tidak ditemukan atau belum dibuka untuk pengajuan karyawan.'],
            ]);
        }

        if ($category->requires_note && trim($purpose) === '') {
            throw ValidationException::withMessages([
                'purpose' => ["Keperluan pengajuan {$category->name} wajib diisi."],
            ]);
        }

        $title = trim((string) $customTitle) !== '' ? trim((string) $customTitle) : $category->name;
        $requestNumber = 'DOC-' . date('Ym') . '-' . strtoupper(Str::random(5));

        $id = DB::table('document_requests')->insertGetId([
            'company_id' => $employee->company_id,
            'branch_id' => $employee->branch_id,
            'employee_id' => $employee->id,
            'category_id' => $category->id,
            'request_number' => $requestNumber,
            'title' => $title,
            'purpose' => trim($purpose),
            'status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return DB::table('document_requests')
            ->leftJoin('document_categories', 'document_categories.id', '=', 'document_requests.category_id')
            ->where('document_requests.id', $id)
            ->select(
                'document_requests.*',
                'document_categories.name as category_name',
                'document_categories.code as category_code'
            )
            ->first();
    }
}
