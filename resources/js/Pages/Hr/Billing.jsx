import React, { useMemo, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const STATUS_STYLE = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    trial: 'bg-blue-50 text-blue-700 border-blue-200',
    past_due: 'bg-amber-50 text-amber-800 border-amber-200',
    suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    expired: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_LABELS = {
    active: 'Aktif',
    trial: 'Masa Trial',
    past_due: 'Menunggak (Past Due)',
    suspended: 'Suspended',
    cancelled: 'Dibatalkan',
    expired: 'Kedaluwarsa',
};

const INVOICE_BADGE = {
    PAID: 'bg-emerald-100 text-emerald-700',
    UNPAID: 'bg-amber-100 text-amber-800',
    EXPIRED: 'bg-slate-100 text-slate-600',
    FAILED: 'bg-rose-100 text-rose-700',
    REFUND: 'bg-purple-100 text-purple-700',
};

export default function Billing({
    company = {},
    limits = {},
    activeEmployees = 0,
    billing = {},
    canRenew = false,
    tripay = { enabled: false, channels: [] },
    invoices = [],
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const isExpired = !!billing.is_expired;
    const rawStatus = billing.raw_status || company?.subscription_status || 'trial';
    const statusKey = isExpired
        ? (['suspended', 'past_due', 'cancelled'].includes(rawStatus) ? rawStatus : 'expired')
        : rawStatus;

    const activeChannels = tripay?.channels || [];
    const groupedChannels = useMemo(() => {
        const groups = {};
        activeChannels.forEach((ch) => {
            const g = ch.group || 'Lainnya';
            if (!groups[g]) groups[g] = [];
            groups[g].push(ch);
        });
        return groups;
    }, [activeChannels]);

    const checkoutForm = useForm({
        payment_method: activeChannels[0]?.code || '',
        months: 1,
    });

    const [checkingId, setCheckingId] = useState(null);
    const [copiedRef, setCopiedRef] = useState('');

    const baseAmount = Number(billing.amount || 0);
    const isYearly = billing.billing_cycle === 'yearly';
    const multiplier = isYearly ? Math.max(1, Math.ceil(Number(checkoutForm.data.months || 1) / 12)) : Number(checkoutForm.data.months || 1);
    const totalPayAmount = Math.round(baseAmount * multiplier);

    const activeUnpaidInvoice = invoices.find((inv) => inv.status === 'UNPAID') || null;

    const handleCheckout = (e) => {
        e.preventDefault();
        checkoutForm.post('/portal/hr/billing/checkout', { preserveScroll: true });
    };

    const handleCheckInvoice = (id) => {
        setCheckingId(id);
        router.post(`/portal/hr/billing/invoices/${id}/check`, {}, {
            preserveScroll: true,
            onFinish: () => setCheckingId(null),
        });
    };

    const copyText = (val, tag) => {
        if (!val || !navigator.clipboard) return;
        navigator.clipboard.writeText(val);
        setCopiedRef(tag);
        setTimeout(() => setCopiedRef(''), 2000);
    };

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

            {/* Status Alert Banner */}
            {isExpired && (
                <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="text-sm font-extrabold text-rose-800">
                            {statusKey === 'suspended'
                                ? 'Workspace Sedang Di-Suspend'
                                : statusKey === 'past_due'
                                ? 'Tagihan Menunggak (Past Due)'
                                : statusKey === 'cancelled'
                                ? 'Langganan Dibatalkan'
                                : 'Masa Aktif Langganan / Trial Telah Berakhir'}
                        </div>
                        <p className="text-xs text-rose-700 leading-relaxed max-w-2xl">
                            Seluruh akun karyawan (aplikasi mobile), Manager, Finance, dan menu HR lainnya sementara dibekukan hingga pembayaran perpanjangan terkonfirmasi. Anda dapat langsung melakukan pembayaran di bawah ini untuk mengaktifkan kembali workspace secara otomatis.
                        </p>
                    </div>
                    <Link
                        href="/konsultasi"
                        className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 text-center"
                    >
                        Hubungi Sales &rarr;
                    </Link>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 6 Cols: Plan & Status Summary */}
                <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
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
                            {STATUS_LABELS[statusKey] || statusKey}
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
                                {isYearly ? 'Tahunan' : 'Bulanan'}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Tagihan Periode Berjalan
                        </div>
                        <div className="text-2xl font-extrabold text-[#0A1E46] font-mono">
                            {baseAmount > 0
                                ? `Rp ${baseAmount.toLocaleString('id-ID')} / ${isYearly ? 'tahun' : 'bulan'}`
                                : 'Sesuai Kesepakatan Sales'}
                        </div>
                        {billing.billing_mode === 'per_employee' && Number(billing.per_employee_price || 0) > 0 && (
                            <div className="text-xs font-semibold text-[#0E3A8F]">
                                {activeEmployees} karyawan aktif &times; Rp {Number(billing.per_employee_price).toLocaleString('id-ID')} / karyawan
                            </div>
                        )}
                        {billing.billing_notes && (
                            <div className="text-xs text-slate-600 pt-1">
                                Catatan Sales: <strong>{billing.billing_notes}</strong>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right 6 Cols: Self-Service TriPay Payment OR Active Invoice */}
                <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DCE5F5] p-6 space-y-5">
                    {activeUnpaidInvoice ? (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                                <div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                                        Menunggu Pembayaran
                                    </div>
                                    <h3 className="text-base font-extrabold text-[#0A1E46] font-mono">
                                        {activeUnpaidInvoice.merchant_ref}
                                    </h3>
                                </div>
                                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                                    {activeUnpaidInvoice.payment_name}
                                </span>
                            </div>

                            <div className="p-4 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <div className="text-[11px] text-slate-500">Total Tagihan</div>
                                    <div className="text-2xl font-extrabold text-[#0A1E46] font-mono">
                                        Rp {Number(activeUnpaidInvoice.amount || 0).toLocaleString('id-ID')}
                                    </div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                        Perpanjangan {activeUnpaidInvoice.months} bulan &bull; Batas bayar:{' '}
                                        <span className="font-mono">{activeUnpaidInvoice.expired_at ? String(activeUnpaidInvoice.expired_at).slice(0, 16).replace('T', ' ') : '-'}</span>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    disabled={checkingId === activeUnpaidInvoice.id}
                                    onClick={() => handleCheckInvoice(activeUnpaidInvoice.id)}
                                    className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold disabled:opacity-60"
                                >
                                    {checkingId === activeUnpaidInvoice.id ? 'Mengecek...' : 'Cek Status Pembayaran'}
                                </button>
                            </div>

                            {activeUnpaidInvoice.pay_code && (
                                <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="text-[11px] text-slate-500">Nomor Virtual Account / Kode Bayar</div>
                                        <div className="text-lg font-extrabold font-mono text-[#0A1E46] tracking-wide">
                                            {activeUnpaidInvoice.pay_code}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => copyText(activeUnpaidInvoice.pay_code, 'pay_code')}
                                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold"
                                    >
                                        {copiedRef === 'pay_code' ? 'Tersalin!' : 'Salin Kode'}
                                    </button>
                                </div>
                            )}

                            {activeUnpaidInvoice.qr_url && (
                                <div className="p-4 rounded-xl border border-slate-200 text-center space-y-2">
                                    <div className="text-xs font-semibold text-slate-700">Scan QRIS untuk Membayar</div>
                                    <img
                                        src={activeUnpaidInvoice.qr_url}
                                        alt="QRIS TriPay"
                                        className="w-44 h-44 mx-auto object-contain rounded-lg border border-slate-100"
                                    />
                                </div>
                            )}

                            {Array.isArray(activeUnpaidInvoice.instructions) && activeUnpaidInvoice.instructions.length > 0 && (
                                <div className="space-y-2">
                                    <div className="text-xs font-bold text-[#0A1E46]">Instruksi Pembayaran</div>
                                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                        {activeUnpaidInvoice.instructions.map((inst, idx) => (
                                            <details key={idx} open={idx === 0} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                                                <summary className="font-bold text-slate-800 cursor-pointer">{inst.title}</summary>
                                                <ol className="list-decimal pl-4 mt-2 space-y-1 text-slate-600">
                                                    {(inst.steps || []).map((step, sIdx) => (
                                                        <li key={sIdx} dangerouslySetInnerHTML={{ __html: step }} />
                                                    ))}
                                                </ol>
                                            </details>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeUnpaidInvoice.checkout_url && (
                                <a
                                    href={activeUnpaidInvoice.checkout_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block w-full py-2.5 rounded-xl border border-[#D4E0F2] bg-[#EEF3FC] hover:bg-[#DCE5F5] text-[#0E3A8F] text-center text-xs font-bold"
                                >
                                    Buka Halaman Pembayaran TriPay &rarr;
                                </a>
                            )}
                        </div>
                    ) : (
                        <form onSubmit={handleCheckout} className="space-y-4">
                            <div className="pb-3 border-b border-slate-100">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E3A8F]">
                                    Perpanjang Mandiri (Otomatis)
                                </div>
                                <h3 className="text-base font-extrabold text-[#0A1E46] mt-0.5">
                                    Bayar Tagihan via Payment Gateway
                                </h3>
                            </div>

                            {!tripay.enabled || activeChannels.length === 0 ? (
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                                    <p>Pembayaran otomatis online belum diaktifkan atau belum ada channel aktif. Silakan konfirmasi perpanjangan melalui Tim Sales.</p>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <Link
                                            href="/konsultasi"
                                            className="inline-block px-4 py-2 rounded-xl bg-[#0E3A8F] text-white font-bold"
                                        >
                                            Hubungi Sales &rarr;
                                        </Link>
                                        <a
                                            href="mailto:andretriramadana@tepathr.id"
                                            className="inline-block px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100"
                                        >
                                            andretriramadana@tepathr.id
                                        </a>
                                    </div>
                                </div>
                            ) : baseAmount < 1000 ? (
                                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-2">
                                    <p>Nominal tagihan workspace Anda belum ditentukan oleh Tim Sales. Hubungi Sales untuk penetapan tarif sebelum melakukan pembayaran online.</p>
                                    <Link
                                        href="/konsultasi"
                                        className="inline-block px-4 py-2 rounded-xl bg-amber-600 text-white font-bold"
                                    >
                                        Hubungi Sales &rarr;
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Durasi Perpanjangan</label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {(isYearly ? [12] : [1, 3, 6, 12]).map((m) => (
                                                <button
                                                    key={m}
                                                    type="button"
                                                    onClick={() => checkoutForm.setData('months', m)}
                                                    className={`py-2 rounded-xl border text-xs font-bold transition ${
                                                        Number(checkoutForm.data.months) === m
                                                            ? 'border-[#0E3A8F] bg-[#EEF3FC] text-[#0E3A8F]'
                                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {m === 12 ? '1 Tahun' : `${m} Bulan`}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Pilih Metode Pembayaran</label>
                                        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                                            {Object.entries(groupedChannels).map(([groupName, items]) => (
                                                <div key={groupName} className="space-y-1.5">
                                                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{groupName}</div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {items.map((ch) => {
                                                            const disabled = totalPayAmount < Number(ch.minimum_amount || 0) || (ch.maximum_amount && totalPayAmount > Number(ch.maximum_amount));
                                                            const selected = checkoutForm.data.payment_method === ch.code;
                                                            return (
                                                                <button
                                                                    key={ch.code}
                                                                    type="button"
                                                                    disabled={disabled}
                                                                    onClick={() => checkoutForm.setData('payment_method', ch.code)}
                                                                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition ${
                                                                        disabled
                                                                            ? 'opacity-45 cursor-not-allowed border-slate-200 bg-slate-50'
                                                                            : selected
                                                                            ? 'border-[#0E3A8F] bg-[#EEF3FC]/70 ring-1 ring-[#0E3A8F]'
                                                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                                                    }`}
                                                                >
                                                                    {ch.icon_url && (
                                                                        <img src={ch.icon_url} alt={ch.name} className="w-8 h-5 object-contain shrink-0" loading="lazy" />
                                                                    )}
                                                                    <div className="min-w-0">
                                                                        <div className="text-xs font-bold text-slate-800 truncate">{ch.name}</div>
                                                                        <div className="text-[10px] text-slate-500">
                                                                            Min Rp {Number(ch.minimum_amount || 0).toLocaleString('id-ID')}
                                                                        </div>
                                                                    </div>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] flex items-center justify-between text-xs">
                                        <span className="text-slate-600 font-semibold">Total Pembayaran</span>
                                        <strong className="text-lg font-extrabold font-mono text-[#0A1E46]">
                                            Rp {totalPayAmount.toLocaleString('id-ID')}
                                        </strong>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={checkoutForm.processing || !checkoutForm.data.payment_method}
                                        className="w-full py-3 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition disabled:opacity-50"
                                    >
                                        {checkoutForm.processing ? 'Membuat Invoice TriPay...' : 'Buat Kode Pembayaran & Perpanjang \u2192'}
                                    </button>
                                </>
                            )}
                        </form>
                    )}

                    {canRenew && (
                        <div className="pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => router.post('/portal/hr/subscription/renew', { months: 1 }, { preserveScroll: true })}
                                className="w-full py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                            >
                                Perpanjang +1 Bulan (Operator)
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Riwayat Invoice */}
            {invoices.length > 0 && (
                <div className="mt-6 bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100">
                        <h3 className="text-sm font-bold text-[#0A1E46]">Riwayat Tagihan &amp; Pembayaran</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    <th className="px-5 py-3">No. Referensi</th>
                                    <th className="px-5 py-3">Metode</th>
                                    <th className="px-5 py-3">Durasi</th>
                                    <th className="px-5 py-3">Nominal</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {invoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3 font-mono font-semibold text-[#0A1E46]">{inv.merchant_ref}</td>
                                        <td className="px-5 py-3 text-slate-700">{inv.payment_name || inv.payment_method}</td>
                                        <td className="px-5 py-3 text-slate-700">{inv.months} bulan</td>
                                        <td className="px-5 py-3 font-mono font-bold text-slate-900">
                                            Rp {Number(inv.amount || 0).toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${INVOICE_BADGE[inv.status] || 'bg-slate-100 text-slate-600'}`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            {inv.status === 'UNPAID' ? (
                                                <button
                                                    type="button"
                                                    disabled={checkingId === inv.id}
                                                    onClick={() => handleCheckInvoice(inv.id)}
                                                    className="text-[#0E3A8F] font-bold hover:underline"
                                                >
                                                    {checkingId === inv.id ? 'Mengecek...' : 'Cek Status'}
                                                </button>
                                            ) : (
                                                <span className="text-[11px] text-slate-400 font-mono">
                                                    {inv.paid_at ? String(inv.paid_at).slice(0, 10) : '-'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
