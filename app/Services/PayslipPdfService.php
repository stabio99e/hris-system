<?php

namespace App\Services;

use App\Models\Company;
use App\Models\Payslip;
use Illuminate\Support\Facades\DB;

/**
 * Pure-PHP, zero-dependency A4 PDF 1.4 generator for official TepatHR.ID payslips.
 * Uses base-14 Helvetica & Helvetica-Bold fonts for universal viewer compatibility.
 */
class PayslipPdfService
{
    private const PAGE_WIDTH = 595.28;
    private const PAGE_HEIGHT = 841.89;
    private const MARGIN = 42.0;

    private string $stream = '';

    /** @var array<int, float> approximate character widths (em * 1000) for Helvetica */
    private const CHAR_WIDTHS = [
        ' ' => 278, '.' => 278, ',' => 278, ':' => 278, ';' => 278, '-' => 333, '/' => 278,
        '(' => 333, ')' => 333, '%' => 889, '&' => 667, '+' => 584, '*' => 389,
        '0' => 556, '1' => 556, '2' => 556, '3' => 556, '4' => 556,
        '5' => 556, '6' => 556, '7' => 556, '8' => 556, '9' => 556,
        'A' => 667, 'B' => 667, 'C' => 722, 'D' => 722, 'E' => 667, 'F' => 611, 'G' => 778,
        'H' => 722, 'I' => 278, 'J' => 500, 'K' => 667, 'L' => 556, 'M' => 833, 'N' => 722,
        'O' => 778, 'P' => 667, 'Q' => 778, 'R' => 722, 'S' => 667, 'T' => 611, 'U' => 722,
        'V' => 667, 'W' => 944, 'X' => 667, 'Y' => 667, 'Z' => 611,
        'a' => 556, 'b' => 556, 'c' => 500, 'd' => 556, 'e' => 556, 'f' => 278, 'g' => 556,
        'h' => 556, 'i' => 222, 'j' => 222, 'k' => 500, 'l' => 222, 'm' => 833, 'n' => 556,
        'o' => 556, 'p' => 556, 'q' => 556, 'r' => 333, 's' => 500, 't' => 278, 'u' => 556,
        'v' => 500, 'w' => 722, 'x' => 500, 'y' => 500, 'z' => 500,
    ];

    public function generateFilename(Payslip $payslip): string
    {
        $code = preg_replace('/[^A-Za-z0-9_-]/', '', (string) ($payslip->employee?->employee_code ?? 'EMP')) ?: 'EMP';
        $month = str_pad((string) ($payslip->payrollRun?->period_month ?? now()->month), 2, '0', STR_PAD_LEFT);
        $year = (string) ($payslip->payrollRun?->period_year ?? now()->year);

        return "Slip_Gaji_{$code}_{$year}_{$month}.pdf";
    }

    public function render(Payslip $payslip): string
    {
        $this->stream = '';
        $payslip->loadMissing(['employee.branch', 'payrollRun']);

        $employee = $payslip->employee;
        $run = $payslip->payrollRun;
        $company = Company::withoutGlobalScopes()->find($payslip->company_id);
        $departmentName = $employee?->department_id
            ? (string) (DB::table('departments')->where('id', $employee->department_id)->value('name') ?? '-')
            : '-';

        $monthNames = [
            1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
        ];
        $periodMonth = (int) ($run?->period_month ?? now()->month);
        $periodYear = (int) ($run?->period_year ?? now()->year);
        $periodLabel = ($monthNames[$periodMonth] ?? $periodMonth) . " {$periodYear}";

        $status = $run?->status === 'paid' ? 'PAID' : strtoupper((string) ($payslip->payment_status ?: 'UNPAID'));
        $ptkp = (string) ($payslip->ptkp_status ?: ($employee?->ptkp_status ?? 'TK/0'));
        $terCat = strtoupper((string) ($payslip->ter_category ?: $this->resolveTerCategory($ptkp)));
        $terPct = (float) ($payslip->ter_rate ?? 0) * 100;
        $terPctLabel = $terPct == 0.0
            ? '0%'
            : rtrim(rtrim(number_format($terPct, 2, '.', ''), '0'), '.') . '%';

        $basic = (float) $payslip->basic_salary;
        $meal = (float) $payslip->meal_allowance_amount;
        $overtime = (float) ($payslip->overtime_amount ?? 0);
        $overtimeMins = (int) ($payslip->overtime_minutes ?? 0);
        $bonus = (float) ($payslip->bonus_amount ?? 0);
        $bonusLabel = trim((string) ($payslip->bonus_label ?? '')) !== '' ? trim((string) $payslip->bonus_label) : 'Bonus / THR';
        $totalEarnings = (float) $payslip->total_earnings;
        $otherAllowance = max(0.0, $totalEarnings - $basic - $meal - $overtime - $bonus);

        $bpjsKesEmp = (float) $payslip->bpjs_kes_employee;
        $bpjsJhtEmp = (float) $payslip->bpjs_jht_employee;
        $bpjsJpEmp = (float) $payslip->bpjs_jp_employee;
        $pph21 = (float) $payslip->pph21_amount;
        $grossTaxable = (float) ($payslip->gross_taxable_income > 0 ? $payslip->gross_taxable_income : $totalEarnings);
        $totalDeductions = (float) $payslip->total_deductions;
        $netSalary = (float) $payslip->net_salary;

        $bpjsKesCom = (float) $payslip->bpjs_kes_company;
        $bpjsJhtCom = (float) $payslip->bpjs_jht_company;
        $bpjsJkkCom = (float) $payslip->bpjs_jkk_company;
        $bpjsJkmCom = (float) $payslip->bpjs_jkm_company;
        $bpjsJpCom = (float) $payslip->bpjs_jp_company;
        $bpjsComTotal = $bpjsKesCom + $bpjsJhtCom + $bpjsJkkCom + $bpjsJkmCom + $bpjsJpCom;

        $contentWidth = self::PAGE_WIDTH - (self::MARGIN * 2);
        $left = self::MARGIN;
        $right = self::PAGE_WIDTH - self::MARGIN;

        // Top Accent Header Bar
        $this->fillRect(0, self::PAGE_HEIGHT - 104, self::PAGE_WIDTH, 104, 0.043, 0.169, 0.424);
        $this->text($left, self::PAGE_HEIGHT - 44, (string) ($company?->name ?? 'TepatHR.ID'), 18, true, 1, 1, 1);
        $this->text($left, self::PAGE_HEIGHT - 64, 'SLIP GAJI KARYAWAN (CONFIDENTIAL)', 9.5, false, 0.80, 0.88, 1.0);
        $this->text($left, self::PAGE_HEIGHT - 80, "Periode: {$periodLabel}", 10, true, 1, 1, 1);

        // Status Pill (Top Right)
        $pillW = 72.0;
        $pillH = 22.0;
        $pillX = $right - $pillW;
        $pillY = self::PAGE_HEIGHT - 56;
        if ($status === 'PAID') {
            $this->fillRect($pillX, $pillY, $pillW, $pillH, 0.086, 0.639, 0.290);
        } else {
            $this->fillRect($pillX, $pillY, $pillW, $pillH, 0.851, 0.467, 0.024);
        }
        $this->textCenter($pillX + ($pillW / 2), $pillY + 7.5, $status, 9.5, true, 1, 1, 1);

        // Employee Info Box
        $y = self::PAGE_HEIGHT - 126;
        $infoBoxH = 92.0;
        $this->fillRect($left, $y - $infoBoxH, $contentWidth, $infoBoxH, 0.969, 0.980, 0.996);
        $this->strokeRect($left, $y - $infoBoxH, $contentWidth, $infoBoxH, 0.886, 0.910, 0.941, 0.8);

        $colMid = $left + ($contentWidth / 2) + 8;
        $this->infoRow($left + 14, $y - 20, 'Nama Karyawan', (string) ($employee?->full_name ?? '-'));
        $this->infoRow($left + 14, $y - 38, 'NIK / Kode', (string) ($employee?->employee_code ?? '-'));
        $this->infoRow($left + 14, $y - 56, 'Departemen', $departmentName);
        $this->infoRow($left + 14, $y - 74, 'Cabang', (string) ($employee?->branch?->name ?? '-'));

        $this->infoRow($colMid, $y - 20, 'Status PTKP', $ptkp . " (TER {$terCat})");
        $this->infoRow($colMid, $y - 38, 'Kehadiran', ((int) $payslip->attendance_days) . ' hari');
        $bankDisplay = trim((string) ($employee?->bank_name ?? ''));
        $accNo = trim((string) ($employee?->bank_account_number ?? ''));
        $this->infoRow($colMid, $y - 56, 'Bank / Rekening', $bankDisplay !== '' ? "{$bankDisplay} {$accNo}" : '-');
        $cutoffText = ($run?->cutoff_start && $run?->cutoff_end)
            ? substr((string) $run->cutoff_start, 0, 10) . ' s/d ' . substr((string) $run->cutoff_end, 0, 10)
            : $periodLabel;
        $this->infoRow($colMid, $y - 74, 'Cut-off', $cutoffText);

        $y -= ($infoBoxH + 22);

        // Two-column section: PENDAPATAN | POTONGAN
        $gap = 16.0;
        $halfW = ($contentWidth - $gap) / 2;
        $earnX = $left;
        $dedX = $left + $halfW + $gap;

        // Column Headers
        $this->fillRect($earnX, $y - 24, $halfW, 24, 0.082, 0.369, 0.937);
        $this->text($earnX + 12, $y - 15.5, 'PENDAPATAN (EARNINGS)', 9, true, 1, 1, 1);

        $this->fillRect($dedX, $y - 24, $halfW, 24, 0.082, 0.369, 0.937);
        $this->text($dedX + 12, $y - 15.5, 'POTONGAN (DEDUCTIONS)', 9, true, 1, 1, 1);

        $rowStartY = $y - 44;
        $rowStep = 20.0;

        // Earnings Rows
        $ey = $rowStartY;
        $this->kvLine($earnX + 10, $earnX + $halfW - 10, $ey, 'Gaji Pokok (Basic Salary)', $this->rp($basic));
        $ey -= $rowStep;
        $this->kvLine($earnX + 10, $earnX + $halfW - 10, $ey, 'Uang Makan (' . (int) $payslip->attendance_days . ' hr)', $this->rp($meal));
        $ey -= $rowStep;
        if ($overtime > 0) {
            $otSuffix = $overtimeMins > 0 ? ' (' . round($overtimeMins / 60, 1) . ' jam)' : '';
            $this->kvLine($earnX + 10, $earnX + $halfW - 10, $ey, 'Upah Lembur' . $otSuffix, $this->rp($overtime));
            $ey -= $rowStep;
        }
        if ($bonus > 0) {
            $this->kvLine($earnX + 10, $earnX + $halfW - 10, $ey, $this->truncate($bonusLabel, 24), $this->rp($bonus));
            $ey -= $rowStep;
        }
        if ($otherAllowance > 0) {
            $this->kvLine($earnX + 10, $earnX + $halfW - 10, $ey, 'Tunjangan Lainnya', $this->rp($otherAllowance));
            $ey -= $rowStep;
        }

        // Deductions Rows
        $dy = $rowStartY;
        $this->kvLine($dedX + 10, $dedX + $halfW - 10, $dy, 'BPJS Kesehatan (1%)', $this->rp($bpjsKesEmp));
        $dy -= $rowStep;
        $this->kvLine($dedX + 10, $dedX + $halfW - 10, $dy, 'BPJS TK - JHT (2%)', $this->rp($bpjsJhtEmp));
        $dy -= $rowStep;
        $this->kvLine($dedX + 10, $dedX + $halfW - 10, $dy, 'BPJS TK - JP (1%)', $this->rp($bpjsJpEmp));
        $dy -= $rowStep;
        $isDec = (int) ($run->period_month ?? 0) === 12;
        $pphLabel = $isDec ? 'PPh 21 Pasal 17 (Rekonsiliasi Des)' : "PPh 21 TER {$terCat} ({$terPctLabel})";
        $this->kvLine($dedX + 10, $dedX + $halfW - 10, $dy, $pphLabel, $this->rp($pph21));
        $dy -= $rowStep;

        $blockBottom = min($ey, $dy) - 6;

        // Borders around both columns
        $this->strokeRect($earnX, $blockBottom, $halfW, ($y - 24) - $blockBottom, 0.886, 0.910, 0.941, 0.7);
        $this->strokeRect($dedX, $blockBottom, $halfW, ($y - 24) - $blockBottom, 0.886, 0.910, 0.941, 0.7);

        // Totals Row
        $totH = 26.0;
        $totY = $blockBottom - $totH;
        $this->fillRect($earnX, $totY, $halfW, $totH, 0.945, 0.961, 0.976);
        $this->strokeRect($earnX, $totY, $halfW, $totH, 0.886, 0.910, 0.941, 0.7);
        $this->kvLine($earnX + 10, $earnX + $halfW - 10, $totY + 9, 'Total Pendapatan', $this->rp($totalEarnings), true);

        $this->fillRect($dedX, $totY, $halfW, $totH, 0.945, 0.961, 0.976);
        $this->strokeRect($dedX, $totY, $halfW, $totH, 0.886, 0.910, 0.941, 0.7);
        $this->kvLine($dedX + 10, $dedX + $halfW - 10, $totY + 9, 'Total Potongan', $this->rp($totalDeductions), true);

        $y = $totY - 18;

        // Take Home Pay Banner
        $thpH = 44.0;
        $this->fillRect($left, $y - $thpH, $contentWidth, $thpH, 0.937, 0.965, 1.0);
        $this->strokeRect($left, $y - $thpH, $contentWidth, $thpH, 0.082, 0.369, 0.937, 1.2);
        $this->text($left + 16, $y - 26, 'TAKE HOME PAY (GAJI BERSIH DITERIMA)', 10.5, true, 0.043, 0.169, 0.424);
        $this->textRight($right - 16, $y - 27, $this->rp($netSalary), 15, true, 0.082, 0.369, 0.937);

        $y -= ($thpH + 20);

        // PPh 21 TER Calculation Detail Box
        $taxH = 66.0;
        $this->fillRect($left, $y - $taxH, $contentWidth, $taxH, 0.985, 0.988, 0.995);
        $this->strokeRect($left, $y - $taxH, $contentWidth, $taxH, 0.886, 0.910, 0.941, 0.7);
        $this->text($left + 14, $y - 18, $isDec ? 'RINCIAN PAJAK PPh 21 PASAL 17 (PMK 168/2023)' : 'RINCIAN PAJAK PPh 21 TER (PP 58/2023)', 9, true, 0.043, 0.169, 0.424);
        $this->kvLine(
            $left + 14,
            $right - 14,
            $y - 34,
            $isDec ? 'Status PTKP / Metode Masa Desember' : 'Status PTKP / Kategori TER',
            $isDec ? "{$ptkp}  /  Pasal 17 Setahun - TER Jan-Nov" : "{$ptkp}  /  TER {$terCat} (Tarif {$terPctLabel})"
        );
        $this->kvLine($left + 14, $right - 14, $y - 50, 'Dasar Penghasilan Bruto Pajak (Gaji + Tunjangan + BPJS Kes/JKK/JKM PT)', $this->rp($grossTaxable));

        $y -= ($taxH + 16);

        // Company BPJS Contributions Info Box (informational — not deducted from employee)
        $comH = 82.0;
        $this->fillRect($left, $y - $comH, $contentWidth, $comH, 1.0, 1.0, 1.0);
        $this->strokeRect($left, $y - $comH, $contentWidth, $comH, 0.886, 0.910, 0.941, 0.7);
        $this->text($left + 14, $y - 18, 'IURAN BPJS DITANGGUNG PERUSAHAAN (INFORMASI - TIDAK MEMOTONG GAJI)', 8.5, true, 0.278, 0.333, 0.412);
        $this->kvLine($left + 14, $colMid - 18, $y - 35, 'BPJS Kesehatan (4%)', $this->rp($bpjsKesCom));
        $this->kvLine($left + 14, $colMid - 18, $y - 51, 'BPJS TK - JHT (3.7%)', $this->rp($bpjsJhtCom));
        $this->kvLine($left + 14, $colMid - 18, $y - 67, 'BPJS TK - JP (2%)', $this->rp($bpjsJpCom));

        $this->kvLine($colMid, $right - 14, $y - 35, 'BPJS TK - JKK (0.24%)', $this->rp($bpjsJkkCom));
        $this->kvLine($colMid, $right - 14, $y - 51, 'BPJS TK - JKM (0.30%)', $this->rp($bpjsJkmCom));
        $this->kvLine($colMid, $right - 14, $y - 67, 'Total Iuran PT', $this->rp($bpjsComTotal), true);

        $y -= ($comH + 34);

        // Signature / Stamp area
        $printedAt = now()->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB';
        $this->text($left, $y, 'Dokumen ini diterbitkan secara elektronik oleh sistem TepatHR.ID.', 8.5, false, 0.392, 0.455, 0.545);
        $this->text($left, $y - 13, "Dicetak pada: {$printedAt}", 8, false, 0.580, 0.639, 0.722);
        $this->text($left, $y - 26, 'Sah tanpa tanda tangan basah.', 8, false, 0.580, 0.639, 0.722);

        $this->textRight($right, $y, 'Disetujui oleh HR & Finance', 9, true, 0.118, 0.161, 0.231);
        $this->line($right - 150, $y - 36, $right, $y - 36, 0.796, 0.835, 0.882, 0.7);
        $this->textRight($right, $y - 49, (string) ($company?->name ?? 'TepatHR.ID'), 8.5, false, 0.392, 0.455, 0.545);

        // Footer bar
        $this->line($left, 46, $right, 46, 0.886, 0.910, 0.941, 0.6);
        $this->text($left, 32, 'TepatHR.ID - Smart HR Solution for Your Business', 7.5, false, 0.580, 0.639, 0.722);
        $this->textRight($right, 32, "Payslip ID #{$payslip->id} | Halaman 1/1", 7.5, false, 0.580, 0.639, 0.722);

        return $this->buildPdfDocument($this->stream);
    }

    private function infoRow(float $x, float $y, string $label, string $value): void
    {
        $this->text($x, $y, $label, 8.2, false, 0.392, 0.455, 0.545);
        $this->text($x + 82, $y, ': ' . $this->truncate($value, 28), 8.6, true, 0.067, 0.094, 0.153);
    }

    private function kvLine(float $xLeft, float $xRight, float $y, string $label, string $value, bool $bold = false): void
    {
        $this->text($xLeft, $y, $label, 8.6, $bold, 0.118, 0.161, 0.231);
        $this->textRight($xRight, $y, $value, 8.8, $bold, 0.067, 0.094, 0.153);
    }

    /**
     * Render Slip Pesangon & PPh 21 Final (PP 68/2009) dalam format PDF A4.
     */
    public function renderSeverancePdf(object $severance, ?\App\Models\Employee $employee, ?\App\Models\Company $company = null): string
    {
        $this->stream = '';
        $contentWidth = self::PAGE_WIDTH - (self::MARGIN * 2);
        $left = self::MARGIN;
        $right = self::PAGE_WIDTH - self::MARGIN;

        $this->fillRect(0, self::PAGE_HEIGHT - 104, self::PAGE_WIDTH, 104, 0.043, 0.169, 0.424);
        $this->text($left, self::PAGE_HEIGHT - 44, (string) ($company?->name ?? 'TepatHR.ID'), 18, true, 1, 1, 1);
        $this->text($left, self::PAGE_HEIGHT - 64, 'SLIP PEMBAYARAN UANG PESANGON (CONFIDENTIAL)', 9.5, false, 0.80, 0.88, 1.0);
        $this->text($left, self::PAGE_HEIGHT - 80, 'Tanggal PHK / Berakhir: ' . substr((string) $severance->termination_date, 0, 10), 10, true, 1, 1, 1);

        $y = self::PAGE_HEIGHT - 126;
        $infoBoxH = 76.0;
        $this->fillRect($left, $y - $infoBoxH, $contentWidth, $infoBoxH, 0.969, 0.980, 0.996);
        $this->strokeRect($left, $y - $infoBoxH, $contentWidth, $infoBoxH, 0.886, 0.910, 0.941, 0.8);

        $colMid = $left + ($contentWidth / 2) + 8;
        $this->infoRow($left + 14, $y - 20, 'Nama Karyawan', (string) ($employee?->full_name ?? '-'));
        $this->infoRow($left + 14, $y - 38, 'NIK / Kode', (string) ($employee?->employee_code ?? '-'));
        $this->infoRow($left + 14, $y - 56, 'Masa Kerja', number_format((float) $severance->years_of_service, 1) . ' tahun');

        $this->infoRow($colMid, $y - 20, 'Alasan Berakhir', strtoupper((string) ($severance->reason ?? $severance->termination_type ?? '-')));
        $this->infoRow($colMid, $y - 38, 'Upah Dasar / Bln', $this->rp((float) ($severance->base_salary ?? $severance->monthly_wage ?? 0)));
        $this->infoRow($colMid, $y - 56, 'Status', strtoupper((string) ($severance->status ?? 'APPROVED')));

        $y -= ($infoBoxH + 22);

        $this->fillRect($left, $y - 24, $contentWidth, 24, 0.082, 0.369, 0.937);
        $this->text($left + 12, $y - 15.5, 'RINCIAN UANG PESANGON & PAJAK FINAL (PP 35/2021 & PP 68/2009)', 9, true, 1, 1, 1);

        $ry = $y - 46;
        $step = 22.0;
        $this->kvLine($left + 14, $right - 14, $ry, 'Uang Pesangon (UP)', $this->rp((float) ($severance->uang_pesangon ?? $severance->up_amount ?? 0)));
        $ry -= $step;
        $this->kvLine($left + 14, $right - 14, $ry, 'Uang Penghargaan Masa Kerja (UPMK)', $this->rp((float) ($severance->uang_penghargaan ?? $severance->upmk_amount ?? 0)));
        $ry -= $step;
        $this->kvLine($left + 14, $right - 14, $ry, 'Uang Penggantian Hak (UPH)', $this->rp((float) ($severance->uang_penggantian_hak ?? $severance->uph_amount ?? 0)));
        $ry -= $step;
        $this->kvLine($left + 14, $right - 14, $ry, 'Total Pesangon Bruto', $this->rp((float) ($severance->gross_severance ?? $severance->gross_amount ?? 0)), true);
        $ry -= $step;
        $this->kvLine($left + 14, $right - 14, $ry, 'Potongan PPh 21 Final Pesangon (PP 68/2009)', '- ' . $this->rp((float) $severance->pph21_final_amount));

        $boxBottom = $ry - 14;
        $this->strokeRect($left, $boxBottom, $contentWidth, ($y - 24) - $boxBottom, 0.886, 0.910, 0.941, 0.8);

        $y = $boxBottom - 20;
        $thpH = 44.0;
        $this->fillRect($left, $y - $thpH, $contentWidth, $thpH, 0.937, 0.965, 1.0);
        $this->strokeRect($left, $y - $thpH, $contentWidth, $thpH, 0.082, 0.369, 0.937, 1.2);
        $this->text($left + 16, $y - 26, 'TOTAL PESANGON BERSIH DITERIMA', 10.5, true, 0.043, 0.169, 0.424);
        $this->textRight($right - 16, $y - 27, $this->rp((float) ($severance->net_severance ?? $severance->net_amount ?? 0)), 15, true, 0.082, 0.369, 0.937);

        $y -= ($thpH + 28);
        $printedAt = now()->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB';
        $this->text($left, $y, 'Dokumen ini diterbitkan secara elektronik oleh sistem TepatHR.ID.', 8.5, false, 0.392, 0.455, 0.545);
        $this->text($left, $y - 13, "Dicetak pada: {$printedAt}", 8, false, 0.580, 0.639, 0.722);
        $this->textRight($right, $y, 'Disetujui oleh HR & Finance', 9, true, 0.118, 0.161, 0.231);
        $this->line($right - 150, $y - 36, $right, $y - 36, 0.796, 0.835, 0.882, 0.7);
        $this->textRight($right, $y - 49, (string) ($company?->name ?? 'TepatHR.ID'), 8.5, false, 0.392, 0.455, 0.545);

        $this->line($left, 46, $right, 46, 0.886, 0.910, 0.941, 0.6);
        $this->text($left, 32, 'TepatHR.ID - Smart HR Solution for Your Business', 7.5, false, 0.580, 0.639, 0.722);
        $this->textRight($right, 32, "Severance ID #{$severance->id} | Halaman 1/1", 7.5, false, 0.580, 0.639, 0.722);

        return $this->buildPdfDocument($this->stream);
    }

    private function rp(float $amount): string
    {
        return 'Rp ' . number_format($amount, 0, ',', '.');
    }

    private function resolveTerCategory(string $ptkpStatus): string
    {
        return match (strtoupper($ptkpStatus)) {
            'TK/2', 'TK/3', 'K/1', 'K/2' => 'B',
            'K/3' => 'C',
            default => 'A',
        };
    }

    private function fillRect(float $x, float $y, float $w, float $h, float $r, float $g, float $b): void
    {
        $this->stream .= sprintf("%.3f %.3f %.3f rg %.2f %.2f %.2f %.2f re f\n", $r, $g, $b, $x, $y, $w, $h);
    }

    private function strokeRect(float $x, float $y, float $w, float $h, float $r, float $g, float $b, float $lw = 1.0): void
    {
        $this->stream .= sprintf("%.2f w %.3f %.3f %.3f RG %.2f %.2f %.2f %.2f re S\n", $lw, $r, $g, $b, $x, $y, $w, $h);
    }

    private function line(float $x1, float $y1, float $x2, float $y2, float $r, float $g, float $b, float $lw = 1.0): void
    {
        $this->stream .= sprintf("%.2f w %.3f %.3f %.3f RG %.2f %.2f m %.2f %.2f l S\n", $lw, $r, $g, $b, $x1, $y1, $x2, $y2);
    }

    private function text(float $x, float $y, string $text, float $size, bool $bold, float $r, float $g, float $b): void
    {
        $font = $bold ? '/F2' : '/F1';
        $safe = $this->escapePdfText($text);
        $this->stream .= sprintf("BT %s %.2f Tf %.3f %.3f %.3f rg %.2f %.2f Td (%s) Tj ET\n", $font, $size, $r, $g, $b, $x, $y, $safe);
    }

    private function textRight(float $xRight, float $y, string $text, float $size, bool $bold, float $r, float $g, float $b): void
    {
        $w = $this->estimateWidth($text, $size, $bold);
        $this->text($xRight - $w, $y, $text, $size, $bold, $r, $g, $b);
    }

    private function textCenter(float $cx, float $y, string $text, float $size, bool $bold, float $r, float $g, float $b): void
    {
        $w = $this->estimateWidth($text, $size, $bold);
        $this->text($cx - ($w / 2), $y, $text, $size, $bold, $r, $g, $b);
    }

    private function estimateWidth(string $text, float $size, bool $bold): float
    {
        $sum = 0.0;
        $ascii = $this->toAscii($text);
        $len = strlen($ascii);
        for ($i = 0; $i < $len; $i++) {
            $ch = $ascii[$i];
            $sum += self::CHAR_WIDTHS[$ch] ?? 556;
        }
        $factor = $bold ? 1.045 : 1.0;

        return ($sum / 1000.0) * $size * $factor;
    }

    private function truncate(string $text, int $max): string
    {
        $clean = $this->toAscii($text);

        return strlen($clean) > $max ? substr($clean, 0, $max - 3) . '...' : $clean;
    }

    private function toAscii(string $text): string
    {
        $replaced = str_replace(
            ['•', '–', '—', '≤', '≥', "\r", "\n"],
            ['-', '-', '-', '<=', '>=', ' ', ' '],
            $text
        );

        return preg_replace('/[^\x20-\x7E]/', '', $replaced) ?? '';
    }

    private function escapePdfText(string $text): string
    {
        $ascii = $this->toAscii($text);

        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $ascii);
    }

    private function buildPdfDocument(string $contentStream): string
    {
        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => sprintf(
                '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2f %.2f] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
                self::PAGE_WIDTH,
                self::PAGE_HEIGHT
            ),
            4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
            5 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
            6 => sprintf("<< /Length %d >>\nstream\n%sendstream", strlen($contentStream), $contentStream),
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [0];
        foreach ($objects as $num => $body) {
            $offsets[$num] = strlen($pdf);
            $pdf .= "{$num} 0 obj\n{$body}\nendobj\n";
        }

        $xrefOffset = strlen($pdf);
        $count = count($objects) + 1;
        $pdf .= "xref\n0 {$count}\n";
        $pdf .= "0000000000 65535 f \n";
        for ($i = 1; $i <= count($objects); $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }

        $pdf .= "trailer\n<< /Size {$count} /Root 1 0 R >>\n";
        $pdf .= "startxref\n{$xrefOffset}\n%%EOF";

        return $pdf;
    }
}
