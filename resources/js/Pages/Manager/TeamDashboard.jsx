import React from 'react';
import { Link } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export default function TeamDashboard({
    stats = {},
    attendanceTrend = [],
    todayBreakdown = { present: 0, late: 0, wfh: 0, unrecorded: 0 },
    pendingLeaves = [],
    pendingReimbursements = [],
}) {
    const cards = [
        { label: 'Tim Hadir Hari Ini', value: stats.present ?? 0, sub: 'On-time, Telat & WFH', href: '/portal/manager/attendance' },
        { label: 'Menunggu Approval Cuti', value: stats.pending_leaves ?? 0, sub: 'Perlu keputusan Manager', href: '/portal/manager/leave-approvals' },
        { label: 'Menunggu Approval Klaim', value: stats.pending_reimbursements ?? 0, sub: 'Reimbursement tim', href: '/portal/manager/reimbursements' },
        { label: 'Total Anggota Tim', value: stats.total_team ?? 0, sub: 'Aktif di tim Anda', href: '/portal/manager/directory' },
    ];

    const maxTrend = Math.max(
        1,
        ...attendanceTrend.map((d) => (d.present || 0) + (d.late || 0) + (d.wfh || 0))
    );

    const totalToday =
        (todayBreakdown.present || 0) +
        (todayBreakdown.late || 0) +
        (todayBreakdown.wfh || 0) +
        (todayBreakdown.unrecorded || 0);

    const pct = (v) => (totalToday > 0 ? Math.round((v / totalToday) * 100) : 0);

    const d1 = totalToday > 0 ? (todayBreakdown.present / totalToday) * 360 : 0;
    const d2 = totalToday > 0 ? (todayBreakdown.late / totalToday) * 360 : 0;
    const d3 = totalToday > 0 ? (todayBreakdown.wfh / totalToday) * 360 : 0;

    const donutGradient = totalToday > 0
        ? `conic-gradient(#0B0F17 0deg ${d1}deg, #F59E0B ${d1}deg ${d1 + d2}deg, #10B981 ${d1 + d2}deg ${d1 + d2 + d3}deg, #CBD5E1 ${d1 + d2 + d3}deg 360deg)`
        : 'conic-gradient(#E2E8F0 0deg 360deg)';

    return (
        <PortalLayout portal="manager" title="Team Dashboard" subtitle="Ringkasan kehadiran anggota tim, persetujuan cuti & klaim, serta pemantauan performa">
            {/* KPI Cards */}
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
                {/* 7-Day Team Attendance Trend */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">Tren Kehadiran Tim (7 Hari Terakhir)</h2>
                            <p className="text-[11px] text-slate-400">Perbandingan hadir tepat waktu, terlambat, dan WFH anggota tim</p>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-600">
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[#0B0F17]" /> Tepat Waktu</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Terlambat</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> WFH</span>
                        </div>
                    </div>

                    <div className="h-48 flex items-end gap-3 pt-4 border-b border-slate-100">
                        {attendanceTrend.map((d) => {
                            const total = (d.present || 0) + (d.late || 0) + (d.wfh || 0);
                            const heightPct = total > 0 ? Math.max(8, Math.round((total / maxTrend) * 100)) : 4;
                            return (
                                <div key={d.label} className="flex-1 flex flex-col items-center gap-2 group relative">
                                    <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute -top-10 bg-[#0B0F17] text-white text-[10px] px-2.5 py-1 rounded-lg whitespace-nowrap z-10 shadow">
                                        {d.label}: {d.present} hadir, {d.late} telat, {d.wfh} WFH
                                    </div>
                                    <div className="w-full max-w-[38px] h-36 flex items-end justify-center">
                                        <div
                                            className="w-full rounded-t-md overflow-hidden flex flex-col-reverse bg-slate-100"
                                            style={{ height: `${heightPct}%` }}
                                        >
                                            {d.present > 0 && (
                                                <div className="bg-[#0B0F17] w-full" style={{ height: `${(d.present / Math.max(1, total)) * 100}%` }} />
                                            )}
                                            {d.late > 0 && (
                                                <div className="bg-amber-400 w-full" style={{ height: `${(d.late / Math.max(1, total)) * 100}%` }} />
                                            )}
                                            {d.wfh > 0 && (
                                                <div className="bg-emerald-500 w-full" style={{ height: `${(d.wfh / Math.max(1, total)) * 100}%` }} />
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-[11px] text-slate-400 font-mono">{d.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Today Status Donut */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">Ketersediaan Tim Hari Ini</h2>
                        <p className="text-[11px] text-slate-400">Status kehadiran anggota tim berjalan</p>
                    </div>

                    <div className="my-5 flex items-center justify-center">
                        <div className="w-36 h-36 rounded-full flex items-center justify-center relative" style={{ background: donutGradient }}>
                            <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center">
                                <span className="text-xl font-bold text-slate-900 tabular-nums">{stats.total_team ?? 0}</span>
                                <span className="text-[10px] text-slate-400">Anggota Tim</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-[#0B0F17]" /> Tepat Waktu</span>
                            <span className="font-mono font-medium">{todayBreakdown.present} ({pct(todayBreakdown.present)}%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Terlambat</span>
                            <span className="font-mono font-medium">{todayBreakdown.late} ({pct(todayBreakdown.late)}%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> WFH / Cuti</span>
                            <span className="font-mono font-medium">{todayBreakdown.wfh} ({pct(todayBreakdown.wfh)}%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-xs bg-slate-300" /> Belum Absen</span>
                            <span className="font-mono font-medium">{todayBreakdown.unrecorded} ({pct(todayBreakdown.unrecorded)}%)</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Queues */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Pending Leave Approvals */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">Pengajuan Cuti Menunggu Persetujuan</span>
                        <Link href="/portal/manager/leave-approvals" className="text-xs font-medium text-slate-700 hover:text-slate-950 hover:underline">
                            Proses Semua &rarr;
                        </Link>
                    </div>
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-2.5">Anggota Tim</th>
                                <th className="px-4 py-2.5">Jenis &amp; Tanggal</th>
                                <th className="px-4 py-2.5 text-right">Durasi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {pendingLeaves.length === 0 && (
                                <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">Tidak ada pengajuan cuti yang menunggu persetujuan.</td></tr>
                            )}
                            {pendingLeaves.map((l) => (
                                <tr key={l.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-2.5">
                                        <div className="font-semibold text-slate-900">{l.full_name}</div>
                                        <div className="text-[11px] text-slate-400 font-mono">{l.employee_code}</div>
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <div className="font-medium text-slate-800">{l.leave_type_name}</div>
                                        <div className="text-[11px] text-slate-400 font-mono">{String(l.start_date).slice(0, 10)} s/d {String(l.end_date).slice(0, 10)}</div>
                                    </td>
                                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">{Number(l.total_days)} hari</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pending Reimbursement Approvals */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">Klaim Reimbursement Menunggu Approval</span>
                        <Link href="/portal/manager/reimbursements" className="text-xs font-medium text-slate-700 hover:text-slate-950 hover:underline">
                            Proses Semua &rarr;
                        </Link>
                    </div>
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-2.5">Klaim / Anggota</th>
                                <th className="px-4 py-2.5">Kategori</th>
                                <th className="px-4 py-2.5 text-right">Nominal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {pendingReimbursements.length === 0 && (
                                <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">Tidak ada klaim reimbursement tim yang menunggu approval.</td></tr>
                            )}
                            {pendingReimbursements.map((r) => (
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
            </div>
        </PortalLayout>
    );
}
