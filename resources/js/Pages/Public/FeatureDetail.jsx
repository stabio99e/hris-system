import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function FeatureDetail({ feature = {}, related = [] }) {
    const planSlug = feature.module === 'payroll' ? 'payroll' : 'attendance';

    return (
        <PublicLayout>
            <Head>
                <title>{`${feature.title || 'Fitur'} — TepatHR.ID`}</title>
                <meta
                    head-key="description"
                    name="description"
                    content={feature.seo_description || feature.subtitle || 'Fitur HRIS & Payroll Service TepatHR.ID'}
                />
            </Head>

            {/* Breadcrumb & Clean White Hero */}
            <section className="bg-[#F8FAFC] border-b border-slate-200/70 py-12 sm:py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-5">
                        <Link href="/" className="hover:text-[#0E3A8F]">Beranda</Link>
                        <span>/</span>
                        <Link href="/produk" className="hover:text-[#0E3A8F]">Produk &amp; Fitur</Link>
                        <span>/</span>
                        <span className="font-semibold text-[#0E3A8F]">{feature.module_label}</span>
                        <span>/</span>
                        <span className="text-slate-700 font-semibold">{feature.title}</span>
                    </div>

                    <div className="max-w-3xl space-y-4">
                        <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FC] border border-[#DCE5F5] text-xs font-bold text-[#0E3A8F]">
                            {feature.module_label}
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0E3A8F] tracking-tight leading-tight">
                            {feature.headline}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                            {feature.subtitle}
                        </p>

                        <div className="pt-2 flex flex-wrap gap-3">
                            <Link
                                href={`/register?plan=${planSlug}`}
                                className="px-6 py-3 rounded-md bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Coba Langsung Selama 14 Hari
                            </Link>
                            <Link
                                href={`/konsultasi?plan=${planSlug}`}
                                className="px-6 py-3 rounded-md border border-[#0E3A8F] bg-white hover:bg-[#EEF3FC] text-[#0E3A8F] text-xs font-extrabold uppercase tracking-wider transition"
                            >
                                Konsultasikan Kebutuhan Anda Sekarang
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Challenges Solved */}
            {Array.isArray(feature.problems) && feature.problems.length > 0 && (
                <section className="py-14 bg-white border-b border-slate-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46] mb-6">
                            Masalah Operasional yang Diselesaikan
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {feature.problems.map((prob, idx) => (
                                <div key={idx} className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                                    <div className="w-7 h-7 rounded-md bg-[#EEF3FC] text-[#0E3A8F] text-xs font-extrabold flex items-center justify-center mb-3">
                                        0{idx + 1}
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{prob}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Key Capabilities */}
            {Array.isArray(feature.capabilities) && feature.capabilities.length > 0 && (
                <section className="py-14 bg-white border-b border-slate-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E3A8F] mb-2">
                            Kapabilitas Utama {feature.title}
                        </h2>
                        <p className="text-sm text-slate-500 mb-8">
                            Seluruh fitur dirancang siap pakai dan terintegrasi penuh dengan ekosistem TepatHR.ID.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {feature.capabilities.map((cap) => (
                                <div key={cap.title} className="p-5 rounded-xl border border-slate-200 bg-white flex items-start gap-3.5">
                                    <div className="w-8 h-8 rounded-full bg-[#0E3A8F] text-white flex items-center justify-center shrink-0 mt-0.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-[#0A1E46]">{cap.title}</h3>
                                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{cap.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Workflow Steps */}
            {Array.isArray(feature.workflow) && feature.workflow.length > 0 && (
                <section className="py-14 bg-[#F8FAFC] border-b border-slate-200/70">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A1E46] mb-8">
                            Cara Kerja di TepatHR.ID
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {feature.workflow.map((w) => (
                                <div key={w.step} className="bg-white rounded-xl border border-slate-200 p-6">
                                    <span className="inline-block text-xs font-extrabold font-mono text-[#0E3A8F] bg-[#EEF3FC] px-2.5 py-1 rounded mb-3">
                                        LANGKAH {w.step}
                                    </span>
                                    <h3 className="text-sm font-bold text-[#0A1E46]">{w.title}</h3>
                                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{w.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Related Features */}
            {Array.isArray(related) && related.length > 0 && (
                <section className="py-14 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-extrabold text-[#0A1E46]">Fitur Terkait Lainnya</h2>
                            <Link href="/produk" className="text-xs font-bold text-[#0E3A8F] hover:underline">
                                Semua Produk &rarr;
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {related.map((item) => (
                                <Link
                                    key={item.slug}
                                    href={`/fitur/${item.slug}`}
                                    className="p-4 rounded-xl border border-slate-200 hover:border-[#0E3A8F] bg-white transition block"
                                >
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                        {item.module_label}
                                    </div>
                                    <div className="text-sm font-bold text-[#0A1E46] mt-1">{item.title}</div>
                                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.subtitle}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
