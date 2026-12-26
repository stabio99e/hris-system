import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export default function ReportsAnalytics({
    filters = {},
    summary = {},
    attendanceRows = [],
    payrollRuns = [],
    branchDistribution = [],
}) {
    const [month, setMonth] = useState(filters.month || new Date().getMonth() + 1);
    const [year, setYear] = useState(filters.year || new Date().getFullYear());

    const applyFilter = (e) => {
        e.preventDefault();
        router.get('/portal/hr/reports', { month, year }, { preserveState: true, preserveScroll: true });
    };

    return (
        <PortalLayout portal="hr" title="Laporan & Analitik" subtitle="Rekap kehadiran bulanan, lembur, turnover karyawan, dan ringkasan payroll">
            {/* Filter & Export Bar */}
            <form onSubmit={applyFilter} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-6 flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-wrap items-end gap-3">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Bulan</label>
                        <select
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium bg-white"
                        >
                            {[
                                'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                                'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
                            ].map((name, idx) => (
                                <option key={name} value={idx + 1}>{name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun</label>
                        <input
                            type="number"
                            min="2020"
                            max="2100"
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="w-24 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                    >
                        Terapkan Periode
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href={`/portal/hr/reports/attendance-csv?month=${month}&year=${year}`}
                        className="px-4 py-2 rounded-xl bg-[#0A1E46] hover:bg-[#0E3A8F] text-white text-xs font-bold transition"
                    >
                        Unduh Rekap Absensi (CSV)
                    </a>
                    <Link
                        href="/portal/hr/payroll"
                        className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
                    >
                        Laporan PPh 21 &amp; BPJS &rarr;
                    </Link>
                </div>
            </form>

            {/* Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="text-xs font-semibold text-slate-500">Karyawan Aktif / Turnover</div>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-[#0A1E46]">{summary.active_employees ?? 0}</span>
                        <span className="text-xs text-slate-500">({summary.resigned_month ?? 0} resign bln ini)</span>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="text-xs font-semibold text-slate-500">Total Kehadiran Bulan Ini</div>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-[#0A1E46]">{summary.total_checkins ?? 0}</span>
                        <span className="text-xs text-amber-700 font-semibold">({summary.total_late ?? 0} terlambat)</span>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="text-xs font-semibold text-slate-500">Total Lembur Disetujui</div>
                    <div className="mt-2 text-2xl font-extrabold text-[#0A1E46]">{summary.total_overtime_hours ?? 0} jam</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="text-xs font-semibold text-slate-500">Total Net Payroll ({year})</div>
                    <div className="mt-2 text-xl font-extrabold text-emerald-700 font-mono">{rp(summary.year_net_payroll)}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Attendance Table per Employee */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-[#0A1E46]">Rekap Kehadiran &amp; Lembur per Karyawan</h2>
                            <p className="text-xs text-slate-500">Periode {month}/{year}</p>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Karyawan</th>
                                    <th className="px-4 py-3">Cabang</th>
                                    <th className="px-4 py-3 text-center">Tepat Waktu</th>
                                    <th className="px-4 py-3 text-center">Terlambat</th>
                                    <th className="px-4 py-3 text-center">WFH</th>
                                    <th className="px-4 py-3 text-right">Lembur</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {attendanceRows.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-8 text-center text-slate-400">
                                            Belum ada data absensi pada periode {month}/{year}.
                                        </td>
                                    </tr>
                                ) : (
                                    attendanceRows.map((r) => (
                                        <tr key={r.employee_id} className="hover:bg-slate-50/70">
                                            <td className="px-4 py-3">
                                                <div className="font-bold text-[#0A1E46]">{r.full_name}</div>
                                                <div className="text-[11px] font-mono text-slate-400">{r.employee_code}</div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{r.branch_name}</td>
                                            <td className="px-4 py-3 text-center font-mono font-semibold text-emerald-700">{r.present_days}</td>
                                            <td className="px-4 py-3 text-center font-mono font-semibold text-amber-700">{r.late_days}</td>
                                            <td className="px-4 py-3 text-center font-mono font-semibold text-indigo-700">{r.wfh_days}</td>
                                            <td className="px-4 py-3 text-right font-mono">{r.overtime_hours} jam</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Column: Branch Distribution & Yearly Payroll */}
                <div className="lg:col-span-4 space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <h3 className="text-sm font-bold text-[#0A1E46]">Sebaran Karyawan per Cabang</h3>
                        <div className="space-y-2 text-xs">
                            {branchDistribution.length === 0 ? (
                                <p className="text-slate-400">Belum ada data cabang.</p>
                            ) : (
                                branchDistribution.map((b) => (
                                    <div key={b.branch_name} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                                        <span className="font-semibold text-slate-700">{b.branch_name}</span>
                                        <span className="font-mono font-bold text-[#0E3A8F]">{b.total} orang</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-[#0A1E46]">Riwayat Payroll ({year})</h3>
                            <Link href="/portal/hr/payroll" className="text-xs font-bold text-[#0E3A8F] hover:underline">Detail</Link>
                        </div>
                        <div className="space-y-2 text-xs">
                            {payrollRuns.length === 0 ? (
                                <p className="text-slate-400">Belum ada batch payroll di tahun {year}.</p>
                            ) : (
                                payrollRuns.map((pr) => (
                                    <div key={pr.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                                        <div>
                                            <div className="font-bold text-[#0A1E46]">{pr.period_month}/{pr.period_year}</div>
                                            <div className="text-[11px] text-slate-500 capitalize">{pr.status}</div>
                                        </div>
                                        <span className="font-mono font-bold text-emerald-700">{rp(pr.total_net)}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
