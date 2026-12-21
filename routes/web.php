<?php

use App\Http\Controllers\Portal\FinancePortalController;
use App\Http\Controllers\Portal\HrPortalController;
use App\Http\Controllers\Portal\ManagerPortalController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect('/portal/manager/dashboard');
});

Route::get('/login', function () {
    return Inertia::render('Auth/Login');
})->name('login');

Route::prefix('portal')->group(function () {
    // Manager Portal
    Route::prefix('manager')->group(function () {
        Route::get('dashboard', [ManagerPortalController::class, 'dashboard']);
        Route::get('leave-approvals', [ManagerPortalController::class, 'leaveApprovals']);
        Route::post('leave-approvals/{leaveRequest}', [ManagerPortalController::class, 'updateLeaveApproval']);
    });

    // HR & Admin Portal
    Route::prefix('hr')->group(function () {
        Route::get('employees', [HrPortalController::class, 'employees']);
        Route::get('payroll', [HrPortalController::class, 'payroll']);
        Route::post('payroll/run', [HrPortalController::class, 'runPayroll']);
    });

    // Finance Portal
    Route::prefix('finance')->group(function () {
        Route::get('payroll-verification', [FinancePortalController::class, 'payrollVerification']);
        Route::post('payroll-verification/{payrollRun}/verify', [FinancePortalController::class, 'verifyPayroll']);
    });
});
