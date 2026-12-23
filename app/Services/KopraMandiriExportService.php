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

        // Jika sudah berupa kode SWIFT 8 atau 11 karakter (misal BRINIDJA / CENAIDJA)
        if (preg_match('/^[A-Z]{4}ID[A-Z0-9]{2,5}$/', $clean)) {
            $isMandiri = str_starts_with($clean, 'BMRI');

            return ['is_mandiri' => $isMandiri, 'code' => $isMandiri ? '' : $clean];
        }

        $normalized = preg_replace('/\b(PT|TBK|PERSERO)\b/', ' ', $clean);
        $normalized = trim(preg_replace('/[^A-Z0-9]+/', ' ', (string) $normalized));
        $withoutBankPrefix = trim(preg_replace('/^BANK\s+/', '', $normalized));

        // Cek Mandiri Taspen & Mandiri Syariah (BSI) terlebih dahulu agar tidak tertukar dengan Bank Mandiri reguler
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

        // Substring fallback (urut dari nama terpanjang agar spesifik seperti "BCA SYARIAH" menang atas "BCA")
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
     * Susun payload baris Header & Records sesuai spesifikasi resmi Kopra by Mandiri.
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
        $transferDate = preg_replace('/\D+/', '', $rawDate);
        if (strlen($transferDate) !== 8) {
            $transferDate = now()->format('Ymd');
        }

        $debitAccountNo = preg_replace('/\D+/', '', (string) ($options['debit_account_no'] ?? $saved['debit_account_no']));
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

        // Load Payslips via Eloquent agar kolom terenkripsi (bank_account_number & bank_account_holder) terdekripsi otomatis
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

            // Tentukan Transfer Method per baris
            if ($bankMeta['is_mandiri'] || $interbankMethod === 'In-House') {
                $method = 'In-House';
            } else {
                $method = $interbankMethod;
                // Guard limit nominal per metode domestik BI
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
            $destAddress = $method === 'In-House' ? '' : substr($this->sanitizeAlphanumeric($rawCity ?: 'Jakarta'), 0, 66);
            $destBankCode = $method === 'In-House' ? '' : $bankMeta['code'];

            // Transaction Reference max X(19) sesuai aturan Kopra (contoh asli Mandiri: 10/04/GAJI/2024)
            $txRef = substr(sprintf('%02d/%04d/GAJI/%04d', $periodMonth, $periodYear, $no), 0, 19);
            $remark = substr(
                $this->sanitizeAlphanumeric(sprintf('Pembayaran Payroll %02d %04d %s', $periodMonth, $periodYear, $emp->full_name)),
                0,
                100
            );

            $rawEmail = $emp->user_id ? trim((string) ($emailsByUser[$emp->user_id] ?? '')) : '';
            $email = (filter_var($rawEmail, FILTER_VALIDATE_EMAIL) && strlen($rawEmail) <= 100) ? $rawEmail : '';

            // Regulatory & Method-specific columns (Q..W)
            $purpose = $method === 'BI FAST' ? '99' : '';
            $beneficiaryType = $method === 'Online' ? '' : '1'; // 1 = Personal (perorangan/karyawan)
            $resideInId = in_array($method, ['SKN', 'RTGS'], true) ? 'Y' : '';
            $citizenOfId = in_array($method, ['SKN', 'RTGS'], true) ? 'Y' : '';

            $records[] = [
                'no' => $no,                                              // A: No.
                'transfer_method' => $method,                             // B: Transfer Method
                'destination_acc_no' => $destAccNo,                       // C: Destination Acc No.
                'transfer_currency' => 'IDR',                             // D: Transfer Currency
                'transfer_amount' => $amount,                             // E: Transfer Amount
                'destination_acc_name' => $destAccName,                   // F: Destination Acc Name
                'destination_acc_address' => $destAddress,                // G: Destination Acc Address
                'destination_bank_code' => $destBankCode,                 // H: Destination Bank Code
                'charge_instruction' => $chargeInstruction,               // I: Charge Instruction
                'transaction_reference' => $txRef,                        // J: Transaction Reference
                'remark' => $remark,                                      // K: Remark
                'beneficiary_email' => $email,                            // L: Beneficiary Notification E-mail
                'remittance_code' => '',                                  // M: Remittance Code
                'remittance_info' => '',                                  // N: Remittance Information
                'sender_receiver_code' => '',                             // O: Sender to Receiver Code
                'sender_receiver_info' => '',                             // P: Sender to Receiver Information
                'purpose_of_transaction' => $purpose,                     // Q: Purpose of Transaction
                'beneficiary_type' => $beneficiaryType,                   // R: Beneficiary Type
                'reside_in_indonesia' => $resideInId,                     // S: Does Beneficiary reside in Indonesia?
                'citizen_of_indonesia' => $citizenOfId,                   // T: Is Beneficiary a Citizen of Indonesia?
                'remitter_identical' => 'N',                              // U: Is Remitter identical to Beneficiary?
                'remitter_affiliated' => 'N',                             // V: Is Remitter affiliated with Beneficiary?
                'underlying_doc_code' => '',                              // W: Underlying Document Code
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
     * Generate CSV dengan posisi baris & kolom 100% identik dengan sheet "INPUT TRANSACTION HERE" Kopra Mandiri.
     */
    public function exportCsv(int $companyId, int $batchId, array $options = []): array
    {
        $payload = $this->buildKopraPayload($companyId, $batchId, $options);
        $padRow = fn (array $cells): array => array_pad($cells, 23, '');

        $grid = [];
        // Row 1..9: Header Instructions sesuai template asli Kopra
        $grid[] = $padRow([]); // Row 1
        $r2 = $padRow(['', 'Dear valued customers of Bank Mandiri,']);
        $r2[13] = ': Mandatory';
        $grid[] = $r2; // Row 2
        $grid[] = $padRow(['', '1. Do not change the header/record position, column, row, and/or format.']); // Row 3
        $r4 = $padRow(['', '2. Do not change the name of this sheet.']);
        $r4[13] = ': Optional';
        $grid[] = $r4; // Row 4
        $grid[] = $padRow(['', '3. On the RECORDS section, please choose "Transfer Method" first. The cell color will automatically adjust based on the transfer method that you choose.']); // Row 5
        $r6 = $padRow(['', '4. White cell is mandatory, gray is optional, black is non-mandatory to be filled (System will ignore black cells if filled).']);
        $r6[13] = ': Non-Mandatory (System will ignore black cells if filled)';
        $grid[] = $r6; // Row 6
        $grid[] = $padRow(['', '5. For Priority Payroll (transaction at 00:00), please input "In-House" Transfer method on all the records. For Multi-Service Payroll (payroll to other bank), please refer to "List of Bank Codes" sheet.']); // Row 7
        $r8 = $padRow([]);
        $r8[13] = ': Picklist';
        $grid[] = $r8; // Row 8
        $grid[] = $padRow([]); // Row 9

        // Row 10..14: HEADER section
        $grid[] = $padRow(['', 'HEADER']); // Row 10
        $grid[] = $padRow(['', 'Transfer Date', 'Debit Account No.']); // Row 11
        $grid[] = $padRow(['', 'X(8)', 'X(40)']); // Row 12
        $grid[] = $padRow(['', 'yyyymmdd', 'Numeric Only']); // Row 13
        $grid[] = $padRow(['', $payload['transfer_date'], $payload['debit_account_no']]); // Row 14

        // Row 15..18: RECORDS header section
        $r15 = $padRow(['', 'RECORDS']);
        $r15[16] = 'The following fields are regulatory requirements from Indonesia Central Bank';
        $grid[] = $r15; // Row 15

        $grid[] = [ // Row 16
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
            'Remittance Code',
            'Remittance Information',
            'Sender to Receiver Code',
            'Sender to Receiver Information',
            'Purpose of Transaction',
            'Beneficiary Type',
            'Does Beneficiary reside in Indonesia?',
            'Is Beneficiary a Citizen of Indonesia?',
            'Is Remitter identical to Beneficiary?',
            'Is Remitter affiliated with Beneficiary?',
            'Underlying Document Code',
        ];

        $grid[] = [ // Row 17
            '',
            'X(9)',
            'X(35)',
            'X(3)',
            'X(18.2)',
            'X(70) or X(33)',
            'X(105) or X(66)',
            'X(11)',
            'X(3)',
            'X(19)',
            'X(200)',
            'X(100)',
            'X(3)',
            'X(140)',
            'X(3)',
            'X(140)',
            'X(4)',
            '1 to 3',
            'Y or N',
            'Y or N',
            'Y or N',
            'Y or N',
            'X(100)',
        ];

        $grid[] = [ // Row 18
            '',
            'Picklist',
            'Alphanumeric',
            'Alphabet Only',
            'Numeric Only',
            'Alphanumeric',
            'Alphanumeric',
            'Alphanumeric',
            'Alphabet Only',
            'Alphanumeric',
            'Alphanumeric',
            'Alphanumeric',
            'Alphabet Only',
            'Alphanumeric',
            'Alphabet Only',
            'Alphanumeric',
            'Numeric Only',
            'Numeric Only',
            'Alphabet Only',
            'Alphabet Only',
            'Alphabet Only',
            'Alphabet Only',
            'Numeric',
        ];

        // Row 19..N: Employee payroll transaction records
        foreach ($payload['records'] as $rec) {
            $grid[] = [
                (string) $rec['no'],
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
                $rec['remittance_code'],
                $rec['remittance_info'],
                $rec['sender_receiver_code'],
                $rec['sender_receiver_info'],
                $rec['purpose_of_transaction'],
                $rec['beneficiary_type'],
                $rec['reside_in_indonesia'],
                $rec['citizen_of_indonesia'],
                $rec['remitter_identical'],
                $rec['remitter_affiliated'],
                $rec['underlying_doc_code'],
            ];
        }

        $fp = fopen('php://temp', 'r+');
        foreach ($grid as $row) {
            fputcsv($fp, $row);
        }
        rewind($fp);
        $csvContent = (string) stream_get_contents($fp);
        fclose($fp);

        $filename = sprintf(
            'kopra_mandiri_payroll_%04d%02d_%s.csv',
            $payload['period_year'],
            $payload['period_month'],
            strtolower((string) $payload['batch']->reference_number)
        );

        return [
            'filename' => $filename,
            'content' => $csvContent,
        ];
    }

    /**
     * Generate file Excel Resmi Kopra by Mandiri (.xlsx) langsung dari workbook template asli Bank Mandiri
     * (mempertahankan 4 sheet, conditional formatting, warna cell, picklist & komentar asli).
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
        if ($sheetXml === false) {
            $zip->close();
            @unlink($tmpFile);
            throw new RuntimeException('Worksheet INPUT TRANSACTION HERE tidak ditemukan.');
        }

        $ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        $dom = new DOMDocument();
        $dom->preserveWhiteSpace = false;
        $dom->loadXML($sheetXml);

        $xpath = new DOMXPath($dom);
        $xpath->registerNamespace('s', $ns);

        // 1. Update Row 14 Header: B14 (Transfer Date) & C14 (Debit Account No.)
        $row14 = $xpath->query('//s:sheetData/s:row[@r="14"]')->item(0);
        if ($row14 instanceof DOMElement) {
            $this->upsertCell($dom, $xpath, $row14, 'B14', (string) $payload['transfer_date'], '5', 'number', $ns);
            $this->upsertCell($dom, $xpath, $row14, 'C14', (string) $payload['debit_account_no'], '13', 'string', $ns);
        }

        // 2. Bersihkan contoh dummy baris 19..24 & tulis data payroll karyawan mulai baris 19
        $records = $payload['records'];
        $totalRecords = count($records);
        $maxTouchRow = max(24, 18 + $totalRecords);

        // Map style asli per kolom pada area RECORDS Kopra Mandiri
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
                    if ($anchorAfter) {
                        $sheetData->insertBefore($rowEl, $anchorAfter);
                    } else {
                        $sheetData->appendChild($rowEl);
                    }
                } else {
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
                    'Q' => ['val' => $rec['purpose_of_transaction'], 'type' => $rec['purpose_of_transaction'] === '99' ? 'number' : 'string'],
                    'R' => ['val' => $rec['beneficiary_type'], 'type' => $rec['beneficiary_type'] !== '' ? 'number' : 'empty'],
                    'S' => ['val' => $rec['reside_in_indonesia'], 'type' => 'string'],
                    'T' => ['val' => $rec['citizen_of_indonesia'], 'type' => 'string'],
                    'U' => ['val' => $rec['remitter_identical'], 'type' => 'string'],
                    'V' => ['val' => $rec['remitter_affiliated'], 'type' => 'string'],
                    'W' => ['val' => '', 'type' => 'empty'],
                ] : [
                    'A' => ['val' => (string) $seqNo, 'type' => 'number'],
                ];

                foreach ($colStyles as $col => $styleId) {
                    $entry = $cellMap[$col] ?? ['val' => '', 'type' => 'empty'];
                    $this->appendStyledCell(
                        $dom,
                        $rowEl,
                        $col . $rNum,
                        (string) $entry['val'],
                        $styleId,
                        (string) $entry['type'],
                        $ns
                    );
                }
            }
        }

        $zip->addFromString('xl/worksheets/sheet1.xml', $dom->saveXML());
        if ($zip->locateName('xl/calcChain.xml') !== false) {
            $zip->deleteName('xl/calcChain.xml');
        }
        $zip->close();

        $binary = (string) file_get_contents($tmpFile);
        @unlink($tmpFile);

        $filename = sprintf(
            'kopra_mandiri_payroll_%04d%02d_%s.xlsx',
            $payload['period_year'],
            $payload['period_month'],
            strtolower((string) $payload['batch']->reference_number)
        );

        return [
            'filename' => $filename,
            'content' => $binary,
        ];
    }

    private function upsertCell(
        DOMDocument $dom,
        DOMXPath $xpath,
        DOMElement $rowEl,
        string $cellRef,
        string $value,
        string $styleId,
        string $mode,
        string $ns
    ): void {
        $existing = $xpath->query('s:c[@r="' . $cellRef . '"]', $rowEl)->item(0);
        if ($existing) {
            $rowEl->removeChild($existing);
        }

        $this->appendStyledCell($dom, $rowEl, $cellRef, $value, $styleId, $mode, $ns);
    }

    private function appendStyledCell(
        DOMDocument $dom,
        DOMElement $rowEl,
        string $cellRef,
        string $value,
        string $styleId,
        string $mode,
        string $ns
    ): void {
        $c = $dom->createElementNS($ns, 'c');
        $c->setAttribute('r', $cellRef);
        $c->setAttribute('s', $styleId);

        if ($value === '' || $mode === 'empty') {
            $rowEl->appendChild($c);

            return;
        }

        if ($mode === 'number' && is_numeric($value)) {
            $v = $dom->createElementNS($ns, 'v');
            $v->appendChild($dom->createTextNode($value));
            $c->appendChild($v);
        } else {
            $c->setAttribute('t', 'inlineStr');
            $is = $dom->createElementNS($ns, 'is');
            $t = $dom->createElementNS($ns, 't');
            $t->appendChild($dom->createTextNode($value));
            $is->appendChild($t);
            $c->appendChild($is);
        }

        $rowEl->appendChild($c);
    }

    private function sanitizeAlphanumeric(string $text): string
    {
        $clean = preg_replace('/[^A-Za-z0-9 ]+/', ' ', $text);
        $clean = preg_replace('/\s+/', ' ', (string) $clean);

        return trim((string) $clean);
    }
}
