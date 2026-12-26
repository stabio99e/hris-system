<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyUser;
use App\Models\Department;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class EmployeeService
{
    public const PTKP_OPTIONS = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];

    public const STATUS_OPTIONS = ['probation', 'permanent', 'contract', 'internship', 'freelance', 'resigned'];

    public const TEMPLATE_COLUMNS = [
        'employee_code', 'full_name', 'department_code', 'position_code', 'manager_employee_code', 'branch_code', 'email', 'phone',
        'nik_ktp', 'npwp', 'ptkp_status', 'gender', 'birth_date', 'marital_status', 'address',
        'bpjs_kes_number', 'bpjs_tk_number', 'employment_status', 'join_date',
        'bank_name', 'bank_account_number', 'bank_account_holder', 'basic_salary',
    ];

    /**
     * Paginated employees of the active company, with department, branch and current basic salary.
     */
    public function list(?int $branchId = null, ?string $search = null, ?int $departmentId = null, int $perPage = 15)
    {
        $paginator = Employee::with(['branch:id,name', 'department:id,code,name', 'manager:id,employee_code,full_name'])
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
            ->when($search, function ($q, $term) {
                $q->where(function ($sub) use ($term) {
                    $sub->where('full_name', 'like', "%{$term}%")
                        ->orWhere('employee_code', 'like', "%{$term}%")
                        ->orWhere('email', 'like', "%{$term}%");
                });
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        $salaries = $this->basicSalaryMap($paginator->getCollection()->pluck('id')->all());
        $positionIds = $paginator->getCollection()->pluck('position_id')->filter()->unique()->values()->all();
        $positionsMap = empty($positionIds)
            ? []
            : DB::table('positions')
                ->whereIn('id', $positionIds)
                ->pluck('title', 'id')
                ->all();
        $userIds = $paginator->getCollection()->pluck('user_id')->filter()->unique()->values()->all();
        $accounts = $this->accountMetaMap(
            app()->bound('currentCompanyId') ? (int) app('currentCompanyId') : 0,
            $userIds
        );
        $wsAssignmentsByUser = $this->workspaceAssignmentsMap($userIds);
        $placementDetailsMap = $this->buildPlacementDetailsMap(
            $paginator->getCollection(),
            app()->bound('currentCompanyId') ? (int) app('currentCompanyId') : 0
        );

        return $paginator->through(function (Employee $e) use ($salaries, $positionsMap, $accounts, $wsAssignmentsByUser, $placementDetailsMap) {
            $e->setAttribute('basic_salary', (float) ($salaries[$e->id] ?? 0));
            $e->setAttribute('position_title', $e->position_id ? ($positionsMap[$e->position_id] ?? null) : null);
            $meta = $e->user_id ? ($accounts[$e->user_id] ?? null) : null;
            $e->setAttribute('account_role', $meta['role'] ?? null);
            $e->setAttribute('account_email', $meta['email'] ?? null);

            $assignments = ($e->user_id && ! empty($wsAssignmentsByUser[$e->user_id]))
                ? $wsAssignmentsByUser[$e->user_id]
                : [(string) $e->company_id => [(int) $e->branch_id]];

            if (empty($assignments[(string) $e->company_id]) && $e->branch_id) {
                $assignments[(string) $e->company_id] = [(int) $e->branch_id];
            }

            $e->setAttribute('workspace_assignments', $assignments);
            $e->setAttribute('placement_info', $placementDetailsMap[$e->id] ?? null);

            return $e;
        });
    }

    public function rules(int $companyId, ?int $ignoreId = null): array
    {
        return [
            'branch_id' => ['required', 'integer', Rule::exists('branches', 'id')->where('company_id', $companyId)],
            'department_id' => ['nullable', 'integer', Rule::exists('departments', 'id')->where('company_id', $companyId)->whereNull('deleted_at')],
            'position_id' => ['nullable', 'integer', Rule::exists('positions', 'id')->where('company_id', $companyId)->whereNull('deleted_at')],
            'manager_id' => array_filter([
                'nullable',
                'integer',
                Rule::exists('employees', 'id')->where('company_id', $companyId)->whereNull('deleted_at'),
                $ignoreId ? Rule::notIn([$ignoreId]) : null,
            ]),
            'employee_code' => [
                'required', 'string', 'max:50',
                Rule::unique('employees', 'employee_code')->where('company_id', $companyId)->whereNull('deleted_at')->ignore($ignoreId),
            ],
            'full_name' => ['required', 'string', 'max:255'],
            'photo' => ['nullable', 'image', 'max:2048'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'employment_status' => ['required', Rule::in(self::STATUS_OPTIONS)],
            'join_date' => ['nullable', 'date'],

            // Identitas & pribadi
            'nik_ktp' => ['nullable', 'digits:16'],
            'gender' => ['nullable', Rule::in(['male', 'female'])],
            'birth_date' => ['nullable', 'date', 'before:today'],
            'marital_status' => ['nullable', Rule::in(['single', 'married', 'divorced', 'widowed'])],
            'address' => ['nullable', 'string', 'max:1000'],

            // Pajak & BPJS
            'npwp' => ['nullable', 'string', 'max:25'],
            'ptkp_status' => ['required', Rule::in(self::PTKP_OPTIONS)],
            'bpjs_kes_number' => ['nullable', 'string', 'max:25'],
            'bpjs_tk_number' => ['nullable', 'string', 'max:25'],
            'is_bpjs_kes_active' => ['boolean'],
            'is_bpjs_tk_active' => ['boolean'],

            // Gaji & bank
            'basic_salary' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_account_number' => ['nullable', 'string', 'max:50'],
            'bank_account_holder' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function create(int $companyId, array $data): Employee
    {
        $this->assertEmployeeQuota($companyId);

        return DB::transaction(function () use ($companyId, $data) {
            $salary = $data['basic_salary'] ?? 0;
            $photo = $data['photo'] ?? null;
            unset($data['basic_salary'], $data['photo']);

            if ($photo instanceof UploadedFile) {
                $stored = app(StorageZoneService::class)->storePrivateFile($photo, [
                    'company_id' => $companyId,
                    'branch_id' => $data['branch_id'] ?? null,
                    'uploaded_by' => auth()->id(),
                    'module' => 'employee_photos',
                ]);
                $data['photo_url'] = $stored['private_ref'];
            }

            $employee = Employee::create(array_merge($data, ['company_id' => $companyId]));
            $this->setBasicSalary($employee, (float) $salary);

            return $employee;
        });
    }

    public function update(Employee $employee, array $data): Employee
    {
        return DB::transaction(function () use ($employee, $data) {
            $salary = $data['basic_salary'] ?? null;
            $photo = $data['photo'] ?? null;
            unset($data['basic_salary'], $data['photo']);

            if ($photo instanceof UploadedFile) {
                $rawOld = $employee->getRawOriginal('photo_url');
                if ($rawOld && str_starts_with((string) $rawOld, '/storage/')) {
                    Storage::disk('public')->delete(str_replace('/storage/', '', (string) $rawOld));
                }
                $stored = app(StorageZoneService::class)->storePrivateFile($photo, [
                    'company_id' => $employee->company_id,
                    'branch_id' => $data['branch_id'] ?? $employee->branch_id,
                    'uploaded_by' => auth()->id(),
                    'module' => 'employee_photos',
                ]);
                $data['photo_url'] = $stored['private_ref'];
            }

            $employee->update($data);

            if ($employee->user_id && isset($data['branch_id'])) {
                $cu = CompanyUser::where('company_id', $employee->company_id)
                    ->where('user_id', $employee->user_id)
                    ->first();

                if ($cu) {
                    $cu->update(['default_branch_id' => $data['branch_id']]);
                    if (! $cu->is_owner) {
                        $this->syncAssignedBranches($cu->id, [(int) $data['branch_id']]);
                    }
                }
            }

            if ($salary !== null) {
                $this->setBasicSalary($employee, (float) $salary);
            }

            return $employee->fresh();
        });
    }

    public function delete(Employee $employee): void
    {
        $employee->delete();
    }

    public function provisionAccount(Employee $employee, array $data): User
    {
        return DB::transaction(function () use ($employee, $data) {
            $user = $employee->user_id ? User::find($employee->user_id) : null;

            if ($user) {
                $updates = [
                    'name' => $employee->full_name,
                    'email' => $data['email'],
                ];
                if (! empty($data['password'])) {
                    $updates['password'] = Hash::make($data['password']);
                }
                $user->update($updates);
            } else {
                $user = User::firstOrCreate(
                    ['email' => $data['email']],
                    [
                        'name' => $employee->full_name,
                        'password' => Hash::make($data['password']),
                    ]
                );

                if (! empty($data['password']) && ! $user->wasRecentlyCreated) {
                    $user->update(['password' => Hash::make($data['password'])]);
                }
            }

            $employee->update([
                'user_id' => $user->id,
                'email' => $data['email'],
            ]);

            $cu = CompanyUser::updateOrCreate(
                ['company_id' => $employee->company_id, 'user_id' => $user->id],
                [
                    'default_branch_id' => $employee->branch_id,
                    'status' => 'active',
                ]
            );

            $isOwner = (bool) $cu->is_owner;
            if (! $isOwner && ($data['role'] ?? 'employee') !== 'hr_admin' && $employee->branch_id) {
                $this->syncAssignedBranches($cu->id, [(int) $employee->branch_id]);
            } elseif ($isOwner || ($data['role'] ?? 'employee') === 'hr_admin') {
                DB::table('branch_user')->where('company_user_id', $cu->id)->delete();
            }

            $roleName = $isOwner ? 'hr_admin' : ($data['role'] ?? 'employee');
            $roleId = DB::table('roles')
                ->where('company_id', $employee->company_id)
                ->where('name', $roleName)
                ->value('id');

            if (! $roleId) {
                $roleId = DB::table('roles')->insertGetId([
                    'company_id' => $employee->company_id,
                    'name' => $roleName,
                    'guard_name' => 'web',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            DB::table('model_has_roles')
                ->where('company_id', $employee->company_id)
                ->where('model_type', User::class)
                ->where('model_id', $user->id)
                ->delete();

            DB::table('model_has_roles')->insert([
                'role_id' => $roleId,
                'company_id' => $employee->company_id,
                'model_type' => User::class,
                'model_id' => $user->id,
            ]);

            // Keep this user's role consistent across any sibling workspaces of the same Owner where they are already assigned
            if (! $isOwner) {
                $siblingIds = app(RbacService::class)->getSiblingCompanyIds((int) $employee->company_id);
                $otherMemberships = CompanyUser::where('user_id', $user->id)
                    ->whereIn('company_id', $siblingIds)
                    ->where('company_id', '!=', $employee->company_id)
                    ->where('is_owner', false)
                    ->pluck('company_id');

                foreach ($otherMemberships as $otherCid) {
                    $otherRoleId = DB::table('roles')
                        ->where('company_id', $otherCid)
                        ->where('name', $roleName)
                        ->value('id');

                    if (! $otherRoleId) {
                        $otherRoleId = DB::table('roles')->insertGetId([
                            'company_id' => $otherCid,
                            'name' => $roleName,
                            'guard_name' => 'web',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }

                    DB::table('model_has_roles')
                        ->where('company_id', $otherCid)
                        ->where('model_type', User::class)
                        ->where('model_id', $user->id)
                        ->delete();

                    DB::table('model_has_roles')->insert([
                        'role_id' => (int) $otherRoleId,
                        'company_id' => $otherCid,
                        'model_type' => User::class,
                        'model_id' => $user->id,
                    ]);
                }
            }

            return $user;
        });
    }

    public function templateCsv(): string
    {
        $example = [
            'IT-001', 'Budi Santoso', 'IT', 'Software Engineer', 'MGR-001', 'HQ', 'budi@perusahaan.co.id', '081234567890',
            '3201010101900001', '12.345.678.9-012.000', 'K/1', 'male', '1990-01-01', 'married', 'Jl. Merdeka No. 1 Jakarta',
            '0001234567890', '12345678901', 'permanent', '2024-01-15',
            'BCA', '1234567890', 'Budi Santoso', '8000000',
        ];

        $out = fopen('php://temp', 'r+');
        fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM agar Excel membaca dengan benar
        fputcsv($out, self::TEMPLATE_COLUMNS);
        fputcsv($out, $example);
        rewind($out);
        $csv = stream_get_contents($out);
        fclose($out);

        return $csv;
    }

    /**
     * Import employees from CSV (Excel "Save as CSV", comma or semicolon).
     * Existing employee_code in the same company is updated, new ones are created.
     *
     * @return array{created:int, updated:int, errors:array<int,string>}
     */
    public function import(int $companyId, UploadedFile $file): array
    {
        $handle = fopen($file->getRealPath(), 'r');
        $firstLine = fgets($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        rewind($handle);

        $header = fgetcsv($handle, 0, $delimiter);
        $header = array_map(fn ($h) => strtolower(trim(str_replace("\xEF\xBB\xBF", '', (string) $h))), $header ?: []);

        $missing = array_diff(['employee_code', 'full_name'], $header);
        if ($missing) {
            fclose($handle);

            return ['created' => 0, 'updated' => 0, 'errors' => ['Kolom wajib tidak ditemukan: ' . implode(', ', $missing)]];
        }

        $branches = Branch::where('company_id', $companyId)->get();
        $defaultBranch = $branches->firstWhere('is_headquarters', true) ?? $branches->first();
        $departments = Department::where('company_id', $companyId)->get();
        $positions = DB::table('positions')
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->get();

        $created = 0;
        $updated = 0;
        $errors = [];
        $line = 1;

        DB::transaction(function () use ($handle, $delimiter, $header, $companyId, $branches, $defaultBranch, $departments, $positions, &$created, &$updated, &$errors, &$line) {
            while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
                $line++;
                if (count(array_filter($row, fn ($v) => trim((string) $v) !== '')) === 0) {
                    continue;
                }

                $raw = array_combine($header, array_pad(array_slice($row, 0, count($header)), count($header), null));
                $raw = array_map(fn ($v) => is_string($v) ? trim($v) : $v, $raw);

                $branchKey = $raw['branch_code'] ?? null;
                $branch = $branchKey
                    ? $branches->first(fn ($b) => strcasecmp((string) $b->code, $branchKey) === 0 || strcasecmp($b->name, $branchKey) === 0)
                    : $defaultBranch;

                $deptKey = $raw['department_code'] ?? null;
                $department = $deptKey
                    ? $departments->first(fn ($d) => strcasecmp((string) $d->code, $deptKey) === 0 || strcasecmp($d->name, $deptKey) === 0)
                    : null;

                $posKey = $raw['position_code'] ?? ($raw['position'] ?? null);
                $position = $posKey
                    ? $positions->first(fn ($p) => strcasecmp((string) $p->code, $posKey) === 0 || strcasecmp((string) $p->title, $posKey) === 0)
                    : null;

                if (! $branch) {
                    $errors[] = "Baris {$line}: cabang '{$branchKey}' tidak ditemukan.";
                    continue;
                }

                $existing = Employee::where('company_id', $companyId)
                    ->where('employee_code', $raw['employee_code'])
                    ->first();

                $mgrKey = $raw['manager_employee_code'] ?? ($raw['manager_code'] ?? null);
                $manager = null;
                if ($mgrKey) {
                    $manager = Employee::where('company_id', $companyId)
                        ->where(function ($q) use ($mgrKey) {
                            $q->where('employee_code', $mgrKey)->orWhere('full_name', $mgrKey);
                        })
                        ->when($existing, fn ($q) => $q->where('id', '!=', $existing->id))
                        ->first();
                }

                $payload = [
                    'branch_id' => $branch->id,
                    'department_id' => $department?->id,
                    'position_id' => $position?->id,
                    'manager_id' => $manager?->id,
                    'employee_code' => $raw['employee_code'] ?? null,
                    'full_name' => $raw['full_name'] ?? null,
                    'email' => $raw['email'] ?: null,
                    'phone' => $raw['phone'] ?: null,
                    'nik_ktp' => $raw['nik_ktp'] ?: null,
                    'npwp' => $raw['npwp'] ?: null,
                    'ptkp_status' => strtoupper($raw['ptkp_status'] ?? '') ?: 'TK/0',
                    'gender' => strtolower($raw['gender'] ?? '') ?: null,
                    'birth_date' => $raw['birth_date'] ?: null,
                    'marital_status' => strtolower($raw['marital_status'] ?? '') ?: null,
                    'address' => $raw['address'] ?: null,
                    'bpjs_kes_number' => $raw['bpjs_kes_number'] ?: null,
                    'bpjs_tk_number' => $raw['bpjs_tk_number'] ?: null,
                    'employment_status' => strtolower($raw['employment_status'] ?? '') ?: 'permanent',
                    'join_date' => $raw['join_date'] ?: null,
                    'bank_name' => $raw['bank_name'] ?: null,
                    'bank_account_number' => $raw['bank_account_number'] ?: null,
                    'bank_account_holder' => $raw['bank_account_holder'] ?: null,
                    'basic_salary' => (float) preg_replace('/[^\d.]/', '', (string) ($raw['basic_salary'] ?? '0')),
                ];

                $validator = Validator::make($payload, $this->rules($companyId, $existing?->id));
                if ($validator->fails()) {
                    $errors[] = "Baris {$line}: " . $validator->errors()->first();
                    continue;
                }

                if ($existing) {
                    $this->update($existing, $validator->validated());
                    $updated++;
                } else {
                    $this->create($companyId, $validator->validated());
                    $created++;
                }
            }
        });

        fclose($handle);

        return compact('created', 'updated', 'errors');
    }

    private function setBasicSalary(Employee $employee, float $amount): void
    {
        $componentId = $this->basicComponentId($employee->company_id);

        DB::table('employee_salaries')->updateOrInsert(
            ['employee_id' => $employee->id, 'salary_component_id' => $componentId],
            [
                'company_id' => $employee->company_id,
                'amount' => $amount,
                'effective_date' => now()->toDateString(),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );
    }

    private function basicComponentId(int $companyId): int
    {
        $id = DB::table('salary_components')
            ->where('company_id', $companyId)
            ->where('code', 'BASIC')
            ->value('id');

        if ($id) {
            return (int) $id;
        }

        return (int) DB::table('salary_components')->insertGetId([
            'company_id' => $companyId,
            'name' => 'Gaji Pokok',
            'code' => 'BASIC',
            'type' => 'earning',
            'calculation_type' => 'fixed',
            'is_taxable' => true,
            'is_bpjs_base' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function basicSalaryMap(array $employeeIds): array
    {
        if (empty($employeeIds)) {
            return [];
        }

        return DB::table('employee_salaries')
            ->join('salary_components', 'salary_components.id', '=', 'employee_salaries.salary_component_id')
            ->whereIn('employee_salaries.employee_id', $employeeIds)
            ->where('salary_components.code', 'BASIC')
            ->pluck('employee_salaries.amount', 'employee_salaries.employee_id')
            ->all();
    }

    private function accountMetaMap(int $companyId, array $userIds): array
    {
        if (empty($userIds) || ! $companyId) {
            return [];
        }

        $rows = DB::table('users')
            ->leftJoin('model_has_roles', function ($join) use ($companyId) {
                $join->on('model_has_roles.model_id', '=', 'users.id')
                    ->where('model_has_roles.company_id', $companyId)
                    ->where('model_has_roles.model_type', User::class);
            })
            ->leftJoin('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->whereIn('users.id', $userIds)
            ->select('users.id', 'users.email', 'roles.name as role_name')
            ->get();

        $map = [];
        foreach ($rows as $row) {
            $map[$row->id] = [
                'email' => $row->email,
                'role' => $row->role_name,
            ];
        }

        return $map;
    }

    /**
     * Batch-load active multi-workspace & multi-branch assignments for a list of user IDs (zero N+1).
     *
     * @param  array<int>  $userIds
     * @return array<int, array<string, array<int>>>
     */
    private function workspaceAssignmentsMap(array $userIds): array
    {
        if (empty($userIds)) {
            return [];
        }

        $companyUsers = DB::table('company_users')
            ->join('companies', 'companies.id', '=', 'company_users.company_id')
            ->whereIn('company_users.user_id', $userIds)
            ->where('company_users.status', 'active')
            ->whereNull('companies.deleted_at')
            ->select('company_users.id', 'company_users.user_id', 'company_users.company_id', 'company_users.default_branch_id')
            ->get();

        if ($companyUsers->isEmpty()) {
            return [];
        }

        $cuIds = $companyUsers->pluck('id')->all();
        $pivots = DB::table('branch_user')
            ->join('branches', 'branches.id', '=', 'branch_user.branch_id')
            ->whereIn('branch_user.company_user_id', $cuIds)
            ->whereNull('branches.deleted_at')
            ->select('branch_user.company_user_id', 'branch_user.branch_id')
            ->get()
            ->groupBy('company_user_id');

        $empBranches = DB::table('employees')
            ->whereIn('user_id', $userIds)
            ->whereNull('deleted_at')
            ->where('employment_status', '!=', 'resigned')
            ->select('user_id', 'company_id', 'branch_id')
            ->get()
            ->keyBy(fn ($r) => $r->user_id . ':' . $r->company_id);

        $result = [];
        foreach ($companyUsers as $cu) {
            $branchIds = ($pivots[$cu->id] ?? collect())
                ->pluck('branch_id')
                ->map(fn ($id) => (int) $id)
                ->values()
                ->all();

            if (empty($branchIds)) {
                $empRow = $empBranches[$cu->user_id . ':' . $cu->company_id] ?? null;
                $fallback = $empRow?->branch_id ?? $cu->default_branch_id;
                if ($fallback) {
                    $branchIds = [(int) $fallback];
                }
            }

            if (! empty($branchIds)) {
                $result[(int) $cu->user_id][(string) $cu->company_id] = $branchIds;
            }
        }

        return $result;
    }

    /**
     * Build rich human-readable PT, Branch, Department, Role, and multi-workspace placement summary
     * for a collection of employees in O(1) batch queries (zero N+1).
     *
     * @param  Collection<int, Employee>  $employees
     * @return array<int, array<string, mixed>>
     */
    public function buildPlacementDetailsMap(Collection $employees, int $currentCompanyId): array
    {
        if ($employees->isEmpty()) {
            return [];
        }

        $userIds = $employees->pluck('user_id')->filter()->unique()->values()->all();
        $deptIds = $employees->pluck('department_id')->filter()->unique()->values()->all();
        $directBranchIds = $employees->pluck('branch_id')->filter()->unique()->values()->all();
        $directCompanyIds = array_values(array_unique(array_filter(array_merge(
            [$currentCompanyId],
            $employees->pluck('company_id')->all()
        ))));

        $companyUsers = empty($userIds)
            ? collect()
            : DB::table('company_users')
                ->join('companies', 'companies.id', '=', 'company_users.company_id')
                ->whereIn('company_users.user_id', $userIds)
                ->where('company_users.status', 'active')
                ->whereNull('companies.deleted_at')
                ->select(
                    'company_users.id',
                    'company_users.user_id',
                    'company_users.company_id',
                    'company_users.default_branch_id',
                    'company_users.is_owner',
                    'companies.name as company_name'
                )
                ->get();

        $allCompanyIds = array_values(array_unique(array_merge(
            $directCompanyIds,
            $companyUsers->pluck('company_id')->map(fn ($id) => (int) $id)->all()
        )));

        $companiesMap = empty($allCompanyIds)
            ? collect()
            : DB::table('companies')->whereIn('id', $allCompanyIds)->pluck('name', 'id');

        $cuIds = $companyUsers->pluck('id')->all();
        $pivotsByCu = empty($cuIds)
            ? collect()
            : DB::table('branch_user')
                ->join('branches', 'branches.id', '=', 'branch_user.branch_id')
                ->whereIn('branch_user.company_user_id', $cuIds)
                ->whereNull('branches.deleted_at')
                ->select('branch_user.company_user_id', 'branches.id as branch_id', 'branches.name as branch_name')
                ->get()
                ->groupBy('company_user_id');

        $allBranchesMap = empty($allCompanyIds) && empty($directBranchIds)
            ? collect()
            : DB::table('branches')
                ->whereNull('deleted_at')
                ->where(function ($q) use ($allCompanyIds, $directBranchIds) {
                    if (! empty($allCompanyIds)) {
                        $q->whereIn('company_id', $allCompanyIds);
                    }
                    if (! empty($directBranchIds)) {
                        $q->orWhereIn('id', $directBranchIds);
                    }
                })
                ->get(['id', 'company_id', 'name']);

        $branchNameById = $allBranchesMap->pluck('name', 'id');
        $branchesByCompany = $allBranchesMap->groupBy('company_id');

        $deptsMap = empty($deptIds)
            ? collect()
            : DB::table('departments')->whereIn('id', $deptIds)->pluck('name', 'id');

        $rolesByUserAndCompany = empty($userIds)
            ? collect()
            : DB::table('model_has_roles')
                ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
                ->where('model_has_roles.model_type', User::class)
                ->whereIn('model_has_roles.model_id', $userIds)
                ->select('model_has_roles.model_id', 'model_has_roles.company_id', 'roles.name as role_name')
                ->get()
                ->keyBy(fn ($r) => $r->model_id . ':' . $r->company_id);

        $empRowsByUserAndCompany = empty($userIds)
            ? collect()
            : DB::table('employees')
                ->whereIn('user_id', $userIds)
                ->whereNull('deleted_at')
                ->where('employment_status', '!=', 'resigned')
                ->select('user_id', 'company_id', 'branch_id')
                ->get()
                ->keyBy(fn ($r) => $r->user_id . ':' . $r->company_id);

        $cuByUser = $companyUsers->groupBy('user_id');

        $out = [];
        foreach ($employees as $emp) {
            $empCid = (int) ($emp->company_id ?: $currentCompanyId);
            $compName = $companiesMap[$empCid] ?? 'Perusahaan';
            $branchName = $emp->branch_id ? ($branchNameById[$emp->branch_id] ?? '-') : '-';
            $deptName = $emp->department_id ? ($deptsMap[$emp->department_id] ?? '-') : '-';
            $roleInCurrent = null;
            $placements = [];

            if ($emp->user_id && isset($cuByUser[$emp->user_id])) {
                foreach ($cuByUser[$emp->user_id] as $cu) {
                    $cid = (int) $cu->company_id;
                    $rKey = $emp->user_id . ':' . $cid;
                    $rName = $cu->is_owner ? 'hr_admin' : ($rolesByUserAndCompany[$rKey]->role_name ?? 'employee');
                    if ($cid === $empCid) {
                        $roleInCurrent = $rName;
                    }

                    if ($cu->is_owner || $rName === 'hr_admin') {
                        $bNames = ($branchesByCompany[$cid] ?? collect())->pluck('name')->values()->all();
                    } else {
                        $pivotRows = $pivotsByCu[$cu->id] ?? collect();
                        if ($pivotRows->isNotEmpty()) {
                            $bNames = $pivotRows->pluck('branch_name')->values()->all();
                        } else {
                            $fallbackBid = $empRowsByUserAndCompany[$rKey]->branch_id ?? $cu->default_branch_id;
                            $bNames = ($fallbackBid && isset($branchNameById[$fallbackBid]))
                                ? [$branchNameById[$fallbackBid]]
                                : [];
                        }
                    }

                    $placements[] = [
                        'company_id' => $cid,
                        'company_name' => $cu->company_name,
                        'is_current' => $cid === $empCid,
                        'role' => $rName,
                        'branches' => $bNames,
                    ];
                }

                // Sort current company first
                usort($placements, fn ($a, $b) => ($b['is_current'] <=> $a['is_current']));
            } else {
                $placements[] = [
                    'company_id' => $empCid,
                    'company_name' => $compName,
                    'is_current' => true,
                    'role' => null,
                    'branches' => $branchName !== '-' ? [$branchName] : [],
                ];
            }

            $out[$emp->id] = [
                'company_name' => $compName,
                'branch_name' => $branchName,
                'department_name' => $deptName,
                'employment_status' => $emp->employment_status,
                'role_name' => $roleInCurrent,
                'placements' => $placements,
            ];
        }

        return $out;
    }

    /**
     * Assign multiple employees simultaneously across ONE OR MULTIPLE companies AND ONE OR MULTIPLE branches per company.
     *
     * @param  array<int>  $employeeIds
     * @param  array<int, array{company_id: int, branch_ids: array<int>}>  $assignments
     * @return array{employee_count: int, workspace_count: int, total_branches: int}
     */
    public function bulkAssignMultiWorkspaces(
        User $actor,
        int $sourceCompanyId,
        array $employeeIds,
        array $assignments,
        bool $revokeUnchecked = false
    ): array {
        if (empty($assignments)) {
            throw ValidationException::withMessages([
                'assignments' => ['Pilih minimal 1 workspace perusahaan dan 1 cabang.'],
            ]);
        }

        // All active workspaces where actor is Owner or hr_admin
        $actorMemberships = CompanyUser::where('user_id', $actor->id)
            ->where('status', 'active')
            ->get()
            ->keyBy('company_id');

        $actorHrCompanyIds = [];
        foreach ($actorMemberships as $cid => $m) {
            $isHr = $m->is_owner || DB::table('model_has_roles')
                ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
                ->where('model_has_roles.company_id', $cid)
                ->where('model_has_roles.model_type', User::class)
                ->where('model_has_roles.model_id', $actor->id)
                ->where('roles.name', 'hr_admin')
                ->exists();

            if ($isHr) {
                $actorHrCompanyIds[] = (int) $cid;
            }
        }

        $validatedAssignments = [];
        $totalBranchesCount = 0;

        foreach ($assignments as $item) {
            $cid = (int) ($item['company_id'] ?? 0);
            $rawBranchIds = array_values(array_unique(array_map('intval', $item['branch_ids'] ?? [])));

            if (! in_array($cid, $actorHrCompanyIds, true)) {
                throw ValidationException::withMessages([
                    'assignments' => ['Anda tidak memiliki akses HR Admin / Owner pada salah satu workspace tujuan.'],
                ]);
            }

            $validBranches = Branch::withoutGlobalScopes()
                ->where('company_id', $cid)
                ->whereIn('id', $rawBranchIds)
                ->whereNull('deleted_at')
                ->pluck('id')
                ->map(fn ($id) => (int) $id)
                ->values()
                ->all();

            if (empty($validBranches)) {
                $compName = Company::withoutGlobalScopes()->where('id', $cid)->value('name') ?? "#{$cid}";
                throw ValidationException::withMessages([
                    'assignments' => ["Pilih minimal 1 cabang pada workspace {$compName}."],
                ]);
            }

            $validatedAssignments[$cid] = $validBranches;
            $totalBranchesCount += count($validBranches);
        }

        $employees = Employee::with('department')
            ->where('company_id', $sourceCompanyId)
            ->whereIn('id', $employeeIds)
            ->get();

        if ($employees->isEmpty()) {
            throw ValidationException::withMessages([
                'employee_ids' => ['Pilih minimal 1 karyawan terlebih dahulu.'],
            ]);
        }

        $salaries = $this->basicSalaryMap($employees->pluck('id')->all());
        $accountMeta = $this->accountMetaMap(
            $sourceCompanyId,
            $employees->pluck('user_id')->filter()->unique()->values()->all()
        );

        DB::transaction(function () use (
            $employees,
            $sourceCompanyId,
            $validatedAssignments,
            $revokeUnchecked,
            $actorHrCompanyIds,
            $salaries,
            $accountMeta
        ) {
            $selectedCompanyIds = array_keys($validatedAssignments);

            foreach ($employees as $emp) {
                $roleName = ($emp->user_id && ! empty($accountMeta[$emp->user_id]['role']))
                    ? $accountMeta[$emp->user_id]['role']
                    : 'employee';
                $salary = (float) ($salaries[$emp->id] ?? 0);

                // 1. Grant / update every checked workspace + its checked branches
                foreach ($validatedAssignments as $targetCompanyId => $validBranchIds) {
                    $primaryBranchId = $validBranchIds[0];

                    if ($targetCompanyId === $sourceCompanyId) {
                        $emp->update(['branch_id' => $primaryBranchId]);

                        if ($emp->user_id) {
                            $this->grantWorkspaceMembership(
                                $emp->user_id,
                                $sourceCompanyId,
                                $primaryBranchId,
                                $validBranchIds,
                                $roleName,
                                $sourceCompanyId
                            );
                        }
                    } else {
                        $targetDeptId = $this->resolveTargetDepartmentId($targetCompanyId, $emp->department);

                        $existingTarget = Employee::withoutGlobalScopes()
                            ->where('company_id', $targetCompanyId)
                            ->whereNull('deleted_at')
                            ->where(function ($q) use ($emp) {
                                if ($emp->user_id) {
                                    $q->where('user_id', $emp->user_id);
                                } elseif ($emp->email) {
                                    $q->where('email', $emp->email);
                                } else {
                                    $q->where('employee_code', $emp->employee_code);
                                }
                            })
                            ->first();

                        if ($existingTarget) {
                            Employee::withoutGlobalScopes()
                                ->where('id', $existingTarget->id)
                                ->update([
                                    'branch_id' => $primaryBranchId,
                                    'department_id' => $targetDeptId ?? $existingTarget->department_id,
                                    'employment_status' => $existingTarget->employment_status === 'resigned' ? 'permanent' : $existingTarget->employment_status,
                                    'resign_date' => null,
                                    'updated_at' => now(),
                                ]);
                        } else {
                            $this->assertEmployeeQuota($targetCompanyId);
                            $newCode = $this->resolveUniqueEmployeeCode($targetCompanyId, $emp->employee_code);
                            $this->cloneEmployeeToCompany($emp, $targetCompanyId, $primaryBranchId, $targetDeptId, $newCode, $salary);
                        }

                        if ($emp->user_id) {
                            $this->grantWorkspaceMembership(
                                $emp->user_id,
                                $targetCompanyId,
                                $primaryBranchId,
                                $validBranchIds,
                                $roleName,
                                $sourceCompanyId
                            );
                        }
                    }
                }

                // 2. Optionally revoke workspaces managed by actor that were unchecked
                if ($revokeUnchecked) {
                    $uncheckedCompanyIds = array_diff($actorHrCompanyIds, $selectedCompanyIds);
                    foreach ($uncheckedCompanyIds as $unselectedCid) {
                        if ($emp->user_id) {
                            $isOwnerThere = CompanyUser::where('company_id', $unselectedCid)
                                ->where('user_id', $emp->user_id)
                                ->where('is_owner', true)
                                ->exists();

                            if ($isOwnerThere) {
                                continue;
                            }

                            DB::table('model_has_roles')
                                ->where('company_id', $unselectedCid)
                                ->where('model_type', User::class)
                                ->where('model_id', $emp->user_id)
                                ->delete();

                            CompanyUser::where('company_id', $unselectedCid)
                                ->where('user_id', $emp->user_id)
                                ->delete();
                        }

                        $empInUnchecked = Employee::withoutGlobalScopes()
                            ->where('company_id', $unselectedCid)
                            ->whereNull('deleted_at')
                            ->where(function ($q) use ($emp) {
                                if ($emp->user_id) {
                                    $q->where('user_id', $emp->user_id);
                                } else {
                                    $q->where('id', $emp->id);
                                }
                            })
                            ->first();

                        if ($empInUnchecked) {
                            $hasHistory = DB::table('payslips')->where('employee_id', $empInUnchecked->id)->exists()
                                || DB::table('attendances')->where('employee_id', $empInUnchecked->id)->exists()
                                || DB::table('leave_requests')->where('employee_id', $empInUnchecked->id)->exists()
                                || DB::table('reimbursements')->where('employee_id', $empInUnchecked->id)->exists();

                            if ($hasHistory) {
                                Employee::withoutGlobalScopes()
                                    ->where('id', $empInUnchecked->id)
                                    ->update(['employment_status' => 'resigned', 'resign_date' => today(), 'updated_at' => now()]);
                            } else {
                                DB::table('employee_salaries')->where('employee_id', $empInUnchecked->id)->delete();
                                Employee::withoutGlobalScopes()->where('id', $empInUnchecked->id)->forceDelete();
                            }
                        }
                    }
                }
            }
        });

        return [
            'employee_count' => $employees->count(),
            'workspace_count' => count($validatedAssignments),
            'total_branches' => $totalBranchesCount,
        ];
    }

    /**
     * Bulk assign / transfer multiple employees to a target workspace (company) and one or more branches.
     *
     * @param  array<int>  $employeeIds
     * @param  array<int>  $targetBranchIds
     * @param  'copy'|'move'  $mode
     * @return array{count:int, target_company:string, target_branch:string, same_company:bool, mode:string}
     */
    public function bulkAssignWorkspaceAndBranch(
        User $actor,
        int $sourceCompanyId,
        array $employeeIds,
        int $targetCompanyId,
        array $targetBranchIds,
        string $mode = 'copy'
    ): array {
        $targetCompany = Company::withoutGlobalScopes()->whereNull('deleted_at')->findOrFail($targetCompanyId);
        $targetMembership = CompanyUser::where('user_id', $actor->id)
            ->where('company_id', $targetCompanyId)
            ->where('status', 'active')
            ->first();

        if (! $targetMembership) {
            throw ValidationException::withMessages([
                'target_company_id' => ['Anda tidak memiliki akses ke workspace tujuan.'],
            ]);
        }

        $hasHrAccessOnTarget = $targetMembership->is_owner || DB::table('model_has_roles')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_has_roles.company_id', $targetCompanyId)
            ->where('model_has_roles.model_type', User::class)
            ->where('model_has_roles.model_id', $actor->id)
            ->where('roles.name', 'hr_admin')
            ->exists();

        if (! $hasHrAccessOnTarget) {
            throw ValidationException::withMessages([
                'target_company_id' => ['Anda memerlukan akses HR Admin / Owner pada workspace tujuan.'],
            ]);
        }

        $targetBranches = Branch::withoutGlobalScopes()
            ->where('company_id', $targetCompanyId)
            ->whereIn('id', $targetBranchIds)
            ->whereNull('deleted_at')
            ->get();

        if ($targetBranches->isEmpty()) {
            throw ValidationException::withMessages([
                'target_branch_ids' => ['Cabang tujuan tidak valid untuk workspace yang dipilih.'],
            ]);
        }

        $primaryBranch = $targetBranches->first();
        $validBranchIds = $targetBranches->pluck('id')->map(fn ($id) => (int) $id)->values()->all();
        $branchSummaryName = $targetBranches->pluck('name')->implode(', ');

        $employees = Employee::with('department')
            ->where('company_id', $sourceCompanyId)
            ->whereIn('id', $employeeIds)
            ->get();

        if ($employees->isEmpty()) {
            throw ValidationException::withMessages([
                'employee_ids' => ['Pilih minimal 1 karyawan terlebih dahulu.'],
            ]);
        }

        $sameCompany = $sourceCompanyId === $targetCompanyId;

        if ($sameCompany) {
            DB::transaction(function () use ($sourceCompanyId, $employees, $primaryBranch, $validBranchIds) {
                $ids = $employees->pluck('id')->all();
                Employee::where('company_id', $sourceCompanyId)
                    ->whereIn('id', $ids)
                    ->update(['branch_id' => $primaryBranch->id, 'updated_at' => now()]);

                $userIds = $employees->pluck('user_id')->filter()->unique()->values()->all();
                if (! empty($userIds)) {
                    $companyUsers = CompanyUser::where('company_id', $sourceCompanyId)
                        ->whereIn('user_id', $userIds)
                        ->get();

                    foreach ($companyUsers as $cu) {
                        $cu->update(['default_branch_id' => $primaryBranch->id]);
                        if (! $cu->is_owner) {
                            $this->syncAssignedBranches($cu->id, $validBranchIds);
                        }
                    }
                }
            });

            return [
                'count' => $employees->count(),
                'target_company' => $targetCompany->name,
                'target_branch' => $branchSummaryName,
                'same_company' => true,
                'mode' => 'branch',
            ];
        }

        $salaries = $this->basicSalaryMap($employees->pluck('id')->all());
        $accountMeta = $this->accountMetaMap(
            $sourceCompanyId,
            $employees->pluck('user_id')->filter()->unique()->values()->all()
        );

        DB::transaction(function () use ($employees, $sourceCompanyId, $targetCompanyId, $primaryBranch, $validBranchIds, $mode, $salaries, $accountMeta) {
            foreach ($employees as $emp) {
                $targetDeptId = $this->resolveTargetDepartmentId($targetCompanyId, $emp->department);
                $roleName = ($emp->user_id && ! empty($accountMeta[$emp->user_id]['role']))
                    ? $accountMeta[$emp->user_id]['role']
                    : 'employee';
                $salary = (float) ($salaries[$emp->id] ?? 0);

                $existingTarget = Employee::withoutGlobalScopes()
                    ->where('company_id', $targetCompanyId)
                    ->whereNull('deleted_at')
                    ->where(function ($q) use ($emp) {
                        if ($emp->user_id) {
                            $q->where('user_id', $emp->user_id);
                        } elseif ($emp->email) {
                            $q->where('email', $emp->email);
                        } else {
                            $q->where('employee_code', $emp->employee_code);
                        }
                    })
                    ->first();

                if ($mode === 'copy') {
                    if ($existingTarget) {
                        Employee::withoutGlobalScopes()
                            ->where('id', $existingTarget->id)
                            ->update([
                                'branch_id' => $primaryBranch->id,
                                'department_id' => $targetDeptId ?? $existingTarget->department_id,
                                'updated_at' => now(),
                            ]);
                    } else {
                        $this->assertEmployeeQuota($targetCompanyId);
                        $newCode = $this->resolveUniqueEmployeeCode($targetCompanyId, $emp->employee_code);
                        $this->cloneEmployeeToCompany($emp, $targetCompanyId, $primaryBranch->id, $targetDeptId, $newCode, $salary);
                    }

                    if ($emp->user_id) {
                        $this->grantWorkspaceMembership($emp->user_id, $targetCompanyId, $primaryBranch->id, $validBranchIds, $roleName);
                    }
                } else {
                    // Mode 'move' (Mutasi ke Workspace Tujuan)
                    $hasHistory = DB::table('payslips')->where('employee_id', $emp->id)->exists()
                        || DB::table('attendances')->where('employee_id', $emp->id)->exists()
                        || DB::table('leave_requests')->where('employee_id', $emp->id)->exists()
                        || DB::table('reimbursements')->where('employee_id', $emp->id)->exists();

                    if ($existingTarget) {
                        Employee::withoutGlobalScopes()
                            ->where('id', $existingTarget->id)
                            ->update([
                                'branch_id' => $primaryBranch->id,
                                'department_id' => $targetDeptId ?? $existingTarget->department_id,
                                'employment_status' => $emp->employment_status === 'resigned' ? 'permanent' : $emp->employment_status,
                                'updated_at' => now(),
                            ]);

                        if ($hasHistory) {
                            $emp->update(['employment_status' => 'resigned', 'resign_date' => today()]);
                        } else {
                            DB::table('employee_salaries')->where('employee_id', $emp->id)->delete();
                            $emp->forceDelete();
                        }
                    } elseif (! $hasHistory) {
                        $this->assertEmployeeQuota($targetCompanyId);
                        $newCode = $this->resolveUniqueEmployeeCode($targetCompanyId, $emp->employee_code);
                        $targetCompId = $this->basicComponentId($targetCompanyId);

                        Employee::withoutGlobalScopes()
                            ->where('id', $emp->id)
                            ->update([
                                'company_id' => $targetCompanyId,
                                'branch_id' => $primaryBranch->id,
                                'department_id' => $targetDeptId,
                                'manager_id' => null,
                                'employee_code' => $newCode,
                                'updated_at' => now(),
                            ]);

                        DB::table('employee_salaries')->updateOrInsert(
                            ['employee_id' => $emp->id, 'salary_component_id' => $targetCompId],
                            [
                                'company_id' => $targetCompanyId,
                                'amount' => $salary,
                                'effective_date' => now()->toDateString(),
                                'updated_at' => now(),
                                'created_at' => now(),
                            ]
                        );
                        DB::table('employee_salaries')
                            ->where('employee_id', $emp->id)
                            ->where('company_id', $sourceCompanyId)
                            ->delete();
                    } else {
                        $this->assertEmployeeQuota($targetCompanyId);
                        $newCode = $this->resolveUniqueEmployeeCode($targetCompanyId, $emp->employee_code);
                        $this->cloneEmployeeToCompany($emp, $targetCompanyId, $primaryBranch->id, $targetDeptId, $newCode, $salary);
                        $emp->update(['employment_status' => 'resigned', 'resign_date' => today()]);
                    }

                    if ($emp->user_id) {
                        $this->grantWorkspaceMembership($emp->user_id, $targetCompanyId, $primaryBranch->id, $validBranchIds, $roleName);

                        $isSourceOwner = CompanyUser::where('company_id', $sourceCompanyId)
                            ->where('user_id', $emp->user_id)
                            ->where('is_owner', true)
                            ->exists();

                        if (! $isSourceOwner) {
                            DB::table('model_has_roles')
                                ->where('company_id', $sourceCompanyId)
                                ->where('model_type', User::class)
                                ->where('model_id', $emp->user_id)
                                ->delete();

                            CompanyUser::where('company_id', $sourceCompanyId)
                                ->where('user_id', $emp->user_id)
                                ->delete();
                        }
                    }
                }
            }
        });

        return [
            'count' => $employees->count(),
            'target_company' => $targetCompany->name,
            'target_branch' => $branchSummaryName,
            'same_company' => false,
            'mode' => $mode,
        ];
    }

    private function resolveTargetDepartmentId(int $targetCompanyId, ?Department $sourceDept): ?int
    {
        if (! $sourceDept) {
            return null;
        }

        $existing = DB::table('departments')
            ->where('company_id', $targetCompanyId)
            ->whereNull('deleted_at')
            ->where(function ($q) use ($sourceDept) {
                if ($sourceDept->code) {
                    $q->where('code', $sourceDept->code)->orWhere('name', $sourceDept->name);
                } else {
                    $q->where('name', $sourceDept->name);
                }
            })
            ->value('id');

        if ($existing) {
            return (int) $existing;
        }

        return (int) DB::table('departments')->insertGetId([
            'company_id' => $targetCompanyId,
            'name' => $sourceDept->name,
            'code' => $sourceDept->code,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function resolveUniqueEmployeeCode(int $targetCompanyId, string $preferredCode): string
    {
        $exists = DB::table('employees')
            ->where('company_id', $targetCompanyId)
            ->where('employee_code', $preferredCode)
            ->exists();

        if (! $exists) {
            return $preferredCode;
        }

        $prefix = preg_replace('/\d+$/', '', $preferredCode) ?: ($preferredCode . '-');
        $i = 1;
        do {
            $candidate = $prefix . str_pad((string) $i, 3, '0', STR_PAD_LEFT);
            $taken = DB::table('employees')
                ->where('company_id', $targetCompanyId)
                ->where('employee_code', $candidate)
                ->exists();
            $i++;
        } while ($taken && $i < 9999);

        return $candidate;
    }

    private function cloneEmployeeToCompany(
        Employee $source,
        int $targetCompanyId,
        int $targetBranchId,
        ?int $targetDeptId,
        string $employeeCode,
        float $basicSalary
    ): Employee {
        $clone = new Employee([
            'company_id' => $targetCompanyId,
            'branch_id' => $targetBranchId,
            'user_id' => $source->user_id,
            'department_id' => $targetDeptId,
            'employee_code' => $employeeCode,
            'full_name' => $source->full_name,
            'photo_url' => $source->photo_url,
            'email' => $source->email,
            'phone' => $source->phone,
            'nik_ktp' => $source->nik_ktp,
            'npwp' => $source->npwp,
            'ptkp_status' => $source->ptkp_status,
            'bpjs_kes_number' => $source->bpjs_kes_number,
            'bpjs_tk_number' => $source->bpjs_tk_number,
            'is_bpjs_kes_active' => $source->is_bpjs_kes_active,
            'is_bpjs_tk_active' => $source->is_bpjs_tk_active,
            'gender' => $source->gender,
            'birth_date' => $source->birth_date,
            'marital_status' => $source->marital_status,
            'address' => $source->address,
            'employment_status' => $source->employment_status === 'resigned' ? 'permanent' : $source->employment_status,
            'join_date' => $source->join_date ?? today(),
            'bank_name' => $source->bank_name,
            'bank_account_number' => $source->bank_account_number,
            'bank_account_holder' => $source->bank_account_holder,
        ]);
        $clone->company_id = $targetCompanyId;
        $clone->saveQuietly();

        $compId = $this->basicComponentId($targetCompanyId);
        DB::table('employee_salaries')->updateOrInsert(
            ['employee_id' => $clone->id, 'salary_component_id' => $compId],
            [
                'company_id' => $targetCompanyId,
                'amount' => $basicSalary,
                'effective_date' => now()->toDateString(),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        return $clone;
    }

    private function grantWorkspaceMembership(
        int $userId,
        int $targetCompanyId,
        int $primaryBranchId,
        array $allowedBranchIds,
        string $roleName,
        ?int $sourceCompanyId = null
    ): void {
        $cu = CompanyUser::updateOrCreate(
            ['company_id' => $targetCompanyId, 'user_id' => $userId],
            [
                'default_branch_id' => $primaryBranchId,
                'status' => 'active',
            ]
        );

        $isOwner = (bool) $cu->is_owner;
        $effectiveRole = $isOwner ? 'hr_admin' : $roleName;

        if (! $isOwner && $effectiveRole !== 'hr_admin') {
            $this->syncAssignedBranches($cu->id, $allowedBranchIds);
        } else {
            DB::table('branch_user')->where('company_user_id', $cu->id)->delete();
        }

        $roleId = DB::table('roles')
            ->where('company_id', $targetCompanyId)
            ->where('name', $effectiveRole)
            ->value('id');

        if (! $roleId) {
            $roleId = DB::table('roles')->insertGetId([
                'company_id' => $targetCompanyId,
                'name' => $effectiveRole,
                'guard_name' => 'web',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Always keep custom role permissions synced from source company when assigning across workspaces
        if ($sourceCompanyId && $sourceCompanyId !== $targetCompanyId && ! in_array($effectiveRole, RbacService::SYSTEM_ROLES, true)) {
            $sourceRoleId = DB::table('roles')
                ->where('company_id', $sourceCompanyId)
                ->where('name', $effectiveRole)
                ->value('id');

            if ($sourceRoleId) {
                $permIds = DB::table('role_has_permissions')
                    ->where('role_id', $sourceRoleId)
                    ->pluck('permission_id');

                DB::table('role_has_permissions')->where('role_id', $roleId)->delete();
                foreach ($permIds as $pid) {
                    DB::table('role_has_permissions')->insert([
                        'role_id' => $roleId,
                        'permission_id' => (int) $pid,
                    ]);
                }
            }
        }

        DB::table('model_has_roles')
            ->where('company_id', $targetCompanyId)
            ->where('model_type', User::class)
            ->where('model_id', $userId)
            ->delete();

        DB::table('model_has_roles')->insert([
            'role_id' => $roleId,
            'company_id' => $targetCompanyId,
            'model_type' => User::class,
            'model_id' => $userId,
        ]);
    }

    private function syncAssignedBranches(int $companyUserId, array $branchIds): void
    {
        DB::table('branch_user')->where('company_user_id', $companyUserId)->delete();

        $now = now();
        foreach (array_unique(array_map('intval', $branchIds)) as $bId) {
            if ($bId > 0) {
                DB::table('branch_user')->insert([
                    'company_user_id' => $companyUserId,
                    'branch_id' => $bId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function resolveEmployeePhotoUrl(?Employee $employee): ?string
    {
        if (! $employee || ! $employee->photo_url) {
            return null;
        }

        $raw = trim((string) $employee->photo_url);
        if ($raw === '') {
            return null;
        }
        if (str_starts_with($raw, 'http://') || str_starts_with($raw, 'https://')) {
            return $raw;
        }

        $version = $employee->updated_at?->timestamp ?? 1;

        return "/api/v1/mobile/media/employees/{$employee->id}/photo?v={$version}";
    }

    /**
     * Resolve direct supervisor/manager for an employee.
     * Priority:
     * 1. Explicit employees.manager_id
     * 2. Active user with Manager role (or manager.* permission) assigned to the same branch,
     *    preferring the same department first, then any manager on that branch.
     */
    public function resolveDirectSupervisor(Employee $employee): ?array
    {
        $companyId = (int) $employee->company_id;

        if ($employee->manager_id) {
            $direct = Employee::withoutGlobalScopes()
                ->with(['branch:id,name', 'department:id,name'])
                ->where('company_id', $companyId)
                ->where('id', $employee->manager_id)
                ->whereNull('deleted_at')
                ->first();

            if ($direct) {
                $roleName = $direct->user_id
                    ? DB::table('model_has_roles')
                        ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
                        ->where('model_has_roles.company_id', $companyId)
                        ->where('model_has_roles.model_type', User::class)
                        ->where('model_has_roles.model_id', $direct->user_id)
                        ->value('roles.name')
                    : null;

                return [
                    'id' => (int) $direct->id,
                    'user_id' => $direct->user_id ? (int) $direct->user_id : null,
                    'full_name' => $direct->full_name,
                    'employee_code' => $direct->employee_code,
                    'email' => $direct->email,
                    'phone' => $direct->phone,
                    'photo_url' => $this->resolveEmployeePhotoUrl($direct),
                    'role_name' => $roleName ?: 'manager',
                    'branch_name' => $direct->branch?->name,
                    'department_name' => $direct->department?->name,
                    'source' => 'direct',
                ];
            }
        }

        // Auto-resolve from users assigned a Manager role (or manager.* permission) in the same company & branch
        $managerPermRoleIds = DB::table('role_has_permissions')
            ->join('permissions', 'permissions.id', '=', 'role_has_permissions.permission_id')
            ->whereIn('permissions.name', [
                'manager.dashboard.view',
                'manager.directory.manage',
                'manager.leaves.approve',
                'manager.attendance.manage',
                'manager.performance.review',
            ])
            ->pluck('role_has_permissions.role_id')
            ->all();

        $candidates = DB::table('company_users')
            ->join('users', 'users.id', '=', 'company_users.user_id')
            ->join('model_has_roles', function ($join) use ($companyId) {
                $join->on('model_has_roles.model_id', '=', 'company_users.user_id')
                    ->where('model_has_roles.model_type', User::class)
                    ->where('model_has_roles.company_id', $companyId);
            })
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('company_users.company_id', $companyId)
            ->where('company_users.status', 'active')
            ->when($employee->user_id, fn ($q) => $q->where('company_users.user_id', '!=', $employee->user_id))
            ->whereNotIn('roles.name', ['hr_admin', 'finance', 'employee'])
            ->where(function ($q) use ($managerPermRoleIds) {
                $q->where('roles.name', 'manager');
                if (! empty($managerPermRoleIds)) {
                    $q->orWhereIn('roles.id', $managerPermRoleIds);
                }
            })
            ->select(
                'company_users.id as company_user_id',
                'company_users.user_id',
                'company_users.default_branch_id',
                'users.name as user_name',
                'users.email as user_email',
                'roles.name as role_name'
            )
            ->get()
            ->unique('user_id')
            ->values();

        if ($candidates->isEmpty()) {
            return null;
        }

        $cuIds = $candidates->pluck('company_user_id')->all();
        $userIds = $candidates->pluck('user_id')->all();

        $branchMap = DB::table('branch_user')
            ->whereIn('company_user_id', $cuIds)
            ->get()
            ->groupBy('company_user_id')
            ->map(fn ($rows) => $rows->pluck('branch_id')->map(fn ($id) => (int) $id)->all());

        $empByUser = Employee::withoutGlobalScopes()
            ->with(['branch:id,name', 'department:id,name'])
            ->where('company_id', $companyId)
            ->whereIn('user_id', $userIds)
            ->whereNull('deleted_at')
            ->get()
            ->keyBy('user_id');

        $empBranchId = $employee->branch_id ? (int) $employee->branch_id : null;
        $empDeptId = $employee->department_id ? (int) $employee->department_id : null;

        $scored = $candidates->map(function ($cand) use ($branchMap, $empByUser, $empBranchId, $empDeptId) {
            /** @var Employee|null $mgrEmp */
            $mgrEmp = $empByUser->get($cand->user_id);

            $assignedBranchIds = $branchMap->get($cand->company_user_id, []);
            if ($cand->default_branch_id) {
                $assignedBranchIds[] = (int) $cand->default_branch_id;
            }
            if ($mgrEmp?->branch_id) {
                $assignedBranchIds[] = (int) $mgrEmp->branch_id;
            }
            $assignedBranchIds = array_values(array_unique($assignedBranchIds));

            $matchesBranch = $empBranchId ? in_array($empBranchId, $assignedBranchIds, true) : true;
            if (! $matchesBranch) {
                return null;
            }

            $matchesDept = $empDeptId && $mgrEmp && (int) $mgrEmp->department_id === $empDeptId;
            $priority = $matchesDept ? 3 : 2;
            $isCanonicalManager = $cand->role_name === 'manager' ? 1 : 0;

            return [
                'priority' => $priority,
                'canonical' => $isCanonicalManager,
                'user_id' => (int) $cand->user_id,
                'candidate' => $cand,
                'employee' => $mgrEmp,
                'matched_branch_id' => $empBranchId ?: ($assignedBranchIds[0] ?? null),
                'source' => $matchesDept ? 'auto_branch_department' : 'auto_branch',
            ];
        })->filter()->sortBy([
            ['priority', 'desc'],
            ['canonical', 'desc'],
            ['user_id', 'asc'],
        ])->values();

        $best = $scored->first();
        if (! $best) {
            return null;
        }

        /** @var Employee|null $mgrEmp */
        $mgrEmp = $best['employee'];
        $cand = $best['candidate'];
        $branchName = $best['matched_branch_id']
            ? DB::table('branches')->where('id', $best['matched_branch_id'])->value('name')
            : $mgrEmp?->branch?->name;

        return [
            'id' => $mgrEmp ? (int) $mgrEmp->id : null,
            'user_id' => (int) $cand->user_id,
            'full_name' => $mgrEmp?->full_name ?? $cand->user_name,
            'employee_code' => $mgrEmp?->employee_code,
            'email' => $mgrEmp?->email ?? $cand->user_email,
            'phone' => $mgrEmp?->phone,
            'photo_url' => $this->resolveEmployeePhotoUrl($mgrEmp),
            'role_name' => $cand->role_name,
            'branch_name' => $branchName,
            'department_name' => $mgrEmp?->department?->name,
            'source' => $best['source'],
        ];
    }

    private function assertEmployeeQuota(int $companyId): void
    {
        $company = Company::find($companyId);
        if (! $company || $company->billing_type !== 'flat' || $company->max_employees === null) {
            return;
        }

        $activeCount = Employee::withoutGlobalScopes()
            ->where('company_id', $companyId)
            ->whereNull('deleted_at')
            ->where('employment_status', '!=', 'resigned')
            ->count();

        if ($activeCount >= $company->max_employees) {
            throw ValidationException::withMessages([
                'employee_code' => ["Kuota karyawan paket Flat ({$company->max_employees} karyawan) sudah penuh. Upgrade paket untuk menambah karyawan."],
            ]);
        }
    }
}
