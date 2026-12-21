<?php

namespace App\Http\Controllers\Api\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Reimbursement;
use App\Services\ReimbursementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReimbursementController extends Controller
{
    public function __construct(private ReimbursementService $reimbursementService) {}

    public function index(): JsonResponse
    {
        $claims = Reimbursement::where('employee_id', app('currentEmployee')->id)
            ->orderByDesc('created_at')
            ->paginate(15);

        return response()->json($claims);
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
