import React from 'react';
import { Head, router, usePage } from '@inertiajs/react';

export default function SubscriptionExpired({ companyName = 'Perusahaan', expiredAt = null }) {
    const { auth } = usePage().props;
    const companies = auth?.companies || [];
    const currentCompanyId = auth?.current_company_id;
    const otherCompanies = companies.filter((c) => Number(c.id) !== Number(currentCompanyId));

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 font-sans antialiased">
            <Head title="Langganan Kedaluwarsa — TepatHR.ID" />
            <div className="max-w-md w-full bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                </div>
                <h1 className="text-lg font-extrabold text-slate-900">
                    Masa Aktif Langganan Berakhir
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Akses portal untuk <strong>{companyName}</strong> sementara dibekukan
                    {expiredAt ? ` sejak ${expiredAt}` : ''} karena masa aktif langganan telah berakhir.
                    Silakan hubungi <strong>HR Admin</strong> perusahaan Anda untuk melakukan perpanjangan tagihan.
                </p>
                {otherCompanies.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-2 text-left">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
                            Atau Pindah ke Workspace Lain
                        </p>
                        <div className="space-y-1.5">
                            {otherCompanies.map((c) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => router.post('/portal/switch-workspace', { company_id: c.id })}
                                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#0E3A8F] hover:bg-[#EEF3FC]/50 text-xs font-semibold text-slate-800 transition"
                                >
                                    <span>{c.name}</span>
                                    <span className="text-[#0E3A8F] font-bold">Buka &rarr;</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="pt-2">
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                        Keluar Sesi
                    </button>
                </div>
            </div>
        </div>
    );
}
