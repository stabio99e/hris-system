import React from 'react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function FinanceDashboard({ stats = {} }) {
    const cards = [
        { label: 'Reimbursement Pending', value: stats.pending_reimbursements ?? 0, sub: 'Perlu verifikasi' },
        { label: 'Payroll Menunggu Verifikasi', value: stats.pending_payrolls ?? 0, sub: 'Batch bulanan' },
        { label: 'Total Pengeluaran Bulan Ini', value: `Rp ${Number(stats.total_expenses ?? 0).toLocaleString('id-ID')}`, sub: 'Expense Management' },
        { label: 'Payment Batch Selesai', value: stats.completed_payments ?? 0, sub: 'Disbursement' },
    ];

    return (
        <PortalLayout portal="finance" title="Finance Dashboard">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {cards.map((c) => (
                    <div key={c.label} className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                        <div className="text-xs font-medium text-slate-500">{c.label}</div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{c.value}</div>
                        <div className="mt-1 text-[11px] text-emerald-600 font-medium">{c.sub}</div>
                    </div>
                ))}
            </div>
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 text-sm text-slate-500">
                Verifikasi klaim reimbursement, validasi payroll, status pembayaran, dan laporan keuangan perusahaan.
            </div>
        </PortalLayout>
    );
}
