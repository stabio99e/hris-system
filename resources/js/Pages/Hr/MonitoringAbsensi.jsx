import React, { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const parseUtcDate = (dt) => {
    if (!dt) return null;
    const d = new Date(String(dt).replace(' ', 'T') + (/[zZ]|[+-]\d{2}:\d{2}$/.test(String(dt)) ? '' : 'Z'));
    return Number.isNaN(d.getTime()) ? null : d;
};

const fmtTime = (dt, local, tz = 'WIB') => {
    if (local) return `${local} ${tz}`;
    if (!dt) return '-';
    const d = parseUtcDate(dt);
    if (!d) return String(dt).slice(11, 16);
    return `${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).replace('.', ':')} ${tz}`;
};

const fmtDuration = (row, nowMs) => {
    if (row.clock_out_at) {
        const mins = Math.max(0, Number(row.work_duration_minutes || 0));
        return { text: `${Math.floor(mins / 60)}j ${mins % 60}m`, live: false };
    }
    const start = parseUtcDate(row.clock_in_at);
    if (!start) {
        return { text: '0j 0m', live: false };
    }
    const sec = Math.max(0, Math.floor((nowMs - start.getTime()) / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return { text: `${h}j ${m}m ${String(s).padStart(2, '0')}d`, live: true };
};

const fmtLate = (mins, formatted) => {
    if (formatted) return formatted;
    const total = Math.max(0, Number(mins || 0));
    if (total < 60) return `${total}m`;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return m > 0 ? `${h}j ${m}m` : `${h}j`;
};

export default function MonitoringAbsensi({ attendances = { data: [], links: [] }, stats = {}, filters = {} }) {
    const rows = attendances.data || [];
    const [date, setDate] = useState(filters.date || new Date().toISOString().slice(0, 10));
    const [status, setStatus] = useState(filters.status || '');
    const [search, setSearch] = useState(filters.search || '');
    const [nowMs, setNowMs] = useState(() => Date.now());

    useEffect(() => {
        const hasActiveShift = rows.some((r) => r.clock_in_at && !r.clock_out_at);
        if (!hasActiveShift) return undefined;
        const timer = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [rows]);

    const applyFilters = (nextDate, nextStatus, nextSearch) => {
        router.get('/portal/hr/attendances', { date: nextDate, status: nextStatus, search: nextSearch }, { preserveState: true, replace: true });
    };

    const statusBadge = (st) => {
        const map = {
            present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            late: 'bg-amber-50 text-amber-700 border-amber-200',
            wfh: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            leave: 'bg-blue-50 text-blue-700 border-blue-200',
            absent: 'bg-rose-50 text-rose-700 border-rose-200',
        };
        return map[st] || 'bg-slate-100 text-slate-600 border-slate-200';
    };

    return (
        <PortalLayout portal="hr" title="Monitoring Absensi" subtitle="Pantau kehadiran, jam masuk/pulang, GPS & foto selfie real-time">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Hadir Tepat Waktu</div>
                    <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{stats.present ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Terlambat</div>
                    <div className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">{stats.late ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">WFH</div>
                    <div className="text-2xl font-bold text-indigo-600 mt-1 tabular-nums">{stats.wfh ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Total Karyawan Aktif</div>
                    <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.total_employees ?? 0}</div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800">Log Kehadiran ({attendances.total ?? rows.length})</span>
                    <div className="flex flex-wrap gap-2">
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => {
                                setDate(e.target.value);
                                applyFilters(e.target.value, status, search);
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                        />
                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                applyFilters(date, e.target.value, search);
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Status</option>
                            <option value="present">Tepat Waktu</option>
                            <option value="late">Terlambat</option>
                            <option value="wfh">WFH</option>
                            <option value="leave">Cuti</option>
                            <option value="absent">Alpa</option>
                        </select>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters(date, status, e.target.value);
                            }}
                            placeholder="Cari nama / NIK..."
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-44"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Karyawan</th>
                                <th className="px-4 py-3">Cabang</th>
                                <th className="px-4 py-3">Clock In</th>
                                <th className="px-4 py-3">Clock Out</th>
                                <th className="px-4 py-3">Durasi</th>
                                <th className="px-4 py-3">Lokasi / Foto</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada data absensi pada tanggal ini.</td></tr>
                            )}
                            {rows.map((r) => {
                                const dur = fmtDuration(r, nowMs);
                                return (
                                <tr key={r.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="font-semibold text-slate-900">{r.full_name}</div>
                                        <div className="text-[11px] text-slate-400 font-mono">{r.employee_code}</div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">{r.branch_name || '-'}</td>
                                    <td className="px-4 py-3 font-mono whitespace-nowrap">
                                        {fmtTime(r.clock_in_at, r.clock_in_local, r.timezone_label || 'WIB')}
                                        {r.late_minutes > 0 && <span className="ml-1 text-rose-600">({fmtLate(r.late_minutes, r.late_formatted)} telat)</span>}
                                    </td>
                                    <td className="px-4 py-3 font-mono whitespace-nowrap">{fmtTime(r.clock_out_at, r.clock_out_local, r.timezone_label || 'WIB')}</td>
                                    <td className="px-4 py-3 font-mono whitespace-nowrap">
                                        <span className="inline-flex items-center gap-1.5">
                                            {dur.live && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Sedang bekerja" />}
                                            <span>{dur.text}</span>
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap space-x-2">
                                        {r.clock_in_lat && r.clock_in_lng ? (
                                            <a
                                                href={`https://maps.google.com/?q=${r.clock_in_lat},${r.clock_in_lng}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-indigo-600 hover:underline font-medium"
                                            >
                                                Maps
                                            </a>
                                        ) : <span className="text-slate-400">-</span>}
                                        {r.clock_in_photo_url && (
                                            <a href={r.clock_in_photo_url} target="_blank" rel="noreferrer" className="text-emerald-600 hover:underline font-medium">
                                                Selfie
                                            </a>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${statusBadge(r.status)}`}>
                                            {r.status}
                                        </span>
                                    </td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {attendances.from ?? 1}–{attendances.to ?? rows.length} dari {attendances.total ?? rows.length} absensi</span>
                        {attendances.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {attendances.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-2.5 py-1 rounded-md border ${
                                            link.active
                                                ? 'bg-[#0E3A8F] text-white border-[#0E3A8F] font-medium'
                                                : link.url
                                                ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                                : 'bg-slate-50 text-slate-300 border-slate-200 pointer-events-none'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
