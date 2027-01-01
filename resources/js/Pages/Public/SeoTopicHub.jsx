import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function SeoTopicHub({ topics = [], seo = {} }) {
    return (
        <PublicLayout>
            <Head>
                <title>{seo.title || 'Solusi HRIS & Payroll Indonesia — TepatHR.ID'}</title>
                <meta head-key="description" name="description" content={seo.description || ''} />
            </Head>

            <section className="bg-[#F8FAFC] border-b border-slate-200/80 py-14 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                        <Link href="/" className="hover:text-[#0E3A8F]">Beranda</Link>
                        <span>/</span>
                        <span className="text-slate-900 font-semibold">Solusi HRIS</span>
                    </div>
                    <div className="max-w-3xl">
                        <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#0E3A8F] mb-3">
                            Pemetaan Solusi HRIS &amp; Payroll
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A1E46] tracking-tight leading-tight">
                            Solusi HRIS Lengkap untuk Absensi GPS, Data Pegawai, Shift &amp; Payroll Indonesia
                        </h1>
                        <p className="mt-4 text-base text-slate-600 leading-relaxed">
                            Pelajari bagaimana TepatHR.ID membantu perusahaan mengelola kehadiran karyawan berbasis geotagging, database kepegawaian cloud, penilaian KPI rekrutmen, hingga perhitungan PPh 21 TER PP 58/2023.
                        </p>
                    </div>
                </div>
            </section>

            <section className="py-14 sm:py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {topics.map((t) => (
                            <Link
                                key={t.slug}
                                href={`/solusi-hris/${t.slug}`}
                                className="group rounded-2xl border border-slate-200 bg-white hover:border-[#0E3A8F] hover:shadow-md p-6 flex flex-col justify-between transition"
                            >
                                <div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                        {t.hero_badge}
                                    </div>
                                    <h2 className="mt-2 text-lg font-bold text-[#0A1E46] group-hover:text-[#0E3A8F] leading-snug">
                                        {t.h1}
                                    </h2>
                                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                                        {t.subtitle}
                                    </p>
                                </div>
                                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0E3A8F]">
                                    <span>Pelajari Selengkapnya</span>
                                    <span>&rarr;</span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="mt-14 rounded-2xl bg-[#0A1E46] text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="max-w-xl">
                            <h2 className="text-xl sm:text-2xl font-extrabold">Siap Mencoba TepatHR.ID di Perusahaan Anda?</h2>
                            <p className="mt-2 text-sm text-slate-300">
                                Daftar sekarang untuk mencoba seluruh modul secara langsung selama 14 hari atau jadwalkan demo bersama tim kami.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 shrink-0">
                            <Link
                                href="/register?plan=full_service"
                                className="px-5 py-3 rounded-xl bg-white text-[#0A1E46] text-xs font-extrabold hover:bg-slate-100 transition"
                            >
                                Coba Gratis 14 Hari &rarr;
                            </Link>
                            <Link
                                href="/konsultasi"
                                className="px-5 py-3 rounded-xl border border-white/30 text-white text-xs font-bold hover:bg-white/10 transition"
                            >
                                Konsultasi Sales
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
