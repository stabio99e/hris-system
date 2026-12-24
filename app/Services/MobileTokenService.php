<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class MobileTokenService
{
    private static bool $tableVerified = false;

    /**
     * Pastikan tabel mobile_access_tokens tersedia (zero-downtime bahkan sebelum php artisan migrate dijalankan).
     */
    public function ensureTableExists(): void
    {
        if (self::$tableVerified) {
            return;
        }

        if (! Schema::hasTable('mobile_access_tokens')) {
            Schema::create('mobile_access_tokens', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('name')->default('mobile-app');
                $table->string('token_hash', 64)->unique();
                $table->timestamp('last_used_at')->nullable();
                $table->timestamp('expires_at')->nullable();
                $table->timestamps();

                $table->index(['user_id', 'expires_at']);
            });
        }

        self::$tableVerified = true;
    }

    /**
     * Terbitkan Bearer token kriptografis (hanya menyimpan SHA-256 hash di database).
     */
    public function issueToken(User $user, string $deviceName = 'tepathr-mobile', int $ttlDays = 30): array
    {
        $this->ensureTableExists();

        $plainSecret = Str::random(64);
        $tokenHash = hash('sha256', $plainSecret);
        $expiresAt = now()->addDays($ttlDays);

        $tokenId = DB::table('mobile_access_tokens')->insertGetId([
            'user_id' => $user->id,
            'name' => substr(trim($deviceName) ?: 'tepathr-mobile', 0, 120),
            'token_hash' => $tokenHash,
            'last_used_at' => now(),
            'expires_at' => $expiresAt,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return [
            'plain_text_token' => $tokenId . '|' . $plainSecret,
            'expires_at' => $expiresAt->toIso8601String(),
        ];
    }

    /**
     * Verifikasi Bearer token dengan perbandingan hash timing-safe (hash_equals).
     */
    public function authenticateBearer(?string $bearerToken): ?array
    {
        if (! $bearerToken || trim($bearerToken) === '') {
            return null;
        }

        $this->ensureTableExists();

        $raw = trim($bearerToken);
        $tokenRow = null;

        if (str_contains($raw, '|')) {
            [$idPart, $secretPart] = explode('|', $raw, 2);
            if (! ctype_digit($idPart) || $secretPart === '') {
                return null;
            }

            $candidate = DB::table('mobile_access_tokens')
                ->where('id', (int) $idPart)
                ->first();

            if (! $candidate || ! hash_equals((string) $candidate->token_hash, hash('sha256', $secretPart))) {
                return null;
            }
            $tokenRow = $candidate;
        } else {
            $hashed = hash('sha256', $raw);
            $tokenRow = DB::table('mobile_access_tokens')
                ->where('token_hash', $hashed)
                ->first();
        }

        if (! $tokenRow) {
            return null;
        }

        if ($tokenRow->expires_at && Carbon::parse($tokenRow->expires_at)->isPast()) {
            DB::table('mobile_access_tokens')->where('id', $tokenRow->id)->delete();

            return null;
        }

        $user = User::find($tokenRow->user_id);
        if (! $user) {
            return null;
        }

        DB::table('mobile_access_tokens')
            ->where('id', $tokenRow->id)
            ->update(['last_used_at' => now(), 'updated_at' => now()]);

        return [
            'user' => $user,
            'token_id' => (int) $tokenRow->id,
        ];
    }

    public function revokeTokenById(int $tokenId): void
    {
        $this->ensureTableExists();
        DB::table('mobile_access_tokens')->where('id', $tokenId)->delete();
    }

    public function revokeAllUserTokens(int $userId): void
    {
        $this->ensureTableExists();
        DB::table('mobile_access_tokens')->where('user_id', $userId)->delete();
    }
}
