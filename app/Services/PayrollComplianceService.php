<?php

namespace App\Services;

use App\Models\Company;
use App\Models\Employee;
use Illuminate\Support\Facades\DB;

class PayrollComplianceService
{
    public function __construct(private PayrollService $payrollService)
    {
    }

    /**
     * Ringkasan Rekonsiliasi Tahunan PPh 21 Pasal 17 UU HPP (1721-A1) per karyawan.
     */
    public function getAnnual1721Summary(int $companyId, int $year, ?int $branchId = null): array
    {
        $this->payrollService->ensureSchema();

        $rows = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->join('employees', 'employees.id', '=', 'payslips.employee_id')
            ->where('payslips.company_id', $companyId)
            ->where('payroll_runs.period_year', $year)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->orderBy('employees.full_name')
            ->orderBy('payroll_runs.period_month')
            ->get([
                'payslips.employee_id',
                'payslips.basic_salary',
                'payslips.meal_allowance_amount',
                'payslips.overtime_amount',
                'payslips.bonus_amount',
                'payslips.total_earnings',
                'payslips.gross_taxable_income',
                'payslips.pph21_amount',
                'payslips.bpjs_jht_employee',
                'payslips.bpjs_jp_employee',
                'payslips.ptkp_status',
                'payroll_runs.period_month',
                'employees.full_name',
                'employees.employee_code',
                'employees.npwp',
            ]);

        $grouped = [];
        foreach ($rows as $row) {
            $empId = (int) $row->employee_id;
            if (! isset($grouped[$empId])) {
                $grouped[$empId] = [
                    'employee_id' => $empId,
                    'full_name' => $row->full_name,
                    'employee_code' => $row->employee_code,
                    'npwp' => $this->safeDecrypt($row->npwp),
                    'ptkp_status' => $row->ptkp_status ?: 'TK/0',
                    'months_worked' => 0,
                    'annual_gross' => 0.0,
                    'annual_total_earnings' => 0.0,
                    'annual_jht_jp_employee' => 0.0,
                    'jan_nov_pph21' => 0.0,
                    'dec_pph21' => 0.0,
                    'total_pph21_withheld' => 0.0,
                ];
            }

            $gross = (float) $row->gross_taxable_income > 0
                ? (float) $row->gross_taxable_income
                : (float) $row->total_earnings;

            $grouped[$empId]['months_worked']++;
            $grouped[$empId]['annual_gross'] += $gross;
            $grouped[$empId]['annual_total_earnings'] += (float) $row->total_earnings;
            $grouped[$empId]['annual_jht_jp_employee'] += (float) $row->bpjs_jht_employee + (float) $row->bpjs_jp_employee;
            $grouped[$empId]['total_pph21_withheld'] += (float) $row->pph21_amount;

            if ((int) $row->period_month < 12) {
                $grouped[$empId]['jan_nov_pph21'] += (float) $row->pph21_amount;
            } else {
                $grouped[$empId]['dec_pph21'] += (float) $row->pph21_amount;
            }
        }

        $result = [];
        foreach ($grouped as $item) {
            $months = max(1, min(12, $item['months_worked']));
            $biayaJabatan = round(min($item['annual_gross'] * 0.05, min(6000000.0, $months * 500000.0)), 2);
            $netAnnual = max(0.0, round($item['annual_gross'] - $biayaJabatan - $item['annual_jht_jp_employee'], 2));
            $ptkpAmount = $this->resolvePtkpAmount($item['ptkp_status']);
            $pkp = max(0.0, floor(max(0.0, $netAnnual - $ptkpAmount) / 1000.0) * 1000.0);
            $annualPph21 = $this->computePasal17Tax($pkp);
            $decemberAdjustment = round($annualPph21 - $item['jan_nov_pph21'], 2);

            $result[] = array_merge($item, [
                'biaya_jabatan' => $biayaJabatan,
                'net_annual_income' => $netAnnual,
                'ptkp_amount' => $ptkpAmount,
                'pkp' => $pkp,
                'annual_pph21_pasal17' => $annualPph21,
                'december_adjustment' => $decemberAdjustment,
            ]);
        }

        return $result;
    }

    public function resolvePtkpAmount(string $ptkpStatus): float
    {
        return match (strtoupper(trim($ptkpStatus))) {
            'TK/1', 'K/0' => 58500000.0,
            'TK/2', 'K/1' => 63000000.0,
            'TK/3', 'K/2' => 67500000.0,
            'K/3' => 72000000.0,
            default => 54000000.0, // TK/0
        };
    }

    /**
     * Tarif Progresif Pasal 17 UU HPP:
     * 0 - 60jt (5%), >60 - 250jt (15%), >250 - 500jt (25%), >500jt - 5M (30%), >5M (35%).
     */
    public function computePasal17Tax(float $pkp): float
    {
        if ($pkp <= 0) {
            return 0.0;
        }

        $tax = 0.0;
        $brackets = [
            [60000000.0, 0.05],
            [250000000.0, 0.15],
            [500000000.0, 0.25],
            [5000000000.0, 0.30],
            [INF, 0.35],
        ];

        $prev = 0.0;
        foreach ($brackets as [$limit, $rate]) {
            if ($pkp <= $prev) {
                break;
            }
            $taxableSlice = min($pkp, $limit) - $prev;
            $tax += $taxableSlice * $rate;
            $prev = $limit;
        }

        return round($tax, 2);
    }

    public function exportPph21Csv(int $companyId, int $month, int $year, ?int $branchId = null): array
    {
        $this->payrollService->ensureSchema();

        $rows = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->join('employees', 'employees.id', '=', 'payslips.employee_id')
            ->where('payslips.company_id', $companyId)
            ->where('payroll_runs.period_month', $month)
            ->where('payroll_runs.period_year', $year)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->orderBy('employees.full_name')
            ->get([
                'employees.employee_code',
                'employees.full_name',
                'employees.npwp',
                'payslips.ptkp_status',
                'payslips.ter_category',
                'payslips.ter_rate',
                'payslips.gross_taxable_income',
                'payslips.pph21_amount',
                'payroll_runs.status',
            ]);

        $lines = [
            ['Masa Pajak', 'Tahun Pajak', 'NIK / Kode', 'Nama Karyawan', 'NPWP', 'Status PTKP', 'Kategori TER', 'Penghasilan Bruto Pajak', 'Tarif TER (%)', 'PPh 21 Dipotong', 'Status Batch'],
        ];

        foreach ($rows as $row) {
            $lines[] = [
                $month,
                $year,
                $row->employee_code,
                $row->full_name,
                $this->safeDecrypt($row->npwp) ?: '-',
                $row->ptkp_status,
                $row->ter_category,
                number_format((float) $row->gross_taxable_income, 2, '.', ''),
                number_format((float) $row->ter_rate * 100, 2, '.', ''),
                number_format((float) $row->pph21_amount, 2, '.', ''),
                strtoupper((string) $row->status),
            ];
        }

        return [
            'filename' => sprintf('pelaporan-pph21-%04d-%02d.csv', $year, $month),
            'content' => $this->toCsvString($lines),
        ];
    }

    public function exportBpjsCsv(int $companyId, int $month, int $year, ?int $branchId = null): array
    {
        $this->payrollService->ensureSchema();

        $rows = DB::table('payslips')
            ->join('payroll_runs', 'payroll_runs.id', '=', 'payslips.payroll_run_id')
            ->join('employees', 'employees.id', '=', 'payslips.employee_id')
            ->where('payslips.company_id', $companyId)
            ->where('payroll_runs.period_month', $month)
            ->where('payroll_runs.period_year', $year)
            ->when($branchId, fn ($q) => $q->where('employees.branch_id', $branchId))
            ->orderBy('employees.full_name')
            ->get([
                'employees.employee_code',
                'employees.full_name',
                'employees.bpjs_kes_number',
                'employees.bpjs_tk_number',
                'payslips.basic_salary',
                'payslips.bpjs_kes_company',
                'payslips.bpjs_kes_employee',
                'payslips.bpjs_jht_company',
                'payslips.bpjs_jht_employee',
                'payslips.bpjs_jkk_company',
                'payslips.bpjs_jkm_company',
                'payslips.bpjs_jp_company',
                'payslips.bpjs_jp_employee',
            ]);

        $lines = [
            ['Periode', 'NIK / Kode', 'Nama Karyawan', 'No BPJS Kesehatan', 'No BPJS TK', 'Gaji Pokok', 'BPJS Kes PT (4%)', 'BPJS Kes Kary (1%)', 'JHT PT (3.7%)', 'JHT Kary (2%)', 'JKK PT', 'JKM PT (0.3%)', 'JP PT (2%)', 'JP Kary (1%)', 'Total Iuran'],
        ];

        $period = sprintf('%02d/%04d', $month, $year);
        foreach ($rows as $row) {
            $total = (float) $row->bpjs_kes_company + (float) $row->bpjs_kes_employee
                + (float) $row->bpjs_jht_company + (float) $row->bpjs_jht_employee
                + (float) $row->bpjs_jkk_company + (float) $row->bpjs_jkm_company
                + (float) $row->bpjs_jp_company + (float) $row->bpjs_jp_employee;

            $lines[] = [
                $period,
                $row->employee_code,
                $row->full_name,
                $this->safeDecrypt($row->bpjs_kes_number) ?: '-',
                $this->safeDecrypt($row->bpjs_tk_number) ?: '-',
                number_format((float) $row->basic_salary, 2, '.', ''),
                number_format((float) $row->bpjs_kes_company, 2, '.', ''),
                number_format((float) $row->bpjs_kes_employee, 2, '.', ''),
                number_format((float) $row->bpjs_jht_company, 2, '.', ''),
                number_format((float) $row->bpjs_jht_employee, 2, '.', ''),
                number_format((float) $row->bpjs_jkk_company, 2, '.', ''),
                number_format((float) $row->bpjs_jkm_company, 2, '.', ''),
                number_format((float) $row->bpjs_jp_company, 2, '.', ''),
                number_format((float) $row->bpjs_jp_employee, 2, '.', ''),
                number_format($total, 2, '.', ''),
            ];
        }

        return [
            'filename' => sprintf('pelaporan-bpjs-%04d-%02d.csv', $year, $month),
            'content' => $this->toCsvString($lines),
        ];
    }

    /**
     * Render PDF Formulir 1721-A1 (Bukti Pemotongan Pajak Penghasilan Pasal 21 Tahunan).
     */
    public function render1721A1Pdf(int $companyId, int $employeeId, int $year): string
    {
        $summaryRows = $this->getAnnual1721Summary($companyId, $year);
        $record = collect($summaryRows)->firstWhere('employee_id', $employeeId);
        if (! $record) {
            abort(404, 'Data rekonsiliasi 1721-A1 untuk karyawan dan tahun ini tidak ditemukan.');
        }

        $company = Company::withoutGlobalScopes()->find($companyId);
        $employee = Employee::withoutGlobalScopes()->with(['department', 'branch'])->find($employeeId);

        $stream = '';
        $pageW = 595.28;
        $pageH = 841.89;
        $margin = 42.0;
        $contentW = $pageW - ($margin * 2);
        $right = $pageW - $margin;

        $fillRect = static function (float $x, float $y, float $w, float $h, float $r, float $g, float $b) use (&$stream): void {
            $stream .= sprintf("%.3f %.3f %.3f rg %.2f %.2f %.2f %.2f re f\n", $r, $g, $b, $x, $y, $w, $h);
        };
        $strokeRect = static function (float $x, float $y, float $w, float $h, float $r, float $g, float $b, float $lw = 0.8) use (&$stream): void {
            $stream .= sprintf("%.2f w %.3f %.3f %.3f RG %.2f %.2f %.2f %.2f re S\n", $lw, $r, $g, $b, $x, $y, $w, $h);
        };
        $esc = static function (string $t): string {
            $clean = preg_replace('/[^\x20-\x7E]/', '', str_replace(['•', '–', '—', "\r", "\n"], ['-', '-', '-', ' ', ' '], $t)) ?? '';
            return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $clean);
        };
        $text = static function (float $x, float $y, string $t, float $size, bool $bold, float $r, float $g, float $b) use (&$stream, $esc): void {
            $font = $bold ? '/F2' : '/F1';
            $stream .= sprintf("BT %s %.2f Tf %.3f %.3f %.3f rg %.2f %.2f Td (%s) Tj ET\n", $font, $size, $r, $g, $b, $x, $y, $esc($t));
        };
        $rp = static fn (float $v): string => 'Rp ' . number_format($v, 0, ',', '.');

        // Header
        $fillRect(0, $pageH - 96, $pageW, 96, 0.043, 0.169, 0.424);
        $text($margin, $pageH - 36, 'FORMULIR 1721 - A1', 16, true, 1, 1, 1);
        $text($margin, $pageH - 54, 'BUKTI PEMOTONGAN PAJAK PENGHASILAN PASAL 21 BAGI PEGAWAI TETAP', 9, false, 0.82, 0.9, 1);
        $text($margin, $pageH - 72, 'Tahun Pajak: ' . $year . '  |  Pemotong: ' . (string) ($company?->name ?? 'TepatHR.ID'), 9.5, true, 1, 1, 1);

        // Identitas Penerima
        $y = $pageH - 118;
        $fillRect($margin, $y - 76, $contentW, 76, 0.969, 0.980, 0.996);
        $strokeRect($margin, $y - 76, $contentW, 76, 0.886, 0.910, 0.941);
        $text($margin + 12, $y - 18, 'A. IDENTITAS PENERIMA PENGHASILAN YANG DIPOTONG', 8.8, true, 0.043, 0.169, 0.424);
        $text($margin + 12, $y - 36, 'Nama: ' . $record['full_name'] . ' (' . $record['employee_code'] . ')', 8.8, false, 0.08, 0.1, 0.15);
        $text($margin + 12, $y - 52, 'NPWP: ' . ($record['npwp'] ?: '-') . '   |   Status PTKP: ' . $record['ptkp_status'], 8.8, false, 0.08, 0.1, 0.15);
        $text($margin + 12, $y - 68, 'Unit / Cabang: ' . ($employee?->branch?->name ?? '-') . '   |   Masa Perolehan: ' . $record['months_worked'] . ' bulan', 8.5, false, 0.35, 0.42, 0.52);

        $y -= 96;
        $fillRect($margin, $y - 24, $contentW, 24, 0.082, 0.369, 0.937);
        $text($margin + 12, $y - 16, 'B. RINCIAN PENGHASILAN & PENGHITUNGAN PPh PASAL 21 (UU HPP PASAL 17)', 8.8, true, 1, 1, 1);

        $rows = [
            ['1. Penghasilan Bruto Setahun (Gaji, Tunjangan, Lembur, Bonus, Premi PT)', $rp((float) $record['annual_gross']), false],
            ['2. Pengurang: Biaya Jabatan (5%, maks. Rp 6.000.000/tahun)', '- ' . $rp((float) $record['biaya_jabatan']), false],
            ['3. Pengurang: Iuran Pensiun / JHT & JP Ditanggung Karyawan', '- ' . $rp((float) $record['annual_jht_jp_employee']), false],
            ['4. Penghasilan Neto Setahun (1 - 2 - 3)', $rp((float) $record['net_annual_income']), true],
            ['5. Penghasilan Tidak Kena Pajak (PTKP - ' . $record['ptkp_status'] . ')', '- ' . $rp((float) $record['ptkp_amount']), false],
            ['6. Penghasilan Kena Pajak (PKP - dibulatkan ribuan ke bawah)', $rp((float) $record['pkp']), true],
            ['7. PPh Pasal 21 Terutang Setahun (Tarif Progresif Pasal 17)', $rp((float) $record['annual_pph21_pasal17']), true],
            ['8. PPh Pasal 21 Telah Dipotong Masa Jan - Nov (Skema TER)', $rp((float) $record['jan_nov_pph21']), false],
            ['9. Selisih / PPh 21 Masa Pajak Terakhir (Desember)', $rp((float) $record['december_adjustment']), true],
            ['10. Total PPh 21 Tercatat Dipotong di Slip Gaji (' . $year . ')', $rp((float) $record['total_pph21_withheld']), false],
        ];

        $ry = $y - 44;
        foreach ($rows as [$label, $val, $bold]) {
            $text($margin + 12, $ry, $label, 8.6, $bold, 0.118, 0.161, 0.231);
            // Approximate right alignment using fixed x for values
            $text($right - 135, $ry, $val, 8.8, $bold, 0.067, 0.094, 0.153);
            $ry -= 22;
        }

        $boxBottom = $ry - 10;
        $strokeRect($margin, $boxBottom, $contentW, ($y - 24) - $boxBottom, 0.886, 0.910, 0.941);

        $y = $boxBottom - 26;
        $text($margin, $y, 'Dokumen ini dihasilkan otomatis oleh modul Payroll Compliance TepatHR.ID.', 8.2, false, 0.392, 0.455, 0.545);
        $text($margin, $y - 14, 'Tanggal Cetak: ' . now()->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB', 8, false, 0.580, 0.639, 0.722);
        $text($right - 160, $y, 'Pemotong Pajak (HR / Finance)', 8.8, true, 0.118, 0.161, 0.231);
        $text($right - 160, $y - 42, (string) ($company?->name ?? 'TepatHR.ID'), 8.5, false, 0.392, 0.455, 0.545);

        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => sprintf('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2f %.2f] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>', $pageW, $pageH),
            4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
            5 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
            6 => sprintf("<< /Length %d >>\nstream\n%sendstream", strlen($stream), $stream),
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [0];
        foreach ($objects as $num => $body) {
            $offsets[$num] = strlen($pdf);
            $pdf .= "{$num} 0 obj\n{$body}\nendobj\n";
        }
        $xrefOffset = strlen($pdf);
        $count = count($objects) + 1;
        $pdf .= "xref\n0 {$count}\n0000000000 65535 f \n";
        for ($i = 1; $i <= count($objects); $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }
        $pdf .= "trailer\n<< /Size {$count} /Root 1 0 R >>\nstartxref\n{$xrefOffset}\n%%EOF";

        return $pdf;
    }

    private function toCsvString(array $rows): string
    {
        $handle = fopen('php://temp', 'r+');
        foreach ($rows as $row) {
            fputcsv($handle, $row);
        }
        rewind($handle);
        $csv = stream_get_contents($handle) ?: '';
        fclose($handle);

        return "\xEF\xBB\xBF" . $csv;
    }

    private function safeDecrypt(?string $value): string
    {
        if (! $value) {
            return '';
        }
        try {
            return (string) decrypt($value);
        } catch (\Throwable) {
            return '';
        }
    }
}
