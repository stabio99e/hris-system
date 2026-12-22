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
        'employee_code', 'full_name', 'department_code', 'branch_code', 'email', 'phone',
        'nik_ktp', 'npwp', 'ptkp_status', 'gender', 'birth_date', 'marital_status', 'address',
        'bpjs_kes_number', 'bpjs_tk_number', 'employment_status', 'join_date',
        'bank_name', 'bank_account_number', 'bank_account_holder', 'basic_salary',
    ];

    /**
     * Paginated employees of the active company, with department, branch and current basic salary.
     */
    public function list(?int $branchId = null, ?string $search = null, ?int $departmentId = null, int $perPage = 15)
    {
        $paginator = Employee::with(['branch:id,name', 'department:id,code,name'])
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
        $userIds = $paginator->getCollection()->pluck('user_id')->filter()->unique()->values()->all();
        $accounts = $this->accountMetaMap(
            app()->bound('currentCompanyId') ? (int) app('currentCompanyId') : 0,
            $userIds
        );

        return $paginator->through(function (Employee $e) use ($salaries, $accounts) {
            $e->setAttribute('basic_salary', (float) ($salaries[$e->id] ?? 0));
            $meta = $e->user_id ? ($accounts[$e->user_id] ?? null) : null;
            $e->setAttribute('account_role', $meta['role'] ?? null);
            $e->setAttribute('account_email', $meta['email'] ?? null);

            return $e;
        });
    }

    public function rules(int $companyId, ?int $ignoreId = null): array
    {
        return [
            'branch_id' => ['required', 'integer', Rule::exists('branches', 'id')->where('company_id', $companyId)],
            'department_id' => ['nullable', 'integer', Rule::exists('departments', 'id')->where('company_id', $companyId)->whereNull('deleted_at')],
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
                $data['photo_url'] = '/storage/' . $photo->store("employees/{$companyId}", 'public');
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
                if ($employee->photo_url) {
                    Storage::disk('public')->delete(str_replace('/storage/', '', $employee->photo_url));
                }
                $data['photo_url'] = '/storage/' . $photo->store("employees/{$employee->company_id}", 'public');
            }

            $employee->update($data);

            if ($employee->user_id && isset($data['branch_id'])) {
                CompanyUser::where('company_id', $employee->company_id)
                    ->where('user_id', $employee->user_id)
                    ->update(['default_branch_id' => $data['branch_id']]);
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

            CompanyUser::updateOrCreate(
                ['company_id' => $employee->company_id, 'user_id' => $user->id],
                [
                    'default_branch_id' => $employee->branch_id,
                    'status' => 'active',
                ]
            );

            $isOwner = CompanyUser::where('company_id', $employee->company_id)
                ->where('user_id', $user->id)
                ->where('is_owner', true)
                ->exists();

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

            return $user;
        });
    }

    public function templateCsv(): string
    {
        $example = [
            'IT-001', 'Budi Santoso', 'IT', 'HQ', 'budi@perusahaan.co.id', '081234567890',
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

        $created = 0;
        $updated = 0;
        $errors = [];
        $line = 1;

        DB::transaction(function () use ($handle, $delimiter, $header, $companyId, $branches, $defaultBranch, $departments, &$created, &$updated, &$errors, &$line) {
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

                if (! $branch) {
                    $errors[] = "Baris {$line}: cabang '{$branchKey}' tidak ditemukan.";
                    continue;
                }

                $existing = Employee::where('company_id', $companyId)
                    ->where('employee_code', $raw['employee_code'])
                    ->first();

                $payload = [
                    'branch_id' => $branch->id,
                    'department_id' => $department?->id,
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
