import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const TABS = [
    { id: 'employees', label: 'Karyawan' },
    { id: 'departments', label: 'Departemen' },
    { id: 'shifts', label: 'Shift' },
    { id: 'leave_types', label: 'Jenis Cuti' },
    { id: 'jobs', label: 'Lowongan' },
    { id: 'kpi_cycles', label: 'Periode KPI' },
];

export default function Trash({
    employees = [],
    departments = [],
    shifts = [],
    leaveTypes = [],
    jobs = [],
    kpiCycles = [],
}) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [activeTab, setActiveTab] = useState('employees');
    const [confirmTarget, setConfirmTarget] = useState(null);

    const passwordForm = useForm({ password: '' });

    const dataMap = {
        employees: employees.map((e) => ({ id: e.id, title: e.full_name, sub: e.employee_code, deleted_at: e.deleted_at })),
        departments: departments.map((d) => ({ id: d.id, title: d.name, sub: d.code || '-', deleted_at: d.deleted_at })),
        shifts: shifts.map((s) => ({ id: s.id, title: s.name, sub: `${s.start_time} - ${s.end_time}`, deleted_at: s.deleted_at })),
        leave_types: leaveTypes.map((l) => ({ id: l.id, title: l.name, sub: l.code, deleted_at: l.deleted_at })),
        jobs: jobs.map((j) => ({ id: j.id, title: j.title, sub: 'Lowongan', deleted_at: j.deleted_at })),
        kpi_cycles: kpiCycles.map((k) => ({ id: k.id, title: k.name, sub: 'Periode KPI', deleted_at: k.deleted_at })),
    };

    const rows = dataMap[activeTab] || [];

    const restore = (id) => {
        router.post(`/portal/hr/trash/${activeTab}/${id}/restore`, {}, { preserveScroll: true });
    };

    const submitForceDelete = (e) => {
        e.preventDefault();
        passwordForm.delete(`/portal/hr/trash/${activeTab}/${confirmTarget.id}/force`, {
            preserveScroll: true,
            onSuccess: () => {
                passwordForm.reset();
                setConfirmTarget(null);
            },
        });
    };

    return (
        <PortalLayout portal="hr" title="Sampah (Trash)" subtitle="Pulihkan data yang terhapus atau hapus permanen dengan konfirmasi kata sandi">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {pageErrors.force && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {pageErrors.force}
                </div>
            )}

            {/* Modal Konfirmasi Password untuk Hapus Permanen */}
            {confirmTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-rose-700">Hapus Permanen</h3>
                            <button type="button" onClick={() => setConfirmTarget(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitForceDelete} className="p-6 space-y-4">
                            <p className="text-xs text-slate-600">
                                Data <strong>{confirmTarget.title}</strong> akan dihapus permanen dari database dan tidak dapat dikembalikan. Masukkan kata sandi akun Anda untuk melanjutkan:
                            </p>
                            {passwordForm.errors.password && (
                                <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                                    {passwordForm.errors.password}
                                </div>
                            )}
                            <input
                                type="password"
                                required
                                autoFocus
                                value={passwordForm.data.password}
                                onChange={(e) => passwordForm.setData('password', e.target.value)}
                                placeholder="Masukkan kata sandi Anda..."
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setConfirmTarget(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={passwordForm.processing} className="px-4 py-2 bg-rose-600 text-white rounded-lg text-sm font-semibold hover:bg-rose-700">
                                    {passwordForm.processing ? 'Menghapus...' : 'Hapus Permanen'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap gap-1.5">
                    {TABS.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveTab(t.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                                activeTab === t.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            {t.label} ({(dataMap[t.id] || []).length})
                        </button>
                    ))}
                </div>

                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Data</th>
                            <th className="px-4 py-3">Keterangan</th>
                            <th className="px-4 py-3">Dihapus Pada</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rows.length === 0 && (
                            <tr><td colSpan="4" className="px-4 py-10 text-center text-slate-400">Sampah kosong pada kategori ini.</td></tr>
                        )}
                        {rows.map((r) => (
                            <tr key={r.id}>
                                <td className="px-4 py-3 font-semibold text-slate-900">{r.title}</td>
                                <td className="px-4 py-3 font-mono text-slate-500">{r.sub}</td>
                                <td className="px-4 py-3 font-mono text-slate-400">{String(r.deleted_at).slice(0, 16)}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => restore(r.id)} className="px-2.5 py-1 rounded-md border border-emerald-200 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50 font-medium">
                                        Restore
                                    </button>
                                    <button
                                        onClick={() => { passwordForm.reset(); passwordForm.clearErrors(); setConfirmTarget(r); }}
                                        className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 bg-rose-50/50 hover:bg-rose-50 font-medium"
                                    >
                                        Hapus Permanen
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
