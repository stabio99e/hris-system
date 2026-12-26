import React from 'react';
import { Link } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export default function HrDashboard({
    stats = {},
    attendanceTrend = [],
    statusDistribution = { permanent: 0, contract: 0, probation: 0, internship: 0 },
    recentAttendances = [],
}) {
    const totalEmployees = Number(stats.total_employees ?? 0);
    const presentToday = Number(stats.present_today ?? 0);
    const lateToday = Number(stats.late_today ?? 0);
    const attendancePct = totalEmployees > 0 ? Math.min(100, Math.round((presentToday / totalEmployees) * 100)) : 0;

    const pendingLeaves = Number(stats.pending_leaves ?? 0);
    const pendingDocuments = Number(stats.pending_documents ?? 0);
    const pendingTrainingClaims = Number(stats.pending_training_claims ?? 0);
    const totalPendingActions = pendingLeaves + pendingDocuments + pendingTrainingClaims;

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
        ? `conic-gradient(#0E3A8F 0deg ${permDeg}deg, #3B82F6 ${permDeg}deg ${permDeg + contDeg}deg, #F59E0B ${permDeg + contDeg}deg ${permDeg + contDeg + probDeg}deg, #94A3B8 ${permDeg + contDeg + probDeg}deg 360deg)`
        : 'conic-gradient(#E2E8F0 0deg 360deg)';

    const payrollStatusLabel = stats.payroll_status === 'pending_finance'
        ? 'Pending Finance'
        : (stats.payroll_status || 'Draft');

    return (
        <PortalLayout portal="hr" title="HR & Admin Dashboard" subtitle="Ringkasan operasional, kehadiran, antrean persetujuan, dan status payroll">
            {/* Top Welcome & Quick Actions Bar */}
            <div className="bg-white rounded-2xl border border-[#DCE5F5] p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E3A8F] mb-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>{stats.today_label || 'Operasional Hari Ini'}</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#0A1E46]">
                        {presentToday} dari {totalEmployees} karyawan sudah melakukan check-in ({attendancePct}%)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        {totalPendingActions > 0
                            ? `Ada ${totalPendingActions} pengajuan menunggu tindak lanjut tim HR.`
                            : 'Seluruh pengajuan cuti, dokumen, dan klaim training dalam kondisi terkendali.'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/portal/hr/employees"
                        className="px-3.5 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                    >
                        + Kelola Karyawan
                    </Link>
                    <Link
                        href="/portal/hr/shifts"
                        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-[#0A1E46] text-xs font-bold transition"
                    >
                        Jadwal Shift
                    </Link>
                    <Link
                        href="/portal/hr/payroll"
                        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-[#0A1E46] text-xs font-bold transition"
                    >
                        Proses Payroll
                    </Link>
                    <Link
                        href="/portal/hr/attendances"
                        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-[#0A1E46] text-xs font-bold transition"
                    >
                        Rekap Absensi
                    </Link>
                </div>
            </div>

            {/* 4 Actionable KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Link href="/portal/hr/employees" className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0E3A8F]/40 transition block">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Karyawan Aktif</span>
                        <span className="w-8 h-8 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                            </svg>
                        </span>
                    </div>
                    <div className="mt-3 text-2xl font-extrabold text-[#0A1E46] tabular-nums">{totalEmployees}</div>
                    <div className="mt-1.5 text-[11px] text-slate-500">Sesuai workspace &amp; cabang aktif</div>
                </Link>

                <Link href="/portal/hr/attendances" className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0E3A8F]/40 transition block">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Hadir Hari Ini</span>
                        <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                            </svg>
                        </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-[#0A1E46] tabular-nums">{presentToday}</span>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {attendancePct}%
                        </span>
                    </div>
                    <div className="mt-1.5 text-[11px] text-slate-500">
                        {lateToday > 0 ? `${lateToday} karyawan tercatat terlambat` : 'Absensi GPS & selfie real-time'}
                    </div>
                </Link>

                <Link href="/portal/hr/leave-policies" className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0E3A8F]/40 transition block">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Antrean Persetujuan</span>
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            totalPendingActions > 0 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </span>
                    </div>
                    <div className="mt-3 text-2xl font-extrabold text-[#0A1E46] tabular-nums">{totalPendingActions}</div>
                    <div className="mt-1.5 text-[11px] text-slate-500">
                        {pendingLeaves} cuti &bull; {pendingDocuments} surat &bull; {pendingTrainingClaims} training
                    </div>
                </Link>

                <Link href="/portal/hr/payroll" className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0E3A8F]/40 transition block">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Payroll Terakhir ({stats.payroll_period || '-'})</span>
                        <span className="w-8 h-8 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                        <span className="text-lg font-extrabold text-[#0A1E46] capitalize">{payrollStatusLabel}</span>
                    </div>
                    <div className="mt-1.5 text-[11px] font-mono text-slate-500">
                        {Number(stats.payroll_net || 0) > 0 ? `Net: ${rp(stats.payroll_net)}` : 'BPJS, PPh 21 TER & 1721-A1'}
                    </div>
                </Link>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 8 Columns: Attendance Trend + Recent Check-ins */}
                <div className="lg:col-span-8 space-y-5">
                    {/* 7-Day Trend */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                            <div>
                                <h2 className="text-sm font-bold text-[#0A1E46]">Tren Kehadiran 7 Hari Terakhir</h2>
                                <p className="text-xs text-slate-500">Akumulasi kehadiran tepat waktu, terlambat, dan WFH</p>
                            </div>
                            <div className="flex items-center gap-4 text-[11px] font-medium text-slate-600">
                                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0E3A8F]" /> Tepat Waktu</span>
                                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Terlambat</span>
                                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> WFH</span>
                            </div>
                        </div>

                        <div className="h-52 flex items-end gap-3 pt-6 border-b border-slate-100">
                            {attendanceTrend.map((d) => {
                                const totalDay = (d.present || 0) + (d.late || 0) + (d.wfh || 0);
                                const heightPct = totalDay > 0 ? Math.max(10, Math.round((totalDay / maxTrend) * 100)) : 4;
                                return (
                                    <div key={d.label} className="flex-1 flex flex-col items-center gap-2 group relative">
                                        <span className="text-[11px] font-mono font-semibold text-slate-500">
                                            {totalDay > 0 ? totalDay : ''}
                                        </span>
                                        <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute -top-6 bg-[#0A1E46] text-white text-[10px] px-2.5 py-1 rounded-md whitespace-nowrap z-10 shadow-md">
                                            {d.label}: {d.present} tepat waktu, {d.late} telat, {d.wfh} WFH
                                        </div>
                                        <div className="w-full max-w-[42px] h-36 flex items-end justify-center">
                                            <div
                                                className="w-full rounded-t-lg overflow-hidden flex flex-col-reverse bg-slate-100"
                                                style={{ height: `${heightPct}%` }}
                                            >
                                                {d.present > 0 && (
                                                    <div className="bg-[#0E3A8F] w-full" style={{ height: `${(d.present / Math.max(1, totalDay)) * 100}%` }} />
                                                )}
                                                {d.late > 0 && (
                                                    <div className="bg-amber-400 w-full" style={{ height: `${(d.late / Math.max(1, totalDay)) * 100}%` }} />
                                                )}
                                                {d.wfh > 0 && (
                                                    <div className="bg-indigo-500 w-full" style={{ height: `${(d.wfh / Math.max(1, totalDay)) * 100}%` }} />
                                                )}
                                            </div>
                                        </div>
                                        <span className="text-[11px] text-slate-500 font-medium">{d.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Recent Attendances Table */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h2 className="text-sm font-bold text-[#0A1E46]">Aktivitas Absensi Hari Ini</h2>
                                <p className="text-xs text-slate-500">5 check-in terbaru dari aplikasi karyawan</p>
                            </div>
                            <Link href="/portal/hr/attendances" className="text-xs font-bold text-[#0E3A8F] hover:underline">
                                Lihat Semua &rarr;
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Karyawan</th>
                                        <th className="px-5 py-3 font-semibold">Jam Masuk</th>
                                        <th className="px-5 py-3 font-semibold text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recentAttendances.length === 0 ? (
                                        <tr>
                                            <td colSpan="3" className="px-5 py-10 text-center text-slate-400">
                                                Belum ada aktivitas absensi masuk hari ini.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentAttendances.map((att) => (
                                            <tr key={att.id} className="hover:bg-slate-50/70">
                                                <td className="px-5 py-3">
                                                    <div className="font-bold text-[#0A1E46]">{att.full_name}</div>
                                                    <div className="text-[11px] font-mono text-slate-400">{att.employee_code}</div>
                                                </td>
                                                <td className="px-5 py-3 font-mono text-slate-700">
                                                    {att.clock_in_local || '-'} {att.timezone_label || ''}
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                                                        att.status === 'late'
                                                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                            : att.status === 'wfh'
                                                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                    }`}>
                                                        {att.status === 'present' ? 'Tepat Waktu' : att.status === 'late' ? 'Terlambat' : att.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right 4 Columns: Action Center + Employee Status Donut */}
                <div className="lg:col-span-4 space-y-5">
                    {/* Action Center */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold text-[#0A1E46]">Perlu Tindak Lanjut</h2>
                            <span className="text-[11px] font-semibold text-slate-400">HR Queue</span>
                        </div>
                        <div className="space-y-2 text-xs">
                            <Link href="/portal/hr/leave-policies" className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FC] border border-slate-200/80 transition">
                                <span className="font-semibold text-slate-700">Pengajuan Cuti Pending</span>
                                <span className={`px-2 py-0.5 rounded-full font-bold tabular-nums ${pendingLeaves > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                                    {pendingLeaves}
                                </span>
                            </Link>
                            <Link href="/portal/hr/documents" className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FC] border border-slate-200/80 transition">
                                <span className="font-semibold text-slate-700">Permohonan Surat / Dokumen</span>
                                <span className={`px-2 py-0.5 rounded-full font-bold tabular-nums ${pendingDocuments > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                                    {pendingDocuments}
                                </span>
                            </Link>
                            <Link href="/portal/hr/training" className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FC] border border-slate-200/80 transition">
                                <span className="font-semibold text-slate-700">Klaim Hadir Training</span>
                                <span className={`px-2 py-0.5 rounded-full font-bold tabular-nums ${pendingTrainingClaims > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                                    {pendingTrainingClaims}
                                </span>
                            </Link>
                            <Link href="/portal/hr/recruitment" className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FC] border border-slate-200/80 transition">
                                <span className="font-semibold text-slate-700">Lowongan Kerja Aktif</span>
                                <span className="px-2 py-0.5 rounded-full font-bold tabular-nums bg-[#EEF3FC] text-[#0E3A8F]">
                                    {stats.open_jobs ?? 0}
                                </span>
                            </Link>
                        </div>
                    </div>

                    {/* Employee Composition Donut */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-[#0A1E46]">Komposisi Karyawan</h2>
                            <p className="text-xs text-slate-500">Distribusi status kepegawaian aktif</p>
                        </div>

                        <div className="my-5 flex items-center justify-center">
                            <div className="w-36 h-36 rounded-full flex items-center justify-center relative" style={{ background: donutGradient }}>
                                <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center">
                                    <span className="text-xl font-extrabold text-[#0A1E46] tabular-nums">{totalDist}</span>
                                    <span className="text-[10px] text-slate-400">Total Aktif</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 text-xs">
                            {[
                                { label: 'Permanent', val: statusDistribution.permanent, color: 'bg-[#0E3A8F]' },
                                { label: 'Contract', val: statusDistribution.contract, color: 'bg-blue-500' },
                                { label: 'Probation', val: statusDistribution.probation, color: 'bg-amber-400' },
                                { label: 'Internship', val: statusDistribution.internship, color: 'bg-slate-400' },
                            ].map((item) => (
                                <div key={item.label} className="flex justify-between items-center">
                                    <span className="flex items-center gap-2 text-slate-600">
                                        <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                                        {item.label}
                                    </span>
                                    <span className="font-mono font-semibold text-slate-800">
                                        {item.val} ({pct(item.val)}%)
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
