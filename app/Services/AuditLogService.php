<?php

namespace App\Services;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AuditLogService
{
    public function ensureSchema(): void
    {
        if (! Schema::hasTable('audit_logs')) {
            Schema::create('audit_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_id')->constrained()->cascadeOnDelete();
                $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete();
                $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
                $table->string('action');
                $table->string('auditable_type');
                $table->unsignedBigInteger('auditable_id');
                $table->json('old_values')->nullable();
                $table->json('new_values')->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->timestamp('created_at')->useCurrent();

                $table->index(['company_id', 'auditable_type', 'auditable_id']);
            });
        }
    }

    public function record(
        string $action,
        string $auditableType,
        int $auditableId = 0,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?int $companyId = null,
        ?int $branchId = null,
        ?int $userId = null
    ): void {
        try {
            $this->ensureSchema();

            $resolvedCompanyId = $companyId ?? (app()->bound('currentCompanyId') ? (int) app('currentCompanyId') : null);
            if (! $resolvedCompanyId) {
                return;
            }

            $resolvedUserId = $userId ?? auth()->id();
            $req = request();

            DB::table('audit_logs')->insert([
                'company_id' => $resolvedCompanyId,
                'branch_id' => $branchId,
                'user_id' => $resolvedUserId,
                'action' => $action,
                'auditable_type' => $auditableType,
                'auditable_id' => $auditableId,
                'old_values' => $oldValues ? json_encode($this->sanitize($oldValues)) : null,
                'new_values' => $newValues ? json_encode($this->sanitize($newValues)) : null,
                'ip_address' => $req ? $req->ip() : null,
                'created_at' => now(),
            ]);
        } catch (\Throwable) {
            // Audit log must never break primary business flow
        }
    }

    public function recentForOps(int $limit = 150): array
    {
        try {
            $this->ensureSchema();

            return DB::table('audit_logs')
                ->leftJoin('companies', 'companies.id', '=', 'audit_logs.company_id')
                ->leftJoin('users', 'users.id', '=', 'audit_logs.user_id')
                ->orderByDesc('audit_logs.id')
                ->limit($limit)
                ->get([
                    'audit_logs.id',
                    'audit_logs.company_id',
                    'audit_logs.branch_id',
                    'audit_logs.user_id',
                    'audit_logs.action',
                    'audit_logs.auditable_type',
                    'audit_logs.auditable_id',
                    'audit_logs.old_values',
                    'audit_logs.new_values',
                    'audit_logs.ip_address',
                    'audit_logs.created_at',
                    'companies.name as company_name',
                    'users.name as user_name',
                    'users.email as user_email',
                ])
                ->map(function ($row) {
                    $row->old_values = is_string($row->old_values) ? (json_decode($row->old_values, true) ?: null) : $row->old_values;
                    $row->new_values = is_string($row->new_values) ? (json_decode($row->new_values, true) ?: null) : $row->new_values;
                    return $row;
                })
                ->all();
        } catch (\Throwable) {
            return [];
        }
    }

    private function sanitize(array $values): array
    {
        $blocked = ['password', 'password_hash', 'remember_token', 'nik_ktp', 'npwp', 'bank_account_number'];
        $clean = [];
        foreach ($values as $k => $v) {
            if (in_array(strtolower((string) $k), $blocked, true)) {
                $clean[$k] = '[REDACTED]';
                continue;
            }
            $clean[$k] = is_string($v) ? mb_substr($v, 0, 240) : $v;
        }

        return $clean;
    }
}
