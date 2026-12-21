<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function show(): JsonResponse
    {
        $employee = app('currentEmployee')->load(['branch', 'manager', 'user']);

        return response()->json(['data' => $employee]);
    }

    public function update(Request $request): JsonResponse
    {
        $employee = app('currentEmployee');
        $data = $request->validate([
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string',
            'bank_name' => 'nullable|string|max:100',
            'bank_account_number' => 'nullable|string|max:50',
            'bank_account_holder' => 'nullable|string|max:100',
        ]);

        $employee->update($data);

        return response()->json(['message' => 'Profile updated.', 'data' => $employee->fresh()]);
    }
}
