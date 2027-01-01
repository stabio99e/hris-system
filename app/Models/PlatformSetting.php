<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Crypt;

class PlatformSetting extends Model
{
    protected $fillable = ['key', 'value', 'is_encrypted'];

    protected $casts = [
        'is_encrypted' => 'boolean',
    ];

    public static function getJson(string $key, mixed $default = null): mixed
    {
        $row = static::where('key', $key)->first();
        if (! $row || $row->value === null || $row->value === '') {
            return $default;
        }

        $raw = $row->value;
        if ($row->is_encrypted) {
            try {
                $raw = Crypt::decryptString($raw);
            } catch (\Throwable) {
                return $default;
            }
        }

        $decoded = json_decode($raw, true);

        return json_last_error() === JSON_ERROR_NONE ? $decoded : $default;
    }

    public static function setJson(string $key, mixed $data, bool $encrypt = false): void
    {
        $encoded = json_encode($data, JSON_UNESCAPED_UNICODE);
        $payload = $encrypt ? Crypt::encryptString($encoded) : $encoded;

        static::updateOrCreate(
            ['key' => $key],
            ['value' => $payload, 'is_encrypted' => $encrypt]
        );
    }
}
