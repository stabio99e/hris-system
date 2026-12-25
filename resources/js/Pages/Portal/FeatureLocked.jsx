import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function FeatureLocked({
    portal = 'hr',
    featureLabel = 'Fitur Premium',
    currentPlan = 'starter',
    requiredPlan = 'Business',
    highlights = [],
}) {
    const dashboardHref = `/portal/${portal}/dashboard`;
    const isEnterprise = requiredPlan.toLowerCase() === 'enterprise';

    return (
        <PortalLayout
            portal={portal}
            title={featureLabel}
            subtitle={`Tersedia mulai paket ${requiredPlan}`}
        >
            <Head title={`${featureLabel} — Paket ${requiredPlan}`} />

            <div className="max-w-2xl mx-auto my-8">
                <div className="bg-white rounded-2xl border border-[#DCE5F5] shadow-sm overflow-hidden">
                    <div className="bg-[#0E3A8F] px-6 py-5 text-white flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                                <svg className="w-5 h-5 text-[#FBBF24]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                                </svg>
                            </div>
                            <div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                                    Fitur Paket {requiredPlan}
                                </div>
                                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                                    {featureLabel}
                                </h1>
                            </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase shrink-0 ${
                            isEnterprise
                                ? 'bg-[#0A1E46] text-[#FBBF24] border border-white/15'
                                : 'bg-[#FBBF24] text-[#0A1E46]'
                        }`}>
                            {requiredPlan}
                        </span>
                    </div>

                    <div className="p-6 space-y-5">
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Layanan aktif perusahaan Anda saat ini adalah{' '}
                            <strong className="text-[#0A1E46]">{currentPlan}</strong>.
                            Untuk membuka akses{' '}
                            <strong className="text-[#0A1E46]">{featureLabel}</strong>, aktifkan{' '}
                            <strong className="text-[#0E3A8F]">{requiredPlan}</strong> atau{' '}
                            <strong className="text-[#0E3A8F]">Full Service</strong> melalui tim sales kami tanpa kehilangan data yang sudah ada.
                        </p>

                        {highlights.length > 0 && (
                            <div className="rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] p-4 space-y-2">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                    Cakupan {requiredPlan}
                                </div>
                                <ul className="space-y-1.5 text-xs text-slate-700">
                                    {highlights.map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <svg className="w-4 h-4 text-[#0E3A8F] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                            </svg>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
                            <Link
                                href="/harga"
                                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                            >
                                Hubungi Sales / Aktifkan Modul
                            </Link>
                            <Link
                                href={dashboardHref}
                                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-[#D4E0F2] bg-white hover:bg-[#F4F7FC] text-[#0A1E46] text-xs font-semibold transition"
                            >
                                Kembali ke Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
