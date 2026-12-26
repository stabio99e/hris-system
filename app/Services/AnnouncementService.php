<?php

namespace App\Services;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class AnnouncementService
{
    public function ensureSchema(): void
    {
        if (! Schema::hasTable('platform_announcements')) {
            Schema::create('platform_announcements', function (Blueprint $table) {
                $table->id();
                $table->string('title', 255);
                $table->string('slug', 255)->unique();
                $table->string('badge', 40)->nullable()->default('INFO');
                $table->string('summary', 320)->nullable();
                $table->longText('content');
                $table->string('bg_color', 20)->default('#0A1E46');
                $table->boolean('is_active')->default(true);
                $table->timestamp('published_at')->nullable();
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();
            });
        }
    }

    public function getActiveAnnouncement(): ?array
    {
        try {
            $this->ensureSchema();

            $row = DB::table('platform_announcements')
                ->where('is_active', true)
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->first(['id', 'title', 'slug', 'badge', 'summary', 'bg_color', 'published_at']);

            return $row ? (array) $row : null;
        } catch (\Throwable) {
            return null;
        }
    }

    public function listForOps(): array
    {
        $this->ensureSchema();

        return DB::table('platform_announcements')
            ->orderByDesc('id')
            ->get()
            ->map(fn ($r) => (array) $r)
            ->all();
    }

    public function findActiveBySlug(string $slug): ?array
    {
        $this->ensureSchema();

        $row = DB::table('platform_announcements')
            ->where('slug', $slug)
            ->where('is_active', true)
            ->first();

        return $row ? (array) $row : null;
    }

    public function store(array $data, ?int $userId = null): int
    {
        $this->ensureSchema();

        $slug = $this->uniqueSlug($data['title']);

        return (int) DB::table('platform_announcements')->insertGetId([
            'title' => trim($data['title']),
            'slug' => $slug,
            'badge' => ! empty($data['badge']) ? strtoupper(trim((string) $data['badge'])) : 'INFO',
            'summary' => ! empty($data['summary']) ? trim((string) $data['summary']) : null,
            'content' => $data['content'],
            'bg_color' => preg_match('/^#[0-9A-Fa-f]{6}$/', (string) ($data['bg_color'] ?? '')) ? $data['bg_color'] : '#0A1E46',
            'is_active' => (bool) ($data['is_active'] ?? true),
            'published_at' => now(),
            'created_by' => $userId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function update(int $id, array $data): void
    {
        $this->ensureSchema();

        $slug = $this->uniqueSlug($data['title'], $id);

        DB::table('platform_announcements')
            ->where('id', $id)
            ->update([
                'title' => trim($data['title']),
                'slug' => $slug,
                'badge' => ! empty($data['badge']) ? strtoupper(trim((string) $data['badge'])) : 'INFO',
                'summary' => ! empty($data['summary']) ? trim((string) $data['summary']) : null,
                'content' => $data['content'],
                'bg_color' => preg_match('/^#[0-9A-Fa-f]{6}$/', (string) ($data['bg_color'] ?? '')) ? $data['bg_color'] : '#0A1E46',
                'is_active' => (bool) ($data['is_active'] ?? true),
                'updated_at' => now(),
            ]);
    }

    public function toggleActive(int $id): void
    {
        $this->ensureSchema();
        $row = DB::table('platform_announcements')->where('id', $id)->first(['id', 'is_active']);
        abort_unless($row !== null, 404);

        DB::table('platform_announcements')
            ->where('id', $id)
            ->update([
                'is_active' => ! (bool) $row->is_active,
                'updated_at' => now(),
            ]);
    }

    public function delete(int $id): void
    {
        $this->ensureSchema();
        DB::table('platform_announcements')->where('id', $id)->delete();
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'pengumuman';
        $slug = $base;
        $counter = 2;

        while (
            DB::table('platform_announcements')
                ->where('slug', $slug)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
