<?php

namespace App\Services;

use App\Models\Company;
use App\Models\Payslip;
use DOMDocument;
use DOMElement;
use DOMXPath;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use ZipArchive;

class KopraMandiriExportService
{
    /**
     * Daftar Kode Bank Domestik Resmi Kopra by Mandiri (mengacu ke sheet "List of Bank Codes").
     */
    private const DOMESTIC_BANK_CODES = [
        // Bank Utama & BUMN
        'BCA' => 'CENAIDJA',
        'BANK CENTRAL ASIA' => 'CENAIDJA',
        'BCA DIGITAL' => 'BBLUIDJA',
        'BLU' => 'BBLUIDJA',
        'BCA SYARIAH' => 'SYCAIDJ1',
        'BNI' => 'BNINIDJA',
        'BANK NEGARA INDONESIA' => 'BNINIDJA',
        'BRI' => 'BRINIDJA',
        'BANK RAKYAT INDONESIA' => 'BRINIDJA',
        'BANK RAYA' => 'AGTBIDJA',
        'RAYA' => 'AGTBIDJA',
        'BTN' => 'BTANIDJA',
        'BANK TABUNGAN NEGARA' => 'BTANIDJA',
        'BTN SYARIAH' => 'SYBTIDJ1',
        'BSI' => 'BSMDIDJA',
        'BANK SYARIAH INDONESIA' => 'BSMDIDJA',
        'MANDIRI TASPEN' => 'SIHBIDJ1',
        'MANTAP' => 'SIHBIDJ1',

        // Bank Swasta Nasional & Digital
        'CIMB' => 'BNIAIDJA',
        'CIMB NIAGA' => 'BNIAIDJA',
        'CIMB SYARIAH' => 'SYNAIDJ1',
        'CIMB NIAGA SYARIAH' => 'SYNAIDJ1',
        'DANAMON' => 'BDINIDJA',
        'BANK DANAMON' => 'BDINIDJA',
        'DANAMON SYARIAH' => 'SYBDIDJ1',
        'PERMATA' => 'BBBAIDJA',
        'BANK PERMATA' => 'BBBAIDJA',
        'PERMATA SYARIAH' => 'SYBBIDJ1',
        'MEGA' => 'MEGAIDJA',
        'BANK MEGA' => 'MEGAIDJA',
        'MEGA SYARIAH' => 'BUTGIDJ1',
        'OCBC' => 'NISPIDJA',
        'OCBC NISP' => 'NISPIDJA',
        'NISP' => 'NISPIDJA',
        'OCBC SYARIAH' => 'SYONIDJ1',
        'MAYBANK' => 'IBBKIDJA',
        'BII' => 'IBBKIDJA',
        'MAYBANK INDONESIA' => 'IBBKIDJA',
        'MAYBANK SYARIAH' => 'SYBKIDJ1',
        'PANIN' => 'PINBIDJA',
        'PANIN BANK' => 'PINBIDJA',
        'PANIN DUBAI SYARIAH' => 'ARFAIDJ1',
        'BTPN' => 'SUNIIDJA',
        'JENIUS' => 'SUNIIDJA',
        'SMBC' => 'SUNIIDJA',
        'SUMITOMO' => 'SUNIIDJA',
        'BTPN SYARIAH' => 'PUBAIDJ1',
        'MUAMALAT' => 'MUABIDJA',
        'BANK MUAMALAT' => 'MUABIDJA',
        'SINARMAS' => 'SBJKIDJA',
        'BANK SINARMAS' => 'SBJKIDJA',
        'BUKOPIN' => 'BBUKIDJA',
        'KB BUKOPIN' => 'BBUKIDJA',
        'BUKOPIN SYARIAH' => 'SDOBIDJ1',
        'JAGO' => 'JAGBIDJA',
        'BANK JAGO' => 'JAGBIDJA',
        'JAGO SYARIAH' => 'SYATIDJ1',
        'SEABANK' => 'SSPIIDJA',
        'BANK SEABANK' => 'SSPIIDJA',
        'NEO' => 'YUDBIDJ1',
        'BNC' => 'YUDBIDJ1',
        'NEO COMMERCE' => 'YUDBIDJ1',
        'ALLO' => 'HRDAIDJ1',
        'ALLO BANK' => 'HRDAIDJ1',
        'ALADIN' => 'NETBIDJA',
        'ALADIN SYARIAH' => 'NETBIDJA',
        'KROM' => 'BUSTIDJ1',
        'KROM BANK' => 'BUSTIDJ1',
        'AMAR' => 'LOMAIDJ1',
        'HIBANK' => 'MAYOIDJA',
        'NANO SYARIAH' => 'NANOIDJ1',
        'NOBU' => 'LFIBIDJ1',
        'NATIONALNOBU' => 'LFIBIDJ1',
        'SAHABAT SAMPOERNA' => 'SAHMIDJA',
        'SAMPOERNA' => 'SAHMIDJA',
        'MESTIKA' => 'MEDHIDS1',
        'BANK MESTIKA' => 'MEDHIDS1',
        'MAYAPADA' => 'MAYAIDJA',
        'ARTHA GRAHA' => 'ARTGIDJA',
        'MNC' => 'BUMIIDJA',
        'GANESHA' => 'GNESIDJA',
        'INA PERDANA' => 'IAPTIDJA',
        'BANK INA' => 'IAPTIDJA',
        'MASPION' => 'MASDIDJ1',
        'CAPITAL' => 'BCIAIDJA',
        'BUMI ARTA' => 'BBAIIDJA',
        'MULTIARTA SENTOSA' => 'BMSEIDJA',
        'BANK MAS' => 'BMSEIDJA',
        'VICTORIA' => 'VICTIDJ1',
        'VICTORIA SYARIAH' => 'SWAGIDJ1',
        'JTRUST' => 'CICTIDJA',
        'J TRUST' => 'CICTIDJA',
        'OKE' => 'LMANIDJ1',
        'BANK OKE' => 'LMANIDJ1',
        'INDEX SELINDO' => 'BIDXIDJA',

        // Bank Asing / Joint Venture
        'DBS' => 'DBSBIDJA',
        'DIGIBANK' => 'DBSBIDJA',
        'UOB' => 'BBIJIDJA',
        'TMRW' => 'BBIJIDJA',
        'HSBC' => 'HSBCIDJA',
        'CITIBANK' => 'CITIIDJX',
        'CITI' => 'CITIIDJX',
        'STANDARD CHARTERED' => 'SCBLIDJX',
        'HANA' => 'HNBNIDJA',
        'KEB HANA' => 'HNBNIDJA',
        'LINE BANK' => 'HNBNIDJA',
        'WOORI' => 'BSDRIDJA',
        'WOORI SAUDARA' => 'BSDRIDJA',
        'BWS' => 'BSDRIDJA',
        'SHINHAN' => 'MEEKIDJ1',
        'IBK' => 'IBKOIDJA',
        'ICBC' => 'ICBKIDJA',
        'CCB' => 'MCORIDJA',
        'CTBC' => 'CTCBIDJA',
        'QNB' => 'AWANIDJA',
        'ANZ' => 'ANZBIDJX',
        'MUFG' => 'BOTKIDJX',
        'MIZUHO' => 'MHCCIDJA',
        'RESONA' => 'BPIAIDJA',
        'BNP PARIBAS' => 'BNPAIDJA',
        'DEUTSCHE' => 'DEUTIDJA',
        'JPMORGAN' => 'CHASIDJX',
        'BANK OF CHINA' => 'BKCHIDJA',
        'SBI' => 'IDMOIDJ1',

        // BPD Daerah
        'BJB' => 'PDJBIDJA',
        'BANK JABAR' => 'PDJBIDJA',
        'BJB SYARIAH' => 'SYJBIDJ1',
        'DKI' => 'BDKIIDJ1',
        'BANK DKI' => 'BDKIIDJ1',
        'DKI SYARIAH' => 'SYDKIDJ1',
        'JATENG' => 'PDJGIDJ1',
        'BANK JATENG' => 'PDJGIDJ1',
        'JATENG SYARIAH' => 'SYJGIDJ1',
        'JATIM' => 'PDJTIDJ1',
        'BANK JATIM' => 'PDJTIDJ1',
        'JATIM SYARIAH' => 'SYJTIDJ1',
        'DIY' => 'PDYKIDJ1',
        'BPD DIY' => 'PDYKIDJ1',
        'BALI' => 'ABALIDBS',
        'BPD BALI' => 'ABALIDBS',
        'SUMUT' => 'PDSUIDJ1',
        'BANK SUMUT' => 'PDSUIDJ1',
        'SUMUT SYARIAH' => 'SYSUIDJ1',
        'ACEH' => 'SYACIDJ1',
        'BANK ACEH' => 'SYACIDJ1',
        'NAGARI' => 'PDSBIDJ1',
        'SUMBAR' => 'PDSBIDJ1',
        'BANK SUMBAR' => 'PDSBIDJ1',
        'RIAU' => 'PDRIIDJA',
        'RIAU KEPRI' => 'PDRIIDJA',
        'BRK SYARIAH' => 'PDRIIDJA',
        'SUMSEL' => 'BSSPIDSP',
        'SUMSEL BABEL' => 'BSSPIDSP',
        'JAMBI' => 'PDJMIDJ1',
        'BENGKULU' => 'PDBKIDJ1',
        'LAMPUNG' => 'PDLPIDJ1',
        'BANTEN' => 'PDBBIDJ1',
        'KALBAR' => 'PDKBIDJ1',
        'KALSEL' => 'PDKSIDJ1',
        'KALTENG' => 'PDKGIDJ1',
        'KALTIM' => 'PDKTIDJ1',
        'KALTIMTARA' => 'PDKTIDJ1',
        'SULSELBAR' => 'PDWSIDJA',
        'SULTENG' => 'PDWGIDJ1',
        'SULTRA' => 'PDWRIDJ1',
        'SULUTGO' => 'PDWUIDJ1',
        'NTB' => 'PDNBIDJ1',
        'NTT' => 'PDNTIDJA',
        'MALUKU' => 'PDMLIDJ1',
        'PAPUA' => 'PDIJIDJ1',
    ];

    public function getSavedKopraSettings(int $companyId): array
    {
        $company = Company::withoutGlobalScopes()->find($companyId);
        $settings = is_array($company?->settings) ? $company->settings : [];

        return [
            'debit_account_no' => (string) ($settings['kopra_debit_account_no'] ?? ''),
            'interbank_method' => (string) ($settings['kopra_interbank_method'] ?? 'BI FAST'),
            'charge_instruction' => (string) ($settings['kopra_charge_instruction'] ?? 'OUR'),
        ];
    }

    public function saveKopraSettings(int $companyId, string $debitAccountNo, string $interbankMethod, string $chargeInstruction): void
    {
        $company = Company::withoutGlobalScopes()->find($companyId);
        if (! $company) {
            return;
        }

        $settings = is_array($company->settings) ? $company->settings : [];
        $settings['kopra_debit_account_no'] = $debitAccountNo;
        $settings['kopra_interbank_method'] = $interbankMethod;
        $settings['kopra_charge_instruction'] = $chargeInstruction;
        $company->update(['settings' => $settings]);
    }

    /**
     * Resolve apakah rekening karyawan adalah Bank Mandiri (In-House) atau bank lain beserta SWIFT/Bank Code Kopra.
     */
    public function resolveBankCode(?string $rawBankName): array
    {
        $clean = strtoupper(trim((string) $rawBankName));
        if ($clean === '' || $clean === '-') {
            return ['is_mandiri' => false, 'code' => ''];
        }

        if (preg_match('/^[A-Z]{4}ID[A-Z0-9]{2,5}$/', $clean)) {
            $isMandiri = str_starts_with($clean, 'BMRI');

            return ['is_mandiri' => $isMandiri, 'code' => $isMandiri ? '' : $clean];
        }

        $normalized = preg_replace('/\b(PT|TBK|PERSERO)\b/', ' ', $clean);
        $normalized = trim((string) preg_replace('/[^A-Z0-9]+/', ' ', (string) $normalized));
        $withoutBankPrefix = trim((string) preg_replace('/^BANK\s+/', '', $normalized));

        if (str_contains($normalized, 'TASPEN') || str_contains($normalized, 'MANTAP')) {
            return ['is_mandiri' => false, 'code' => 'SIHBIDJ1'];
        }
        if (str_contains($normalized, 'SYARIAH MANDIRI') || $withoutBankPrefix === 'BSM' || $withoutBankPrefix === 'BSI') {
            return ['is_mandiri' => false, 'code' => 'BSMDIDJA'];
        }
        if ($withoutBankPrefix === 'MANDIRI' || $normalized === 'BANK MANDIRI' || $withoutBankPrefix === 'BMRI') {
            return ['is_mandiri' => true, 'code' => ''];
        }

        foreach ([$normalized, $withoutBankPrefix] as $candidate) {
            if (isset(self::DOMESTIC_BANK_CODES[$candidate])) {
                return ['is_mandiri' => false, 'code' => self::DOMESTIC_BANK_CODES[$candidate]];
            }
        }

        $keys = array_keys(self::DOMESTIC_BANK_CODES);
        usort($keys, fn (string $a, string $b) => strlen($b) <=> strlen($a));
        foreach ($keys as $key) {
            if (strlen($key) >= 3 && preg_match('/\b' . preg_quote($key, '/') . '\b/', $normalized)) {
                return ['is_mandiri' => false, 'code' => self::DOMESTIC_BANK_CODES[$key]];
            }
        }

        return ['is_mandiri' => false, 'code' => ''];
    }

    /**
     * Susun payload baris Header & Records sesuai aturan warna cell (White/Gray/Black) Kopra by Mandiri.
     */
    public function buildKopraPayload(int $companyId, int $batchId, array $options = []): array
    {
        $batch = DB::table('payment_batches')
            ->leftJoin('payroll_runs', 'payroll_runs.id', '=', 'payment_batches.payroll_run_id')
            ->where('payment_batches.id', $batchId)
            ->where('payment_batches.company_id', $companyId)
            ->select('payment_batches.*', 'payroll_runs.period_month', 'payroll_runs.period_year')
            ->first();

        if (! $batch) {
            abort(404, 'Payment batch tidak ditemukan.');
        }

        $saved = $this->getSavedKopraSettings($companyId);

        $rawDate = (string) ($options['transfer_date'] ?? now()->format('Y-m-d'));
        $transferDate = (string) preg_replace('/\D+/', '', $rawDate);
        if (strlen($transferDate) !== 8) {
            $transferDate = now()->format('Ymd');
        }

        $debitAccountNo = (string) preg_replace('/\D+/', '', (string) ($options['debit_account_no'] ?? $saved['debit_account_no']));
        $interbankMethod = (string) ($options['interbank_method'] ?? $saved['interbank_method'] ?: 'BI FAST');
        if (! in_array($interbankMethod, ['BI FAST', 'Online', 'SKN', 'RTGS', 'In-House'], true)) {
            $interbankMethod = 'BI FAST';
        }

        $chargeInstruction = strtoupper((string) ($options['charge_instruction'] ?? $saved['charge_instruction'] ?: 'OUR'));
        if (! in_array($chargeInstruction, ['OUR', 'BEN'], true)) {
            $chargeInstruction = 'OUR';
        }

        if ($debitAccountNo !== '') {
            $this->saveKopraSettings($companyId, $debitAccountNo, $interbankMethod, $chargeInstruction);
        }

        $payslips = Payslip::query()
            ->with([
                'employee:id,company_id,user_id,branch_id,employee_code,full_name,bank_name,bank_account_number,bank_account_holder',
            ])
            ->where('company_id', $companyId)
            ->where('payroll_run_id', $batch->payroll_run_id)
            ->where('net_salary', '>', 0)
            ->orderBy('employee_id')
            ->get();

        $userIds = $payslips->pluck('employee.user_id')->filter()->unique()->values()->all();
        $emailsByUser = empty($userIds)
            ? collect()
            : DB::table('users')->whereIn('id', $userIds)->pluck('email', 'id');

        $branchCities = DB::table('branches')
            ->where('company_id', $companyId)
            ->pluck('city', 'id');

        $periodMonth = (int) ($batch->period_month ?: now()->month);
        $periodYear = (int) ($batch->period_year ?: now()->year);

        $records = [];
        $no = 1;

        foreach ($payslips as $ps) {
            $emp = $ps->employee;
            if (! $emp) {
                continue;
            }

            $bankMeta = $this->resolveBankCode($emp->bank_name);
            $amount = round((float) $ps->net_salary, 2);

            if ($bankMeta['is_mandiri'] || $interbankMethod === 'In-House') {
                $method = 'In-House';
            } else {
                $method = $interbankMethod;
                if ($method === 'Online' && $amount > 50000000) {
                    $method = $amount <= 250000000 ? 'BI FAST' : 'RTGS';
                } elseif ($method === 'BI FAST' && $amount > 250000000) {
                    $method = 'RTGS';
                }
            }

            $destAccNo = substr((string) preg_replace('/[^A-Za-z0-9]/', '', (string) ($emp->bank_account_number ?? '')), 0, 35);
            $rawHolder = (string) ($emp->bank_account_holder ?: $emp->full_name ?: 'Karyawan');
            $destAccName = substr($this->sanitizeAlphanumeric($rawHolder), 0, 33);

            $rawCity = (string) (($emp->branch_id ? ($branchCities[$emp->branch_id] ?? '') : '') ?: 'Jakarta');
            // Hanya isi kolom sesuai sel Putih (Mandatory) & Abu-abu (Optional) pada masing-masing Transfer Method Kopra;
            // Sel Hitam (Non-Mandatory/Ignored) dikosongkan agar 100% sesuai conditional formatting Kopra Mandiri.
            $needAddress = in_array($method, ['SKN', 'RTGS'], true);
            $destAddress = $needAddress ? substr($this->sanitizeAlphanumeric($rawCity ?: 'Jakarta'), 0, 66) : '';
            $destBankCode = $method === 'In-House' ? '' : $bankMeta['code'];

            $txRef = substr(sprintf('%02d/%04d/GAJI/%04d', $periodMonth, $periodYear, $no), 0, 19);
            $remark = substr(
                $this->sanitizeAlphanumeric(sprintf('Pembayaran Payroll %02d %04d %s', $periodMonth, $periodYear, $emp->full_name)),
                0,
                100
            );

            $rawEmail = $emp->user_id ? trim((string) ($emailsByUser[$emp->user_id] ?? '')) : '';
            $email = (filter_var($rawEmail, FILTER_VALIDATE_EMAIL) && strlen($rawEmail) <= 100) ? $rawEmail : '';

            // Kolom Q..W sesuai aturan Kopra per Transfer Method:
            // - BI FAST: Q = 99 (Numeric), R..W = hitam (kosong)
            // - SKN / RTGS: Q = hitam (kosong), R = 1 (Personal), S = Y, T = Y, U..W = hitam (kosong)
            // - In-House / Online: M..W = hitam (kosong)
            $purpose = $method === 'BI FAST' ? '99' : '';
            $beneficiaryType = in_array($method, ['SKN', 'RTGS'], true) ? '1' : '';
            $resideInId = in_array($method, ['SKN', 'RTGS'], true) ? 'Y' : '';
            $citizenOfId = in_array($method, ['SKN', 'RTGS'], true) ? 'Y' : '';

            $records[] = [
                'no' => $no,
                'transfer_method' => $method,
                'destination_acc_no' => $destAccNo,
                'transfer_currency' => 'IDR',
                'transfer_amount' => $amount,
                'destination_acc_name' => $destAccName,
                'destination_acc_address' => $destAddress,
                'destination_bank_code' => $destBankCode,
                'charge_instruction' => $chargeInstruction,
                'transaction_reference' => $txRef,
                'remark' => $remark,
                'beneficiary_email' => $email,
                'remittance_code' => '',
                'remittance_info' => '',
                'sender_receiver_code' => '',
                'sender_receiver_info' => '',
                'purpose_of_transaction' => $purpose,
                'beneficiary_type' => $beneficiaryType,
                'reside_in_indonesia' => $resideInId,
                'citizen_of_indonesia' => $citizenOfId,
                'remitter_identical' => '',
                'remitter_affiliated' => '',
                'underlying_doc_code' => '',
            ];

            $no++;
        }

        return [
            'batch' => $batch,
            'period_month' => $periodMonth,
            'period_year' => $periodYear,
            'transfer_date' => $transferDate,
            'debit_account_no' => $debitAccountNo,
            'records' => $records,
        ];
    }

    /**
     * Generate file Excel Resmi Kopra by Mandiri (.xlsx) yang 100% identik dengan workbook asli Bank Mandiri:
     * - Mempertahankan 4 sheet (🔒 INPUT TRANSACTION HERE, List of Bank Codes, Country Code, Picklist)
     * - Mempertahankan SheetProtection, Conditional Formatting (warna putih/abu/hitam otomatis), Data Validation & Comments
     * - Menggunakan Shared Strings Table (xl/sharedStrings.xml, t="s") dan urutan kolom A..W ketat sesuai standar OpenXML/POI
     */
    public function exportXlsx(int $companyId, int $batchId, array $options = []): array
    {
        $payload = $this->buildKopraPayload($companyId, $batchId, $options);
        $templatePath = resource_path('templates/kopra_mandiri_payroll_template.xlsx');

        if (! is_file($templatePath)) {
            throw new RuntimeException('File template resmi Kopra Mandiri tidak ditemukan.');
        }

        $tmpFile = tempnam(sys_get_temp_dir(), 'kopra_xlsx_');
        if ($tmpFile === false || ! copy($templatePath, $tmpFile)) {
            throw new RuntimeException('Gagal menyiapkan file sementara Kopra Mandiri.');
        }

        $zip = new ZipArchive();
        if ($zip->open($tmpFile) !== true) {
            @unlink($tmpFile);
            throw new RuntimeException('Gagal membuka workbook template Kopra Mandiri.');
        }

        $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
        $ssXml = $zip->getFromName('xl/sharedStrings.xml');
        if ($sheetXml === false || $ssXml === false) {
            $zip->close();
            @unlink($tmpFile);
            throw new RuntimeException('Struktur XML template Kopra Mandiri tidak lengkap.');
        }

        $ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        $nsX14ac = 'http://schemas.microsoft.com/office/spreadsheetml/2009/9/ac';

        // Load & index Shared Strings Table (xl/sharedStrings.xml) agar semua teks memakai t="s" asli Excel
        $ssDom = new DOMDocument();
        $ssDom->preserveWhiteSpace = true;
        $ssDom->loadXML($ssXml, LIBXML_PARSEHUGE);
        $ssRoot = $ssDom->documentElement;

        $ssMap = [];
        $ssIndex = 0;
        foreach ($ssRoot->childNodes as $node) {
            if ($node instanceof DOMElement && $node->localName === 'si') {
                $tNodes = $node->getElementsByTagName('t');
                if ($tNodes->length === 1 && $node->getElementsByTagName('r')->length === 0) {
                    $txt = $tNodes->item(0)->nodeValue ?? '';
                    if (! array_key_exists($txt, $ssMap)) {
                        $ssMap[$txt] = $ssIndex;
                    }
                }
                $ssIndex++;
            }
        }

        $getSharedStringId = function (string $val) use ($ssDom, $ssRoot, &$ssMap, &$ssIndex, $ns): int {
            if (array_key_exists($val, $ssMap)) {
                return $ssMap[$val];
            }
            $si = $ssDom->createElementNS($ns, 'si');
            $t = $ssDom->createElementNS($ns, 't');
            if ($val !== trim($val)) {
                $t->setAttribute('xml:space', 'preserve');
            }
            $t->appendChild($ssDom->createTextNode($val));
            $si->appendChild($t);
            $ssRoot->appendChild($si);

            $id = $ssIndex++;
            $ssMap[$val] = $id;

            return $id;
        };

        // Load sheet1.xml (INPUT TRANSACTION HERE)
        $dom = new DOMDocument();
        $dom->preserveWhiteSpace = false;
        $dom->loadXML($sheetXml, LIBXML_PARSEHUGE);

        $xpath = new DOMXPath($dom);
        $xpath->registerNamespace('s', $ns);

        // 1. Update Row 14 Header IN-PLACE (menjaga urutan B14, C14, D14..V14 tetap alfabetis!)
        $row14 = $xpath->query('//s:sheetData/s:row[@r="14"]')->item(0);
        if ($row14 instanceof DOMElement) {
            $b14 = $xpath->query('s:c[@r="B14"]', $row14)->item(0);
            if ($b14 instanceof DOMElement) {
                $this->setCellValueInPlace($dom, $b14, (string) $payload['transfer_date'], 'number', $getSharedStringId, $ns);
            }
            $c14 = $xpath->query('s:c[@r="C14"]', $row14)->item(0);
            if ($c14 instanceof DOMElement) {
                $this->setCellValueInPlace($dom, $c14, (string) $payload['debit_account_no'], 'string', $getSharedStringId, $ns);
            }
        }

        // 2. Hapus 6 baris contoh dummy (Reza Bakti di baris 19..24) dan isi data karyawan sebenarnya mulai baris 19
        $records = $payload['records'];
        $totalRecords = count($records);
        $maxTouchRow = max(24, 18 + $totalRecords);

        $colStyles = [
            'A' => '22', 'B' => '6', 'C' => '12', 'D' => '4', 'E' => '11',
            'F' => '4',  'G' => '4', 'H' => '4',  'I' => '4', 'J' => '4',
            'K' => '4',  'L' => '4', 'M' => '4',  'N' => '4', 'O' => '4',
            'P' => '4',  'Q' => '4', 'R' => '4',  'S' => '4', 'T' => '4',
            'U' => '4',  'V' => '7', 'W' => '51',
        ];

        $sheetData = $xpath->query('//s:sheetData')->item(0);
        if ($sheetData instanceof DOMElement) {
            $existingRowsByNum = [];
            foreach ($xpath->query('s:row', $sheetData) as $rNode) {
                if ($rNode instanceof DOMElement) {
                    $rNum = (int) $rNode->getAttribute('r');
                    if ($rNum >= 19 && $rNum <= $maxTouchRow) {
                        $existingRowsByNum[$rNum] = $rNode;
                    }
                }
            }

            $anchorAfter = $xpath->query('s:row[@r="' . ($maxTouchRow + 1) . '"]', $sheetData)->item(0);

            for ($rNum = 19; $rNum <= $maxTouchRow; $rNum++) {
                $idx = $rNum - 19;
                $rowEl = $existingRowsByNum[$rNum] ?? null;

                if (! $rowEl) {
                    $rowEl = $dom->createElementNS($ns, 'row');
                    $rowEl->setAttribute('r', (string) $rNum);
                    $rowEl->setAttribute('spans', '1:23');
                    $rowEl->setAttributeNS($nsX14ac, 'x14ac:dyDescent', '0.2');
                    if ($anchorAfter) {
                        $sheetData->insertBefore($rowEl, $anchorAfter);
                    } else {
                        $sheetData->appendChild($rowEl);
                    }
                } else {
                    $rowEl->setAttribute('ht', '16');
                    while ($rowEl->firstChild) {
                        $rowEl->removeChild($rowEl->firstChild);
                    }
                }

                $rec = $records[$idx] ?? null;
                $seqNo = $rNum - 18;

                $cellMap = $rec ? [
                    'A' => ['val' => (string) $rec['no'], 'type' => 'number'],
                    'B' => ['val' => $rec['transfer_method'], 'type' => 'string'],
                    'C' => ['val' => $rec['destination_acc_no'], 'type' => 'string'],
                    'D' => ['val' => $rec['transfer_currency'], 'type' => 'string'],
                    'E' => ['val' => (string) $rec['transfer_amount'], 'type' => 'number'],
                    'F' => ['val' => $rec['destination_acc_name'], 'type' => 'string'],
                    'G' => ['val' => $rec['destination_acc_address'], 'type' => 'string'],
                    'H' => ['val' => $rec['destination_bank_code'], 'type' => 'string'],
                    'I' => ['val' => $rec['charge_instruction'], 'type' => 'string'],
                    'J' => ['val' => $rec['transaction_reference'], 'type' => 'string'],
                    'K' => ['val' => $rec['remark'], 'type' => 'string'],
                    'L' => ['val' => $rec['beneficiary_email'], 'type' => 'string'],
                    'M' => ['val' => '', 'type' => 'empty'],
                    'N' => ['val' => '', 'type' => 'empty'],
                    'O' => ['val' => '', 'type' => 'empty'],
                    'P' => ['val' => '', 'type' => 'empty'],
                    'Q' => ['val' => $rec['purpose_of_transaction'], 'type' => $rec['purpose_of_transaction'] !== '' ? 'number' : 'empty'],
                    'R' => ['val' => $rec['beneficiary_type'], 'type' => $rec['beneficiary_type'] !== '' ? 'number' : 'empty'],
                    'S' => ['val' => $rec['reside_in_indonesia'], 'type' => 'string'],
                    'T' => ['val' => $rec['citizen_of_indonesia'], 'type' => 'string'],
                    'U' => ['val' => '', 'type' => 'empty'],
                    'V' => ['val' => '', 'type' => 'empty'],
                    'W' => ['val' => '', 'type' => 'empty'],
                ] : [
                    'A' => ['val' => (string) $seqNo, 'type' => 'number'],
                ];

                // Urutan kolom A..W dijamin berurutan ketat
                foreach ($colStyles as $col => $styleId) {
                    $entry = $cellMap[$col] ?? ['val' => '', 'type' => 'empty'];
                    $c = $dom->createElementNS($ns, 'c');
                    $c->setAttribute('r', $col . $rNum);
                    $c->setAttribute('s', $styleId);
                    $this->setCellValueInPlace(
                        $dom,
                        $c,
                        (string) $entry['val'],
                        (string) $entry['type'],
                        $getSharedStringId,
                        $ns
                    );
                    $rowEl->appendChild($c);
                }
            }
        }

        // Update ignoredError range untuk kolom nomor rekening C19:C...
        $ignNode = $xpath->query('//s:ignoredErrors/s:ignoredError[@numberStoredAsText="1"]')->item(0);
        if ($ignNode instanceof DOMElement && $totalRecords > 0) {
            $ignNode->setAttribute('sqref', 'C19:C' . max(24, 18 + $totalRecords));
        }

        // Update atribut uniqueCount pada sharedStrings.xml
        $ssRoot->setAttribute('uniqueCount', (string) $ssIndex);
        $oldCount = (int) ($ssRoot->getAttribute('count') ?: $ssIndex);
        $ssRoot->setAttribute('count', (string) max($oldCount, $ssIndex));

        $zip->addFromString('xl/sharedStrings.xml', $ssDom->saveXML());
        $zip->addFromString('xl/worksheets/sheet1.xml', $dom->saveXML());
        if ($zip->locateName('xl/calcChain.xml') !== false) {
            $zip->deleteName('xl/calcChain.xml');
        }
        $zip->close();

        $binary = (string) file_get_contents($tmpFile);
        @unlink($tmpFile);

        $filename = sprintf(
            'Kopra_Mandiri_Payroll_%04d%02d_%s.xlsx',
            $payload['period_year'],
            $payload['period_month'],
            strtoupper((string) $payload['batch']->reference_number)
        );

        return [
            'filename' => $filename,
            'content' => $binary,
        ];
    }

    /**
     * Fallback CSV (hanya bila dibutuhkan secara eksplisit).
     */
    public function exportCsv(int $companyId, int $batchId, array $options = []): array
    {
        $payload = $this->buildKopraPayload($companyId, $batchId, $options);

        $fp = fopen('php://temp', 'r+');
        fputcsv($fp, [
            'No.',
            'Transfer Method',
            'Destination Acc No.',
            'Transfer Currency',
            'Transfer Amount',
            'Destination Acc Name',
            'Destination Acc Address',
            'Destination Bank Code',
            'Charge Instruction',
            'Transaction Reference',
            'Remark',
            'Beneficiary Notification E-mail',
            'Purpose of Transaction',
            'Beneficiary Type',
            'Does Beneficiary reside in Indonesia?',
            'Is Beneficiary a Citizen of Indonesia?',
        ]);

        foreach ($payload['records'] as $rec) {
            fputcsv($fp, [
                $rec['no'],
                $rec['transfer_method'],
                $rec['destination_acc_no'],
                $rec['transfer_currency'],
                number_format((float) $rec['transfer_amount'], 2, '.', ''),
                $rec['destination_acc_name'],
                $rec['destination_acc_address'],
                $rec['destination_bank_code'],
                $rec['charge_instruction'],
                $rec['transaction_reference'],
                $rec['remark'],
                $rec['beneficiary_email'],
                $rec['purpose_of_transaction'],
                $rec['beneficiary_type'],
                $rec['reside_in_indonesia'],
                $rec['citizen_of_indonesia'],
            ]);
        }

        rewind($fp);
        $csvContent = (string) stream_get_contents($fp);
        fclose($fp);

        return [
            'filename' => sprintf('Rekap_Transfer_Payroll_%04d%02d.csv', $payload['period_year'], $payload['period_month']),
            'content' => "\xEF\xBB\xBF" . $csvContent,
        ];
    }

    private function setCellValueInPlace(
        DOMDocument $dom,
        DOMElement $cell,
        string $value,
        string $mode,
        callable $getSharedStringId,
        string $ns
    ): void {
        while ($cell->firstChild) {
            $cell->removeChild($cell->firstChild);
        }
        $cell->removeAttribute('t');

        if ($value === '' || $mode === 'empty') {
            return;
        }

        if ($mode === 'number' && is_numeric($value)) {
            $v = $dom->createElementNS($ns, 'v');
            $v->appendChild($dom->createTextNode($value));
            $cell->appendChild($v);

            return;
        }

        $ssId = $getSharedStringId($value);
        $cell->setAttribute('t', 's');
        $v = $dom->createElementNS($ns, 'v');
        $v->appendChild($dom->createTextNode((string) $ssId));
        $cell->appendChild($v);
    }

    private function sanitizeAlphanumeric(string $text): string
    {
        $clean = preg_replace('/[^A-Za-z0-9 ]+/', ' ', $text);
        $clean = preg_replace('/\s+/', ' ', (string) $clean);

        return trim((string) $clean);
    }
}
