<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ManagerPortalController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Manager/TeamDashboard', [
            'stats' => [
                'present' => 0,
                'pending_leaves' => 0,
                'pending_reimbursements' => 0,
                'total_team' => 0,
            ],
        ]);
    }

    public function leaveApprovals(): Response
    {
        return Inertia::render('Manager/LeaveApproval', [
            'requests' => LeaveRequest::with('employee:id,full_name')
                ->where('status', 'pending')
                ->latest()
                ->get(),
        ]);
    }

    public function updateLeaveApproval(Request $request, LeaveRequest $leaveRequest): RedirectResponse
    {
        $request->validate(['status' => 'required|in:approved_manager,rejected']);
        $leaveRequest->update(['status' => $request->status]);

        return back();
    }
}
