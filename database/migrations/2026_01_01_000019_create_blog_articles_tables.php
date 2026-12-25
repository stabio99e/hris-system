<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('blog_categories')) {
            Schema::create('blog_categories', function (Blueprint $table) {
                $table->id();
                $table->string('name', 100);
                $table->string('slug', 120)->unique();
                $table->string('description', 255)->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('blog_tags')) {
            Schema::create('blog_tags', function (Blueprint $table) {
                $table->id();
                $table->string('name', 80);
                $table->string('slug', 100)->unique();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('blog_articles')) {
            Schema::create('blog_articles', function (Blueprint $table) {
                $table->id();
                $table->foreignId('blog_category_id')->nullable()->constrained('blog_categories')->nullOnDelete();
                $table->string('title', 200);
                $table->string('slug', 220)->unique();
                $table->text('excerpt')->nullable();
                $table->longText('content');
                $table->string('cover_image_url', 500)->nullable();
                $table->string('cover_image_alt', 200)->nullable();
                $table->string('meta_title', 200)->nullable();
                $table->string('meta_description', 320)->nullable();
                $table->string('focus_keyword', 120)->nullable();
                $table->string('author_name', 120)->default('Tim Redaksi TepatHR.ID');
                $table->unsignedSmallInteger('reading_time_minutes')->default(3);
                $table->string('status', 20)->default('draft');
                $table->timestamp('published_at')->nullable();
                $table->boolean('ai_generated')->default(false);
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();

                $table->index(['status', 'published_at']);
            });
        }

        if (! Schema::hasTable('blog_article_tag')) {
            Schema::create('blog_article_tag', function (Blueprint $table) {
                $table->foreignId('blog_article_id')->constrained('blog_articles')->cascadeOnDelete();
                $table->foreignId('blog_tag_id')->constrained('blog_tags')->cascadeOnDelete();
                $table->primary(['blog_article_id', 'blog_tag_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('blog_article_tag');
        Schema::dropIfExists('blog_articles');
        Schema::dropIfExists('blog_tags');
        Schema::dropIfExists('blog_categories');
    }
};
