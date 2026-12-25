<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use Illuminate\Validation\ValidationException;

class PricingService
{
    public function getLimits(string $plan, string $billingType = 'per_employee'): array
    {
        $maxEmployees = $billingType === 'flat'
            ? match ($plan) {
                'starter' => 20,
                'business' => 60,
                default => null,
            }
            : null;

        return match ($plan) {
            'starter' => ['max_companies' => 1, 'max_branches' => 1, 'max_employees' => $maxEmployees],
            'business' => ['max_companies' => 3, 'max_branches' => null, 'max_employees' => $maxEmployees],
            'enterprise' => ['max_companies' => null, 'max_branches' => null, 'max_employees' => null],
            default => ['max_companies' => 1, 'max_branches' => 1, 'max_employees' => $maxEmployees],
        };
    }

    /**
     * Matriks fitur resmi sesuai tabel perbandingan paket (Starter / Business / Enterprise).
     */
    public function getFeatures(?string $plan): array
    {
        $normalized = strtolower(trim((string) ($plan ?: 'starter')));

        return match ($normalized) {
            'enterprise' => [
                'multi_company' => true,
                'multi_branch' => true,
                'payroll' => true,
                'reimbursement' => true,
                'manager_portal' => true,
                'finance_portal' => true,
                'performance' => true,
                'training' => true,
                'recruitment' => true,
            ],
            'business' => [
                'multi_company' => true,
                'multi_branch' => true,
                'payroll' => true,
                'reimbursement' => true,
                'manager_portal' => true,
                'finance_portal' => true,
                'performance' => false,
                'training' => false,
                'recruitment' => false,
            ],
            default => [ // starter
                'multi_company' => false,
                'multi_branch' => false,
                'payroll' => false,
                'reimbursement' => false,
                'manager_portal' => false,
                'finance_portal' => false,
                'performance' => false,
                'training' => false,
                'recruitment' => false,
            ],
        };
    }

    public function hasFeature(?string $plan, string $feature): bool
    {
        $features = $this->getFeatures($plan);

        return (bool) ($features[$feature] ?? true);
    }

    public function requiredPlanFor(string $feature): string
    {
        return match ($feature) {
            'performance', 'training', 'recruitment' => 'Enterprise',
            'payroll', 'reimbursement', 'manager_portal', 'finance_portal', 'multi_branch', 'multi_company' => 'Business',
            default => 'Business',
        };
    }

    public function featureLabel(string $feature): string
    {
        return match ($feature) {
            'payroll' => 'Payroll Otomatis, BPJS, PPh 21 TER & Slip Gaji',
            'reimbursement' => 'Reimbursement, Expense & Kopra Mandiri CSV',
            'manager_portal' => 'Portal Manager',
            'finance_portal' => 'Portal Finance',
            'performance' => 'KPI Cycles & Performance Review',
            'training' => 'Training Management & Sertifikasi',
            'recruitment' => 'Recruitment Pipeline',
            'multi_branch' => 'Multi-Cabang (Branch)',
            'multi_company' => 'Multi-Workspace Perusahaan',
            default => ucfirst(str_replace('_', ' ', $feature)),
        };
    }

    public function assertFeature(Company|int|null $companyOrId, string $feature): void
    {
        $company = $companyOrId instanceof Company
            ? $companyOrId
            : ($companyOrId ? Company::find((int) $companyOrId) : null);

        $plan = $company?->subscription_plan ?? 'starter';

        if (! $this->hasFeature($plan, $feature)) {
            $required = $this->requiredPlanFor($feature);
            $label = $this->featureLabel($feature);
            $currentLabel = ucfirst($plan);

            abort(
                403,
                "Fitur {$label} hanya tersedia mulai paket {$required}. Paket perusahaan Anda saat ini adalah {$currentLabel}. Silakan upgrade paket di menu Company Settings."
            );
        }
    }

    public function assertBranchQuota(Company $company, int $adding = 1): void
    {
        $limits = $this->getLimits($company->subscription_plan ?? 'starter', $company->billing_type ?? 'per_employee');
        if ($limits['max_branches'] === null) {
            return;
        }

        $branchCount = Branch::where('company_id', $company->id)->count();
        if (($branchCount + $adding) > $limits['max_branches']) {
            throw ValidationException::withMessages([
                'name' => ["Paket {$company->subscription_plan} maksimal {$limits['max_branches']} cabang. Upgrade ke Business/Enterprise untuk multi-cabang."],
            ]);
        }
    }

    public function calculateOrderAmount(string $plan, string $billingType = 'flat', int $employeeCount = 10): int
    {
        if ($billingType === 'per_employee') {
            $rate = match ($plan) {
                'starter' => 15000,
                'business' => 29000,
                'enterprise' => 49000,
                default => 29000,
            };

            return max(1, $employeeCount) * $rate;
        }

        return match ($plan) {
            'starter' => 199000,
            'business' => 499000,
            'enterprise' => 990000,
            default => 499000,
        };
    }

    public function getPlans(): array
    {
        return [
            [
                'id' => 'starter',
                'name' => 'Starter',
                'price' => 'Rp 15.000',
                'unit' => '/ karyawan / bulan',
                'flat_price' => 'Rp 199.000',
                'flat_unit' => '/ bulan (maks. 20 karyawan)',
                'desc' => 'Cocok untuk bisnis berkembang dengan 1 perusahaan & 1 cabang.',
                'included' => [
                    '1 Workspace Perusahaan & 1 Cabang',
                    'Employee Mobile (Android & iOS)',
                    'Absensi GPS & Selfie Opsional',
                    'Shift & Jadwal Kerja',
                    'Cuti & Izin Online (Leave Balance)',
                    'Pengumuman & Dokumen Perusahaan',
                ],
                'excluded' => [
                    'Multi-Cabang & Switch Workspace',
                    'Payroll Otomatis (BPJS & PPh 21 TER)',
                    'Uang Makan Berbasis Kehadiran',
                    'Reimbursement & Finance Portal',
                    'KPI, Training & Recruitment',
                ],
                'cta' => 'Mulai Gratis 14 Hari',
                'highlighted' => false,
            ],
            [
                'id' => 'business',
                'name' => 'Business',
                'price' => 'Rp 29.000',
                'unit' => '/ karyawan / bulan',
                'flat_price' => 'Rp 499.000',
                'flat_unit' => '/ bulan (maks. 60 karyawan)',
                'desc' => 'Lengkap dengan Payroll Indonesia, Finance Portal, dan Multi-Cabang.',
                'included' => [
                    'Maks. 3 Workspace Perusahaan + Multi-Cabang Unlimited',
                    'Semua fitur Starter',
                    'Payroll Otomatis (BPJS Kes, JHT, JKK, JKM, JP)',
                    'PPh 21 Skema TER (PP 58/2023) & Slip Gaji PDF',
                    'Tunjangan Uang Makan Berbasis Kehadiran',
                    'Reimbursement, Expense & Payment Batch',
                    'Manager, HR & Finance Portal',
                ],
                'excluded' => [
                    'Multi-Company Workspace Switcher',
                    'KPI, Performance Review & Training',
                    'Recruitment Pipeline (Job Posting & Applicant)',
                ],
                'cta' => 'Pilih Paket Business',
                'highlighted' => true,
            ],
            [
                'id' => 'enterprise',
                'name' => 'Enterprise',
                'price' => 'Custom',
                'unit' => 'sesuai kebutuhan',
                'flat_price' => 'Custom',
                'flat_unit' => 'sesuai kebutuhan',
                'desc' => 'Untuk grup perusahaan dengan banyak entitas & kebutuhan khusus.',
                'included' => [
                    'Multi-Company & Multi-Branch Switcher',
                    'Semua fitur Business',
                    'KPI Cycles & Performance Review',
                    'Training Management & Sertifikasi',
                    'Recruitment (Job Posting & Applicant Pipeline)',
                    'Enkripsi Data Sensitif (NIK, NPWP, BPJS, Bank)',
                    'Audit Log Lengkap & Dedicated Support',
                ],
                'excluded' => [],
                'cta' => 'Hubungi Tim Kami',
                'highlighted' => false,
            ],
        ];
    }
}
