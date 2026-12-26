import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';

export default function AnnouncementDetail({ item = {} }) {
    const publishedDate = item.published_at
        ? new Date(item.published_at).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
          })
        : '';

    return (
        <PublicLayout>
            <Head title={`${item.title || 'Pengumuman'} — TepatHR.ID`}>
                <meta name="description" content={item.summary || item.title || 'Pengumuman resmi TepatHR.ID'} />
            </Head>

            <section className="bg-[#F8FAFC] border-b border-slate-200/80 py-10 sm:py-14">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Link href="/" className="hover:text-[#0E3A8F]">Beranda</Link>
                        <span>/</span>
                        <span className="text-slate-700 font-semibold">Pengumuman</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <span
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-white"
                            style={{ backgroundColor: item.bg_color || '#0E3A8F' }}
                        >
                            {item.badge || 'INFO'}
                        </span>
                        {publishedDate && (
                            <span className="text-xs text-slate-500">
                                Diterbitkan {publishedDate}
                            </span>
                        )}
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0A1E46] tracking-tight leading-tight">
                        {item.title}
                    </h1>

                    {item.summary && (
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                            {item.summary}
                        </p>
                    )}
                </div>
            </section>

            <section className="py-12 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                    <div
                        className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-[#0A1E46] [&_h2]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#0A1E46] [&_h3]:mt-5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_a]:text-[#0E3A8F] [&_a]:underline"
                        dangerouslySetInnerHTML={{ __html: item.content || '' }}
                    />

                    <div className="pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                        <Link
                            href="/"
                            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0A1E46] transition"
                        >
                            &larr; Kembali ke Beranda
                        </Link>
                        <div className="flex flex-wrap gap-2.5">
                            <Link
                                href="/konsultasi"
                                className="px-4 py-2.5 rounded-xl border border-[#0E3A8F] text-[#0E3A8F] hover:bg-[#F4F7FC] text-xs font-bold transition"
                            >
                                Konsultasikan Kebutuhan
                            </Link>
                            <Link
                                href="/register"
                                className="px-5 py-2.5 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                            >
                                Coba 14 Hari &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
