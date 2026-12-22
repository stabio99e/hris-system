import React from 'react';
import { router } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export default function FinancialReports({
    year = new Date().getFullYear(),
    monthlyRows = [],
    totals = {},
    expenseByCategory = [],
}) {
    const currentYear = new Date().getFullYear();
    const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

    const maxMonthOutflow = Math.max(1, ...monthlyRows.map((r) => r.total_outflow || 0));
    const totalExpenseCat = expenseByCategory.reduce((acc, c) => acc + Number(c.total || 0), 0);

    return (
        <PortalLayout portal="finance" title="Financial Reports" subtitle="Rekapitulasi beban gaji, BPJS perusahaan, potongan pajak PPh 21 TER, reimbursement, dan pengeluaran tahunan">
            {/* Filter & Export Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">Tahun Buku:</span>
                    <select
                        value={year}
                        onChange={(e) => router.get('/portal/finance/reports', { year: e.target.value }, { preserveState: true })}
                        className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900"
                    >
                        {yearOptions.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                <a
                    href={`/portal/finance/reports/export?year=${year}`}
                    className="px-4 py-2 rounded-lg bg-[#0B0F17] text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    <span>Download Laporan CSV ({year})</span>
                </a>
            </div>

            {/* Annual Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">Total Arus Kas Keluar ({year})</div>
                    <div className="mt-2 text-xl font-bold text-slate-900 tabular-nums">{rp(totals.total_outflow)}</div>
                    <div className="mt-1 text-[11px] text-slate-400">Seluruh beban SDM &amp; operasional</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">Beban Gaji Gross + BPJS PT</div>
                    <div className="mt-2 text-xl font-bold text-slate-900 tabular-nums">
                        {rp((totals.gross_salary || 0) + (totals.bpjs_company || 0))}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">THP Net: {rp(totals.net_salary)}</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">Total PPh 21 Terpotong</div>
                    <div className="mt-2 text-xl font-bold text-slate-900 tabular-nums">{rp(totals.pph21_total)}</div>
                    <div className="mt-1 text-[11px] text-slate-400">Kewajiban setor pajak PPh 21</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs font-medium text-slate-500">Reimbursement + Operasional</div>
                    <div className="mt-2 text-xl font-bold text-slate-900 tabular-nums">
                        {rp((totals.reimbursements || 0) + (totals.expenses || 0))}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                        Reimb: {rp(totals.reimbursements)}
                    </div>
                </div>
            </div>

            {/* Chart + Category Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-5">
                    <h2 className="text-sm font-semibold text-slate-900">Grafik Pengeluaran Bulanan ({year})</h2>
                    <p className="text-[11px] text-slate-400 mb-5">Perbandingan total kas keluar Januari s/d Desember</p>
                    <div className="h-44 flex items-end gap-2 pt-4 border-b border-slate-100">
                        {monthlyRows.map((r) => {
                            const hPct = r.total_outflow > 0 ? Math.max(8, Math.round((r.total_outflow / maxMonthOutflow) * 100)) : 4;
                            return (
                                <div key={r.month} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                                    <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute -top-9 bg-[#0B0F17] text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-10">
                                        {r.month_name}: {rp(r.total_outflow)}
                                    </div>
                                    <div className="w-full max-w-[28px] h-32 flex items-end">
                                        <div
                                            className={`w-full rounded-t ${r.total_outflow > 0 ? 'bg-[#0B0F17]' : 'bg-slate-100'}`}
                                            style={{ height: `${hPct}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] text-slate-500 font-mono">{r.month_name.slice(0, 3)}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-5">
                    <h2 className="text-sm font-semibold text-slate-900">Rincian Pengeluaran per Kategori</h2>
                    <p className="text-[11px] text-slate-400 mb-4">Distribusi Expense Management tahun {year}</p>
                    <div className="space-y-3 text-xs">
                        {expenseByCategory.length === 0 && (
                            <div className="py-8 text-center text-slate-400">Belum ada pengeluaran operasional tercatat di tahun {year}.</div>
                        )}
                        {expenseByCategory.map((c) => {
                            const share = totalExpenseCat > 0 ? Math.round((Number(c.total) / totalExpenseCat) * 100) : 0;
                            return (
                                <div key={c.category} className="space-y-1">
                                    <div className="flex justify-between">
                                        <span className="font-medium text-slate-800">{c.category} ({c.count})</span>
                                        <span className="font-mono text-slate-700">{rp(c.total)}</span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                        <div className="h-full bg-[#0B0F17]" style={{ width: `${Math.max(3, share)}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* 12-Month Breakdown Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                    <h2 className="text-sm font-semibold text-slate-900">Rekapitulasi Keuangan Bulanan — Tahun {year}</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Bulan</th>
                                <th className="px-4 py-3 text-right">Gaji Gross</th>
                                <th className="px-4 py-3 text-right">Beban BPJS PT</th>
                                <th className="px-4 py-3 text-right">PPh 21 Terpotong</th>
                                <th className="px-4 py-3 text-right">Take Home Pay</th>
                                <th className="px-4 py-3 text-right">Reimbursement</th>
                                <th className="px-4 py-3 text-right">Operasional</th>
                                <th className="px-4 py-3 text-right">Total Kas Keluar</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {monthlyRows.map((r) => (
                                <tr key={r.month} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-2.5 font-semibold text-slate-900">{r.month_name}</td>
                                    <td className="px-4 py-2.5 text-right font-mono">{rp(r.gross_salary)}</td>
                                    <td className="px-4 py-2.5 text-right font-mono text-slate-600">{rp(r.bpjs_company)}</td>
                                    <td className="px-4 py-2.5 text-right font-mono text-slate-600">{rp(r.pph21_total)}</td>
                                    <td className="px-4 py-2.5 text-right font-mono">{rp(r.net_salary)}</td>
                                    <td className="px-4 py-2.5 text-right font-mono">{rp(r.reimbursements)}</td>
                                    <td className="px-4 py-2.5 text-right font-mono">{rp(r.expenses)}</td>
                                    <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900">{rp(r.total_outflow)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-900">
                            <tr>
                                <td className="px-4 py-3">TOTAL {year}</td>
                                <td className="px-4 py-3 text-right font-mono">{rp(totals.gross_salary)}</td>
                                <td className="px-4 py-3 text-right font-mono">{rp(totals.bpjs_company)}</td>
                                <td className="px-4 py-3 text-right font-mono">{rp(totals.pph21_total)}</td>
                                <td className="px-4 py-3 text-right font-mono">{rp(totals.net_salary)}</td>
                                <td className="px-4 py-3 text-right font-mono">{rp(totals.reimbursements)}</td>
                                <td className="px-4 py-3 text-right font-mono">{rp(totals.expenses)}</td>
                                <td className="px-4 py-3 text-right font-mono">{rp(totals.total_outflow)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </PortalLayout>
    );
}
