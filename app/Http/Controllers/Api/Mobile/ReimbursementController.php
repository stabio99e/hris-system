<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Reimbursement;
use App\Services\ReimbursementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReimbursementController extends Controller
{
    public function __construct(private ReimbursementService $reimbursementService) {}

    public function index(): JsonResponse
    {
        $companyId = (int) app('currentCompanyId');
        $employee = app()->bound('currentEmployee') ? app('currentEmployee') : null;

        $categories = DB::table('reimbursement_categories')
            ->where('company_id', $companyId)
            ->select('id', 'name', 'max_limit_per_claim', 'requires_receipt')
            ->get();

        if ($categories->isEmpty()) {
            $defaults = ['Transportasi', 'Kesehatan & Medis', 'Perjalanan Dinas', 'Operasional'];
            foreach ($defaults as $catName) {
                DB::table('reimbursement_categories')->insert([
                    'company_id' => $companyId,
                    'name' => $catName,
                    'requires_receipt' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            $categories = DB::table('reimbursement_categories')
                ->where('company_id', $companyId)
                ->select('id', 'name', 'max_limit_per_claim', 'requires_receipt')
                ->get();
        }

        $claims = $employee
            ? Reimbursement::where('employee_id', $employee->id)->orderByDesc('created_at')->limit(20)->get()
            : collect();

        return response()->json([
            'data' => $claims,
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => 'required|integer|exists:reimbursement_categories,id',
            'title' => 'required|string|max:255',
            'claim_date' => 'nullable|date',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string',
            'items.*.amount' => 'required|numeric|min:1',
            'items.*.expense_date' => 'required|date',
            'items.*.receipt_url' => 'nullable|string',
        ]);

        $claim = $this->reimbursementService->submitClaim(app('currentEmployee'), $data);

        return response()->json(['message' => 'Reimbursement submitted.', 'data' => $claim], 201);
    }
}
