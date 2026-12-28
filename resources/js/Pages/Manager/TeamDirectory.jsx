import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const STATUS_LABELS = {
    permanent: 'Permanent',
    contract: 'Contract',
    probation: 'Probation',
    internship: 'Internship',
    freelance: 'Freelance',
};

export default function TeamDirectory({
    members = { data: [], links: [] },
    departments = [],
    candidates = [],
    hasManagerProfile = true,
    filters = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = members.data || [];

    const [scope, setScope] = useState(filters.scope || 'all');
    const [deptFilter, setDeptFilter] = useState(filters.department_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.employment_status || '');
    const [search, setSearch] = useState(filters.search || '');

    const [detailMember, setDetailMember] = useState(null);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [unassignTarget, setUnassignTarget] = useState(null);

    const assignForm = useForm({
        employee_id: candidates[0]?.id || '',
    });

    const applyFilters = (next = {}) => {
        router.get(
            '/portal/manager/directory',
            {
                scope: next.scope !== undefined ? next.scope : scope,
                department_id: next.department_id !== undefined ? next.department_id : deptFilter,
                employment_status: next.employment_status !== undefined ? next.employment_status : statusFilter,
                search: next.search !== undefined ? next.search : search,
            },
            { preserveState: true, replace: true }
        );
    };

    const submitAssign = (e) => {
        e.preventDefault();
        assignForm.post('/portal/manager/directory/assign', {
            preserveScroll: true,
            onSuccess: () => setAssignModalOpen(false),
        });
    };

    const confirmUnassign = () => {
        if (!unassignTarget) return;
        router.delete(`/portal/manager/directory/${unassignTarget.id}/unassign`, {
            preserveScroll: true,
            onSuccess: () => setUnassignTarget(null),
        });
    };

    const initials = (name) =>
        (name || 'TM')
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

    return (
        <PortalLayout portal="manager" title="Team Directory" subtitle="Daftar anggota tim, status kehadiran harian, sisa kuota cuti, dan struktur bawahan langsung">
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
                open={!!unassignTarget}
                title="Lepas Bawahan Langsung"
                description={
                    <>
                        <strong>{unassignTarget?.full_name}</strong> akan dilepas dari daftar bawahan langsung (Direct Report) Anda. Data karyawan tidak terhapus.
                    </>
                }
                confirmLabel="Lepas dari Bawahan"
                variant="danger"
                onClose={() => setUnassignTarget(null)}
                onConfirm={confirmUnassign}
            />

            {/* Modal Tambah Bawahan Langsung */}
            {assignModalOpen && (
                <div onClick={() => setAssignModalOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Tambahkan Bawahan Langsung</h3>
                            <button type="button" onClick={() => setAssignModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitAssign} className="p-6 space-y-4 text-xs">
                            <p className="text-slate-500 leading-relaxed">
                                Pilih karyawan di workspace/cabang ini untuk ditetapkan sebagai anggota tim di bawah supervisi langsung Anda.
                            </p>
                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Pilih Karyawan *</label>
                                <select
                                    required
                                    value={assignForm.data.employee_id}
                                    onChange={(e) => assignForm.setData('employee_id', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                >
                                    <option value="">-- Pilih Karyawan --</option>
                                    {candidates.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.employee_code} — {c.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setAssignModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={assignForm.processing || !assignForm.data.employee_id}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    Tetapkan Anggota Tim
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Detail Anggota Tim */}
            {detailMember && (
                <div onClick={() => setDetailMember(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {detailMember.photo_url ? (
                                    <img src={detailMember.photo_url} alt={detailMember.full_name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-[#0E3A8F] text-white text-xs font-bold flex items-center justify-center">
                                        {initials(detailMember.full_name)}
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-base font-semibold text-slate-900">{detailMember.full_name}</h3>
                                    <p className="text-xs text-slate-500 font-mono">{detailMember.employee_code} &bull; {detailMember.department_name}</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setDetailMember(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>

                        <div className="p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                                <div>
                                    <div className="text-slate-400 text-[11px]">Cabang Penempatan</div>
                                    <div className="font-semibold text-slate-900 mt-0.5">{detailMember.branch_name}</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-[11px]">Status Kepegawaian</div>
                                    <div className="font-semibold text-slate-900 mt-0.5 capitalize">
                                        {STATUS_LABELS[detailMember.employment_status] || detailMember.employment_status}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-[11px]">Email Kerja</div>
                                    <div className="font-medium text-slate-800 mt-0.5 truncate">{detailMember.email || '-'}</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-[11px]">No. Telepon</div>
                                    <div className="font-medium text-slate-800 mt-0.5 font-mono">{detailMember.phone || '-'}</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-[11px]">Tanggal Bergabung</div>
                                    <div className="font-medium text-slate-800 mt-0.5 font-mono">{detailMember.join_date || '-'}</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-[11px]">Rata-Rata Skor KPI</div>
                                    <div className="font-bold text-slate-900 mt-0.5 font-mono">
                                        {detailMember.kpi_weighted_score !== null ? `${detailMember.kpi_weighted_score} / 100` : 'Belum dinilai'}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="font-semibold text-slate-900 mb-2">Sisa Saldo Cuti Tahun {new Date().getFullYear()}</div>
                                {(detailMember.leave_balances || []).length === 0 ? (
                                    <div className="p-3 rounded-lg border border-slate-200 text-slate-400 text-center">
                                        Saldo cuti belum di-generate oleh HR untuk tahun ini.
                                    </div>
                                ) : (
                                    <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                                        {detailMember.leave_balances.map((lb, idx) => (
                                            <div key={idx} className="px-3.5 py-2 flex items-center justify-between">
                                                <span className="text-slate-700 font-medium">{lb.leave_name}</span>
                                                <span className="font-mono text-slate-900">
                                                    Sisa <strong>{Number(lb.remaining_days)}</strong> / {Number(lb.entitled_days)} hari
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Link
                                    href={`/portal/manager/performance?search=${encodeURIComponent(detailMember.employee_code)}`}
                                    className="px-3.5 py-2 rounded-lg bg-[#0E3A8F] text-white font-semibold hover:bg-[#0A2D73]"
                                >
                                    Kelola KPI &amp; Review &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Table Card */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-1.5">
                            {[
                                { key: 'all', label: `Semua Anggota Tim (${members.total ?? rows.length})` },
                                { key: 'direct', label: 'Bawahan Langsung' },
                            ].map((t) => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => {
                                        setScope(t.key);
                                        applyFilters({ scope: t.key });
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                        scope === t.key
                                            ? 'bg-[#0E3A8F] text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {hasManagerProfile && candidates.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    assignForm.setData('employee_id', candidates[0]?.id || '');
                                    setAssignModalOpen(true);
                                }}
                                className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73]"
                            >
                                + Assign Bawahan Langsung
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <select
                            value={deptFilter}
                            onChange={(e) => {
                                setDeptFilter(e.target.value);
                                applyFilters({ department_id: e.target.value });
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Departemen</option>
                            {departments.map((d) => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                applyFilters({ employment_status: e.target.value });
                            }}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Status Kerja</option>
                            {Object.entries(STATUS_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>{v}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters({ search: e.target.value });
                            }}
                            placeholder="Cari nama, NIK, atau email..."
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-60"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Anggota Tim</th>
                                <th className="px-4 py-3">Departemen &amp; Cabang</th>
                                <th className="px-4 py-3">Status Kerja</th>
                                <th className="px-4 py-3">Absensi Hari Ini</th>
                                <th className="px-4 py-3 text-right">Skor KPI</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="6" className="px-4 py-10 text-center text-slate-400">Belum ada anggota tim pada filter ini.</td></tr>
                            )}
                            {rows.map((m) => (
                                <tr key={m.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="flex items-center gap-2.5">
                                            {m.photo_url ? (
                                                <img src={m.photo_url} alt={m.full_name} loading="lazy" decoding="async" className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0" />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                                                    {initials(m.full_name)}
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                                                    <span>{m.full_name}</span>
                                                    {m.is_direct_report && (
                                                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200">
                                                            Direct
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-[11px] text-slate-400 font-mono">{m.employee_code} &bull; {m.email || '-'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="font-medium text-slate-800">{m.department_name}</div>
                                        <div className="text-[11px] text-slate-400">{m.branch_name}</div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap capitalize text-slate-700">
                                        {STATUS_LABELS[m.employment_status] || m.employment_status}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {m.today_attendance ? (
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${
                                                m.today_attendance.status === 'present'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : m.today_attendance.status === 'late'
                                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                            }`}>
                                                {m.today_attendance.status} ({m.today_attendance.clock_in_local ? `${m.today_attendance.clock_in_local} ${m.today_attendance.timezone_label || 'WIB'}` : (String(m.today_attendance.clock_in_at || '').slice(11, 16) || '-')})
                                            </span>
                                        ) : (
                                            <span className="text-slate-400">Belum Clock-In</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                                        {m.kpi_weighted_score !== null ? m.kpi_weighted_score : '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setDetailMember(m)}
                                            className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                        >
                                            Profil Tim
                                        </button>
                                        {m.is_direct_report && (
                                            <button
                                                type="button"
                                                onClick={() => setUnassignTarget(m)}
                                                className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                                            >
                                                Lepas
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {members.from ?? 1}–{members.to ?? rows.length} dari {members.total ?? rows.length} anggota tim</span>
                        {members.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {members.links.map((link, idx) => (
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
