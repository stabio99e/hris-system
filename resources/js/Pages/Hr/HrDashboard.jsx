import React from 'react';
import { Link } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function HrDashboard({
    stats = {},
    attendanceTrend = [],
    statusDistribution = { permanent: 0, contract: 0, probation: 0, internship: 0 },
    recentAttendances = [],
}) {
    const cards = [
        { label: 'Total Karyawan', value: stats.total_employees ?? 0, sub: 'Aktif sesuai filter' },
        { label: 'Hadir Hari Ini', value: stats.present_today ?? 0, sub: 'Absensi GPS/Selfie' },
        { label: 'Lowongan Aktif', value: stats.open_jobs ?? 0, sub: 'Recruitment' },
        { label: 'Payroll Bulan Ini', value: stats.payroll_status ?? 'Draft', sub: 'BPJS & PPh 21 TER' },
    ];

    const maxTrend = Math.max(
        1,
        ...attendanceTrend.map((d) => (d.present || 0) + (d.late || 0) + (d.wfh || 0))
    );

    const totalDist =
        (statusDistribution.permanent || 0) +
        (statusDistribution.contract || 0) +
        (statusDistribution.probation || 0) +
        (statusDistribution.internship || 0);

    const pct = (val) => (totalDist > 0 ? Math.round((val / totalDist) * 100) : 0);

    const permDeg = totalDist > 0 ? (statusDistribution.permanent / totalDist) * 360 : 0;
    const contDeg = totalDist > 0 ? (statusDistribution.contract / totalDist) * 360 : 0;
    const probDeg = totalDist > 0 ? (statusDistribution.probation / totalDist) * 360 : 0;

    const donutGradient = totalDist > 0
        ? `conic-gradient(#10B981 0deg ${permDeg}deg, #3B82F6 ${permDeg}deg ${permDeg + contDeg}deg, #F59E0B ${permDeg + contDeg}deg ${permDeg + contDeg + probDeg}deg, #94A3B8 ${permDeg + contDeg + probDeg}deg 360deg)`
        : 'conic-gradient(#E2E8F0 0deg 360deg)';

    return (
        <PortalLayout portal="hr" title="HR & Admin Dashboard" subtitle="Ringkasan & analitik operasional HR">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {cards.map((c) => (
                    <div key={c.label} className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
                        <div className="text-xs font-medium text-slate-500">{c.label}</div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums capitalize">{c.value}</div>
                        <div className="mt-1 text-[11px] text-emerald-600 font-medium">{c.sub}</div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                {/* Tren Kehadiran 7 Hari */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">Tren Kehadiran 7 Hari Terakhir</h2>
                            <p className="text-[11px] text-slate-400">Perbandingan hadir tepat waktu, terlambat, dan WFH</p>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-600">
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Tepat Waktu</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Terlambat</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> WFH</span>
                        </div>
                    </div>

                    <div className="h-48 flex items-end gap-3 pt-4 border-b border-slate-100">
                        {attendanceTrend.map((d) => {
                            const totalDay = d.present + d.late + d.wfh;
                            const heightPct = totalDay > 0 ? Math.max(8, Math.round((totalDay / maxTrend) * 100)) : 4;
                            return (
                                <div key={d.label} className="flex-1 flex flex-col items-center gap-2 group relative">
                                    <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute -top-9 bg-slate-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-10">
                                        {d.label}: {d.present} hadir, {d.late} telat, {d.wfh} WFH
                                    </div>
                                    <div className="w-full max-w-[38px] h-36 flex items-end justify-center">
                                        <div
                                            className="w-full rounded-t-md overflow-hidden flex flex-col-reverse bg-slate-100"
                                            style={{ height: `${heightPct}%` }}
                                        >
                                            {d.present > 0 && (
                                                <div className="bg-emerald-500 w-full" style={{ height: `${(d.present / Math.max(1, totalDay)) * 100}%` }} />
                                            )}
                                            {d.late > 0 && (
                                                <div className="bg-amber-400 w-full" style={{ height: `${(d.late / Math.max(1, totalDay)) * 100}%` }} />
                                            )}
                                            {d.wfh > 0 && (
                                                <div className="bg-indigo-500 w-full" style={{ height: `${(d.wfh / Math.max(1, totalDay)) * 100}%` }} />
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-[11px] text-slate-400 font-mono">{d.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Distribusi Status Karyawan (Donut) */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">Komposisi Karyawan</h2>
                        <p className="text-[11px] text-slate-400">Distribusi status kepegawaian aktif</p>
                    </div>

                    <div className="my-5 flex items-center justify-center">
                        <div className="w-36 h-36 rounded-full flex items-center justify-center relative" style={{ background: donutGradient }}>
                            <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center">
                                <span className="text-xl font-bold text-slate-900 tabular-nums">{totalDist}</span>
                                <span className="text-[10px] text-slate-400">Total Aktif</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Permanent</span>
                            <span className="font-mono font-medium">{statusDistribution.permanent} ({pct(statusDistribution.permanent)}%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Contract</span>
                            <span className="font-mono font-medium">{statusDistribution.contract} ({pct(statusDistribution.contract)}%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Probation</span>
                            <span className="font-mono font-medium">{statusDistribution.probation} ({pct(statusDistribution.probation)}%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Internship</span>
                            <span className="font-mono font-medium">{statusDistribution.internship} ({pct(statusDistribution.internship)}%)</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Log Absensi Terbaru Hari Ini */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">Absensi Terbaru Hari Ini</span>
                    <Link href="/portal/hr/attendances" className="text-xs font-medium text-emerald-600 hover:underline">
                        Lihat Semua &rarr;
                    </Link>
                </div>
                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Karyawan</th>
                            <th className="px-4 py-3">Jam Masuk</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {recentAttendances.length === 0 && (
                            <tr><td colSpan="3" className="px-4 py-6 text-center text-slate-400">Belum ada aktivitas absensi hari ini.</td></tr>
                        )}
                        {recentAttendances.map((a) => (
                            <tr key={a.id}>
                                <td className="px-4 py-2.5 font-medium">{a.full_name} <span className="text-slate-400 font-mono">({a.employee_code})</span></td>
                                <td className="px-4 py-2.5 font-mono">{a.clock_in_local ? `${a.clock_in_local} ${a.timezone_label || 'WIB'}` : (a.clock_in_at ? String(a.clock_in_at).slice(11, 16) : '-')}</td>
                                <td className="px-4 py-2.5 capitalize">{a.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
