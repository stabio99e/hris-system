<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Company;
use Illuminate\Validation\ValidationException;

class PricingService
{
    /**
     * Normalisasi nama modul/paket agar data lama (starter/business/enterprise) tetap kompatibel.
     * - attendance   : Modul Absensi & Core HRIS
     * - payroll      : Modul Payroll & Finance Service
     * - full_service : Full Service (Absensi + Payroll + Semua Modul)
     */
    public function normalizePlan(?string $plan): string
    {
        return match (strtolower(trim((string) ($plan ?: 'full_service')))) {
            'attendance', 'absensi', 'starter' => 'attendance',
            'payroll', 'payroll_service' => 'payroll',
            'full_service', 'full', 'business', 'enterprise' => 'full_service',
            default => 'full_service',
        };
    }

    public function planDisplayName(?string $plan): string
    {
        return match ($this->normalizePlan($plan)) {
            'attendance' => 'Modul Absensi',
            'payroll' => 'Payroll Service',
            'full_service' => 'Full Service',
            default => 'Full Service',
        };
    }

    public function getLimits(string $plan, string $billingType = 'per_employee'): array
    {
        // Kuota perusahaan, cabang, dan karyawan kini fleksibel sesuai negosiasi sales (diatur via company.max_employees di Ops).
        return [
            'max_companies' => null,
            'max_branches' => null,
            'max_employees' => null,
        ];
    }

    /**
     * Matriks akses modul TepatHR.ID:
     * - attendance   : Fokus Absensi GPS/Selfie, Shift, Cuti, Dokumen, KPI, Training, Recruitment, Portal HR & Manager.
     * - payroll      : Fokus Payroll Otomatis, BPJS, PPh 21 TER, Slip Gaji, Reimbursement, Expense, Kopra Mandiri, Portal HR & Finance.
     * - full_service : Seluruh modul Absensi + Payroll Service terbuka penuh.
     */
    public function getFeatures(?string $plan): array
    {
        $normalized = $this->normalizePlan($plan);

        return match ($normalized) {
            'attendance' => [
                'attendance' => true,
                'shift' => true,
                'leave' => true,
                'documents' => true,
                'performance' => true,
                'training' => true,
                'recruitment' => true,
                'manager_portal' => true,
                'payroll' => false,
                'reimbursement' => false,
                'finance_portal' => false,
            ],
            'payroll' => [
                'attendance' => false,
                'shift' => false,
                'leave' => false,
                'documents' => true,
                'performance' => false,
                'training' => false,
                'recruitment' => false,
                'manager_portal' => false,
                'payroll' => true,
                'reimbursement' => true,
                'finance_portal' => true,
            ],
            default => [ // full_service
                'attendance' => true,
                'shift' => true,
                'leave' => true,
                'documents' => true,
                'performance' => true,
                'training' => true,
                'recruitment' => true,
                'manager_portal' => true,
                'payroll' => true,
                'reimbursement' => true,
                'finance_portal' => true,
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
            'payroll', 'reimbursement', 'finance_portal' => 'Payroll Service',
            'attendance', 'shift', 'leave', 'manager_portal', 'performance', 'training', 'recruitment' => 'Modul Absensi',
            default => 'Full Service',
        };
    }

    public function featureLabel(string $feature): string
    {
        return match ($feature) {
            'attendance' => 'Absensi GPS & Kamera Selfie',
            'shift' => 'Shift & Jadwal Kerja',
            'leave' => 'Cuti, Izin & Leave Policy',
            'payroll' => 'Payroll Otomatis, BPJS, PPh 21 TER & Slip Gaji',
            'reimbursement' => 'Reimbursement, Expense & Ekspor CSV Payroll',
            'manager_portal' => 'Portal Manager',
            'finance_portal' => 'Portal Finance',
            'performance' => 'KPI Cycles & Performance Review',
            'training' => 'Training Management & Sertifikasi',
            'recruitment' => 'Recruitment Pipeline',
            default => ucfirst(str_replace('_', ' ', $feature)),
        };
    }

    public function assertFeature(Company|int|null $companyOrId, string $feature): void
    {
        $company = $companyOrId instanceof Company
            ? $companyOrId
            : ($companyOrId ? Company::find((int) $companyOrId) : null);

        $plan = $this->normalizePlan($company?->subscription_plan);

        if (! $this->hasFeature($plan, $feature)) {
            $required = $this->requiredPlanFor($feature);
            $label = $this->featureLabel($feature);
            $currentLabel = $this->planDisplayName($plan);

            abort(
                403,
                "Fitur {$label} termasuk dalam {$required} atau Full Service. Layanan aktif perusahaan Anda saat ini adalah {$currentLabel}. Hubungi tim sales kami untuk mengaktifkan modul ini."
            );
        }
    }

    public function assertBranchQuota(Company $company, int $adding = 1): void
    {
        // Multi-cabang tersedia fleksibel sesuai kesepakatan paket demo/sales.
    }

    public function calculateOrderAmount(string $plan, string $billingType = 'custom', int $employeeCount = 10): int
    {
        // Harga ditentukan melalui sesi konsultasi & negosiasi dengan tim sales.
        return 0;
    }

    public function getPlans(): array
    {
        return [
            [
                'id' => 'attendance',
                'name' => 'Modul Absensi & Core HRIS',
                'badge' => 'Absensi & SDM',
                'desc' => 'Dirancang untuk perusahaan yang ingin menertibkan kehadiran multi-cabang, shift kerja, cuti, dan administrasi karyawan.',
                'included' => [
                    'Aplikasi Mobile Karyawan (Android & Web)',
                    'Absensi GPS Geofencing & Kamera Selfie Langsung',
                    'Shift & Auto-Generate Jadwal Kerja Multi-Cabang',
                    'Pengajuan Cuti, Izin & Leave Policy Otomatis',
                    'Database Karyawan, Struktur Organisasi & Dokumen Surat',
                    'KPI, Training Management, Klaim Hadir Susulan & Recruitment',
                    'Portal HR & Portal Manager Terpisah',
                ],
                'cta' => 'Booking Demo Modul Absensi',
                'highlighted' => false,
            ],
            [
                'id' => 'full_service',
                'name' => 'Full Service (Absensi + Payroll)',
                'badge' => 'Paling Lengkap',
                'desc' => 'Solusi HRIS & Payroll end-to-end dalam satu ekosistem terpadu — dari absen masuk karyawan hingga transfer gaji massal.',
                'included' => [
                    'Seluruh fitur Modul Absensi & Core HRIS',
                    'Seluruh fitur Modul Payroll & Finance Service',
                    'Sinkronisasi otomatis kehadiran, keterlambatan & uang makan ke Payroll',
                    'Multi-Perusahaan & Multi-Cabang (Workspace Switcher)',
                    '4 Portal Terpadu: HR, Manager, Finance & Mobile Karyawan',
                    'Private Multi-Zone Storage & Enkripsi Data Sensitif AES-256',
                    'Pendampingan Onboarding & Konsultasi Implementasi',
                ],
                'cta' => 'Booking Demo Full Service',
                'highlighted' => true,
            ],
            [
                'id' => 'payroll',
                'name' => 'Modul Payroll & Finance Service',
                'badge' => 'Penggajian & Pajak',
                'desc' => 'Khusus tim HR & Finance yang ingin mengotomatisasi hitung gaji, BPJS, PPh 21 TER, reimbursement, dan transfer bank massal.',
                'included' => [
                    'Perhitungan Gaji Otomatis (BPJS Kesehatan, JHT, JKK, JKM, JP)',
                    'PPh 21 Skema TER Sesuai PP 58/2023 & Slip Gaji PDF',
                    'Reimbursement, Expense Management & Verifikasi Finance',
                    'Alur Persetujuan Berlapis HR → Finance & Revisi Slip Gaji',
                    'Ekspor CSV Bulk Transfer Payroll Perbankan',
                    'Database Karyawan, Dokumen Perusahaan & Slip Gaji di Mobile',
                    'Portal HR & Portal Finance Terpisah',
                ],
                'cta' => 'Booking Demo Payroll Service',
                'highlighted' => false,
            ],
        ];
    }
}
