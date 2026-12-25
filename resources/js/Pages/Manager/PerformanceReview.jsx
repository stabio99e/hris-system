import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

export default function PerformanceReview({
    cycles = [],
    selectedCycleId = 0,
    teamMembers = { data: [], links: [] },
    summary = {},
    filters = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = teamMembers.data || [];

    const [cycleId, setCycleId] = useState(selectedCycleId || '');
    const [search, setSearch] = useState(filters.search || '');

    const [kpiMember, setKpiMember] = useState(null);
    const [editingKpi, setEditingKpi] = useState(null);
    const [deleteKpiTarget, setDeleteKpiTarget] = useState(null);
    const [reviewMember, setReviewMember] = useState(null);

    const kpiForm = useForm({
        kpi_cycle_id: selectedCycleId || '',
        employee_id: '',
        title: '',
        weight_percentage: 25,
        target_value: 100,
        actual_value: 0,
    });

    const reviewForm = useForm({
        kpi_cycle_id: selectedCycleId || '',
        employee_id: '',
        manager_rating: 4,
        feedback: '',
        status: 'completed',
    });

    const applyFilters = (nextCycle, nextSearch) => {
        router.get(
            '/portal/manager/performance',
            { cycle_id: nextCycle, search: nextSearch },
            { preserveState: true, replace: true }
        );
    };

    const openKpiModal = (member) => {
        setKpiMember(member);
        setEditingKpi(null);
        const remWeight = Math.max(5, Math.min(100, 100 - (member.total_weight || 0)));
        kpiForm.setData({
            kpi_cycle_id: cycleId || selectedCycleId,
            employee_id: member.id,
            title: '',
            weight_percentage: remWeight || 25,
            target_value: 100,
            actual_value: 0,
        });
    };

    const startEditKpi = (item) => {
        setEditingKpi(item);
        kpiForm.setData({
            kpi_cycle_id: cycleId || selectedCycleId,
            employee_id: kpiMember.id,
            title: item.title,
            weight_percentage: item.weight_percentage,
            target_value: item.target_value,
            actual_value: item.actual_value,
        });
    };

    const submitKpi = (e) => {
        e.preventDefault();
        if (editingKpi) {
            kpiForm.put(`/portal/manager/performance/kpis/${editingKpi.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingKpi(null);
                    setKpiMember(null);
                },
            });
        } else {
            kpiForm.post('/portal/manager/performance/kpis', {
                preserveScroll: true,
                onSuccess: () => setKpiMember(null),
            });
        }
    };

    const confirmDeleteKpi = () => {
        if (!deleteKpiTarget) return;
        router.delete(`/portal/manager/performance/kpis/${deleteKpiTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteKpiTarget(null);
                setKpiMember(null);
            },
        });
    };

    const openReviewModal = (member) => {
        setReviewMember(member);
        reviewForm.setData({
            kpi_cycle_id: cycleId || selectedCycleId,
            employee_id: member.id,
            manager_rating: member.review?.manager_rating ?? 4,
            feedback: member.review?.feedback ?? '',
            status: 'completed',
        });
    };

    const submitReview = (e) => {
        e.preventDefault();
        reviewForm.post('/portal/manager/performance/reviews', {
            preserveScroll: true,
            onSuccess: () => setReviewMember(null),
        });
    };

    const activeCycle = cycles.find((c) => Number(c.id) === Number(cycleId || selectedCycleId));

    return (
        <PortalLayout portal="manager" title="Performance Review & Team KPI" subtitle="Susun item & bobot KPI anggota tim, perbarui realisasi, dan berikan penilaian akhir">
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
                open={!!deleteKpiTarget}
                title="Hapus Item KPI"
                description={
                    <>Item KPI <strong>{deleteKpiTarget?.title}</strong> akan dihapus dari target periode ini.</>
                }
                confirmLabel="Hapus Item"
                variant="danger"
                onClose={() => setDeleteKpiTarget(null)}
                onConfirm={confirmDeleteKpi}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Periode Penilaian Aktif</div>
                    <div className="mt-1 text-lg font-bold text-slate-900 truncate">
                        {activeCycle ? activeCycle.name : 'Belum ada periode KPI'}
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Progress Evaluasi Tim</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                        {summary.completed_reviews ?? 0} / {summary.total_team ?? 0} Selesai
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                    <div className="text-xs text-slate-500">Rata-Rata Skor Akhir Tim</div>
                    <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">
                        {summary.avg_final_score ?? 0} / 100
                    </div>
                </div>
            </div>

            {/* Modal Kelola Item KPI & Realisasi */}
            {kpiMember && (
                <div onClick={() => setKpiMember(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">Item &amp; Realisasi KPI — {kpiMember.full_name}</h3>
                                <p className="text-xs text-slate-500">
                                    {activeCycle?.name} &bull; Total Bobot Saat Ini: <strong>{kpiMember.total_weight}% / 100%</strong> &bull; Skor Tertimbang: <strong>{kpiMember.weighted_kpi_score}</strong>
                                </p>
                            </div>
                            <button type="button" onClick={() => setKpiMember(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>

                        <div className="p-6 space-y-5 overflow-y-auto text-xs">
                            {/* Existing KPI Items */}
                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="px-3 py-2">Item KPI</th>
                                            <th className="px-3 py-2 text-right">Bobot</th>
                                            <th className="px-3 py-2 text-right">Realisasi / Target</th>
                                            <th className="px-3 py-2 text-right">Skor</th>
                                            <th className="px-3 py-2 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {(kpiMember.kpi_items || []).length === 0 && (
                                            <tr><td colSpan="5" className="px-3 py-5 text-center text-slate-400">Belum ada item KPI pada periode ini. Tambahkan item di bawah.</td></tr>
                                        )}
                                        {(kpiMember.kpi_items || []).map((it) => (
                                            <tr key={it.id} className="hover:bg-slate-50">
                                                <td className="px-3 py-2 font-medium text-slate-900">{it.title}</td>
                                                <td className="px-3 py-2 text-right font-mono">{it.weight_percentage}%</td>
                                                <td className="px-3 py-2 text-right font-mono">{it.actual_value} / {it.target_value}</td>
                                                <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900">{it.score}</td>
                                                <td className="px-3 py-2 text-right space-x-1.5 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => startEditKpi(it)}
                                                        className="text-slate-800 underline font-medium"
                                                    >
                                                        Update
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteKpiTarget(it)}
                                                        className="text-rose-600 underline font-medium"
                                                    >
                                                        Hapus
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Form Add / Update KPI Item */}
                            <form onSubmit={submitKpi} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-slate-900">
                                        {editingKpi ? `Edit Item KPI: ${editingKpi.title}` : '+ Tambah Item KPI Baru'}
                                    </span>
                                    {editingKpi && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingKpi(null);
                                                kpiForm.setData('title', '');
                                            }}
                                            className="text-slate-500 hover:text-slate-800 underline"
                                        >
                                            Batal Edit
                                        </button>
                                    )}
                                </div>

                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Judul Indikator / Item KPI *</label>
                                    <input
                                        type="text"
                                        required
                                        value={kpiForm.data.title}
                                        onChange={(e) => kpiForm.setData('title', e.target.value)}
                                        placeholder="Mis. Penyelesaian Sprint Tepat Waktu / Target Penjualan"
                                        className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2"
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label className="block font-medium text-slate-600 mb-1">Bobot (%) *</label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            max="100"
                                            value={kpiForm.data.weight_percentage}
                                            onChange={(e) => kpiForm.setData('weight_percentage', e.target.value)}
                                            className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-600 mb-1">Target *</label>
                                        <input
                                            type="number"
                                            required
                                            min="0.01"
                                            step="any"
                                            value={kpiForm.data.target_value}
                                            onChange={(e) => kpiForm.setData('target_value', e.target.value)}
                                            className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-600 mb-1">Realisasi (Actual)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="any"
                                            value={kpiForm.data.actual_value}
                                            onChange={(e) => kpiForm.setData('actual_value', e.target.value)}
                                            className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end pt-1">
                                    <button
                                        type="submit"
                                        disabled={kpiForm.processing || !activeCycle}
                                        className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                    >
                                        {editingKpi ? 'Simpan Perubahan Realisasi' : 'Simpan Item KPI'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Evaluasi Akhir Performance Review */}
            {reviewMember && (
                <div onClick={() => setReviewMember(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">Evaluasi Performa — {reviewMember.full_name}</h3>
                                <p className="text-xs text-slate-500">{activeCycle?.name}</p>
                            </div>
                            <button type="button" onClick={() => setReviewMember(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitReview} className="p-6 space-y-4 text-xs">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                                <span className="text-slate-600">Skor KPI Objektif ({reviewMember.total_weight}% bobot)</span>
                                <span className="font-mono font-bold text-sm text-slate-900">{reviewMember.weighted_kpi_score} / 100</span>
                            </div>

                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Rating Kualitatif Manager (Skala 1 – 5) *</label>
                                <select
                                    value={reviewForm.data.manager_rating}
                                    onChange={(e) => reviewForm.setData('manager_rating', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                >
                                    <option value={5}>5.0 — Outstanding (Jauh Melampaui Ekspektasi)</option>
                                    <option value={4}>4.0 — Exceeds Expectations (Melampaui Target)</option>
                                    <option value={3}>3.0 — Meets Expectations (Sesuai Standar)</option>
                                    <option value={2}>2.0 — Needs Improvement (Perlu Pembinaan)</option>
                                    <option value={1}>1.0 — Unsatisfactory (Di Bawah Standar)</option>
                                </select>
                                <p className="text-[11px] text-slate-400 mt-1">
                                    Skor Akhir dihitung otomatis: 70% Skor KPI Tertimbang + 30% Rating Manager.
                                </p>
                            </div>

                            <div>
                                <label className="block font-medium text-slate-600 mb-1">Feedback &amp; Catatan Coaching Manager</label>
                                <textarea
                                    rows="4"
                                    value={reviewForm.data.feedback}
                                    onChange={(e) => reviewForm.setData('feedback', e.target.value)}
                                    placeholder="Tuliskan apresiasi pencapaian, area pengembangan, dan rencana karier..."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setReviewMember(null)} className="px-4 py-2 border border-slate-300 rounded-lg">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={reviewForm.processing || !activeCycle}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    Simpan Penilaian Final
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Main Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-slate-600">Periode KPI:</span>
                        <select
                            value={cycleId}
                            onChange={(e) => {
                                setCycleId(e.target.value);
                                applyFilters(e.target.value, search);
                            }}
                            className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-white"
                        >
                            {cycles.length === 0 && <option value="">Belum ada periode dari HR</option>}
                            {cycles.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name} ({c.status})
                                </option>
                            ))}
                        </select>
                    </div>

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            applyFilters(cycleId, e.target.value);
                        }}
                        placeholder="Cari anggota tim..."
                        className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-56"
                    />
                </div>

                {cycles.length === 0 ? (
                    <div className="p-10 text-center text-xs text-slate-400">
                        Belum ada Periode KPI aktif. Tim HR dapat membuka periode penilaian baru melalui menu Performance Management di HR Portal.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Anggota Tim</th>
                                    <th className="px-4 py-3">Item &amp; Total Bobot KPI</th>
                                    <th className="px-4 py-3 text-right">Skor KPI</th>
                                    <th className="px-4 py-3 text-right">Rating Manager</th>
                                    <th className="px-4 py-3 text-right">Skor Akhir</th>
                                    <th className="px-4 py-3">Status Review</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rows.length === 0 && (
                                    <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada anggota tim yang ditampilkan.</td></tr>
                                )}
                                {rows.map((m) => (
                                    <tr key={m.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-900">{m.full_name}</div>
                                            <div className="text-[11px] text-slate-400 font-mono">{m.employee_code} &bull; {m.department_name}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-medium text-slate-800">{(m.kpi_items || []).length} item indikator</div>
                                            <div className={`text-[11px] font-mono ${m.total_weight === 100 ? 'text-emerald-700 font-semibold' : 'text-amber-600'}`}>
                                                Total Bobot: {m.total_weight}% / 100%
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                                            {m.weighted_kpi_score}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono whitespace-nowrap">
                                            {m.review?.manager_rating ? `${m.review.manager_rating} / 5.0` : '-'}
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                                            {m.review?.final_score ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                                m.review?.status === 'completed'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}>
                                                {m.review?.status === 'completed' ? 'Completed' : 'Belum Dinilai'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openKpiModal(m)}
                                                className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                            >
                                                Item KPI ({(m.kpi_items || []).length})
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openReviewModal(m)}
                                                className="px-2.5 py-1 rounded-md bg-[#0E3A8F] text-white hover:bg-[#0A2D73] font-medium"
                                            >
                                                {m.review?.status === 'completed' ? 'Edit Review' : 'Beri Nilai'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {teamMembers.from ?? 1}–{teamMembers.to ?? rows.length} dari {teamMembers.total ?? rows.length} anggota tim</span>
                        {teamMembers.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {teamMembers.links.map((link, idx) => (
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
