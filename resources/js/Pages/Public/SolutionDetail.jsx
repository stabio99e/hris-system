import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function SolutionDetail({ solution = {}, related = [] }) {
    return (
        <PublicLayout>
            <Head>
                <title>{`${solution.title || 'Solusi'} — TepatHR.ID`}</title>
                <meta
                    head-key="description"
                    name="description"
                    content={solution.seo_description || solution.subtitle}
                />
                <meta head-key="og:title" property="og:title" content={`${solution.title} — Solusi TepatHR.ID`} />
                <meta
                    head-key="og:description"
                    property="og:description"
                    content={solution.seo_description || solution.subtitle}
                />
            </Head>

            {/* Clean Header */}
            <section className="bg-[#F8FAFC] border-b border-slate-200/80 py-12 sm:py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-5">
                        <Link href="/" className="hover:text-[#0E3A8F]">Beranda</Link>
                        <span>/</span>
                        <Link href="/solusi" className="hover:text-[#0E3A8F]">Solusi</Link>
                        <span>/</span>
                        <span className="font-semibold text-[#0A1E46]">{solution.title}</span>
                    </div>

                    <div className="max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                            <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FC] text-[#0E3A8F] text-xs font-bold">
                                {solution.category}
                            </span>
                            <span className="inline-block px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600 text-xs font-semibold">
                                {solution.recommended_module}
                            </span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0E3A8F] tracking-tight leading-tight">
                            {solution.headline}
                        </h1>
                        <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                            {solution.subtitle}
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                href={solution.cta_href || '/register'}
                                className="px-5 py-3 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Coba Langsung 14 Hari
                            </Link>
                            <Link
                                href="/konsultasi"
                                className="px-5 py-3 rounded-lg border border-[#0E3A8F] bg-white text-[#0E3A8F] hover:bg-[#F4F7FC] text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Konsultasikan Kebutuhan
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Challenges & Capabilities */}
            <section className="py-14 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46] mb-5">
                            Tantangan yang Diselesaikan
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {(solution.challenges || []).map((item, idx) => (
                                <div key={idx} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6">
                                    <span className="inline-block px-2.5 py-0.5 rounded bg-white border border-slate-200 text-xs font-bold text-[#0E3A8F] mb-3">
                                        0{idx + 1}
                                    </span>
                                    <p className="text-sm text-slate-700 leading-relaxed font-medium">{item}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46] mb-5">
                            Kemampuan Utama di TepatHR.ID
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {(solution.capabilities || []).map((cap) => (
                                <div key={cap.title} className="rounded-xl border border-slate-200 bg-white p-6 flex items-start gap-4">
                                    <div className="w-9 h-9 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] flex items-center justify-center shrink-0 mt-0.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-base font-extrabold text-[#0A1E46]">{cap.title}</h3>
                                        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{cap.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {related.length > 0 && (
                        <div className="border-t border-slate-200 pt-10">
                            <h3 className="text-lg font-extrabold text-[#0A1E46] mb-4">
                                Solusi Terkait Lainnya
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {related.map((item) => (
                                    <Link
                                        key={item.slug}
                                        href={`/solusi/${item.slug}`}
                                        className="rounded-xl border border-slate-200 p-5 hover:border-[#0E3A8F] hover:bg-[#F8FAFC] transition block"
                                    >
                                        <div className="text-[11px] font-bold text-[#0E3A8F] uppercase">{item.category}</div>
                                        <div className="text-sm font-extrabold text-[#0A1E46] mt-1">{item.title}</div>
                                        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{item.subtitle}</p>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
