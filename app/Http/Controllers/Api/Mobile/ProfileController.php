<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Employee;
use App\Services\EmployeeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class ProfileController extends Controller
{
    public function __construct(private EmployeeService $employeeService) {}

    public function show(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $company = Company::withoutGlobalScopes()->find($companyId);

        if (! app()->bound('currentEmployee')) {
            $user = request()->user();

            return response()->json([
                'data' => [
                    'id' => null,
                    'company_id' => $companyId,
                    'company_name' => $company?->name ?? '-',
                    'employee_code' => 'OWNER',
                    'full_name' => $user?->name ?? '-',
                    'employment_status' => 'permanent',
                    'department_name' => 'Owner / Administrator',
                    'user' => $user,
                    'branch' => null,
                ],
            ]);
        }

        $employee = app('currentEmployee')->load(['branch', 'manager', 'user']);
        $departmentName = $employee->department_id
            ? DB::table('departments')->where('id', $employee->department_id)->value('name')
            : null;
        $positionTitle = $employee->position_id
            ? DB::table('positions')->where('id', $employee->position_id)->whereNull('deleted_at')->value('title')
            : null;
        $employee->setAttribute('department_name', $departmentName);
        $employee->setAttribute('position_title', $positionTitle);
        $employee->setAttribute('company_name', $company?->name);
        $employee->setAttribute('photo_display_url', $this->employeeService->resolveEmployeePhotoUrl($employee));
        $employee->setAttribute('supervisor', $this->employeeService->resolveDirectSupervisor($employee));

        return response()->json(['data' => $employee]);
    }

    public function photo(int $id): Response
    {
        $employee = Employee::withoutGlobalScopes()
            ->where('id', $id)
            ->whereNull('deleted_at')
            ->first();

        if (! $employee || ! $employee->photo_url) {
            return response()->noContent(404);
        }

        $raw = trim((string) $employee->photo_url);
        if (str_starts_with($raw, 'http://') || str_starts_with($raw, 'https://')) {
            return redirect()->away($raw);
        }

        $relativePath = ltrim(preg_replace('#^/?storage/#', '', $raw), '/');
        if ($relativePath === '' || str_contains($relativePath, '..') || ! Storage::disk('public')->exists($relativePath)) {
            return response()->noContent(404);
        }

        $fullPath = Storage::disk('public')->path($relativePath);

        return response()->file($fullPath, [
            'Access-Control-Allow-Origin' => '*',
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        if (! app()->bound('currentEmployee')) {
            return response()->json(['message' => 'Profil karyawan tidak ditemukan.'], 422);
        }

        $employee = app('currentEmployee');
        $data = $request->validate([
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string|max:500',
            'bank_name' => 'nullable|string|max:100',
            'bank_account_number' => 'nullable|string|max:50',
            'bank_account_holder' => 'nullable|string|max:100',
        ]);

        $employee->update($data);

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'data' => $employee->fresh(['branch', 'user']),
        ]);
    }
}
