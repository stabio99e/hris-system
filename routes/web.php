<?php

use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Portal\FinancePortalController;
use App\Http\Controllers\Portal\HrPortalController;
use App\Http\Controllers\Portal\ManagerPortalController;
use App\Http\Controllers\RegistrationOrderController;
use App\Http\Middleware\ResolveWorkspaceContext;
use App\Services\PricingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function (PricingService $pricingService) {
    return Inertia::render('Landing', [
        'plans' => $pricingService->getPlans(),
    ]);
});

Route::get('/login', function () {
    return Inertia::render('Auth/Login');
})->name('login');

Route::post('/login', function (Request $request) {
    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    if (Auth::attempt($credentials, $request->boolean('remember'))) {
        $request->session()->regenerate();
        return redirect()->intended('/portal/hr/dashboard');
    }

    return back()->withErrors([
        'email' => 'Email atau kata sandi salah.',
    ]);
});

Route::post('/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();
    return redirect('/login');
});

Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
Route::post('/register', [RegisteredUserController::class, 'store']);

Route::get('/registration-orders', [RegistrationOrderController::class, 'index']);
Route::post('/registration-orders/{order}/approve', [RegistrationOrderController::class, 'approve']);
Route::post('/registration-orders/{order}/reject', [RegistrationOrderController::class, 'reject']);

Route::prefix('portal')->middleware(['auth', ResolveWorkspaceContext::class])->group(function () {
    // Manager Portal
    Route::prefix('manager')->group(function () {
        Route::get('dashboard', [ManagerPortalController::class, 'dashboard']);
        Route::get('leave-approvals', [ManagerPortalController::class, 'leaveApprovals']);
        Route::post('leave-approvals/{leaveRequest}', [ManagerPortalController::class, 'updateLeaveApproval']);
    });

    // HR & Admin Portal
    Route::prefix('hr')->group(function () {
        Route::get('dashboard', [HrPortalController::class, 'dashboard']);
        Route::get('employees', [HrPortalController::class, 'employees']);
        Route::get('employees/template', [HrPortalController::class, 'downloadEmployeeTemplate']);
        Route::post('employees/import', [HrPortalController::class, 'importEmployees']);
        Route::post('employees', [HrPortalController::class, 'storeEmployee']);
        Route::put('employees/{id}', [HrPortalController::class, 'updateEmployee'])->whereNumber('id');
        Route::delete('employees/{id}', [HrPortalController::class, 'destroyEmployee'])->whereNumber('id');

        Route::get('recruitment', [HrPortalController::class, 'recruitment']);
        Route::post('recruitment', [HrPortalController::class, 'storeRecruitment']);
        Route::put('recruitment/{id}', [HrPortalController::class, 'updateRecruitment']);
        Route::delete('recruitment/{id}', [HrPortalController::class, 'destroyRecruitment']);

        Route::get('organization', [HrPortalController::class, 'organization']);
        Route::post('organization', [HrPortalController::class, 'storeOrganization']);
        Route::put('organization/{id}', [HrPortalController::class, 'updateOrganization']);
        Route::delete('organization/{id}', [HrPortalController::class, 'destroyOrganization']);
        Route::get('organization/template', [HrPortalController::class, 'downloadOrganizationTemplate']);
        Route::post('organization/import', [HrPortalController::class, 'importOrganization']);

        Route::get('attendance-config', [HrPortalController::class, 'attendanceConfig']);
        Route::post('attendance-config', [HrPortalController::class, 'saveAttendanceConfig']);

        Route::get('shifts', [HrPortalController::class, 'shifts']);
        Route::post('shifts', [HrPortalController::class, 'storeShift']);
        Route::put('shifts/{id}', [HrPortalController::class, 'updateShift']);
        Route::delete('shifts/{id}', [HrPortalController::class, 'destroyShift']);

        Route::get('leave-policies', [HrPortalController::class, 'leavePolicies']);
        Route::post('leave-policies', [HrPortalController::class, 'storeLeavePolicy']);
        Route::put('leave-policies/{id}', [HrPortalController::class, 'updateLeavePolicy']);
        Route::delete('leave-policies/{id}', [HrPortalController::class, 'destroyLeavePolicy']);
        Route::get('payroll', [HrPortalController::class, 'payroll']);
        Route::post('payroll/run', [HrPortalController::class, 'runPayroll']);
        Route::get('performance', [HrPortalController::class, 'performance']);
        Route::get('trainings', [HrPortalController::class, 'trainings']);
        Route::get('documents', [HrPortalController::class, 'documents']);
        Route::get('reports', [HrPortalController::class, 'reports']);
        Route::get('roles', [HrPortalController::class, 'roles']);
        Route::get('settings', [HrPortalController::class, 'settings']);
    });

    // Finance Portal
    Route::prefix('finance')->group(function () {
        Route::get('dashboard', [FinancePortalController::class, 'dashboard']);
        Route::get('payroll-verification', [FinancePortalController::class, 'payrollVerification']);
        Route::post('payroll-verification/{payrollRun}/verify', [FinancePortalController::class, 'verifyPayroll']);
    });
});
