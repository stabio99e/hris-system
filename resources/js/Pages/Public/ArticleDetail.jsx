import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function ArticleDetail({ article = {}, related = [], canonicalUrl = '' }) {
    const title = article.meta_title || article.title || 'Artikel';
    const description = article.meta_description || article.excerpt || '';
    const imageUrl = article.cover_image_url || '/assets/images/hero-hris-3d.jpg';
    const publishedIso = article.published_at || article.created_at || '';

    const blogPostingJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description,
        image: imageUrl.startsWith('http') ? imageUrl : `https://tepathr.id${imageUrl}`,
        author: {
            '@type': 'Organization',
            name: article.author_name || 'Tim Redaksi TepatHR.ID',
        },
        publisher: {
            '@type': 'Organization',
            name: 'TepatHR.ID',
            logo: {
                '@type': 'ImageObject',
                url: 'https://tepathr.id/assets/logo/logo.png',
            },
        },
        datePublished: publishedIso,
        dateModified: article.updated_at || publishedIso,
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl || `https://tepathr.id/artikel/${article.slug}`,
        },
    };

    const breadcrumbJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: 'https://tepathr.id/' },
            { '@type': 'ListItem', position: 2, name: 'Artikel', item: 'https://tepathr.id/artikel' },
            { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl || `https://tepathr.id/artikel/${article.slug}` },
        ],
    };

    return (
        <PublicLayout>
            <Head>
                <title>{`${title} — TepatHR.ID`}</title>
                <meta head-key="description" name="description" content={description} />
                {article.focus_keyword && (
                    <meta head-key="keywords" name="keywords" content={article.focus_keyword} />
                )}
                <meta head-key="og:type" property="og:type" content="article" />
                <meta head-key="og:title" property="og:title" content={title} />
                <meta head-key="og:description" property="og:description" content={description} />
                <meta head-key="og:image" property="og:image" content={imageUrl} />
                <meta head-key="og:url" property="og:url" content={canonicalUrl} />
                <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
                <meta head-key="twitter:title" name="twitter:title" content={title} />
                <meta head-key="twitter:description" name="twitter:description" content={description} />
                <meta head-key="twitter:image" name="twitter:image" content={imageUrl} />
                {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
                <script type="application/ld+json">{JSON.stringify(blogPostingJsonLd)}</script>
                <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
            </Head>

            <article className="bg-white py-10 sm:py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-6">
                        <Link href="/" className="hover:text-[#0E3A8F]">Beranda</Link>
                        <span>/</span>
                        <Link href="/artikel" className="hover:text-[#0E3A8F]">Artikel</Link>
                        {article.category_name && (
                            <>
                                <span>/</span>
                                <Link
                                    href={`/artikel?kategori=${article.category_slug}`}
                                    className="hover:text-[#0E3A8F]"
                                >
                                    {article.category_name}
                                </Link>
                            </>
                        )}
                    </nav>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        {/* Main Content Column */}
                        <div className="lg:col-span-8">
                            <header className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                    {article.category_name && (
                                        <span className="px-3 py-1 rounded-full bg-[#EEF3FC] text-[#0E3A8F] font-bold">
                                            {article.category_name}
                                        </span>
                                    )}
                                    <span className="text-slate-500">
                                        {article.author_name || 'Tim Redaksi TepatHR.ID'}
                                    </span>
                                    <span className="text-slate-300">&bull;</span>
                                    <span className="text-slate-500">
                                        {String(publishedIso).slice(0, 10)}
                                    </span>
                                    <span className="text-slate-300">&bull;</span>
                                    <span className="text-slate-500">
                                        {article.reading_time_minutes || 3} menit baca
                                    </span>
                                </div>

                                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A1E46] tracking-tight leading-tight">
                                    {article.title}
                                </h1>

                                {article.excerpt && (
                                    <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                                        {article.excerpt}
                                    </p>
                                )}
                            </header>

                            {article.cover_image_url && (
                                <div className="my-8 rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC]">
                                    <img
                                        src={article.cover_image_url}
                                        alt={article.cover_image_alt || article.title}
                                        className="w-full max-h-[480px] object-cover"
                                    />
                                </div>
                            )}

                            <div
                                className="mt-8 space-y-4 text-slate-700 leading-relaxed text-[15.5px] [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-[#0A1E46] [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#0A1E46] [&_h3]:mt-6 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-[#0E3A8F] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_a]:text-[#0E3A8F] [&_a]:underline"
                                dangerouslySetInnerHTML={{ __html: article.content || '' }}
                            />

                            {(article.tags || []).length > 0 && (
                                <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-slate-500 mr-1">Tags:</span>
                                    {article.tags.map((tg) => (
                                        <Link
                                            key={tg.id}
                                            href={`/artikel?tag=${tg.slug}`}
                                            className="px-3 py-1 rounded-full bg-slate-100 hover:bg-[#EEF3FC] text-slate-700 hover:text-[#0E3A8F] text-xs font-semibold transition"
                                        >
                                            #{tg.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Sidebar Column */}
                        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                            <div className="rounded-2xl border border-[#DCE5F5] bg-[#F8FAFC] p-6 space-y-4">
                                <span className="inline-block px-2.5 py-0.5 rounded bg-[#0E3A8F] text-white text-[10px] font-bold uppercase tracking-wider">
                                    Uji Coba Gratis 14 Hari
                                </span>
                                <h3 className="text-lg font-extrabold text-[#0A1E46] leading-snug">
                                    Otomatiskan Absensi, Payroll &amp; PPh 21 Perusahaan Anda
                                </h3>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    Aktifkan workspace Full Service TepatHR.ID sekarang dan rasakan kemudahannya.
                                </p>
                                <div className="space-y-2 pt-1">
                                    <Link
                                        href="/register"
                                        className="block w-full text-center px-4 py-2.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                                    >
                                        Coba 14 Hari
                                    </Link>
                                    <Link
                                        href="/konsultasi"
                                        className="block w-full text-center px-4 py-2.5 rounded-lg bg-white border border-[#0E3A8F] text-[#0E3A8F] hover:bg-[#EEF3FC] text-xs font-bold transition"
                                    >
                                        Konsultasikan Kebutuhan
                                    </Link>
                                </div>
                            </div>

                            {related.length > 0 && (
                                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                                    <h3 className="text-sm font-extrabold text-[#0A1E46] uppercase tracking-wider">
                                        Artikel Lainnya
                                    </h3>
                                    <div className="divide-y divide-slate-100">
                                        {related.map((item) => (
                                            <Link
                                                key={item.id}
                                                href={`/artikel/${item.slug}`}
                                                className="py-3 first:pt-0 last:pb-0 block group"
                                            >
                                                <div className="text-[11px] font-bold text-[#0E3A8F]">{item.category_name || 'Artikel'}</div>
                                                <div className="text-xs sm:text-sm font-bold text-[#0A1E46] group-hover:text-[#0E3A8F] mt-0.5 line-clamp-2 transition">
                                                    {item.title}
                                                </div>
                                                <div className="text-[11px] text-slate-400 mt-1">
                                                    {String(item.published_at || item.created_at || '').slice(0, 10)}
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </aside>
                    </div>
                </div>
            </article>
        </PublicLayout>
    );
}
