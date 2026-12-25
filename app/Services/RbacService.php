<?php

namespace App\Services;

use App\Models\CompanyUser;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RbacService
{
    public const SYSTEM_ROLES = ['hr_admin', 'manager', 'finance', 'employee'];

    /**
     * Complete 1-to-1 module permission catalog across HR Portal, Manager Portal, Finance Portal, and Mobile App.
     *
     * @return array<int, array{name: string, module: string, portal: string, label: string, desc: string}>
     */
    public static function catalog(): array
    {
        return [
            // ================= HR PORTAL (16 MODUL) =================
            ['name' => 'hr.dashboard.view', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Ringkasan & Analitik', 'desc' => 'Akses halaman dashboard utama HR'],
            ['name' => 'hr.reports.view', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Reports & Analytics', 'desc' => 'Lihat laporan rekapitulasi SDM'],
            ['name' => 'hr.employees.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Employee Database', 'desc' => 'Kelola data karyawan, akun login, import & pindah cabang'],
            ['name' => 'hr.organization.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Organization Structure', 'desc' => 'Kelola struktur departemen & jabatan'],
            ['name' => 'hr.recruitment.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Recruitment', 'desc' => 'Kelola lowongan kerja & kandidat pelamar'],
            ['name' => 'hr.attendances.view', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Monitoring Absensi', 'desc' => 'Pantau kehadiran GPS & selfie seluruh karyawan'],
            ['name' => 'hr.attendance_config.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Attendance Config', 'desc' => 'Atur radius GPS, toleransi keterlambatan & WFH'],
            ['name' => 'hr.shifts.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Shift & Work Schedule', 'desc' => 'Kelola jam shift & auto-generate jadwal kerja'],
            ['name' => 'hr.leave_policies.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Leave Policy', 'desc' => 'Kelola jenis cuti & generate kuota saldo cuti tahunan'],
            ['name' => 'hr.payroll.run', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Payroll Processing', 'desc' => 'Konfigurasi BPJS/TER, hitung payroll & kirim ke Finance'],
            ['name' => 'hr.performance.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Performance Management', 'desc' => 'Kelola periode siklus KPI & target KPI karyawan'],
            ['name' => 'hr.trainings.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Training Management', 'desc' => 'Kelola program pelatihan & sertifikasi'],
            ['name' => 'hr.documents.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Document Management', 'desc' => 'Kelola dokumen kontrak & arsip HR'],
            ['name' => 'hr.roles.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'User Roles & Permissions', 'desc' => 'Tambah role, atur hak akses & status akun user'],
            ['name' => 'hr.settings.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Company & Branch Settings', 'desc' => 'Kelola workspace perusahaan, cabang & langganan'],
            ['name' => 'hr.trash.manage', 'module' => 'HR Portal', 'portal' => 'hr', 'label' => 'Sampah (Trash)', 'desc' => 'Pulihkan data terhapus atau hapus permanen'],

            // ================= MANAGER PORTAL (6 MODUL) =================
            ['name' => 'manager.dashboard.view', 'module' => 'Manager Portal', 'portal' => 'manager', 'label' => 'Team Dashboard', 'desc' => 'Ringkasan kehadiran tim & antrean approval'],
            ['name' => 'manager.directory.manage', 'module' => 'Manager Portal', 'portal' => 'manager', 'label' => 'Team Directory', 'desc' => 'Lihat profil anggota tim & assign bawahan langsung'],
            ['name' => 'manager.attendance.manage', 'module' => 'Manager Portal', 'portal' => 'manager', 'label' => 'Team Attendance & Overtime', 'desc' => 'Monitoring absensi tim & persetujuan lembur'],
            ['name' => 'manager.leaves.approve', 'module' => 'Manager Portal', 'portal' => 'manager', 'label' => 'Leave Approval', 'desc' => 'Setujui/tolak pengajuan cuti anggota tim'],
            ['name' => 'manager.reimbursements.approve', 'module' => 'Manager Portal', 'portal' => 'manager', 'label' => 'Reimbursement Approval', 'desc' => 'Persetujuan tahap 1 klaim reimbursement anggota tim'],
            ['name' => 'manager.performance.review', 'module' => 'Manager Portal', 'portal' => 'manager', 'label' => 'Performance Review & KPI Tim', 'desc' => 'Susun item/realisasi KPI anggota tim & beri nilai review'],

            // ================= FINANCE PORTAL (6 MODUL) =================
            ['name' => 'finance.dashboard.view', 'module' => 'Finance Portal', 'portal' => 'finance', 'label' => 'Finance Dashboard', 'desc' => 'Ringkasan arus kas keluar & komposisi beban bulanan'],
            ['name' => 'finance.reports.view', 'module' => 'Finance Portal', 'portal' => 'finance', 'label' => 'Financial Reports', 'desc' => 'Rekapitulasi laporan keuangan tahunan & ekspor CSV'],
            ['name' => 'finance.reimbursements.verify', 'module' => 'Finance Portal', 'portal' => 'finance', 'label' => 'Reimbursement Verification', 'desc' => 'Verifikasi struk klaim, plafon kategori & tandai cair'],
            ['name' => 'finance.expenses.manage', 'module' => 'Finance Portal', 'portal' => 'finance', 'label' => 'Expense Management', 'desc' => 'Catat pengeluaran operasional, import CSV & rekonsiliasi'],
            ['name' => 'finance.payroll.verify', 'module' => 'Finance Portal', 'portal' => 'finance', 'label' => 'Payroll Verification', 'desc' => 'Audit slip gaji, BPJS, PPh 21 TER & validasi rekening'],
            ['name' => 'finance.payments.disburse', 'module' => 'Finance Portal', 'portal' => 'finance', 'label' => 'Payment Status & Disbursement', 'desc' => 'Kelola payment batch gaji & ekspor CSV transfer bank'],

            // ================= EMPLOYEE MOBILE (1 MODUL) =================
            ['name' => 'mobile.self_service', 'module' => 'Employee Mobile', 'portal' => 'mobile', 'label' => 'Aplikasi Mobile Karyawan', 'desc' => 'Akses clock-in GPS/Selfie, cuti, reimbursement & slip gaji di HP'],
        ];
    }

    /** @var array<string, bool> */
    private static array $syncedKeys = [];

    /**
     * Ensure all 29 granular permissions exist, migrate any legacy 7-permission assignments seamlessly,
     * and seed default permissions on system roles if uninitialized.
     */
    public function syncPermissionsCatalog(?int $companyId = null): void
    {
        $cacheKey = 'cat:' . ($companyId ?? 0);
        if (isset(self::$syncedKeys[$cacheKey])) {
            return;
        }
        self::$syncedKeys[$cacheKey] = true;

        $catalog = self::catalog();
        $now = now();

        foreach ($catalog as $item) {
            DB::table('permissions')->updateOrInsert(
                ['name' => $item['name'], 'guard_name' => 'web'],
                ['module' => $item['module'], 'updated_at' => $now, 'created_at' => $now]
            );
        }

        $permIdByName = DB::table('permissions')
            ->where('guard_name', 'web')
            ->pluck('id', 'name');

        // Migrate legacy unprefixed permissions if present
        $legacyNames = [
            'employees.manage',
            'attendances.view',
            'leaves.approve',
            'reimbursements.approve',
            'payroll.run',
            'payroll.verify',
            'settings.manage',
        ];

        $legacyRows = DB::table('permissions')->whereIn('name', $legacyNames)->get();
        if ($legacyRows->isNotEmpty()) {
            $legacyIdToName = $legacyRows->pluck('name', 'id');
            $assignments = DB::table('role_has_permissions')
                ->whereIn('permission_id', $legacyIdToName->keys()->all())
                ->get()
                ->groupBy('role_id');

            foreach ($assignments as $roleId => $rows) {
                $roleObj = DB::table('roles')->where('id', $roleId)->first();
                if (! $roleObj) {
                    continue;
                }
                $targetPortal = $this->inferPortalFromRoleName($roleObj->name);
                $oldPerms = $rows->map(fn ($r) => $legacyIdToName[$r->permission_id] ?? '')->filter()->all();
                $mappedNames = $this->translateLegacyPermissions($oldPerms, $targetPortal);

                foreach ($mappedNames as $mName) {
                    if (isset($permIdByName[$mName])) {
                        DB::table('role_has_permissions')->insertOrIgnore([
                            'role_id' => $roleId,
                            'permission_id' => $permIdByName[$mName],
                        ]);
                    }
                }
            }

            DB::table('role_has_permissions')->whereIn('permission_id', $legacyIdToName->keys()->all())->delete();
            DB::table('permissions')->whereIn('id', $legacyIdToName->keys()->all())->delete();
        }

        if ($companyId) {
            foreach (self::SYSTEM_ROLES as $sysRole) {
                DB::table('roles')->updateOrInsert(
                    ['company_id' => $companyId, 'name' => $sysRole, 'guard_name' => 'web'],
                    ['updated_at' => $now, 'created_at' => $now]
                );
            }

            $systemDefaults = [
                'hr_admin' => collect($catalog)->where('portal', 'hr')->pluck('name')->all(),
                'manager' => collect($catalog)->where('portal', 'manager')->pluck('name')->all(),
                'finance' => collect($catalog)->where('portal', 'finance')->pluck('name')->all(),
                'employee' => ['mobile.self_service'],
            ];

            $companyRoles = DB::table('roles')
                ->where('company_id', $companyId)
                ->whereIn('name', array_keys($systemDefaults))
                ->get();

            foreach ($companyRoles as $r) {
                $hasAny = DB::table('role_has_permissions')->where('role_id', $r->id)->exists();
                // hr_admin always holds full HR permissions; manager/finance/employee are seeded when empty
                if (! $hasAny || $r->name === 'hr_admin') {
                    foreach ($systemDefaults[$r->name] as $pName) {
                        if (isset($permIdByName[$pName])) {
                            DB::table('role_has_permissions')->insertOrIgnore([
                                'role_id' => $r->id,
                                'permission_id' => $permIdByName[$pName],
                            ]);
                        }
                    }
                }
            }

            // Keep custom roles & their permissions synchronized across all workspaces owned by the same Owner
            $this->reconcileCustomRolesAcrossWorkspaces($companyId);
        }
    }

    /**
     * Return all active company IDs belonging to the same Owner as $companyId.
     *
     * @return array<int>
     */
    public function getSiblingCompanyIds(int $companyId): array
    {
        $ownerIds = DB::table('company_users')
            ->where('company_id', $companyId)
            ->where('is_owner', true)
            ->pluck('user_id')
            ->all();

        if (empty($ownerIds)) {
            return [$companyId];
        }

        $companyIds = DB::table('company_users')
            ->join('companies', 'companies.id', '=', 'company_users.company_id')
            ->whereIn('company_users.user_id', $ownerIds)
            ->where('company_users.is_owner', true)
            ->whereNull('companies.deleted_at')
            ->pluck('company_users.company_id')
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values()
            ->all();

        return ! empty($companyIds) ? $companyIds : [$companyId];
    }

    private function reconcileCustomRolesAcrossWorkspaces(int $companyId): void
    {
        $siblingIds = $this->getSiblingCompanyIds($companyId);
        if (count($siblingIds) <= 1) {
            return;
        }

        $customRoles = DB::table('roles')
            ->whereIn('company_id', $siblingIds)
            ->whereNotIn('name', self::SYSTEM_ROLES)
            ->get()
            ->groupBy('name');

        foreach ($customRoles as $roleName => $rows) {
            // Prefer a row explicitly modified after creation (updated_at > created_at); otherwise original (lowest id)
            $editedRows = $rows->filter(fn ($r) => $r->updated_at && $r->created_at && $r->updated_at > $r->created_at);
            $canonical = $editedRows->isNotEmpty()
                ? $editedRows->sortByDesc('updated_at')->first()
                : $rows->sortBy('id')->first();

            if (! $canonical) {
                continue;
            }

            $canonicalPermIds = DB::table('role_has_permissions')
                ->where('role_id', $canonical->id)
                ->pluck('permission_id')
                ->map(fn ($id) => (int) $id)
                ->sort()
                ->values()
                ->all();

            foreach ($siblingIds as $cid) {
                $targetRole = $rows->firstWhere('company_id', $cid);
                if (! $targetRole) {
                    $newRoleId = DB::table('roles')->insertGetId([
                        'company_id' => $cid,
                        'name' => $roleName,
                        'guard_name' => 'web',
                        'created_at' => $canonical->created_at ?? now(),
                        'updated_at' => $canonical->updated_at ?? now(),
                    ]);
                    foreach ($canonicalPermIds as $pid) {
                        DB::table('role_has_permissions')->insert([
                            'role_id' => $newRoleId,
                            'permission_id' => $pid,
                        ]);
                    }
                    continue;
                }

                if ((int) $targetRole->id === (int) $canonical->id) {
                    continue;
                }

                $targetPermIds = DB::table('role_has_permissions')
                    ->where('role_id', $targetRole->id)
                    ->pluck('permission_id')
                    ->map(fn ($id) => (int) $id)
                    ->sort()
                    ->values()
                    ->all();

                if ($targetPermIds !== $canonicalPermIds) {
                    DB::table('role_has_permissions')->where('role_id', $targetRole->id)->delete();
                    foreach ($canonicalPermIds as $pid) {
                        DB::table('role_has_permissions')->insert([
                            'role_id' => $targetRole->id,
                            'permission_id' => $pid,
                        ]);
                    }
                    DB::table('roles')->where('id', $targetRole->id)->update([
                        'updated_at' => $canonical->updated_at ?? now(),
                    ]);
                }
            }
        }
    }

    /**
     * Get the user's role name and assigned permission names on a company workspace.
     *
     * @return array{role: ?string, role_id: ?int, permissions: array<string>, enforce_granular: bool}
     */
    public function getUserAccessContext(User $user, int $companyId, bool $isOwner = false): array
    {
        $this->syncPermissionsCatalog($companyId);

        $roleRow = DB::table('model_has_roles')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_has_roles.company_id', $companyId)
            ->where('model_has_roles.model_type', get_class($user))
            ->where('model_has_roles.model_id', $user->id)
            ->select('roles.id', 'roles.name')
            ->first();

        $roleName = $isOwner ? 'hr_admin' : ($roleRow->name ?? null);
        $roleId = $roleRow->id ?? null;

        // Owner and master hr_admin always hold full HR access
        if ($isOwner || $roleName === 'hr_admin') {
            return [
                'role' => 'hr_admin',
                'role_id' => $roleId,
                'permissions' => ['*'],
                'enforce_granular' => false,
            ];
        }

        $permissions = $roleId
            ? DB::table('role_has_permissions')
                ->join('permissions', 'permissions.id', '=', 'role_has_permissions.permission_id')
                ->where('role_has_permissions.role_id', $roleId)
                ->pluck('permissions.name')
                ->values()
                ->all()
            : [];

        return [
            'role' => $roleName,
            'role_id' => $roleId,
            'permissions' => $permissions,
            // Enforce granular permissions whenever permissions have been configured on this role
            'enforce_granular' => $roleName !== null && ! empty($permissions),
        ];
    }

    /**
     * Determine the single web portal ('hr', 'manager', or 'finance') for a role.
     */
    public function detectRolePortal(string $roleName, array $permissions = []): ?string
    {
        if ($roleName === 'hr_admin') {
            return 'hr';
        }
        if ($roleName === 'manager') {
            return 'manager';
        }
        if ($roleName === 'finance') {
            return 'finance';
        }
        if ($roleName === 'employee') {
            return null;
        }

        // Check permission prefixes first if permissions are assigned
        $counts = ['hr' => 0, 'manager' => 0, 'finance' => 0];
        foreach ($permissions as $p) {
            if (str_starts_with($p, 'hr.')) {
                $counts['hr']++;
            } elseif (str_starts_with($p, 'manager.')) {
                $counts['manager']++;
            } elseif (str_starts_with($p, 'finance.')) {
                $counts['finance']++;
            }
        }

        // Assigned permissions ALWAYS determine the portal first!
        if (array_sum($counts) > 0) {
            arsort($counts);
            return array_key_first($counts);
        }

        return $this->matchExplicitPortalFromRoleName($roleName) ?? 'hr';
    }

    /**
     * @return array<string>
     */
    public function getAccessiblePortals(User $user, int $companyId, bool $isOwner = false): array
    {
        if ($isOwner) {
            return ['hr', 'manager', 'finance'];
        }

        $ctx = $this->getUserAccessContext($user, $companyId, false);
        if (! $ctx['role']) {
            return [];
        }

        $portal = $this->detectRolePortal($ctx['role'], $ctx['permissions']);

        return $portal ? [$portal] : [];
    }

    /**
     * @return array{url: string, label: string, portal: string}|null
     */
    public function resolveHomePortal(User $user, CompanyUser $membership, bool $isOwner = false): ?array
    {
        $portals = $this->getAccessiblePortals($user, (int) $membership->company_id, $isOwner || (bool) $membership->is_owner);
        if (empty($portals)) {
            return null;
        }

        return match ($portals[0]) {
            'hr' => ['url' => '/portal/hr/dashboard', 'label' => 'Buka HR Portal Saya', 'portal' => 'hr'],
            'manager' => ['url' => '/portal/manager/dashboard', 'label' => 'Buka Manager Portal Saya', 'portal' => 'manager'],
            'finance' => ['url' => '/portal/finance/dashboard', 'label' => 'Buka Finance Portal Saya', 'portal' => 'finance'],
            default => null,
        };
    }

    /**
     * Map any portal request path to its exact 1-to-1 permission key.
     */
    public function requiredPermissionForRequest(Request $request, string $portal): ?string
    {
        $path = trim($request->path(), '/');

        if ($portal === 'hr') {
            return match (true) {
                str_starts_with($path, 'portal/hr/dashboard') => null,
                str_starts_with($path, 'portal/hr/reports') => 'hr.reports.view',
                str_starts_with($path, 'portal/hr/employees') => 'hr.employees.manage',
                str_starts_with($path, 'portal/hr/organization') => 'hr.organization.manage',
                str_starts_with($path, 'portal/hr/recruitment') => 'hr.recruitment.manage',
                str_starts_with($path, 'portal/hr/attendances') => 'hr.attendances.view',
                str_starts_with($path, 'portal/hr/attendance-config') => 'hr.attendance_config.manage',
                str_starts_with($path, 'portal/hr/shifts') => 'hr.shifts.manage',
                str_starts_with($path, 'portal/hr/leave-policies') => 'hr.leave_policies.manage',
                str_starts_with($path, 'portal/hr/payroll') => 'hr.payroll.run',
                str_starts_with($path, 'portal/hr/performance') => 'hr.performance.manage',
                str_starts_with($path, 'portal/hr/trainings') => 'hr.trainings.manage',
                str_starts_with($path, 'portal/hr/documents') => 'hr.documents.manage',
                str_starts_with($path, 'portal/hr/roles'),
                str_starts_with($path, 'portal/hr/company-users') => 'hr.roles.manage',
                str_starts_with($path, 'portal/hr/settings'),
                str_starts_with($path, 'portal/hr/subscription'),
                str_starts_with($path, 'portal/hr/workspaces'),
                str_starts_with($path, 'portal/hr/branches') => 'hr.settings.manage',
                str_starts_with($path, 'portal/hr/trash') => 'hr.trash.manage',
                default => null,
            };
        }

        if ($portal === 'manager') {
            return match (true) {
                str_starts_with($path, 'portal/manager/dashboard') => null,
                str_starts_with($path, 'portal/manager/directory') => 'manager.directory.manage',
                str_starts_with($path, 'portal/manager/attendance') => 'manager.attendance.manage',
                str_starts_with($path, 'portal/manager/leave-approvals') => 'manager.leaves.approve',
                str_starts_with($path, 'portal/manager/reimbursements') => 'manager.reimbursements.approve',
                str_starts_with($path, 'portal/manager/performance') => 'manager.performance.review',
                default => null,
            };
        }

        if ($portal === 'finance') {
            return match (true) {
                str_starts_with($path, 'portal/finance/dashboard') => null,
                str_starts_with($path, 'portal/finance/reports') => 'finance.reports.view',
                str_starts_with($path, 'portal/finance/reimbursements') => 'finance.reimbursements.verify',
                str_starts_with($path, 'portal/finance/expenses') => 'finance.expenses.manage',
                str_starts_with($path, 'portal/finance/payroll-verification') => 'finance.payroll.verify',
                str_starts_with($path, 'portal/finance/payments') => 'finance.payments.disburse',
                default => null,
            };
        }

        return null;
    }

    private function translateLegacyPermissions(array $oldPerms, string $portal): array
    {
        if ($portal === 'finance') {
            $out = ['finance.dashboard.view'];
            if (in_array('payroll.verify', $oldPerms, true)) {
                $out = array_merge($out, ['finance.payroll.verify', 'finance.payments.disburse', 'finance.expenses.manage', 'finance.reports.view']);
            }
            if (in_array('reimbursements.approve', $oldPerms, true)) {
                $out[] = 'finance.reimbursements.verify';
            }
            return array_values(array_unique($out));
        }

        if ($portal === 'manager') {
            $out = ['manager.dashboard.view', 'manager.directory.manage', 'manager.performance.review'];
            if (in_array('attendances.view', $oldPerms, true)) {
                $out[] = 'manager.attendance.manage';
            }
            if (in_array('leaves.approve', $oldPerms, true)) {
                $out[] = 'manager.leaves.approve';
            }
            if (in_array('reimbursements.approve', $oldPerms, true)) {
                $out[] = 'manager.reimbursements.approve';
            }
            return array_values(array_unique($out));
        }

        $out = ['hr.dashboard.view'];
        if (in_array('employees.manage', $oldPerms, true)) {
            $out = array_merge($out, ['hr.employees.manage', 'hr.organization.manage', 'hr.recruitment.manage', 'hr.trainings.manage', 'hr.documents.manage']);
        }
        if (in_array('attendances.view', $oldPerms, true)) {
            $out = array_merge($out, ['hr.attendances.view', 'hr.attendance_config.manage', 'hr.shifts.manage', 'hr.reports.view']);
        }
        if (in_array('leaves.approve', $oldPerms, true)) {
            $out[] = 'hr.leave_policies.manage';
        }
        if (in_array('payroll.run', $oldPerms, true)) {
            $out = array_merge($out, ['hr.payroll.run', 'hr.performance.manage']);
        }
        if (in_array('settings.manage', $oldPerms, true)) {
            $out = array_merge($out, ['hr.roles.manage', 'hr.settings.manage', 'hr.trash.manage']);
        }

        return array_values(array_unique($out));
    }

    private function inferPortalFromRoleName(string $roleName): string
    {
        return $this->matchExplicitPortalFromRoleName($roleName) ?? 'hr';
    }

    private function matchExplicitPortalFromRoleName(string $roleName): ?string
    {
        $lower = strtolower($roleName);

        if (str_contains($lower, 'hr') || str_contains($lower, 'admin') || str_contains($lower, 'people') || str_contains($lower, 'recruit')) {
            return 'hr';
        }

        if (str_contains($lower, 'finance') || str_contains($lower, 'keuangan') || str_contains($lower, 'account') || str_contains($lower, 'kasir')) {
            return 'finance';
        }

        if (str_contains($lower, 'manager') || str_contains($lower, 'spv') || str_contains($lower, 'supervisor') || str_contains($lower, 'lead') || str_contains($lower, 'head')) {
            return 'manager';
        }

        return null;
    }
}
