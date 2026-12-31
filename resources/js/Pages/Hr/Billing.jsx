import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const STATUS_STYLE = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    trial: 'bg-blue-50 text-blue-700 border-blue-200',
    past_due: 'bg-amber-50 text-amber-800 border-amber-200',
    suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    expired: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Billing({
    company = {},
    limits = {},
    activeEmployees = 0,
    billing = {},
    canRenew = false,
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const isExpired = !!billing.is_expired;
    const statusKey = isExpired ? 'expired' : (company?.subscription_status || 'trial');

    return (
        <PortalLayout
            portal="hr"
            title="Billing & Tagihan"
            subtitle={`Status langganan, masa aktif, dan tagihan ${company?.name || ''}`}
        >
            {flash.success && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            {isExpired && (
                <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="text-sm font-extrabold text-rose-800">
                            Masa Aktif Langganan Telah Berakhir
                        </div>
                        <p className="text-xs text-rose-700 leading-relaxed max-w-2xl">
                            Seluruh akun karyawan (aplikasi mobile), Manager, Finance, dan menu HR lainnya sementara dinonaktifkan hingga tagihan diperpanjang. Silakan hubungi Tim Sales untuk konfirmasi perpanjangan.
                        </p>
                    </div>
                    <Link
                        href="/konsultasi"
                        className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 text-center"
                    >
                        Hubungi Sales / Perpanjang &rarr;
                    </Link>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 7 Cols: Plan & Billing Summary */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Paket Layanan Aktif
                            </div>
                            <h2 className="text-xl font-extrabold text-[#0A1E46] capitalize mt-0.5">
                                {billing.plan_label || company?.subscription_plan}
                            </h2>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLE[statusKey] || STATUS_STYLE.trial}`}>
                            {isExpired ? 'Kedaluwarsa' : (company?.subscription_status || 'Trial')}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="text-slate-500">Mulai Aktif</div>
                            <div className="text-sm font-bold text-slate-900 font-mono mt-1">
                                {billing.starts_at || '-'}
                            </div>
                        </div>
                        <div className={`p-4 rounded-xl border ${isExpired ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-50 border-slate-200/80'}`}>
                            <div className={isExpired ? 'text-rose-700' : 'text-slate-500'}>Jatuh Tempo</div>
                            <div className={`text-sm font-bold font-mono mt-1 ${isExpired ? 'text-rose-800' : 'text-slate-900'}`}>
                                {billing.ends_at || '-'}
                                {billing.days_remaining !== null && (
                                    <span className="ml-2 text-[11px] font-sans font-semibold">
                                        ({billing.days_remaining < 0
                                            ? `Lewat ${Math.abs(billing.days_remaining)} hari`
                                            : billing.days_remaining === 0
                                            ? 'Hari ini'
                                            : `Sisa ${billing.days_remaining} hari`})
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="text-slate-500">Karyawan Aktif</div>
                            <div className="text-sm font-bold text-slate-900 mt-1">
                                {activeEmployees} / {limits.max_employees ?? 'Unlimited'} karyawan
                            </div>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="text-slate-500">Siklus Tagihan</div>
                            <div className="text-sm font-bold text-slate-900 mt-1">
                                {billing.billing_cycle === 'yearly' ? 'Tahunan' : 'Bulanan'}
                            </div>
                        </div>
                    </div>

                    {billing.billing_notes && (
                        <div className="p-4 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] text-xs text-slate-700">
                            <div className="font-bold text-[#0E3A8F] mb-1">Catatan Tagihan / Sales</div>
                            <div>{billing.billing_notes}</div>
                        </div>
                    )}
                </div>

                {/* Right 5 Cols: Tagihan Nominal & Action */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE5F5] p-6 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Nominal Tagihan Perpanjangan
                        </div>
                        <div className="text-3xl font-extrabold text-[#0A1E46] font-mono">
                            {Number(billing.amount || 0) > 0
                                ? `Rp ${Number(billing.amount).toLocaleString('id-ID')}`
                                : 'Sesuai Kesepakatan Sales'}
                        </div>
                        {billing.billing_mode === 'per_employee' && Number(billing.per_employee_price || 0) > 0 && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] text-xs font-semibold">
                                {activeEmployees} karyawan aktif &times; Rp {Number(billing.per_employee_price).toLocaleString('id-ID')} / karyawan / {billing.billing_cycle === 'yearly' ? 'tahun' : 'bulan'}
                            </div>
                        )}
                        <p className="text-xs text-slate-500 leading-relaxed">
                            {Number(billing.amount || 0) > 0
                                ? `Tagihan per ${billing.billing_cycle === 'yearly' ? 'tahun' : 'bulan'} sesuai penawaran yang disepakati dengan tim TepatHR.ID.`
                                : 'Nominal tagihan disesuaikan dengan jumlah karyawan dan modul aktif perusahaan Anda.'}
                        </p>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-slate-100">
                        <Link
                            href="/konsultasi"
                            className="block w-full py-3 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-center text-xs font-bold transition"
                        >
                            Konfirmasi Pembayaran / Hubungi Sales &rarr;
                        </Link>
                        {canRenew && (
                            <button
                                type="button"
                                onClick={() => router.post('/portal/hr/subscription/renew', { months: 1 }, { preserveScroll: true })}
                                className="w-full py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                            >
                                Perpanjang +1 Bulan (Operator)
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
