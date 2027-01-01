import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function SeoTopicPage({ topic = {}, related = [], seo = {} }) {
    const highlights = topic.highlights || [];
    const sections = topic.sections || [];
    const faqs = topic.faqs || [];

    return (
        <PublicLayout>
            <Head>
                <title>{seo.title || topic.meta_title || topic.h1}</title>
                <meta head-key="description" name="description" content={seo.description || topic.meta_description || ''} />
            </Head>

            {/* Hero */}
            <section className="bg-[#F8FAFC] border-b border-slate-200/80 py-14 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-5">
                        <Link href="/" className="hover:text-[#0E3A8F]">Beranda</Link>
                        <span>/</span>
                        <Link href="/solusi-hris" className="hover:text-[#0E3A8F]">Solusi HRIS</Link>
                        <span>/</span>
                        <span className="text-slate-900 font-semibold">{topic.hero_badge}</span>
                    </nav>

                    <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#0E3A8F] mb-3">
                        {topic.hero_badge}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A1E46] tracking-tight leading-tight">
                        {topic.h1}
                    </h1>
                    <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
                        {topic.subtitle}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Link
                            href="/register?plan=full_service"
                            className="px-5 py-3 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs sm:text-sm font-bold transition"
                        >
                            Coba Langsung 14 Hari &rarr;
                        </Link>
                        <Link
                            href="/konsultasi"
                            className="px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold transition"
                        >
                            Konsultasikan Kebutuhan
                        </Link>
                    </div>

                    {highlights.length > 0 && (
                        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {highlights.map((h, i) => (
                                <div key={i} className="bg-white rounded-xl border border-slate-200 p-4">
                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                        {h.label}
                                    </div>
                                    <div className="mt-1 text-sm font-bold text-[#0A1E46]">
                                        {h.value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Main On-Page Content */}
            <article className="py-14 sm:py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                    {sections.map((sec, idx) => (
                        <section key={idx} className="space-y-4">
                            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46] tracking-tight">
                                {sec.h2}
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                                {sec.body}
                            </p>
                            {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                                <ul className="space-y-2.5 pt-2">
                                    {sec.bullets.map((b, bIdx) => (
                                        <li key={bIdx} className="flex items-start gap-2.5 text-sm text-slate-700">
                                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0E3A8F] shrink-0" />
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}

                    {/* FAQ Section matching FAQPage JSON-LD */}
                    {faqs.length > 0 && (
                        <section className="pt-8 border-t border-slate-200 space-y-4">
                            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46]">
                                Pertanyaan yang Sering Diajukan
                            </h2>
                            <div className="space-y-3">
                                {faqs.map((faq, fIdx) => (
                                    <details key={fIdx} open={fIdx === 0} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                                        <summary className="text-sm font-bold text-[#0A1E46] cursor-pointer">
                                            {faq.q}
                                        </summary>
                                        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                                            {faq.a}
                                        </p>
                                    </details>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Internal Links to Related Topic Clusters */}
                    {related.length > 0 && (
                        <section className="pt-8 border-t border-slate-200 space-y-4">
                            <h2 className="text-lg font-extrabold text-[#0A1E46]">
                                Solusi HRIS Terkait Lainnya
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {related.map((rel) => (
                                    <Link
                                        key={rel.slug}
                                        href={`/solusi-hris/${rel.slug}`}
                                        className="rounded-xl border border-slate-200 p-4 hover:border-[#0E3A8F] transition block"
                                    >
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                            {rel.hero_badge}
                                        </div>
                                        <div className="mt-1 text-sm font-bold text-[#0A1E46] line-clamp-2">
                                            {rel.h1}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </article>
        </PublicLayout>
    );
}
