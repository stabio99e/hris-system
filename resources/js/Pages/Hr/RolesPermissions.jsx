import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

export default function RolesPermissions({ roles = [], permissions = [], companyUsers = [] }) {
    const { flash = {}, errors = {} } = usePage().props;
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [permRole, setPermRole] = useState(null);
    const [selectedPerms, setSelectedPerms] = useState([]);
    const [deleteRole, setDeleteRole] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const roleForm = useForm({ name: '' });

    const submitRole = (e) => {
        e.preventDefault();
        roleForm.post('/portal/hr/roles', {
            preserveScroll: true,
            onSuccess: () => {
                roleForm.reset();
                setShowRoleModal(false);
            },
        });
    };

    const openPermModal = (role) => {
        setPermRole(role);
        setSelectedPerms(role.permission_ids || []);
    };

    const togglePerm = (id) => {
        setSelectedPerms((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
    };

    const savePerms = (e) => {
        e.preventDefault();
        router.post(`/portal/hr/roles/${permRole.id}/permissions`, { permission_ids: selectedPerms }, {
            preserveScroll: true,
            onSuccess: () => setPermRole(null),
        });
    };

    const confirmDestroyRole = (password) => {
        setDeleting(true);
        router.delete(`/portal/hr/roles/${deleteRole.id}`, {
            data: { password },
            preserveScroll: true,
            onFinish: () => setDeleting(false),
            onSuccess: () => setDeleteRole(null),
        });
    };

    const toggleUserStatus = (id) => {
        router.post(`/portal/hr/company-users/${id}/toggle-status`, {}, { preserveScroll: true });
    };

    return (
        <PortalLayout portal="hr" title="User Roles & Permissions" subtitle="Tambah role, atur hak akses, dan aktifkan/nonaktifkan akun user">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(errors).length > 0 && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {Object.values(errors)[0]}
                </div>
            )}

            <ConfirmModal
                open={!!deleteRole}
                title="Hapus Role"
                description={
                    <>
                        Role <strong>{deleteRole?.name}</strong> akan dihapus permanen. Masukkan kata sandi akun Anda untuk melanjutkan:
                    </>
                }
                confirmLabel="Hapus Role"
                requirePassword
                processing={deleting}
                error={errors.delete_password || errors.password || errors.role}
                onClose={() => setDeleteRole(null)}
                onConfirm={confirmDestroyRole}
            />

            {/* Modal Tambah Role */}
            {showRoleModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Tambah Role Baru</h3>
                            <button type="button" onClick={() => setShowRoleModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitRole} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Role *</label>
                                <input
                                    type="text"
                                    required
                                    value={roleForm.data.name}
                                    onChange={(e) => roleForm.setData('name', e.target.value)}
                                    placeholder="manager, finance, supervisor"
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowRoleModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={roleForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Atur Permissions */}
            {permRole && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Permissions — {permRole.name}</h3>
                            <button type="button" onClick={() => setPermRole(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={savePerms} className="p-6 space-y-3">
                            {permissions.map((p) => (
                                <label key={p.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                    <div>
                                        <div className="text-xs font-semibold font-mono text-slate-800">{p.name}</div>
                                        <div className="text-[11px] text-slate-400">{p.module}</div>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={selectedPerms.includes(p.id)}
                                        onChange={() => togglePerm(p.id)}
                                        className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                                    />
                                </label>
                            ))}
                            <div className="flex justify-end gap-2 pt-3">
                                <button type="button" onClick={() => setPermRole(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">Simpan Permissions</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabel Roles */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">Daftar Roles ({roles.length})</span>
                    <button onClick={() => setShowRoleModal(true)} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700">
                        + Tambah Role
                    </button>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <tr>
                            <th className="px-4 py-3">Role</th>
                            <th className="px-4 py-3">Permissions</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {roles.map((r) => (
                            <tr key={r.id}>
                                <td className="px-4 py-3 font-mono text-xs font-semibold">{r.name}</td>
                                <td className="px-4 py-3 text-xs text-slate-500">{(r.permission_ids || []).length} permission aktif</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => openPermModal(r)} className="px-2.5 py-1 rounded-md border border-indigo-200 text-indigo-700 bg-indigo-50/50 text-xs font-medium hover:bg-indigo-50">
                                        Permissions
                                    </button>
                                    {!['hr_admin', 'manager', 'finance', 'employee'].includes(r.name) && (
                                        <button onClick={() => setDeleteRole(r)} className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 bg-rose-50/50 text-xs font-medium hover:bg-rose-50">
                                            Hapus
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Tabel Akun User Perusahaan */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                    <span className="text-sm font-semibold text-slate-800">Akun User Workspace ({companyUsers.length})</span>
                </div>
                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Role</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {companyUsers.map((u) => (
                            <tr key={u.id}>
                                <td className="px-4 py-3">
                                    <div className="font-semibold text-slate-900">{u.name}</div>
                                    <div className="text-slate-400">{u.email}</div>
                                </td>
                                <td className="px-4 py-3 font-mono">
                                    {u.is_owner ? (
                                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">hr_admin (Owner)</span>
                                    ) : (
                                        <select
                                            value={roles.find((r) => r.name === u.role_name)?.id || ''}
                                            onChange={(e) => {
                                                if (e.target.value) {
                                                    router.post(`/portal/hr/company-users/${u.id}/role`, { role_id: Number(e.target.value) }, { preserveScroll: true });
                                                }
                                            }}
                                            className="border border-slate-200 rounded-md px-2 py-1 text-xs bg-white font-mono focus:outline-none focus:border-slate-900"
                                        >
                                            <option value="" disabled>-- pilih role --</option>
                                            {roles.map((r) => (
                                                <option key={r.id} value={r.id}>{r.name}</option>
                                            ))}
                                        </select>
                                    )}
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${u.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                                        {u.status}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {!u.is_owner && (
                                        <button
                                            onClick={() => toggleUserStatus(u.id)}
                                            className={`px-2.5 py-1 rounded-md border text-xs font-medium ${u.status === 'active' ? 'border-rose-200 text-rose-700 hover:bg-rose-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}
                                        >
                                            {u.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
