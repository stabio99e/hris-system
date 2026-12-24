<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Company;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProfileController extends Controller
{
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
        $employee->setAttribute('department_name', $departmentName);
        $employee->setAttribute('company_name', $company?->name);

        return response()->json(['data' => $employee]);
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
