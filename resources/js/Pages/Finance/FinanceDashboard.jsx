import React from 'react';
import { Link } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const rpShort = (n) => {
    const val = Number(n || 0);
    if (val >= 1_000_000_000) return `Rp ${(val / 1_000_000_000).toFixed(1)}M`;
    if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)}jt`;
    if (val >= 1_000) return `Rp ${(val / 1_000).toFixed(0)}rb`;
    return `Rp ${val}`;
};

export default function FinanceDashboard({
    stats = {},
    cashflowTrend = [],
    costComposition = { payroll_net: 0, bpjs_company: 0, reimbursements: 0, expenses: 0 },
    recentReimbursements = [],
    recentPayrolls = [],
}) {
    const cards = [
        { label: 'Reimbursement Pending', value: stats.pending_reimbursements ?? 0, sub: 'Menunggu verifikasi Finance', href: '/portal/finance/reimbursements' },
        { label: 'Payroll Menunggu Verifikasi', value: stats.pending_payrolls ?? 0, sub: 'Batch kiriman HR', href: '/portal/finance/payroll-verification' },
        { label: 'Pengeluaran Bulan Ini', value: rp(stats.total_expenses ?? 0), sub: 'Expense Management', href: '/portal/finance/expenses' },
        { label: 'Payment Batch Selesai', value: stats.completed_payments ?? 0, sub: 'Disbursement lunas', href: '/portal/finance/payments' },
    ];

    const maxTrend = Math.max(
        1,
        ...cashflowTrend.map((d) => (d.payroll || 0) + (d.reimbursement || 0) + (d.expense || 0))
    );

    const totalCost =
        (costComposition.payroll_net || 0) +
        (costComposition.bpjs_company || 0) +
        (costComposition.reimbursements || 0) +
        (costComposition.expenses || 0);

    const pct = (v) => (totalCost > 0 ? Math.round((v / totalCost) * 100) : 0);

    const d1 = totalCost > 0 ? (costComposition.payroll_net / totalCost) * 360 : 0;
    const d2 = totalCost > 0 ? (costComposition.bpjs_company / totalCost) * 360 : 0;
    const d3 = totalCost > 0 ? (costComposition.reimbursements / totalCost) * 360 : 0;

    const donutGradient = totalCost > 0
        ? `conic-gradient(#0B0F17 0deg ${d1}deg, #475569 ${d1}deg ${d1 + d2}deg, #10B981 ${d1 + d2}deg ${d1 + d2 + d3}deg, #94A3B8 ${d1 + d2 + d3}deg 360deg)`
        : 'conic-gradient(#E2E8F0 0deg 360deg)';

    return (
        <PortalLayout portal="finance" title="Finance Dashboard" subtitle="Ringkasan arus kas, verifikasi payroll, reimbursement, dan pengeluaran operasional">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {cards.map((c) => (
                    <Link
                        key={c.label}
                        href={c.href}
                        className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs hover:border-slate-400 transition block"
                    >
                        <div className="text-xs font-medium text-slate-500">{c.label}</div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{c.value}</div>
                        <div className="mt-1 text-[11px] text-slate-500 font-medium">{c.sub} &rarr;</div>
                    </Link>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                {/* 6-Month Cash Outflow Trend */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">Tren Arus Kas Keluar (6 Bulan Terakhir)</h2>
                            <p className="text-[11px] text-slate-400">Akumulasi Payroll Net, Klaim Reimbursement, dan Pengeluaran Operasional</p>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-600">
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[#0E3A8F]" /> Payroll</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Reimbursement</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-slate-400" /> Operasional</span>
                        </div>
                    </div>

                    <div className="h-48 flex items-end gap-3 pt-4 border-b border-slate-100">
                        {cashflowTrend.map((d) => {
                            const total = (d.payroll || 0) + (d.reimbursement || 0) + (d.expense || 0);
                            const heightPct = total > 0 ? Math.max(8, Math.round((total / maxTrend) * 100)) : 4;
                            return (
                                <div key={d.label} className="flex-1 flex flex-col items-center gap-2 group relative">
                                    <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute -top-12 bg-[#0E3A8F] text-white text-[10px] px-2.5 py-1.5 rounded-lg whitespace-nowrap z-10 shadow-lg">
                                        <div className="font-semibold">{d.label}: {rp(total)}</div>
                                        <div className="text-slate-300">
                                            Gaji {rpShort(d.payroll)} &bull; Reimb {rpShort(d.reimbursement)} &bull; Ops {rpShort(d.expense)}
                                        </div>
                                    </div>
                                    <div className="w-full max-w-[42px] h-36 flex items-end justify-center">
                                        <div
                                            className="w-full rounded-t-md overflow-hidden flex flex-col-reverse bg-slate-100"
                                            style={{ height: `${heightPct}%` }}
                                        >
                                            {d.payroll > 0 && (
                                                <div className="bg-[#0E3A8F] w-full" style={{ height: `${(d.payroll / Math.max(1, total)) * 100}%` }} />
                                            )}
                                            {d.reimbursement > 0 && (
                                                <div className="bg-emerald-500 w-full" style={{ height: `${(d.reimbursement / Math.max(1, total)) * 100}%` }} />
                                            )}
                                            {d.expense > 0 && (
                                                <div className="bg-slate-400 w-full" style={{ height: `${(d.expense / Math.max(1, total)) * 100}%` }} />
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-[11px] text-slate-500 font-mono">{d.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Cost Composition Donut */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">Komposisi Beban Bulan Ini</h2>
                        <p className="text-[11px] text-slate-400">Proporsi biaya SDM &amp; operasional berjalan</p>
                    </div>

                    <div className="my-5 flex items-center justify-center">
                        <div className="w-36 h-36 rounded-full flex items-center justify-center relative" style={{ background: donutGradient }}>
                            <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center px-2 text-center">
                                <span className="text-xs font-bold text-slate-900 tabular-nums">{rpShort(totalCost)}</span>
                                <span className="text-[10px] text-slate-400">Total Bulan Ini</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-[#0E3A8F]" /> Take Home Pay</span>
                            <span className="font-mono font-medium">{pct(costComposition.payroll_net)}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-slate-600" /> Beban BPJS PT</span>
                            <span className="font-mono font-medium">{pct(costComposition.bpjs_company)}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Reimbursement</span>
                            <span className="font-mono font-medium">{pct(costComposition.reimbursements)}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-slate-400" /> Operasional</span>
                            <span className="font-mono font-medium">{pct(costComposition.expenses)}%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Queues */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Pending Reimbursements */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">Antrean Klaim Reimbursement</span>
                        <Link href="/portal/finance/reimbursements" className="text-xs font-medium text-slate-700 hover:text-slate-950 hover:underline">
                            Kelola Semua &rarr;
                        </Link>
                    </div>
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-2.5">Klaim / Karyawan</th>
                                <th className="px-4 py-2.5">Kategori</th>
                                <th className="px-4 py-2.5 text-right">Nominal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recentReimbursements.length === 0 && (
                                <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">Tidak ada klaim reimbursement yang menunggu verifikasi.</td></tr>
                            )}
                            {recentReimbursements.map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-2.5">
                                        <div className="font-semibold text-slate-900">{r.title}</div>
                                        <div className="text-[11px] text-slate-400 font-mono">{r.claim_number} &bull; {r.full_name}</div>
                                    </td>
                                    <td className="px-4 py-2.5 text-slate-600">{r.category_name || '-'}</td>
                                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">{rp(r.total_amount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pending / Verified Payroll Runs */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">Batch Payroll Terbaru</span>
                        <Link href="/portal/finance/payroll-verification" className="text-xs font-medium text-slate-700 hover:text-slate-950 hover:underline">
                            Verifikasi Payroll &rarr;
                        </Link>
                    </div>
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-2.5">Periode</th>
                                <th className="px-4 py-2.5 text-right">Total THP (Net)</th>
                                <th className="px-4 py-2.5 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recentPayrolls.length === 0 && (
                                <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">Belum ada kiriman batch payroll dari HR.</td></tr>
                            )}
                            {recentPayrolls.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-2.5 font-semibold text-slate-900">Periode {p.period_month}/{p.period_year}</td>
                                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">{rp(p.total_net)}</td>
                                    <td className="px-4 py-2.5 text-right">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase ${
                                            p.status === 'pending_finance'
                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        }`}>
                                            {p.status === 'pending_finance' ? 'Perlu Verifikasi' : p.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </PortalLayout>
    );
}
