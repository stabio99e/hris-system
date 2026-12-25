<?php

namespace App\Http\Controllers;

use App\Services\BlogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function __construct(private readonly BlogService $blogService) {}

    public function index(Request $request): Response
    {
        $category = trim((string) $request->query('kategori', '')) ?: null;
        $tag = trim((string) $request->query('tag', '')) ?: null;
        $search = trim((string) $request->query('q', '')) ?: null;

        return Inertia::render('Public/Articles', [
            'articles' => $this->blogService->listPublishedArticles($category, $tag, $search),
            'categories' => $this->blogService->listCategories(),
            'tags' => $this->blogService->listTags(),
            'filters' => [
                'kategori' => $category ?? '',
                'tag' => $tag ?? '',
                'q' => $search ?? '',
            ],
        ]);
    }

    public function show(string $slug): Response
    {
        $article = $this->blogService->findPublishedBySlug($slug);
        if (! $article) {
            abort(404);
        }

        $allPublished = $this->blogService->listPublishedArticles();
        $related = array_values(array_filter(
            $allPublished,
            fn ($item) => $item['slug'] !== $slug
        ));

        return Inertia::render('Public/ArticleDetail', [
            'article' => $article,
            'related' => array_slice($related, 0, 3),
            'canonicalUrl' => url('/artikel/' . $article['slug']),
        ]);
    }

    public function storeArticle(Request $request): RedirectResponse
    {
        $data = $this->validateArticle($request);
        $data['cover_image_url'] = $this->handleCoverUpload($request, $data['cover_image_url'] ?? null);

        $this->blogService->saveArticle($data, null, $request->user()?->id);

        return back()->with('success', 'Artikel blog berhasil disimpan.');
    }

    public function updateArticle(Request $request, int $id): RedirectResponse
    {
        $data = $this->validateArticle($request);
        $data['cover_image_url'] = $this->handleCoverUpload($request, $data['cover_image_url'] ?? null);

        $this->blogService->saveArticle($data, $id, $request->user()?->id);

        return back()->with('success', 'Artikel blog berhasil diperbarui.');
    }

    public function deleteArticle(int $id): RedirectResponse
    {
        $this->blogService->deleteArticle($id);

        return back()->with('success', 'Artikel blog berhasil dihapus.');
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string|max:255',
        ]);

        $this->blogService->storeCategory($data['name'], $data['description'] ?? null);

        return back()->with('success', 'Kategori artikel berhasil ditambahkan.');
    }

    public function deleteCategory(int $id): RedirectResponse
    {
        $this->blogService->deleteCategory($id);

        return back()->with('success', 'Kategori artikel berhasil dihapus.');
    }

    public function storeTag(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:80',
        ]);

        $this->blogService->storeTag($data['name']);

        return back()->with('success', 'Tag artikel berhasil ditambahkan.');
    }

    public function deleteTag(int $id): RedirectResponse
    {
        $this->blogService->deleteTag($id);

        return back()->with('success', 'Tag artikel berhasil dihapus.');
    }

    public function generateAi(Request $request): JsonResponse
    {
        $data = $request->validate([
            'topic' => 'required|string|min:3|max:200',
            'keywords' => 'nullable|string|max:200',
            'category_name' => 'nullable|string|max:100',
            'tone' => 'nullable|string|max:50',
        ]);

        $generated = $this->blogService->generateWithGemini(
            $data['topic'],
            $data['keywords'] ?? null,
            $data['category_name'] ?? null,
            $data['tone'] ?? 'profesional & edukatif'
        );

        return response()->json([
            'data' => $generated,
        ]);
    }

    private function validateArticle(Request $request): array
    {
        return $request->validate([
            'blog_category_id' => 'nullable|integer',
            'title' => 'required|string|max:200',
            'slug' => 'nullable|string|max:220',
            'excerpt' => 'nullable|string|max:500',
            'content' => 'required|string',
            'cover_image_url' => 'nullable|string|max:500',
            'cover_image' => 'nullable|image|max:3072',
            'cover_image_alt' => 'nullable|string|max:200',
            'meta_title' => 'nullable|string|max:200',
            'meta_description' => 'nullable|string|max:320',
            'focus_keyword' => 'nullable|string|max:120',
            'author_name' => 'nullable|string|max:120',
            'status' => 'required|in:draft,published',
            'ai_generated' => 'nullable|boolean',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:80',
        ]);
    }

    private function handleCoverUpload(Request $request, ?string $fallbackUrl): ?string
    {
        if (! $request->hasFile('cover_image')) {
            return $fallbackUrl;
        }

        $file = $request->file('cover_image');
        $dir = public_path('assets/blog');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
        $filename = Str::uuid()->toString() . '.' . $ext;
        $file->move($dir, $filename);

        return '/assets/blog/' . $filename;
    }
}
