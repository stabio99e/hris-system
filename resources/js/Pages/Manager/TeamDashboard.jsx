import React from 'react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function TeamDashboard({ stats = {} }) {
    const cards = [
        { label: 'Tim Hadir Hari Ini', value: stats.present ?? 0, sub: 'On-time & WFH' },
        { label: 'Menunggu Approval Cuti', value: stats.pending_leaves ?? 0, sub: 'Perlu tindakan' },
        { label: 'Menunggu Approval Klaim', value: stats.pending_reimbursements ?? 0, sub: 'Reimbursement' },
        { label: 'Total Anggota Tim', value: stats.total_team ?? 0, sub: 'Aktif' },
    ];

    return (
        <PortalLayout portal="manager" title="Team Dashboard">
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
                Ringkasan absensi tim, approval cuti, dan performa KPI tim akan tampil di sini.
            </div>
        </PortalLayout>
    );
}
