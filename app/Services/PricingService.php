<?php

namespace App\Services;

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
