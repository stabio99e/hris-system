<?php

namespace App\Services;

class PricingService
{
    public function getPlans(): array
    {
        return [
            [
                'id' => 'starter',
                'name' => 'Starter',
                'price' => 'Rp 15.000',
                'unit' => '/ karyawan / bulan',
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
                'desc' => 'Lengkap dengan Payroll Indonesia, Finance Portal, dan Multi-Cabang.',
                'included' => [
                    '1 Perusahaan + Multi-Cabang Unlimited',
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
