import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
    BlockQuote,
    Bold,
    ClassicEditor,
    Essentials,
    Heading,
    Indent,
    Italic,
    Link as CkLink,
    List,
    Paragraph,
    Table,
    TableToolbar,
    Underline,
    Undo,
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

function getXsrfToken() {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

export default function OpsBlogManager({
    opsBasePath = '/platform-ops',
    articles = [],
    categories = [],
    tags = [],
    geminiConfigured = false,
}) {
    const base = opsBasePath || '';
    const [viewMode, setViewMode] = useState('list');
    const [editingId, setEditingId] = useState(null);
    const [tagInput, setTagInput] = useState('');

    // Gemini AI Generator state
    const [aiTopic, setAiTopic] = useState('');
    const [aiKeywords, setAiKeywords] = useState('');
    const [aiTone, setAiTone] = useState('profesional & edukatif');
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState('');
    const [aiSuccess, setAiSuccess] = useState('');

    // Category & Tag quick forms
    const categoryForm = useForm({ name: '', description: '' });
    const tagForm = useForm({ name: '' });

    const form = useForm({
        blog_category_id: categories[0]?.id ?? '',
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        cover_image_url: '',
        cover_image: null,
        cover_image_alt: '',
        meta_title: '',
        meta_description: '',
        focus_keyword: '',
        author_name: 'Tim Redaksi TepatHR.ID',
        status: 'draft',
        ai_generated: false,
        tags: [],
    });

    const resetEditor = () => {
        setEditingId(null);
        setViewMode('list');
        form.reset();
        form.setData({
            blog_category_id: categories[0]?.id ?? '',
            title: '',
            slug: '',
            excerpt: '',
            content: '',
            cover_image_url: '',
            cover_image: null,
            cover_image_alt: '',
            meta_title: '',
            meta_description: '',
            focus_keyword: '',
            author_name: 'Tim Redaksi TepatHR.ID',
            status: 'draft',
            ai_generated: false,
            tags: [],
        });
    };

    const startCreate = () => {
        resetEditor();
        setAiError('');
        setAiSuccess('');
        setViewMode('editor');
    };

    const startEdit = (art) => {
        setEditingId(art.id);
        setAiError('');
        setAiSuccess('');
        form.setData({
            blog_category_id: art.blog_category_id ?? '',
            title: art.title || '',
            slug: art.slug || '',
            excerpt: art.excerpt || '',
            content: art.content || '',
            cover_image_url: art.cover_image_url || '',
            cover_image: null,
            cover_image_alt: art.cover_image_alt || '',
            meta_title: art.meta_title || '',
            meta_description: art.meta_description || '',
            focus_keyword: art.focus_keyword || '',
            author_name: art.author_name || 'Tim Redaksi TepatHR.ID',
            status: art.status || 'draft',
            ai_generated: !!art.ai_generated,
            tags: (art.tags || []).map((t) => t.name),
        });
        setViewMode('editor');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitArticle = (e) => {
        e.preventDefault();
        const url = editingId ? `${base}/blog/articles/${editingId}` : `${base}/blog/articles`;
        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => resetEditor(),
        });
    };

    const handleGenerateAi = async () => {
        if (!aiTopic.trim()) {
            setAiError('Masukkan topik atau judul awal terlebih dahulu.');
            return;
        }
        setAiLoading(true);
        setAiError('');
        setAiSuccess('');

        try {
            const selectedCat = categories.find((c) => String(c.id) === String(form.data.blog_category_id));
            const res = await fetch(`${base}/blog/ai-generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getXsrfToken(),
                },
                body: JSON.stringify({
                    topic: aiTopic.trim(),
                    keywords: aiKeywords.trim() || null,
                    category_name: selectedCat?.name || null,
                    tone: aiTone,
                }),
            });

            const json = await res.json();
            if (!res.ok) {
                const msg =
                    json?.errors?.gemini?.[0] ||
                    json?.message ||
                    'Gagal menghasilkan artikel dengan Gemini AI.';
                setAiError(msg);
                return;
            }

            const gen = json.data || {};
            form.setData((prev) => ({
                ...prev,
                title: gen.title || prev.title,
                slug: '',
                excerpt: gen.excerpt || prev.excerpt,
                content: gen.content || prev.content,
                meta_title: gen.meta_title || prev.meta_title,
                meta_description: gen.meta_description || prev.meta_description,
                focus_keyword: gen.focus_keyword || prev.focus_keyword,
                cover_image_url: gen.cover_image_url || prev.cover_image_url,
                cover_image_alt: gen.cover_image_alt || prev.cover_image_alt,
                ai_generated: true,
                tags: Array.isArray(gen.suggested_tags) && gen.suggested_tags.length > 0
                    ? gen.suggested_tags
                    : prev.tags,
            }));
            setAiSuccess(
                gen.cover_image_url
                    ? 'Artikel SEO, tag, dan gambar thumbnail berhasil dibuat oleh Gemini AI.'
                    : `Artikel SEO & tag berhasil dibuat. Thumbnail AI tidak tersedia (${gen.cover_image_error || 'tidak ada data gambar'}).`
            );
        } catch (err) {
            setAiError(`Terjadi kesalahan koneksi ke server: ${err.message}`);
        } finally {
            setAiLoading(false);
        }
    };

    const addTagToArticle = (name) => {
        const clean = name.trim();
        if (!clean) return;
        if (!form.data.tags.includes(clean)) {
            form.setData('tags', [...form.data.tags, clean]);
        }
        setTagInput('');
    };

    const removeTagFromArticle = (name) => {
        form.setData(
            'tags',
            form.data.tags.filter((t) => t !== name)
        );
    };

    if (viewMode === 'editor') {
        return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={resetEditor}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                    &larr; Kembali ke Daftar Artikel
                </button>
            </div>

            {/* Gemini AI Auto-Article Generator */}
            <div className="bg-white rounded-xl border border-[#DCE5F5] p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                        <h3 className="text-sm font-bold text-[#0A1E46]">
                            Generate Artikel Otomatis dengan Gemini AI
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Masukkan topik atau kata kunci, lalu Gemini AI menyusun judul, konten HTML, meta SEO, dan tag secara otomatis.
                        </p>
                    </div>
                    <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            geminiConfigured
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                    >
                        {geminiConfigured ? 'Gemini API Aktif' : 'GEMINI_API_KEY Belum Diisi di .env'}
                    </span>
                </div>

                {aiError && (
                    <div className="mb-3 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                        {aiError}
                    </div>
                )}
                {aiSuccess && (
                    <div className="mb-3 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                        {aiSuccess}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-5">
                        <label className="block text-xs font-medium text-slate-600 mb-1">Topik / Judul Awal</label>
                        <input
                            type="text"
                            value={aiTopic}
                            onChange={(e) => setAiTopic(e.target.value)}
                            placeholder="Contoh: Panduan Menghitung PPh 21 TER & 1721-A1 2026"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                        />
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-xs font-medium text-slate-600 mb-1">Kata Kunci Target</label>
                        <input
                            type="text"
                            value={aiKeywords}
                            onChange={(e) => setAiKeywords(e.target.value)}
                            placeholder="pph 21 ter, slip gaji, hris"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-slate-600 mb-1">Gaya Bahasa</label>
                        <select
                            value={aiTone}
                            onChange={(e) => setAiTone(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                        >
                            <option value="profesional & edukatif">Profesional</option>
                            <option value="praktis & ringkas">Praktis</option>
                            <option value="formal regulasi">Formal Regulasi</option>
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <button
                            type="button"
                            disabled={aiLoading}
                            onClick={handleGenerateAi}
                            className="w-full px-3.5 py-2 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition disabled:opacity-50"
                        >
                            {aiLoading ? 'Menulis...' : 'Generate AI'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Article Editor (CKEditor 5) */}
            <form onSubmit={submitArticle} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-[#0A1E46]">
                        {editingId ? 'Edit Artikel Blog' : 'Tulis Artikel Blog Baru'}
                    </h3>
                    {editingId && (
                        <button
                            type="button"
                            onClick={resetEditor}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Batal Edit / Buat Baru
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-6">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Artikel</label>
                        <input
                            type="text"
                            required
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            placeholder="Judul artikel SEO"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                        <select
                            value={form.data.blog_category_id}
                            onChange={(e) => form.setData('blog_category_id', e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                        >
                            <option value="">Tanpa Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Status Publikasi</label>
                        <select
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                        >
                            <option value="draft">Draft</option>
                            <option value="published">Published (Tayang di /artikel)</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Slug URL (opsional)</label>
                        <input
                            type="text"
                            value={form.data.slug}
                            onChange={(e) => form.setData('slug', e.target.value)}
                            placeholder="otomatis-dari-judul"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Upload Gambar Sampul</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => form.setData('cover_image', e.target.files?.[0] || null)}
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        {form.data.cover_image_url && !form.data.cover_image && (
                            <div className="mt-2 flex items-center gap-2">
                                <img
                                    src={form.data.cover_image_url}
                                    alt={form.data.cover_image_alt || 'Preview Thumbnail AI'}
                                    className="h-12 w-20 object-cover rounded border border-slate-200"
                                />
                                <span className="text-[11px] text-emerald-700 font-semibold">Thumbnail AI Siap</span>
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Alt Text Gambar (SEO)</label>
                        <input
                            type="text"
                            value={form.data.cover_image_alt}
                            onChange={(e) => form.setData('cover_image_alt', e.target.value)}
                            placeholder="Deskripsi gambar untuk Google Image & aksesibilitas"
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Ringkasan Artikel (Excerpt)</label>
                    <textarea
                        rows="2"
                        value={form.data.excerpt}
                        onChange={(e) => form.setData('excerpt', e.target.value)}
                        placeholder="Ringkasan singkat 1-2 kalimat yang tampil di daftar artikel..."
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Konten Artikel (CKEditor 5)</label>
                    <div className="prose max-w-none border border-slate-200 rounded-lg overflow-hidden">
                        <CKEditor
                            editor={ClassicEditor}
                            data={form.data.content}
                            config={{
                                licenseKey: 'GPL',
                                plugins: [
                                    Essentials,
                                    Paragraph,
                                    Heading,
                                    Bold,
                                    Italic,
                                    Underline,
                                    CkLink,
                                    List,
                                    BlockQuote,
                                    Indent,
                                    Table,
                                    TableToolbar,
                                    Undo,
                                ],
                                toolbar: [
                                    'undo', 'redo', '|',
                                    'heading', '|',
                                    'bold', 'italic', 'underline', '|',
                                    'link', 'bulletedList', 'numberedList', 'blockQuote', 'insertTable', '|',
                                    'outdent', 'indent',
                                ],
                            }}
                            onChange={(_, editor) => {
                                form.setData('content', editor.getData());
                            }}
                        />
                    </div>
                </div>

                {/* Tags */}
                <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tags Artikel</label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                        {form.data.tags.map((t) => (
                            <span
                                key={t}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF3FC] text-[#0E3A8F] text-xs font-semibold"
                            >
                                #{t}
                                <button type="button" onClick={() => removeTagFromArticle(t)} className="hover:text-rose-600">
                                    &times;
                                </button>
                            </span>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ',') {
                                    e.preventDefault();
                                    addTagToArticle(tagInput.replace(',', ''));
                                }
                            }}
                            placeholder="Ketik tag lalu tekan Enter..."
                            className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs w-64"
                        />
                        <button
                            type="button"
                            onClick={() => addTagToArticle(tagInput)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            + Tambah Tag
                        </button>
                        {tags.slice(0, 8).map((tg) => (
                            <button
                                key={tg.id}
                                type="button"
                                onClick={() => addTagToArticle(tg.name)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px]"
                            >
                                + {tg.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* SEO Meta Settings */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#0E3A8F]">
                        Optimasi SEO, OpenGraph &amp; JSON-LD
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Meta Title (Maks. 60 karakter)</label>
                            <input
                                type="text"
                                value={form.data.meta_title}
                                onChange={(e) => form.setData('meta_title', e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Focus Keyword</label>
                            <input
                                type="text"
                                value={form.data.focus_keyword}
                                onChange={(e) => form.setData('focus_keyword', e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Meta Description (140–155 karakter)</label>
                        <textarea
                            rows="2"
                            value={form.data.meta_description}
                            onChange={(e) => form.setData('meta_description', e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={resetEditor}
                        className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="px-5 py-2.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition disabled:opacity-50"
                    >
                        {form.processing ? 'Menyimpan...' : editingId ? 'Simpan Perubahan Artikel' : 'Simpan Artikel'}
                    </button>
                </div>
            </form>
        </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Top: Kelola Kategori & Tags + Tombol Create Artikel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                    <h4 className="text-sm font-bold text-[#0A1E46]">Kelola Kategori ({categories.length})</h4>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            categoryForm.post(`${base}/blog/categories`, {
                                preserveScroll: true,
                                onSuccess: () => categoryForm.reset(),
                            });
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="text"
                            required
                            value={categoryForm.data.name}
                            onChange={(e) => categoryForm.setData('name', e.target.value)}
                            placeholder="Nama kategori baru"
                            className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                        />
                        <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white text-xs font-bold">
                            Tambah
                        </button>
                    </form>
                    <div className="divide-y divide-slate-100 text-xs max-h-40 overflow-y-auto">
                        {categories.map((cat) => (
                            <div key={cat.id} className="py-1.5 flex items-center justify-between">
                                <div>
                                    <span className="font-semibold text-slate-800">{cat.name}</span>
                                    <span className="ml-2 font-mono text-[10px] text-slate-400">/{cat.slug}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => router.delete(`${base}/blog/categories/${cat.id}`, { preserveScroll: true })}
                                    className="text-rose-600 hover:underline text-[11px]"
                                >
                                    Hapus
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                    <h4 className="text-sm font-bold text-[#0A1E46]">Kelola Tags ({tags.length})</h4>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            tagForm.post(`${base}/blog/tags`, {
                                preserveScroll: true,
                                onSuccess: () => tagForm.reset(),
                            });
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="text"
                            required
                            value={tagForm.data.name}
                            onChange={(e) => tagForm.setData('name', e.target.value)}
                            placeholder="Nama tag baru"
                            className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                        />
                        <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white text-xs font-bold">
                            Tambah
                        </button>
                    </form>
                    <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                        {tags.map((tg) => (
                            <span
                                key={tg.id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs"
                            >
                                #{tg.name}
                                <button
                                    type="button"
                                    onClick={() => router.delete(`${base}/blog/tags/${tg.id}`, { preserveScroll: true })}
                                    className="text-rose-600 font-bold"
                                >
                                    &times;
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Articles Table + Create Button */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-[#0A1E46]">Daftar Artikel ({articles.length})</h3>
                    <button
                        type="button"
                        onClick={startCreate}
                        className="px-4 py-2 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                    >
                        + Buat Artikel
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Judul &amp; Slug</th>
                                <th className="px-4 py-3">Kategori &amp; Tags</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {articles.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-4 py-8 text-center text-slate-400">
                                        Belum ada artikel blog. Buat manual atau generate dengan Gemini AI di atas.
                                    </td>
                                </tr>
                            )}
                            {articles.map((art) => (
                                <tr key={art.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3">
                                        <div className="font-bold text-slate-900 flex items-center gap-2">
                                            <span>{art.title}</span>
                                            {art.ai_generated ? (
                                                <span className="px-1.5 py-0.5 rounded bg-[#EEF3FC] text-[#0E3A8F] text-[10px] font-bold">
                                                    AI
                                                </span>
                                            ) : null}
                                        </div>
                                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">/artikel/{art.slug}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-semibold text-slate-700">{art.category_name || 'Tanpa Kategori'}</div>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {(art.tags || []).map((tg) => (
                                                <span key={tg.id} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">
                                                    #{tg.name}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                art.status === 'published'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}
                                        >
                                            {art.status === 'published' ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                        {art.status === 'published' && (
                                            <a
                                                href={`/artikel/${art.slug}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 font-medium"
                                            >
                                                Lihat
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => startEdit(art)}
                                            className="px-2.5 py-1 rounded border border-[#0E3A8F]/30 text-[#0E3A8F] hover:bg-[#F4F7FC] font-semibold"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm(`Hapus artikel "${art.title}"?`)) {
                                                    router.delete(`${base}/blog/articles/${art.id}`, { preserveScroll: true });
                                                }
                                            }}
                                            className="px-2.5 py-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold"
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
