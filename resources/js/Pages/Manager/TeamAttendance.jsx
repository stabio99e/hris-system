import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const fmtTime = (dt, local, tz = 'WIB') => {
    if (local) return `${local} ${tz}`;
    if (!dt) return '-';
    const d = new Date(String(dt).replace(' ', 'T') + (/[zZ]|[+-]\d{2}:\d{2}$/.test(String(dt)) ? '' : 'Z'));
    if (Number.isNaN(d.getTime())) return String(dt).slice(11, 16);
    return `${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).replace('.', ':')} ${tz}`;
};

const fmtLate = (mins, formatted) => {
    if (formatted) return formatted;
    const total = Math.max(0, Number(mins || 0));
    if (total < 60) return `${total}m`;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return m > 0 ? `${h}j ${m}m` : `${h}j`;
};

export default function TeamAttendance({
    attendances = { data: [], links: [] },
    overtimes = [],
    teamOptions = [],
    stats = {},
    filters = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = attendances.data || [];

    const [activeTab, setActiveTab] = useState(filters.tab || 'attendance');
    const [date, setDate] = useState(filters.date || new Date().toISOString().slice(0, 10));
    const [status, setStatus] = useState(filters.status || '');
    const [search, setSearch] = useState(filters.search || '');

    const [showOtModal, setShowOtModal] = useState(false);
    const [otDecision, setOtDecision] = useState(null); // { decision: 'approved'|'rejected', item }
    const [processingOt, setProcessingOt] = useState(false);

    const otForm = useForm({
        employee_id: teamOptions[0]?.id || '',
        date: new Date().toISOString().slice(0, 10),
        start_time: '17:30',
        end_time: '20:00',
        reason: '',
    });

    const applyFilters = (nextDate, nextStatus, nextSearch, nextTab = activeTab) => {
        router.get(
            '/portal/manager/attendance',
            { date: nextDate, status: nextStatus, search: nextSearch, tab: nextTab },
            { preserveState: true, replace: true }
        );
    };

    const submitOvertime = (e) => {
        e.preventDefault();
        otForm.post('/portal/manager/attendance/overtime', {
            preserveScroll: true,
            onSuccess: () => {
                setShowOtModal(false);
                otForm.reset('reason');
            },
        });
    };

    const confirmOvertimeDecision = () => {
        if (!otDecision) return;
        setProcessingOt(true);
        router.post(
            `/portal/manager/attendance/overtime/${otDecision.item.id}/decide`,
            { decision: otDecision.decision },
            {
                preserveScroll: true,
                onFinish: () => setProcessingOt(false),
                onSuccess: () => setOtDecision(null),
            }
        );
    };

    const statusBadge = (st) => {
        const map = {
            present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            late: 'bg-amber-50 text-amber-700 border-amber-200',
            wfh: 'bg-slate-900 text-white border-slate-900',
            leave: 'bg-blue-50 text-blue-700 border-blue-200',
            absent: 'bg-rose-50 text-rose-700 border-rose-200',
        };
        return map[st] || 'bg-slate-100 text-slate-600 border-slate-200';
    };

    return (
        <PortalLayout portal="manager" title="Team Attendance & Overtime" subtitle="Monitoring jam hadir GPS/Selfie harian dan persetujuan lembur anggota tim">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            <ConfirmModal
                open={!!otDecision}
                title={otDecision?.decision === 'approved' ? 'Setujui Pengajuan Lembur' : 'Tolak Pengajuan Lembur'}
                description={
                    <>
                        Pengajuan lembur <strong>{otDecision?.item?.full_name}</strong> pada tanggal{' '}
                        <strong>{String(otDecision?.item?.date || '').slice(0, 10)}</strong> ({otDecision?.item?.start_time} – {otDecision?.item?.end_time}) akan{' '}
                        {otDecision?.decision === 'approved' ? 'disetujui.' : 'ditolak.'}
                    </>
                }
                confirmLabel={otDecision?.decision === 'approved' ? 'Setujui Lembur' : 'Tolak Lembur'}
                variant={otDecision?.decision === 'approved' ? 'primary' : 'danger'}
                processing={processingOt}
                onClose={() => setOtDecision(null)}
                onConfirm={confirmOvertimeDecision}
            />

            {/* Modal Tugaskan / Catat Lembur */}
            {showOtModal && (
                <div onClick={() => setShowOtModal(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Penugasan Lembur Anggota Tim</h3>
                            <button type="button" onClick={() => setShowOtModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitOvertime} className="p-6 space-y-4 text-xs">
                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Anggota Tim *</label>
                                <select
                                    required
                                    value={otForm.data.employee_id}
                                    onChange={(e) => otForm.setData('employee_id', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                >
                                    <option value="">-- Pilih Anggota Tim --</option>
                                    {teamOptions.map((emp) => (
                                        <option key={emp.id} value={emp.id}>{emp.employee_code} — {emp.full_name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Tanggal Lembur *</label>
                                <input
                                    type="date"
                                    required
                                    value={otForm.data.date}
                                    onChange={(e) => otForm.setData('date', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Jam Mulai *</label>
                                    <input
                                        type="time"
                                        required
                                        value={otForm.data.start_time}
                                        onChange={(e) => otForm.setData('start_time', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Jam Selesai *</label>
                                    <input
                                        type="time"
                                        required
                                        value={otForm.data.end_time}
                                        onChange={(e) => otForm.setData('end_time', e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Alasan / Tugas Lembur *</label>
                                <textarea
                                    rows="3"
                                    required
                                    value={otForm.data.reason}
                                    onChange={(e) => otForm.setData('reason', e.target.value)}
                                    placeholder="Mis. Deployment rilis produksi / tutup buku akhir bulan..."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowOtModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={otForm.processing || !otForm.data.employee_id}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    Simpan &amp; Setujui Lembur
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Hadir Tepat Waktu</div>
                    <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.present ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Terlambat</div>
                    <div className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">{stats.late ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">WFH</div>
                    <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{stats.wfh ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Belum Clock-In</div>
                    <div className="text-2xl font-bold text-slate-500 mt-1 tabular-nums">{stats.unrecorded ?? 0}</div>
                </div>
            </div>

            {/* Main Card with Tabs */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex gap-1.5">
                        <button
                            type="button"
                            onClick={() => setActiveTab('attendance')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                activeTab === 'attendance' ? 'bg-[#0E3A8F] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            Log Kehadiran Harian ({attendances.total ?? rows.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('overtime')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                activeTab === 'overtime' ? 'bg-[#0E3A8F] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            Lembur / Overtime ({overtimes.length}{stats.pending_overtimes ? ` • ${stats.pending_overtimes} pending` : ''})
                        </button>
                    </div>

                    {activeTab === 'attendance' ? (
                        <div className="flex flex-wrap gap-2">
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    applyFilters(e.target.value, status, search, 'attendance');
                                }}
                                className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                            />
                            <select
                                value={status}
                                onChange={(e) => {
                                    setStatus(e.target.value);
                                    applyFilters(date, e.target.value, search, 'attendance');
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
                                    applyFilters(date, status, e.target.value, 'attendance');
                                }}
                                placeholder="Cari anggota tim..."
                                className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-44"
                            />
                        </div>
                    ) : (
                        teamOptions.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setShowOtModal(true)}
                                className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73]"
                            >
                                + Tugaskan Lembur
                            </button>
                        )
                    )}
                </div>

                {activeTab === 'attendance' ? (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                                    <tr>
                                        <th className="px-4 py-3">Anggota Tim</th>
                                        <th className="px-4 py-3">Shift</th>
                                        <th className="px-4 py-3">Clock In</th>
                                        <th className="px-4 py-3">Clock Out</th>
                                        <th className="px-4 py-3">Durasi Kerja</th>
                                        <th className="px-4 py-3">GPS &amp; Selfie</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {rows.length === 0 && (
                                        <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada log kehadiran anggota tim pada tanggal ini.</td></tr>
                                    )}
                                    {rows.map((r) => (
                                        <tr key={r.id} className="hover:bg-slate-50/70">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="font-semibold text-slate-900">{r.full_name}</div>
                                                <div className="text-[11px] text-slate-400 font-mono">{r.employee_code}</div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-slate-600">{r.shift_name || 'Reguler'}</td>
                                            <td className="px-4 py-3 font-mono whitespace-nowrap">
                                                {fmtTime(r.clock_in_at, r.clock_in_local, r.timezone_label || 'WIB')}
                                                {r.late_minutes > 0 && <span className="ml-1 text-rose-600">({fmtLate(r.late_minutes, r.late_formatted)} telat)</span>}
                                            </td>
                                            <td className="px-4 py-3 font-mono whitespace-nowrap">{fmtTime(r.clock_out_at, r.clock_out_local, r.timezone_label || 'WIB')}</td>
                                            <td className="px-4 py-3 font-mono whitespace-nowrap">
                                                {Math.floor((r.work_duration_minutes || 0) / 60)}j {(r.work_duration_minutes || 0) % 60}m
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap space-x-2">
                                                {r.clock_in_lat && r.clock_in_lng ? (
                                                    <a
                                                        href={`https://maps.google.com/?q=${r.clock_in_lat},${r.clock_in_lng}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-slate-900 underline font-medium"
                                                    >
                                                        Maps
                                                    </a>
                                                ) : (
                                                    <span className="text-slate-400">-</span>
                                                )}
                                                {r.clock_in_photo_url && (
                                                    <a href={r.clock_in_photo_url} target="_blank" rel="noreferrer" className="text-emerald-700 underline font-medium">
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
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {rows.length > 0 && (
                            <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                                <span>Menampilkan {attendances.from ?? 1}–{attendances.to ?? rows.length} dari {attendances.total ?? rows.length} log absensi</span>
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
                    </>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Anggota Tim</th>
                                    <th className="px-4 py-3">Tanggal &amp; Jam</th>
                                    <th className="px-4 py-3">Durasi</th>
                                    <th className="px-4 py-3">Alasan Lembur</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {overtimes.length === 0 && (
                                    <tr><td colSpan="6" className="px-4 py-10 text-center text-slate-400">Belum ada pengajuan atau penugasan lembur tim.</td></tr>
                                )}
                                {overtimes.map((ot) => (
                                    <tr key={ot.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-900">{ot.full_name}</div>
                                            <div className="text-[11px] text-slate-400 font-mono">{ot.employee_code}</div>
                                        </td>
                                        <td className="px-4 py-3 font-mono whitespace-nowrap">
                                            <div>{String(ot.date).slice(0, 10)}</div>
                                            <div className="text-[11px] text-slate-400">{String(ot.start_time).slice(0, 5)} – {String(ot.end_time).slice(0, 5)}</div>
                                        </td>
                                        <td className="px-4 py-3 font-mono whitespace-nowrap">
                                            {Math.floor((ot.duration_minutes || 0) / 60)}j {(ot.duration_minutes || 0) % 60}m
                                        </td>
                                        <td className="px-4 py-3 max-w-xs truncate text-slate-700">{ot.reason}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${
                                                ot.status === 'approved'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : ot.status === 'rejected'
                                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                            }`}>
                                                {ot.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                            {ot.status === 'pending' ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => setOtDecision({ decision: 'approved', item: ot })}
                                                        className="px-2.5 py-1 rounded-md bg-[#0E3A8F] text-white hover:bg-[#0A2D73] font-medium"
                                                    >
                                                        Setujui
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setOtDecision({ decision: 'rejected', item: ot })}
                                                        className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                                                    >
                                                        Tolak
                                                    </button>
                                                </>
                                            ) : (
                                                <span className="text-slate-400">Selesai</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
