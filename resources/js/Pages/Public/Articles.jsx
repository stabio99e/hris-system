import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function Articles({ articles = [], categories = [], tags = [], filters = {} }) {
    const [search, setSearch] = useState(filters.q || '');

    const applyFilter = (next) => {
        router.get(
            '/artikel',
            {
                kategori: next.kategori !== undefined ? next.kategori : filters.kategori,
                tag: next.tag !== undefined ? next.tag : filters.tag,
                q: next.q !== undefined ? next.q : search,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const collectionJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Artikel & Panduan HRIS, Payroll & PPh 21 — TepatHR.ID',
        description:
            'Kumpulan artikel edukasi HRIS, absensi GPS, payroll, PPh 21 TER PP 58/2023, 1721-A1, pesangon, dan manajemen SDM Indonesia.',
        url: 'https://tepathr.id/artikel',
    };

    return (
        <PublicLayout>
            <Head>
                <title>Artikel &amp; Panduan HRIS, Payroll &amp; Pajak — TepatHR.ID</title>
                <meta
                    head-key="description"
                    name="description"
                    content="Kumpulan artikel dan panduan HRIS, absensi GPS, perhitungan payroll, PPh 21 TER PP 58/2023, Formulir 1721-A1, dan regulasi ketenagakerjaan Indonesia."
                />
                <meta head-key="og:type" property="og:type" content="website" />
                <meta head-key="og:title" property="og:title" content="Artikel & Panduan HRIS, Payroll & Pajak — TepatHR.ID" />
                <meta
                    head-key="og:description"
                    property="og:description"
                    content="Panduan praktis HRD, Finance, dan manajemen SDM Indonesia dari TepatHR.ID."
                />
                <link rel="canonical" href="https://tepathr.id/artikel" />
                <script type="application/ld+json">{JSON.stringify(collectionJsonLd)}</script>
            </Head>

            {/* Clean Header */}
            <section className="bg-[#F8FAFC] border-b border-slate-200/80 py-12 sm:py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-3xl">
                        <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FC] text-xs font-bold text-[#0E3A8F] mb-3">
                            Blog &amp; Wawasan HRIS Indonesia
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A1E46] tracking-tight">
                            Artikel &amp; Panduan HR, Payroll &amp; Regulasi
                        </h1>
                        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                            Pelajari praktik terbaik pengelolaan absensi karyawan, penggajian, BPJS, PPh 21 TER, 1721-A1, dan aturan ketenagakerjaan terbaru.
                        </p>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilter({ q: search });
                            }}
                            className="mt-6 flex flex-wrap gap-2.5 max-w-xl"
                        >
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari topik: PPh 21 TER, lembur, pesangon..."
                                className="flex-1 min-w-[220px] rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0E3A8F]"
                            />
                            <button
                                type="submit"
                                className="px-5 py-2.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold uppercase tracking-wider transition"
                            >
                                Cari
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Filter & Article Grid */}
            <section className="py-12 sm:py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    {/* Categories Filter */}
                    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
                        <button
                            type="button"
                            onClick={() => applyFilter({ kategori: '', tag: '' })}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                !filters.kategori && !filters.tag
                                    ? 'bg-[#0E3A8F] text-white'
                                    : 'bg-[#F8FAFC] border border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            Semua Artikel
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => applyFilter({ kategori: cat.slug, tag: '' })}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                    filters.kategori === cat.slug
                                        ? 'bg-[#0E3A8F] text-white'
                                        : 'bg-[#F8FAFC] border border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    {articles.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-12 text-center">
                            <h2 className="text-lg font-extrabold text-[#0A1E46]">Belum Ada Artikel</h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                                Belum ada artikel yang dipublikasikan untuk filter ini.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {articles.map((art) => (
                                <article
                                    key={art.id}
                                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#0E3A8F]/50 transition"
                                >
                                    <div>
                                        <Link href={`/artikel/${art.slug}`} className="block bg-[#F4F7FC] aspect-[16/9] overflow-hidden">
                                            <img
                                                src={art.cover_image_url || '/assets/images/hero-hris-3d.jpg'}
                                                alt={art.cover_image_alt || art.title}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                            />
                                        </Link>
                                        <div className="p-6">
                                            <div className="flex items-center justify-between gap-2 text-[11px] mb-2.5">
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FC] text-[#0E3A8F] font-bold">
                                                    {art.category_name || 'Artikel'}
                                                </span>
                                                <span className="text-slate-400">
                                                    {art.reading_time_minutes || 3} mnt baca
                                                </span>
                                            </div>
                                            <h2 className="text-lg font-extrabold text-[#0A1E46] leading-snug">
                                                <Link href={`/artikel/${art.slug}`} className="hover:text-[#0E3A8F] transition">
                                                    {art.title}
                                                </Link>
                                            </h2>
                                            <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                                                {art.excerpt}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="px-6 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                        <span className="text-slate-500">
                                            {String(art.published_at || art.created_at || '').slice(0, 10)}
                                        </span>
                                        <Link
                                            href={`/artikel/${art.slug}`}
                                            className="font-bold text-[#0E3A8F] hover:underline"
                                        >
                                            Baca Selengkapnya &rarr;
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {tags.length > 0 && (
                        <div className="pt-6 border-t border-slate-200">
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                                Topik Populer
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {tags.map((tg) => (
                                    <button
                                        key={tg.id}
                                        type="button"
                                        onClick={() => applyFilter({ tag: tg.slug })}
                                        className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                                            filters.tag === tg.slug
                                                ? 'bg-[#0E3A8F] text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        #{tg.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
