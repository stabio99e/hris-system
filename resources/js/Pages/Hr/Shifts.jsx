import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const DAYS = [
    { id: 1, label: 'Sen' },
    { id: 2, label: 'Sel' },
    { id: 3, label: 'Rab' },
    { id: 4, label: 'Kam' },
    { id: 5, label: 'Jum' },
    { id: 6, label: 'Sab' },
    { id: 7, label: 'Min' },
];

export default function Shifts({ shifts = [], currentBranchId = null, departments = [], branches = [], employees = [], recentSchedules = { data: [], links: [] }, shiftTab = 'all', scheduleCounts = { all: 0, off: 0, by_shift: {} } }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const scheduleRows = recentSchedules.data || [];
    const [showModal, setShowModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const changeTab = (tab) => {
        router.get('/portal/hr/shifts', { shift_tab: tab }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const { data, setData, post, put, processing, reset } = useForm({ name: '', start_time: '08:00', end_time: '17:00', branch_id: currentBranchId ? String(currentBranchId) : '' });
    const importForm = useForm({ file: null });
    const scheduleForm = useForm({
        mode: 'auto_rotate',
        shift_id: shifts[0]?.id || '',
        employee_id: '',
        department_id: '',
        branch_id: '',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10),
        work_days: [1, 2, 3, 4, 5],
    });

    const submit = (e) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: () => { reset(); setEditingId(null); setShowModal(false); } };
        editingId ? put(`/portal/hr/shifts/${editingId}`, opts) : post('/portal/hr/shifts', opts);
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/hr/shifts/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { importForm.reset(); setShowImportModal(false); },
        });
    };

    const submitSchedule = (e) => {
        e.preventDefault();
        scheduleForm.post('/portal/hr/shifts/auto-schedule', {
            preserveScroll: true,
            onSuccess: () => setShowScheduleModal(false),
        });
    };

    const toggleDay = (dayId) => {
        const current = scheduleForm.data.work_days;
        scheduleForm.setData(
            'work_days',
            current.includes(dayId) ? current.filter((d) => d !== dayId) : [...current, dayId]
        );
    };

    const startEdit = (s) => {
        setEditingId(s.id);
        setData({ name: s.name, start_time: s.start_time, end_time: s.end_time, branch_id: s.branch_id ? String(s.branch_id) : '' });
        setShowModal(true);
    };

    const confirmDestroy = () => {
        router.delete(`/portal/hr/shifts/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <PortalLayout portal="hr" title="Shift & Work Schedule" subtitle="Master jam kerja & auto-generate jadwal karyawan">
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
                open={!!deleteTarget}
                title="Hapus Shift"
                description={<>Shift <strong>{deleteTarget?.name}</strong> akan dipindahkan ke Sampah (Trash).</>}
                confirmLabel="Pindahkan ke Sampah"
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDestroy}
            />

            {/* Modal CRUD Shift */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">{editingId ? 'Edit Shift' : 'Tambah Shift Baru'}</h3>
                            <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Shift *</label>
                                <input type="text" required placeholder="Shift Pagi" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Jam Masuk *</label>
                                    <input type="time" required value={data.start_time} onChange={(e) => setData('start_time', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Jam Pulang *</label>
                                    <input type="time" required value={data.end_time} onChange={(e) => setData('end_time', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Cakupan Cabang</label>
                                <select value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="">Semua Cabang (Global)</option>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                                <p className="mt-1 text-[11px] text-slate-400">Pilih cabang tertentu agar shift tidak muncul di cabang lain.</p>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">{editingId ? 'Update' : 'Simpan'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import Shift */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Shift (Excel / CSV)</h3>
                            <button type="button" onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                                <span>Template (`name, start_time, end_time, is_overnight`)</span>
                                <a href="/portal/hr/shifts/template" className="text-emerald-600 font-semibold hover:underline ml-2 shrink-0">Download</a>
                            </div>
                            <input type="file" accept=".csv,.txt" required onChange={(e) => importForm.setData('file', e.target.files[0])} className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold" />
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Cakupan Cabang</label>
                                <select value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="">Semua Cabang (Global)</option>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                                <p className="mt-1 text-[11px] text-slate-400">Pilih cabang tertentu agar shift tidak muncul di cabang lain.</p>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowImportModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={importForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold">Import</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Auto-Generate Jadwal Karyawan */}
            {showScheduleModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Auto-Generate Jadwal Shift Karyawan</h3>
                            <button type="button" onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitSchedule} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Mode Penjadwalan</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => scheduleForm.setData('mode', 'auto_rotate')}
                                        className={`py-2 px-3 rounded-lg text-xs font-medium border ${scheduleForm.data.mode === 'auto_rotate' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300'}`}
                                    >
                                        Rotasi Otomatis (Semua Shift)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => scheduleForm.setData('mode', 'specific')}
                                        className={`py-2 px-3 rounded-lg text-xs font-medium border ${scheduleForm.data.mode === 'specific' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300'}`}
                                    >
                                        Pilih Shift Spesifik
                                    </button>
                                </div>
                            </div>
                            {scheduleForm.data.mode === 'specific' && (
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Pilih Shift *</label>
                                    <select required value={scheduleForm.data.shift_id} onChange={(e) => scheduleForm.setData('shift_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                        <option value="">-- Pilih Shift --</option>
                                        {shifts.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.start_time} - {s.end_time})</option>)}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Target Karyawan (Opsional)</label>
                                <select value={scheduleForm.data.employee_id} onChange={(e) => scheduleForm.setData('employee_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="">Semua Karyawan (sesuai filter di bawah)</option>
                                    {employees.map((e) => <option key={e.id} value={e.id}>{e.employee_code} — {e.full_name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Filter Departemen</label>
                                    <select value={scheduleForm.data.department_id} onChange={(e) => scheduleForm.setData('department_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                        <option value="">Semua Departemen</option>
                                        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Filter Cabang</label>
                                    <select value={scheduleForm.data.branch_id} onChange={(e) => scheduleForm.setData('branch_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                        <option value="">Semua Cabang</option>
                                        {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Dari Tanggal *</label>
                                    <input type="date" required value={scheduleForm.data.start_date} onChange={(e) => scheduleForm.setData('start_date', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Sampai Tanggal *</label>
                                    <input type="date" required value={scheduleForm.data.end_date} onChange={(e) => scheduleForm.setData('end_date', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Hari Kerja (lainnya otomatis Libur)</label>
                                <div className="flex flex-wrap gap-2">
                                    {DAYS.map((d) => {
                                        const active = scheduleForm.data.work_days.includes(d.id);
                                        return (
                                            <button
                                                key={d.id}
                                                type="button"
                                                onClick={() => toggleDay(d.id)}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${active ? 'bg-[#0E3A8F] text-white border-[#0E3A8F]' : 'bg-white text-slate-600 border-slate-300'}`}
                                            >
                                                {d.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Cakupan Cabang</label>
                                <select value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="">Semua Cabang (Global)</option>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                                <p className="mt-1 text-[11px] text-slate-400">Pilih cabang tertentu agar shift tidak muncul di cabang lain.</p>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowScheduleModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={scheduleForm.processing || (scheduleForm.data.mode === 'specific' && !scheduleForm.data.shift_id)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50">
                                    {scheduleForm.processing ? 'Memproses...' : 'Generate Jadwal'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabel Master Shift */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div className="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">Daftar Shift ({shifts.length})</span>
                    <div className="flex flex-wrap gap-2">
                        <a href="/portal/hr/shifts/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">Download Template</a>
                        <button onClick={() => setShowImportModal(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">Import Excel/CSV</button>
                        <button onClick={() => { scheduleForm.setData('shift_id', shifts[0]?.id || ''); setShowScheduleModal(true); }} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700">Auto-Generate Jadwal</button>
                        <button onClick={() => { setEditingId(null); reset(); setData({ name: '', start_time: '08:00', end_time: '17:00', branch_id: currentBranchId ? String(currentBranchId) : '' }); setShowModal(true); }} className="px-3 py-1.5 bg-[#0E3A8F] text-white text-xs font-medium rounded-lg hover:bg-[#0A2D73]">+ Tambah Shift</button>
                    </div>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <tr><th className="px-4 py-3">Nama Shift</th><th className="px-4 py-3">Cabang</th><th className="px-4 py-3">Jam Masuk</th><th className="px-4 py-3">Jam Pulang</th><th className="px-4 py-3 text-right">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {shifts.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">Belum ada shift.</td></tr>}
                        {shifts.map((s) => (
                            <tr key={s.id}>
                                <td className="px-4 py-3 font-medium">{s.name}</td>
                                <td className="px-4 py-3 text-xs">
                                    {s.branch_name ? (
                                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">{s.branch_name}</span>
                                    ) : (
                                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-medium">Semua Cabang (Global)</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 font-mono text-xs">{s.start_time}</td>
                                <td className="px-4 py-3 font-mono text-xs">{s.end_time}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => startEdit(s)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                    <button onClick={() => setDeleteTarget(s)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Jadwal Karyawan Terdekat dengan Tampilan Matriks (Karyawan x Tanggal/Hari) & Daftar */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span className="text-sm font-bold text-[#0A1E46]">Jadwal Karyawan Aktif</span>
                        <span className="ml-2 text-xs text-slate-400">Matriks per Tanggal &amp; Hari</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => changeTab('all')}
                            className={`px-3 py-1 rounded-lg text-xs font-medium ${shiftTab === 'all' ? 'bg-[#0A1E46] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            Semua ({scheduleCounts.all ?? 0})
                        </button>
                        {shifts.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => changeTab(String(s.id))}
                                className={`px-3 py-1 rounded-lg text-xs font-medium ${shiftTab === String(s.id) ? 'bg-[#0E3A8F] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                            >
                                {s.name} ({scheduleCounts.by_shift?.[s.id] ?? 0})
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => changeTab('off')}
                            className={`px-3 py-1 rounded-lg text-xs font-medium ${shiftTab === 'off' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            Libur ({scheduleCounts.off ?? 0})
                        </button>
                    </div>
                </div>

                {(() => {
                    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
                    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                    const formatDateHeader = (iso) => {
                        const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
                        if (Number.isNaN(d.getTime())) return { day: '', label: iso };
                        return {
                            day: dayNames[d.getDay()],
                            label: `${d.getDate()} ${monthNames[d.getMonth()]}`,
                        };
                    };

                    const uniqueDates = Array.from(new Set(scheduleRows.map((r) => String(r.date).slice(0, 10)))).sort();
                    const employeeMap = new Map();
                    scheduleRows.forEach((r) => {
                        const key = r.employee_code || r.full_name;
                        if (!employeeMap.has(key)) {
                            employeeMap.set(key, {
                                key,
                                full_name: r.full_name,
                                employee_code: r.employee_code,
                                byDate: {},
                            });
                        }
                        employeeMap.get(key).byDate[String(r.date).slice(0, 10)] = r;
                    });
                    const employeeList = Array.from(employeeMap.values());

                    return (
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                                    <tr>
                                        <th className="px-4 py-3 font-bold sticky left-0 bg-slate-50 z-10 min-w-[200px] border-r border-slate-200">
                                            Karyawan
                                        </th>
                                        {uniqueDates.map((dt) => {
                                            const h = formatDateHeader(dt);
                                            const isWeekend = h.day === 'Min' || h.day === 'Sab';
                                            return (
                                                <th
                                                    key={dt}
                                                    className={`px-3 py-2.5 text-center min-w-[104px] border-r border-slate-100 ${
                                                        isWeekend ? 'bg-amber-50/50 text-amber-800' : ''
                                                    }`}
                                                >
                                                    <div className="text-[10px] font-bold uppercase tracking-wider">{h.day}</div>
                                                    <div className="text-[11px] font-semibold text-[#0A1E46] mt-0.5">{h.label}</div>
                                                </th>
                                            );
                                        })}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {employeeList.length === 0 ? (
                                        <tr>
                                            <td colSpan={Math.max(2, uniqueDates.length + 1)} className="px-4 py-8 text-center text-slate-400">
                                                Belum ada jadwal pada tab ini.
                                            </td>
                                        </tr>
                                    ) : (
                                        employeeList.map((emp) => (
                                            <tr key={emp.key} className="hover:bg-slate-50/60">
                                                <td className="px-4 py-3 sticky left-0 bg-white z-10 border-r border-slate-200">
                                                    <div className="font-bold text-[#0A1E46]">{emp.full_name}</div>
                                                    <div className="text-[10.5px] font-mono text-slate-400">{emp.employee_code}</div>
                                                </td>
                                                {uniqueDates.map((dt) => {
                                                    const cell = emp.byDate[dt];
                                                    return (
                                                        <td key={dt} className="px-2 py-2.5 text-center border-r border-slate-100">
                                                            {!cell ? (
                                                                <span className="text-slate-300">-</span>
                                                            ) : cell.is_day_off ? (
                                                                <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-medium">
                                                                    Libur
                                                                </span>
                                                            ) : (
                                                                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF3FC] text-[#0E3A8F] text-[11px] font-semibold">
                                                                    {cell.shift_name}
                                                                </span>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    );
                })()}
                {recentSchedules.links?.length > 3 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {recentSchedules.from}–{recentSchedules.to} dari {recentSchedules.total} jadwal</span>
                        <div className="flex flex-wrap gap-1">
                            {recentSchedules.links.map((link, idx) => (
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
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
