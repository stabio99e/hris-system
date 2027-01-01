<?php

namespace App\Services;

use App\Models\Company;
use App\Models\PlatformSetting;
use App\Models\SubscriptionInvoice;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class TripayService
{
    private const CONFIG_KEY = 'tripay_config';
    private const CHANNELS_KEY = 'tripay_channels';

    public function getConfig(): array
    {
        $stored = Schema::hasTable('platform_settings')
            ? (PlatformSetting::getJson(self::CONFIG_KEY, []) ?: [])
            : [];

        $mode = strtolower((string) ($stored['mode'] ?? env('TRIPAY_MODE', 'sandbox')));
        if (! in_array($mode, ['sandbox', 'production'], true)) {
            $mode = 'sandbox';
        }

        return [
            'enabled' => (bool) ($stored['enabled'] ?? false),
            'mode' => $mode,
            'merchant_code' => (string) ($stored['merchant_code'] ?? env('TRIPAY_MERCHANT_CODE', '')),
            'api_key' => (string) ($stored['api_key'] ?? env('TRIPAY_API_KEY', '')),
            'private_key' => (string) ($stored['private_key'] ?? env('TRIPAY_PRIVATE_KEY', '')),
        ];
    }

    public function getOpsViewConfig(): array
    {
        $cfg = $this->getConfig();
        $channels = $this->getPaymentChannels();

        return [
            'enabled' => $cfg['enabled'],
            'mode' => $cfg['mode'],
            'merchant_code' => $cfg['merchant_code'],
            'has_api_key' => $cfg['api_key'] !== '',
            'has_private_key' => $cfg['private_key'] !== '',
            'api_key_masked' => $this->maskSecret($cfg['api_key']),
            'private_key_masked' => $this->maskSecret($cfg['private_key']),
            'callback_url' => $this->callbackUrl(),
            'channels' => $channels['channels'],
            'channels_synced_at' => $channels['synced_at'],
        ];
    }

    public function saveConfig(array $input): array
    {
        $existing = $this->getConfig();
        $mode = strtolower((string) ($input['mode'] ?? $existing['mode']));
        if (! in_array($mode, ['sandbox', 'production'], true)) {
            $mode = 'sandbox';
        }

        $apiKey = trim((string) ($input['api_key'] ?? ''));
        $privateKey = trim((string) ($input['private_key'] ?? ''));

        $payload = [
            'enabled' => (bool) ($input['enabled'] ?? false),
            'mode' => $mode,
            'merchant_code' => trim((string) ($input['merchant_code'] ?? '')),
            'api_key' => $apiKey !== '' ? $apiKey : $existing['api_key'],
            'private_key' => $privateKey !== '' ? $privateKey : $existing['private_key'],
        ];

        PlatformSetting::setJson(self::CONFIG_KEY, $payload, true);

        return $payload;
    }

    public function baseUrl(?string $mode = null): string
    {
        $resolvedMode = $mode ?: $this->getConfig()['mode'];

        return $resolvedMode === 'production'
            ? 'https://tripay.co.id/api'
            : 'https://tripay.co.id/api-sandbox';
    }

    public function callbackUrl(): string
    {
        $appUrl = rtrim((string) config('app.url', 'https://tepathr.id'), '/');

        return $appUrl . '/callbacks/tripay';
    }

    public function syncPaymentChannels(): array
    {
        $cfg = $this->getConfig();
        if ($cfg['api_key'] === '') {
            throw new \RuntimeException('API Key TriPay belum diisi. Simpan konfigurasi TriPay terlebih dahulu.');
        }

        $response = Http::withToken($cfg['api_key'])
            ->timeout(20)
            ->get($this->baseUrl($cfg['mode']) . '/merchant/payment-channel');

        $json = $response->json();
        if (! $response->successful() || ! is_array($json) || empty($json['success'])) {
            $msg = is_array($json) ? ($json['message'] ?? 'Gagal mengambil channel pembayaran TriPay.') : 'Gagal terhubung ke API TriPay.';
            throw new \RuntimeException((string) $msg);
        }

        $channels = array_values(array_filter(
            is_array($json['data'] ?? null) ? $json['data'] : [],
            fn ($ch) => is_array($ch) && ! empty($ch['code'])
        ));

        $stored = [
            'synced_at' => now()->toIso8601String(),
            'mode' => $cfg['mode'],
            'channels' => $channels,
        ];

        PlatformSetting::setJson(self::CHANNELS_KEY, $stored, false);

        return $stored;
    }

    public function getPaymentChannels(): array
    {
        if (! Schema::hasTable('platform_settings')) {
            return ['synced_at' => null, 'mode' => 'sandbox', 'channels' => []];
        }

        $stored = PlatformSetting::getJson(self::CHANNELS_KEY, []);
        if (! is_array($stored)) {
            return ['synced_at' => null, 'mode' => 'sandbox', 'channels' => []];
        }

        return [
            'synced_at' => $stored['synced_at'] ?? null,
            'mode' => $stored['mode'] ?? 'sandbox',
            'channels' => is_array($stored['channels'] ?? null) ? $stored['channels'] : [],
        ];
    }

    public function getActiveChannels(): array
    {
        $all = $this->getPaymentChannels()['channels'];

        return array_values(array_filter($all, fn ($ch) => ! empty($ch['active'])));
    }

    public function getPaymentInstructions(string $code, ?string $payCode = null, ?int $amount = null): array
    {
        $cfg = $this->getConfig();
        if ($cfg['api_key'] === '') {
            return [];
        }

        $query = array_filter([
            'code' => $code,
            'pay_code' => $payCode,
            'amount' => $amount,
        ], fn ($v) => $v !== null && $v !== '');

        $response = Http::withToken($cfg['api_key'])
            ->timeout(15)
            ->get($this->baseUrl($cfg['mode']) . '/payment/instruction', $query);

        $json = $response->json();
        if (! $response->successful() || ! is_array($json) || empty($json['success'])) {
            return [];
        }

        return is_array($json['data'] ?? null) ? $json['data'] : [];
    }

    public function createTransaction(
        Company $company,
        User $user,
        string $paymentMethod,
        int $months,
        int $amount,
        string $billingCycle = 'monthly'
    ): SubscriptionInvoice {
        $cfg = $this->getConfig();
        if (! $cfg['enabled']) {
            throw new \RuntimeException('Pembayaran otomatis TriPay belum diaktifkan oleh operator platform.');
        }
        if ($cfg['merchant_code'] === '' || $cfg['api_key'] === '' || $cfg['private_key'] === '') {
            throw new \RuntimeException('Kredensial merchant TriPay belum lengkap.');
        }
        if ($amount < 1000) {
            throw new \RuntimeException('Nominal tagihan minimal Rp 1.000 untuk transaksi TriPay.');
        }

        $merchantRef = 'THR-' . $company->id . '-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4));
        $signature = hash_hmac('sha256', $cfg['merchant_code'] . $merchantRef . $amount, $cfg['private_key']);

        $returnUrl = rtrim((string) config('app.url', 'https://tepathr.id'), '/') . '/portal/hr/billing';
        $callbackUrl = $this->callbackUrl();

        $payload = [
            'method' => $paymentMethod,
            'merchant_ref' => $merchantRef,
            'amount' => $amount,
            'customer_name' => $user->name ?: $company->name,
            'customer_email' => $user->email ?: 'billing@tepathr.id',
            'customer_phone' => preg_replace('/[^0-9]/', '', (string) ($user->phone ?? '')) ?: '081234567890',
            'order_items' => [
                [
                    'sku' => 'SUB-' . strtoupper($company->subscription_plan ?: 'FULL_SERVICE'),
                    'name' => "Perpanjangan Langganan {$company->name} ({$months} bln)",
                    'price' => $amount,
                    'quantity' => 1,
                ],
            ],
            'callback_url' => $callbackUrl,
            'return_url' => $returnUrl,
            'expired_time' => now()->addHours(24)->timestamp,
            'signature' => $signature,
        ];

        $response = Http::withToken($cfg['api_key'])
            ->asForm()
            ->timeout(20)
            ->post($this->baseUrl($cfg['mode']) . '/transaction/create', $payload);

        $json = $response->json();
        if (! $response->successful() || ! is_array($json) || empty($json['success']) || ! is_array($json['data'] ?? null)) {
            $msg = is_array($json) ? ($json['message'] ?? 'Gagal membuat transaksi di TriPay.') : 'Gagal terhubung ke server TriPay.';
            throw new \RuntimeException((string) $msg);
        }

        $d = $json['data'];

        return SubscriptionInvoice::create([
            'company_id' => $company->id,
            'user_id' => $user->id,
            'merchant_ref' => $merchantRef,
            'tripay_reference' => $d['reference'] ?? null,
            'payment_method' => $d['payment_method'] ?? $paymentMethod,
            'payment_name' => $d['payment_name'] ?? $paymentMethod,
            'amount' => (int) ($d['amount'] ?? $amount),
            'fee_merchant' => (int) ($d['fee_merchant'] ?? 0),
            'fee_customer' => (int) ($d['fee_customer'] ?? 0),
            'total_fee' => (int) ($d['total_fee'] ?? 0),
            'amount_received' => (int) ($d['amount_received'] ?? $amount),
            'billing_cycle' => $billingCycle,
            'months' => $months,
            'status' => strtoupper((string) ($d['status'] ?? 'UNPAID')),
            'pay_code' => $d['pay_code'] ?? null,
            'pay_url' => $d['pay_url'] ?? null,
            'checkout_url' => $d['checkout_url'] ?? null,
            'qr_url' => $d['qr_url'] ?? null,
            'qr_string' => $d['qr_string'] ?? null,
            'instructions' => $d['instructions'] ?? [],
            'raw_payload' => $d,
            'expired_at' => ! empty($d['expired_time']) ? Carbon::createFromTimestamp((int) $d['expired_time']) : now()->addHours(24),
        ]);
    }

    public function checkTransactionStatus(SubscriptionInvoice $invoice): SubscriptionInvoice
    {
        $cfg = $this->getConfig();
        if ($cfg['api_key'] === '' || empty($invoice->tripay_reference)) {
            return $invoice;
        }

        $response = Http::withToken($cfg['api_key'])
            ->timeout(20)
            ->get($this->baseUrl($cfg['mode']) . '/transaction/detail', [
                'reference' => $invoice->tripay_reference,
            ]);

        $json = $response->json();
        if (! $response->successful() || ! is_array($json) || empty($json['success']) || ! is_array($json['data'] ?? null)) {
            $msg = is_array($json) ? ($json['message'] ?? 'Gagal mengecek status transaksi TriPay.') : 'Gagal terhubung ke server TriPay.';
            throw new \RuntimeException((string) $msg);
        }

        $d = $json['data'];
        $status = strtoupper((string) ($d['status'] ?? $invoice->status));
        $paidAt = ! empty($d['paid_at']) ? Carbon::createFromTimestamp((int) $d['paid_at']) : null;

        return $this->applyStatusUpdate($invoice, $status, $paidAt, $d);
    }

    public function handleCallback(string $rawJson, ?string $signatureHeader): array
    {
        $cfg = $this->getConfig();
        if ($cfg['private_key'] === '') {
            throw new \RuntimeException('Private key TriPay belum dikonfigurasi.', 500);
        }

        $expectedSignature = hash_hmac('sha256', $rawJson, $cfg['private_key']);
        if (! $signatureHeader || ! hash_equals($expectedSignature, $signatureHeader)) {
            throw new \RuntimeException('Invalid callback signature.', 403);
        }

        $data = json_decode($rawJson, true);
        if (! is_array($data)) {
            throw new \RuntimeException('Invalid JSON payload.', 400);
        }

        $merchantRef = (string) ($data['merchant_ref'] ?? '');
        $reference = (string) ($data['reference'] ?? '');

        $invoice = SubscriptionInvoice::query()
            ->when($merchantRef !== '', fn ($q) => $q->where('merchant_ref', $merchantRef))
            ->when($merchantRef === '' && $reference !== '', fn ($q) => $q->where('tripay_reference', $reference))
            ->first();

        if (! $invoice) {
            throw new \RuntimeException('Invoice not found.', 404);
        }

        $status = strtoupper((string) ($data['status'] ?? 'UNPAID'));
        $paidAt = ! empty($data['paid_at']) ? Carbon::createFromTimestamp((int) $data['paid_at']) : ($status === 'PAID' ? now() : null);

        $this->applyStatusUpdate($invoice, $status, $paidAt, $data);

        return ['success' => true];
    }

    private function applyStatusUpdate(SubscriptionInvoice $invoice, string $newStatus, ?Carbon $paidAt, array $rawPayload): SubscriptionInvoice
    {
        return DB::transaction(function () use ($invoice, $newStatus, $paidAt, $rawPayload) {
            /** @var SubscriptionInvoice $locked */
            $locked = SubscriptionInvoice::whereKey($invoice->id)->lockForUpdate()->firstOrFail();
            $alreadyPaid = $locked->status === 'PAID' && $locked->paid_at !== null;

            $locked->update([
                'status' => $newStatus,
                'paid_at' => $newStatus === 'PAID' ? ($locked->paid_at ?: ($paidAt ?: now())) : $locked->paid_at,
                'raw_payload' => $rawPayload,
            ]);

            if ($newStatus === 'PAID' && ! $alreadyPaid) {
                $company = Company::withoutGlobalScopes()->whereKey($locked->company_id)->lockForUpdate()->first();
                if ($company) {
                    $baseDate = $company->subscription_ends_at && $company->subscription_ends_at->isFuture()
                        ? $company->subscription_ends_at->copy()
                        : now();
                    $months = max(1, (int) $locked->months);
                    $newEndsAt = $baseDate->addMonths($months);

                    $company->update([
                        'subscription_status' => 'active',
                        'subscription_starts_at' => $company->subscription_starts_at ?? now(),
                        'subscription_ends_at' => $newEndsAt,
                    ]);

                    app(AuditLogService::class)->record('subscription.paid_via_tripay', 'Company', (int) $company->id, null, [
                        'merchant_ref' => $locked->merchant_ref,
                        'tripay_reference' => $locked->tripay_reference,
                        'payment_method' => $locked->payment_method,
                        'amount' => $locked->amount,
                        'months' => $months,
                        'new_ends_at' => $newEndsAt->toDateString(),
                    ], (int) $company->id);
                }
            }

            return $locked->fresh();
        });
    }

    private function maskSecret(string $val): string
    {
        $len = strlen($val);
        if ($len === 0) {
            return '';
        }
        if ($len <= 8) {
            return str_repeat('*', $len);
        }

        return substr($val, 0, 4) . str_repeat('*', max(4, $len - 8)) . substr($val, -4);
    }
}
