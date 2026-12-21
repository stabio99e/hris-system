import React from 'react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function HrDashboard({ stats = {} }) {
    const cards = [
        { label: 'Total Karyawan', value: stats.total_employees ?? 0, sub: 'Semua cabang' },
        { label: 'Hadir Hari Ini', value: stats.present_today ?? 0, sub: 'Absensi GPS/Selfie' },
        { label: 'Lowongan Aktif', value: stats.open_jobs ?? 0, sub: 'Recruitment' },
        { label: 'Payroll Bulan Ini', value: stats.payroll_status ?? 'Draft', sub: 'BPJS & PPh 21 TER' },
    ];

    return (
        <PortalLayout portal="hr" title="HR & Admin Dashboard">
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
                Kontrol penuh database karyawan, struktur organisasi, shift, kebijakan cuti, dan proses payroll.
            </div>
        </PortalLayout>
    );
}
