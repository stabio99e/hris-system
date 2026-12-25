import React, { useMemo, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const STATUS_BADGE = {
    none: { label: 'Terdaftar', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
    checked_in: { label: 'Hadir (Menunggu)', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    pending_claim: { label: 'Klaim Susulan', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    approved: { label: 'Hadir & Tersinkron', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    rejected: { label: 'Ditolak', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const inputCls = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 bg-white';

const EMPTY_TRAINING = {
    title: '',
    type: 'internal',
    provider: '',
    location: '',
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date().toISOString().slice(0, 10),
    start_time: '08:00',
    end_time: '16:00',
    max_participants: '',
    description: '',
    thumbnail: null,
    thumbnail_preview: '',
    remove_thumbnail: false,
    auto_record_attendance: true,
    require_attendance_proof: true,
};

export default function TrainingManagement({
    trainings = [],
    enrollments = [],
    pendingClaims = [],
    employees = [],
    typeOptions = {},
    stats = {},
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [activeTab, setActiveTab] = useState(pendingClaims.length > 0 ? 'claims' : 'programs');
    const [filterTrainingId, setFilterTrainingId] = useState('');

    // Training CRUD modal
    const [showTrainingModal, setShowTrainingModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    // Add walk-in / manual participant modal
    const [showParticipantModal, setShowParticipantModal] = useState(false);

    // Review / Approve claim modal
    const [reviewTarget, setReviewTarget] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const form = useForm(EMPTY_TRAINING);
    const participantForm = useForm({
        training_id: trainings[0]?.id ? String(trainings[0].id) : '',
        employee_id: '',
        mark_attended: true,
        claim_date: new Date().toISOString().slice(0, 10),
        hr_note: '',
    });
    const reviewForm = useForm({
        decision: 'approved',
        claim_date: '',
        hr_note: '',
        certificate_url: '',
        certificate_file: null,
        score: '',
    });

    const filteredEnrollments = useMemo(() => {
        if (!filterTrainingId) return enrollments;
        return enrollments.filter((e) => String(e.training_id) === String(filterTrainingId));
    }, [enrollments, filterTrainingId]);

    const openCreateTraining = () => {
        setEditingId(null);
        form.clearErrors();
        form.setData(EMPTY_TRAINING);
        setShowTrainingModal(true);
    };

    const openEditTraining = (tr) => {
        setEditingId(tr.id);
        form.clearErrors();
        form.setData({
            title: tr.title || '',
            type: tr.type || 'internal',
            provider: tr.provider || '',
            location: tr.location || '',
            start_date: String(tr.start_date || '').slice(0, 10),
            end_date: String(tr.end_date || '').slice(0, 10),
            start_time: tr.start_time || '',
            end_time: tr.end_time || '',
            max_participants: tr.max_participants ?? '',
            description: tr.description || '',
            thumbnail: null,
            thumbnail_preview: tr.thumbnail_preview_url || '',
            remove_thumbnail: false,
            auto_record_attendance: Boolean(tr.auto_record_attendance),
            require_attendance_proof: Boolean(tr.require_attendance_proof),
        });
        setShowTrainingModal(true);
    };

    const submitTraining = (e) => {
        e.preventDefault();
        const opts = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setShowTrainingModal(false);
                setEditingId(null);
                form.reset();
            },
        };
        if (editingId) {
            router.post(`/portal/hr/trainings/${editingId}`, { ...form.data, _method: 'put' }, opts);
        } else {
            form.post('/portal/hr/trainings', opts);
        }
    };

    const confirmDelete = () => {
        router.delete(`/portal/hr/trainings/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const openAddParticipant = (presetTrainingId = '') => {
        const tid = presetTrainingId || (trainings[0]?.id ? String(trainings[0].id) : '');
        const tr = trainings.find((t) => String(t.id) === String(tid));
        participantForm.clearErrors();
        participantForm.setData({
            training_id: tid,
            employee_id: '',
            mark_attended: true,
            claim_date: tr ? String(tr.start_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
            hr_note: '',
        });
        setShowParticipantModal(true);
    };

    const submitParticipant = (e) => {
        e.preventDefault();
        if (!participantForm.data.training_id) return;
        participantForm.post(`/portal/hr/trainings/${participantForm.data.training_id}/participants`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowParticipantModal(false);
                participantForm.reset('employee_id', 'hr_note');
            },
        });
    };

    const openReview = (enr, defaultDecision = 'approved') => {
        setReviewTarget(enr);
        reviewForm.clearErrors();
        reviewForm.setData({
            decision: defaultDecision,
            claim_date: String(enr.claim_date || enr.training_start_date || new Date().toISOString().slice(0, 10)).slice(0, 10),
            hr_note: enr.hr_note || '',
            certificate_url: enr.certificate_url || '',
            certificate_file: null,
            score: enr.score ?? '',
        });
    };

    const submitReview = (e) => {
        e.preventDefault();
        if (!reviewTarget) return;
        reviewForm.post(`/portal/hr/trainings/enrollments/${reviewTarget.id}/review`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setReviewTarget(null),
        });
    };

    return (
        <PortalLayout
            portal="hr"
            title="Training Management"
            subtitle="Kelola pelatihan, pendaftaran peserta, absensi kegiatan, dan verifikasi klaim hadir susulan"
        >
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
            {(stats.other_branch_pending_claims ?? 0) > 0 && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                    Terdapat <strong>{stats.other_branch_pending_claims} klaim hadir susulan</strong> menunggu verifikasi di cabang lain
                    {stats.other_branch_claim_names?.length > 0 && (
                        <> (<strong>{stats.other_branch_claim_names.join(', ')}</strong>)</>
                    )}
                    . Ubah filter cabang di pojok kanan atas ke <strong>Semua Cabang</strong> untuk meninjau.
                </div>
            )}

            <ConfirmModal
                open={!!deleteTarget}
                title="Hapus Program Training"
                description={<>Program <strong>{deleteTarget?.title}</strong> akan dihapus dari daftar aktif.</>}
                confirmLabel="Hapus Program"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
            />

            {/* Proof Image Preview Modal */}
            {previewUrl && (
                <div
                    onClick={() => setPreviewUrl(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
                >
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl overflow-hidden max-w-xl w-full shadow-2xl">
                        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-900">Bukti Kehadiran Kegiatan</span>
                            <div className="flex items-center gap-3">
                                <a href={previewUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-slate-700 hover:underline">
                                    Buka Penuh
                                </a>
                                <button type="button" onClick={() => setPreviewUrl(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">&times;</button>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 flex items-center justify-center max-h-[75vh] overflow-auto">
                            {previewUrl.toLowerCase().endsWith('.pdf') ? (
                                <a href={previewUrl} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg bg-[#0B0F17] text-white text-xs font-semibold">
                                    Lihat Dokumen PDF
                                </a>
                            ) : (
                                <img src={previewUrl} alt="Bukti Kehadiran" className="max-h-[65vh] rounded-lg border border-slate-200 object-contain" />
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <div className="text-xs text-slate-500">Program Training</div>
                    <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.total_trainings ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <div className="text-xs text-slate-500">Total Peserta Terdaftar</div>
                    <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.total_participants ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <div className="text-xs text-slate-500">Absensi Tersinkron</div>
                    <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{stats.total_synced ?? 0}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <div className="text-xs text-slate-500">Klaim Hadir Menunggu</div>
                    <div className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">{stats.pending_claims ?? 0}</div>
                </div>
            </div>

            {/* Tabs + Primary Actions */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
                    <button
                        type="button"
                        onClick={() => setActiveTab('programs')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                            activeTab === 'programs' ? 'bg-[#0B0F17] text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Program ({trainings.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('participants')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                            activeTab === 'participants' ? 'bg-[#0B0F17] text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Peserta &amp; Absensi ({enrollments.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('claims')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                            activeTab === 'claims' ? 'bg-[#0B0F17] text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        <span>Klaim Hadir Susulan</span>
                        {pendingClaims.length > 0 && (
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                activeTab === 'claims' ? 'bg-amber-400 text-slate-950' : 'bg-amber-500 text-white'
                            }`}>
                                {pendingClaims.length}
                            </span>
                        )}
                    </button>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        disabled={trainings.length === 0}
                        onClick={() => openAddParticipant()}
                        className="px-3.5 py-2 border border-slate-300 bg-white text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-50 disabled:opacity-40"
                    >
                        + Input Hadir Manual
                    </button>
                    <button
                        type="button"
                        onClick={openCreateTraining}
                        className="px-3.5 py-2 bg-[#0B0F17] text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
                    >
                        + Buat Training / Kegiatan
                    </button>
                </div>
            </div>

            {/* TAB 1: Program Training & Kegiatan */}
            {activeTab === 'programs' && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Judul Training / Kegiatan</th>
                                    <th className="px-4 py-3">Jadwal</th>
                                    <th className="px-4 py-3">Lokasi / Penyelenggara</th>
                                    <th className="px-4 py-3 text-center">Peserta</th>
                                    <th className="px-4 py-3">Sinkron Absensi</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {trainings.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-12 text-center text-slate-400">
                                            Belum ada program training atau kegiatan. Klik &ldquo;+ Buat Training / Kegiatan&rdquo; untuk memulai.
                                        </td>
                                    </tr>
                                )}
                                {trainings.map((tr) => (
                                    <tr key={tr.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                {tr.thumbnail_preview_url && (
                                                    <img
                                                        src={tr.thumbnail_preview_url}
                                                        alt={tr.title}
                                                        className="w-14 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                                                    />
                                                )}
                                                <div>
                                                    <div className="font-semibold text-slate-900 text-sm">{tr.title}</div>
                                                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10.5px] font-medium">
                                                            {typeOptions[tr.type] || tr.type}
                                                        </span>
                                                        {tr.require_attendance_proof && (
                                                            <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-500 text-[10.5px]">
                                                                Wajib Bukti Foto
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-700">
                                            <div>{String(tr.start_date).slice(0, 10)}{tr.end_date !== tr.start_date ? ` s/d ${String(tr.end_date).slice(0, 10)}` : ''}</div>
                                            {(tr.start_time || tr.end_time) && (
                                                <div className="text-[11px] text-slate-400">{tr.start_time || '--:--'} - {tr.end_time || '--:--'}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-slate-800 font-medium">{tr.location || 'Online'}</div>
                                            {tr.provider && <div className="text-[11px] text-slate-500">{tr.provider}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <div className="font-semibold text-slate-900 tabular-nums">
                                                {tr.enrolled_count}{tr.max_participants ? ` / ${tr.max_participants}` : ''}
                                            </div>
                                            <div className="text-[10.5px] text-emerald-700">
                                                {tr.synced_count} tersinkron
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {tr.auto_record_attendance ? (
                                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                                                    Otomatis Hadir
                                                </span>
                                            ) : (
                                                <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px]">
                                                    Perlu Verifikasi HR
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => openAddParticipant(String(tr.id))}
                                                className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 font-medium"
                                            >
                                                + Peserta
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setFilterTrainingId(String(tr.id));
                                                    setActiveTab('participants');
                                                }}
                                                className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 font-medium"
                                            >
                                                Lihat
                                            </button>
                                            <button type="button" onClick={() => openEditTraining(tr)} className="text-slate-700 font-medium hover:underline">
                                                Edit
                                            </button>
                                            <button type="button" onClick={() => setDeleteTarget(tr)} className="text-rose-600 font-medium hover:underline">
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 2: Peserta & Sinkron Absensi */}
            {activeTab === 'participants' && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-800">
                            Peserta &amp; Status Absensi Kegiatan ({filteredEnrollments.length})
                        </span>
                        <select
                            value={filterTrainingId}
                            onChange={(e) => setFilterTrainingId(e.target.value)}
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white"
                        >
                            <option value="">Semua Program</option>
                            {trainings.map((tr) => (
                                <option key={tr.id} value={tr.id}>{tr.title}</option>
                            ))}
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Karyawan</th>
                                    <th className="px-4 py-3">Training / Kegiatan</th>
                                    <th className="px-4 py-3">Tgl Klaim / Hadir</th>
                                    <th className="px-4 py-3">Bukti / Catatan</th>
                                    <th className="px-4 py-3">Status Absensi</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredEnrollments.length === 0 && (
                                    <tr><td colSpan="6" className="px-4 py-10 text-center text-slate-400">Belum ada peserta pada program ini.</td></tr>
                                )}
                                {filteredEnrollments.map((enr) => {
                                    const badge = STATUS_BADGE[enr.attendance_status] || STATUS_BADGE.none;
                                    return (
                                        <tr key={enr.id} className="hover:bg-slate-50/70">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="font-semibold text-slate-900">{enr.full_name}</div>
                                                <div className="text-[11px] text-slate-400 font-mono">{enr.employee_code} &bull; {enr.branch_name || '-'}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-slate-800">{enr.training_title}</div>
                                                {enr.is_late_report ? (
                                                    <span className="text-[10.5px] text-amber-700 font-semibold">Laporan Hadir Susulan</span>
                                                ) : null}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap font-mono">
                                                <div>{enr.claim_date || enr.training_start_date}</div>
                                                {enr.checked_in_local && (
                                                    <div className="text-[11px] text-slate-400">{enr.checked_in_local} {enr.timezone_label || 'WIB'}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 max-w-xs">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {enr.proof_preview_url && (
                                                        <button type="button" onClick={() => setPreviewUrl(enr.proof_preview_url)} className="text-slate-900 font-semibold underline">
                                                            Lihat Bukti
                                                        </button>
                                                    )}
                                                    {enr.check_in_lat && enr.check_in_lng && (
                                                        <a
                                                            href={`https://maps.google.com/?q=${enr.check_in_lat},${enr.check_in_lng}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-slate-600 underline"
                                                        >
                                                            Maps
                                                        </a>
                                                    )}
                                                </div>
                                                {enr.attendance_note && (
                                                    <div className="text-[11px] text-slate-500 mt-0.5 truncate" title={enr.attendance_note}>{enr.attendance_note}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${badge.cls}`}>
                                                    {badge.label}
                                                </span>
                                                {enr.attendance_synced_at && (
                                                    <div className="text-[10px] text-emerald-700 mt-0.5">Tercatat di Absensi Harian</div>
                                                )}
                                                {(enr.score !== null && enr.score !== undefined && enr.score !== '') && (
                                                    <div className="text-[10.5px] font-semibold text-slate-700 mt-0.5">Nilai: {enr.score}</div>
                                                )}
                                                {enr.certificate_preview_url && (
                                                    <a
                                                        href={enr.certificate_preview_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-block text-[10.5px] font-semibold text-slate-900 underline mt-0.5"
                                                    >
                                                        Unduh Sertifikat
                                                    </a>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => openReview(enr, 'approved')}
                                                    className="px-2.5 py-1 rounded-md bg-[#0B0F17] text-white font-semibold hover:bg-slate-800"
                                                >
                                                    {enr.attendance_synced_at ? 'Detail / Update' : 'Hadir & Sinkron'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 3: Klaim Hadir Susulan (lupa lapor HR) */}
            {activeTab === 'claims' && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200">
                        <span className="text-sm font-semibold text-slate-800">Antrian Klaim Hadir Susulan ({pendingClaims.length})</span>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Karyawan yang menghadiri acara/training namun lupa absen kantor dapat melapor dari mobile. Saat disetujui, absensi harian pada tanggal tersebut otomatis tercatat Hadir.
                        </p>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {pendingClaims.length === 0 && (
                            <div className="px-4 py-12 text-center text-xs text-slate-400">
                                Tidak ada klaim hadir susulan yang menunggu verifikasi.
                            </div>
                        )}
                        {pendingClaims.map((c) => (
                            <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70">
                                <div className="space-y-1 max-w-xl">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold text-sm text-slate-900">{c.full_name}</span>
                                        <span className="text-[11px] font-mono text-slate-400">({c.employee_code} &bull; {c.branch_name || '-'})</span>
                                        <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10.5px] font-semibold">
                                            {c.is_late_report ? 'Lapor Susulan' : 'Menunggu Verifikasi'}
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-700">
                                        Kegiatan: <strong>{c.training_title}</strong> &bull; Tanggal hadir: <strong className="font-mono">{c.claim_date || c.training_start_date}</strong>
                                    </div>
                                    {c.attendance_note && (
                                        <div className="text-xs text-slate-500">Catatan karyawan: &ldquo;{c.attendance_note}&rdquo;</div>
                                    )}
                                    <div className="flex flex-wrap gap-3 text-xs pt-0.5">
                                        {c.proof_preview_url && (
                                            <button type="button" onClick={() => setPreviewUrl(c.proof_preview_url)} className="text-slate-900 font-semibold underline">
                                                Lihat Bukti Foto / File
                                            </button>
                                        )}
                                        {c.check_in_lat && c.check_in_lng && (
                                            <a
                                                href={`https://maps.google.com/?q=${c.check_in_lat},${c.check_in_lng}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-slate-600 underline"
                                            >
                                                Lokasi GPS
                                            </a>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openReview(c, 'rejected')}
                                        className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 bg-rose-50 text-xs font-semibold hover:bg-rose-100"
                                    >
                                        Tolak
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openReview(c, 'approved')}
                                        className="px-3.5 py-1.5 rounded-lg bg-[#0B0F17] text-white text-xs font-semibold hover:bg-slate-800"
                                    >
                                        Setujui &amp; Sinkron Absen
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Modal Create/Edit Training */}
            {showTrainingModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingId ? 'Edit Training / Kegiatan' : 'Buat Training / Kegiatan Baru'}
                            </h3>
                            <button type="button" onClick={() => setShowTrainingModal(false)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">&times;</button>
                        </div>
                        <form onSubmit={submitTraining} className="p-6 space-y-4 overflow-y-auto">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Judul Training / Kegiatan *</label>
                                <input type="text" required value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} placeholder="Contoh: Workshop Leadership / Kunjungan Event Expo" className={inputCls} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tipe *</label>
                                    <select value={form.data.type} onChange={(e) => form.setData('type', e.target.value)} className={inputCls}>
                                        {Object.entries(typeOptions).map(([k, v]) => (
                                            <option key={k} value={k}>{v}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Penyelenggara / Trainer</label>
                                    <input type="text" value={form.data.provider} onChange={(e) => form.setData('provider', e.target.value)} placeholder="Internal HR / Nama Vendor" className={inputCls} />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Mulai *</label>
                                    <input type="date" required value={form.data.start_date} onChange={(e) => form.setData('start_date', e.target.value)} className={inputCls} />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Selesai *</label>
                                    <input type="date" required value={form.data.end_date} onChange={(e) => form.setData('end_date', e.target.value)} className={inputCls} />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Jam Mulai</label>
                                    <input type="time" value={form.data.start_time} onChange={(e) => form.setData('start_time', e.target.value)} className={inputCls} />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Jam Selesai</label>
                                    <input type="time" value={form.data.end_time} onChange={(e) => form.setData('end_time', e.target.value)} className={inputCls} />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Kuota Maks.</label>
                                    <input type="number" min="1" value={form.data.max_participants} onChange={(e) => form.setData('max_participants', e.target.value)} placeholder="Tak terbatas" className={inputCls} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Thumbnail / Banner Kegiatan (Opsional)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        form.setData((prev) => ({
                                            ...prev,
                                            thumbnail: file,
                                            thumbnail_preview: file ? URL.createObjectURL(file) : prev.thumbnail_preview,
                                            remove_thumbnail: false,
                                        }));
                                    }}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-900 file:text-white file:font-semibold"
                                />
                                {form.data.thumbnail_preview && !form.data.remove_thumbnail && (
                                    <div className="mt-2 flex items-center gap-3 p-2 rounded-lg border border-slate-200 bg-slate-50">
                                        <img
                                            src={form.data.thumbnail_preview}
                                            alt="Preview Thumbnail"
                                            className="w-20 h-12 rounded-md object-cover border border-slate-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => form.setData((prev) => ({ ...prev, thumbnail: null, thumbnail_preview: '', remove_thumbnail: true }))}
                                            className="text-xs text-rose-600 font-semibold hover:underline"
                                        >
                                            Hapus Thumbnail
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Lokasi / Link Meeting</label>
                                <input type="text" value={form.data.location} onChange={(e) => form.setData('location', e.target.value)} placeholder="Ballroom Hotel / Kantor Pusat / Zoom" className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Deskripsi</label>
                                <textarea rows={2} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} className={inputCls} />
                            </div>
                            <div className="space-y-2 pt-1">
                                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.data.auto_record_attendance}
                                        onChange={(e) => form.setData('auto_record_attendance', e.target.checked)}
                                        className="mt-0.5 h-4 w-4 accent-[#0B0F17]"
                                    />
                                    <span className="text-xs">
                                        <strong className="block text-slate-900">Otomatis Catat Absensi Harian</strong>
                                        <span className="text-slate-500">Saat karyawan absen kegiatan dari mobile, absensi harian otomatis tercatat Hadir (tanpa telat / alpa).</span>
                                    </span>
                                </label>
                                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.data.require_attendance_proof}
                                        onChange={(e) => form.setData('require_attendance_proof', e.target.checked)}
                                        className="mt-0.5 h-4 w-4 accent-[#0B0F17]"
                                    />
                                    <span className="text-xs">
                                        <strong className="block text-slate-900">Wajib Bukti Foto / Selfie Kehadiran</strong>
                                        <span className="text-slate-500">Karyawan wajib melampirkan foto selfie di lokasi atau bukti hadir saat check-in / klaim susulan.</span>
                                    </span>
                                </label>
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowTrainingModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium">Batal</button>
                                <button type="submit" disabled={form.processing} className="px-4 py-2 bg-[#0B0F17] text-white rounded-lg text-xs font-semibold hover:bg-slate-800">
                                    {editingId ? 'Simpan Perubahan' : 'Buat Program'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Input Hadir Manual (walk-in / lupa lapor HR) */}
            {showParticipantModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">Input Peserta / Hadir Manual</h3>
                                <p className="text-xs text-slate-500">Untuk karyawan yang hadir di acara tapi lupa lapor / absen.</p>
                            </div>
                            <button type="button" onClick={() => setShowParticipantModal(false)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">&times;</button>
                        </div>
                        <form onSubmit={submitParticipant} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Program Training / Kegiatan *</label>
                                <select required value={participantForm.data.training_id} onChange={(e) => participantForm.setData('training_id', e.target.value)} className={inputCls}>
                                    {trainings.map((tr) => (
                                        <option key={tr.id} value={tr.id}>{tr.title} ({String(tr.start_date).slice(0, 10)})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Karyawan *</label>
                                <select required value={participantForm.data.employee_id} onChange={(e) => participantForm.setData('employee_id', e.target.value)} className={inputCls}>
                                    <option value="">-- Pilih Karyawan --</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>{emp.full_name} ({emp.employee_code})</option>
                                    ))}
                                </select>
                            </div>
                            <label className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={participantForm.data.mark_attended}
                                    onChange={(e) => participantForm.setData('mark_attended', e.target.checked)}
                                    className="h-4 w-4 accent-[#0B0F17]"
                                />
                                <span>Langsung tandai <strong>Hadir</strong> &amp; sinkron ke Absensi Harian</span>
                            </label>
                            {participantForm.data.mark_attended && (
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Absensi yang Disinkron *</label>
                                    <input type="date" required value={participantForm.data.claim_date} onChange={(e) => participantForm.setData('claim_date', e.target.value)} className={inputCls} />
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Catatan HR (Opsional)</label>
                                <input type="text" value={participantForm.data.hr_note} onChange={(e) => participantForm.setData('hr_note', e.target.value)} placeholder="Mis. Hadir di lokasi acara, dikonfirmasi koordinator" className={inputCls} />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowParticipantModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Batal</button>
                                <button type="submit" disabled={participantForm.processing} className="px-4 py-2 bg-[#0B0F17] text-white rounded-lg text-xs font-semibold hover:bg-slate-800">
                                    Simpan &amp; Sinkron
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Verifikasi / Review Kehadiran */}
            {reviewTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">Verifikasi Kehadiran Training</h3>
                                <p className="text-xs text-slate-500">{reviewTarget.full_name} &bull; {reviewTarget.training_title}</p>
                            </div>
                            <button type="button" onClick={() => setReviewTarget(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">&times;</button>
                        </div>
                        <form onSubmit={submitReview} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Keputusan</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => reviewForm.setData('decision', 'approved')}
                                        className={`py-2 px-3 rounded-lg border text-xs font-semibold ${
                                            reviewForm.data.decision === 'approved' ? 'bg-[#0B0F17] text-white border-[#0B0F17]' : 'bg-white text-slate-700 border-slate-300'
                                        }`}
                                    >
                                        Setujui &amp; Sinkron Absen
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => reviewForm.setData('decision', 'rejected')}
                                        className={`py-2 px-3 rounded-lg border text-xs font-semibold ${
                                            reviewForm.data.decision === 'rejected' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-300'
                                        }`}
                                    >
                                        Tolak Klaim
                                    </button>
                                </div>
                            </div>
                            {reviewForm.data.decision === 'approved' && (
                                <>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Absensi Harian *</label>
                                        <input type="date" required value={reviewForm.data.claim_date} onChange={(e) => reviewForm.setData('claim_date', e.target.value)} className={inputCls} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-600 mb-1">Nilai (0-100)</label>
                                            <input type="number" min="0" max="100" step="0.01" value={reviewForm.data.score} onChange={(e) => reviewForm.setData('score', e.target.value)} className={inputCls} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-600 mb-1">Upload File Sertifikat (PDF/JPG/PNG)</label>
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) => reviewForm.setData('certificate_file', e.target.files?.[0] || null)}
                                                className="w-full text-[11px] text-slate-600 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-slate-900 file:text-white file:font-semibold"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Atau Link Sertifikat Eksternal (Opsional)</label>
                                        <input type="text" value={reviewForm.data.certificate_url} onChange={(e) => reviewForm.setData('certificate_url', e.target.value)} placeholder="https://drive.google.com/..." className={inputCls} />
                                    </div>
                                </>
                            )}
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Catatan HR</label>
                                <textarea rows={2} value={reviewForm.data.hr_note} onChange={(e) => reviewForm.setData('hr_note', e.target.value)} placeholder="Alasan persetujuan / penolakan..." className={inputCls} />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setReviewTarget(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Batal</button>
                                <button
                                    type="submit"
                                    disabled={reviewForm.processing}
                                    className={`px-4 py-2 rounded-lg text-xs font-semibold text-white ${
                                        reviewForm.data.decision === 'rejected' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#0B0F17] hover:bg-slate-800'
                                    }`}
                                >
                                    Simpan Keputusan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
