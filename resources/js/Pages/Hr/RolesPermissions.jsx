import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const PORTAL_META = {
    hr: { label: 'HR Portal', badge: 'bg-slate-900 text-white border-slate-900' },
    manager: { label: 'Manager Portal', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
    finance: { label: 'Finance Portal', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    mobile: { label: 'Employee Mobile', badge: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export default function RolesPermissions({ roles = [], permissions = [], companyUsers = [] }) {
    const { flash = {}, errors = {} } = usePage().props;
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [permRole, setPermRole] = useState(null);
    const [activePortalTab, setActivePortalTab] = useState('hr');
    const [selectedPerms, setSelectedPerms] = useState([]);
    const [deleteRole, setDeleteRole] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const roleForm = useForm({
        name: '',
        portal: 'hr',
    });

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
        setSelectedPerms((role.permission_ids || []).map(Number));
        setActivePortalTab(role.portal || 'hr');
    };

    const permsInActiveTab = permissions.filter((p) => p.portal === activePortalTab);
    const isLockedMasterRole = permRole?.name === 'hr_admin';

    const togglePerm = (perm) => {
        if (isLockedMasterRole) return;
        const id = Number(perm.id);
        // Keep permissions strictly inside the active portal tab so 1 role = 1 portal
        const activeTabIds = permsInActiveTab.map((p) => Number(p.id));
        setSelectedPerms((prev) => {
            const scopedPrev = prev.filter((pid) => activeTabIds.includes(pid));
            return scopedPrev.includes(id)
                ? scopedPrev.filter((p) => p !== id)
                : [...scopedPrev, id];
        });
    };

    const selectAllInActiveTab = () => {
        if (isLockedMasterRole) return;
        setSelectedPerms(permsInActiveTab.map((p) => Number(p.id)));
    };

    const clearAllInActiveTab = () => {
        if (isLockedMasterRole) return;
        const dashboardPerm = permsInActiveTab.find((p) => p.name.endsWith('.dashboard.view'));
        setSelectedPerms(dashboardPerm ? [Number(dashboardPerm.id)] : []);
    };

    const switchPortalTab = (nextPortal) => {
        setActivePortalTab(nextPortal);
        // If switching portal tab on a custom role, scope selection cleanly
        if (permRole && !['hr_admin', 'manager', 'finance', 'employee'].includes(permRole.name)) {
            const tabIds = permissions.filter((p) => p.portal === nextPortal).map((p) => Number(p.id));
            const existingInTab = selectedPerms.filter((id) => tabIds.includes(id));
            if (existingInTab.length === 0) {
                const dash = permissions.find((p) => p.portal === nextPortal && p.name.endsWith('.dashboard.view'));
                setSelectedPerms(dash ? [Number(dash.id)] : []);
            } else {
                setSelectedPerms(existingInTab);
            }
        }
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

    const portalTabs = [
        { key: 'hr', label: `HR Portal (${permissions.filter((p) => p.portal === 'hr').length})` },
        { key: 'manager', label: `Manager Portal (${permissions.filter((p) => p.portal === 'manager').length})` },
        { key: 'finance', label: `Finance Portal (${permissions.filter((p) => p.portal === 'finance').length})` },
        { key: 'mobile', label: `Mobile App (${permissions.filter((p) => p.portal === 'mobile').length})` },
    ];

    return (
        <PortalLayout portal="hr" title="User Roles & Permissions" subtitle="Kelola role akses HR, Manager, Finance, serta hak akses per modul menu">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(errors).length > 0 && !deleteRole && (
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

            {/* Modal Tambah Role Baru */}
            {showRoleModal && (
                <div onClick={() => setShowRoleModal(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Tambah Custom Role Baru</h3>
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
                                    placeholder="hr_staff, supervisor, finance_kasir..."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Portal Tujuan Role *</label>
                                <div className="grid grid-cols-3 gap-2 text-xs">
                                    {[
                                        { key: 'hr', title: 'HR Portal', sub: '16 Modul HR' },
                                        { key: 'manager', title: 'Manager', sub: '6 Modul Tim' },
                                        { key: 'finance', title: 'Finance', sub: '6 Modul Keuangan' },
                                    ].map((opt) => (
                                        <button
                                            key={opt.key}
                                            type="button"
                                            onClick={() => roleForm.setData('portal', opt.key)}
                                            className={`p-2.5 rounded-xl border text-left transition ${
                                                roleForm.data.portal === opt.key
                                                    ? 'border-slate-900 bg-slate-900 text-white'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                            }`}
                                        >
                                            <div className="font-semibold">{opt.title}</div>
                                            <div className={`text-[10px] mt-0.5 ${roleForm.data.portal === opt.key ? 'text-slate-300' : 'text-slate-400'}`}>
                                                {opt.sub}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowRoleModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium">Batal</button>
                                <button type="submit" disabled={roleForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73]">
                                    Simpan Role
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Atur Permissions Lengkap per Portal */}
            {permRole && (
                <div onClick={() => setPermRole(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">
                                    Permissions Modul — <span className="font-mono">{permRole.name}</span>
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Centang menu/modul yang boleh diakses oleh role ini
                                </p>
                            </div>
                            <button type="button" onClick={() => setPermRole(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>

                        {/* Portal Tabs */}
                        <div className="px-6 pt-3 pb-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
                            <div className="flex flex-wrap gap-1.5">
                                {portalTabs.map((tab) => {
                                    // Lock built-in system roles to their dedicated portal tab
                                    const lockedBuiltin =
                                        (permRole.name === 'hr_admin' && tab.key !== 'hr') ||
                                        (permRole.name === 'manager' && tab.key !== 'manager') ||
                                        (permRole.name === 'finance' && tab.key !== 'finance') ||
                                        (permRole.name === 'employee' && tab.key !== 'mobile') ||
                                        (!['hr_admin', 'manager', 'finance', 'employee'].includes(permRole.name) && tab.key === 'mobile');

                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            disabled={lockedBuiltin}
                                            onClick={() => switchPortalTab(tab.key)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                                activePortalTab === tab.key
                                                    ? 'bg-[#0E3A8F] text-white'
                                                    : lockedBuiltin
                                                    ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {!isLockedMasterRole && activePortalTab !== 'mobile' && (
                                <div className="flex items-center gap-2 text-[11px]">
                                    <button type="button" onClick={selectAllInActiveTab} className="font-semibold text-slate-900 hover:underline">
                                        Pilih Semua
                                    </button>
                                    <span className="text-slate-300">|</span>
                                    <button type="button" onClick={clearAllInActiveTab} className="text-slate-500 hover:text-slate-800 hover:underline">
                                        Reset
                                    </button>
                                </div>
                            )}
                        </div>

                        <form onSubmit={savePerms} className="flex-1 flex flex-col min-h-0">
                            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {permsInActiveTab.map((p) => {
                                    const checked = isLockedMasterRole || selectedPerms.includes(Number(p.id));
                                    const isDashboardBase = p.name.endsWith('.dashboard.view');
                                    return (
                                        <label
                                            key={p.id}
                                            className={`flex items-start justify-between gap-3 p-3 rounded-xl border transition ${
                                                checked
                                                    ? 'border-slate-900 bg-slate-50/90'
                                                    : 'border-slate-200 bg-white hover:bg-slate-50'
                                            } ${isLockedMasterRole ? 'opacity-80 cursor-default' : 'cursor-pointer'}`}
                                        >
                                            <div className="min-w-0">
                                                <div className="text-xs font-semibold text-slate-900 truncate">
                                                    {p.label}
                                                </div>
                                                <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                                                    {p.desc}
                                                </div>
                                                <div className="text-[10px] font-mono text-slate-400 mt-1">
                                                    {p.name}
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                disabled={isLockedMasterRole || isDashboardBase}
                                                onChange={() => togglePerm(p)}
                                                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0B0F17] shrink-0"
                                            />
                                        </label>
                                    );
                                })}
                            </div>

                            <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
                                <span className="text-xs text-slate-500">
                                    {isLockedMasterRole
                                        ? 'Role master hr_admin selalu memiliki akses penuh ke seluruh 16 modul HR Portal.'
                                        : `${selectedPerms.filter((id) => permsInActiveTab.some((p) => Number(p.id) === id)).length} dari ${permsInActiveTab.length} modul dipilih`}
                                </span>
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setPermRole(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium">
                                        Tutup
                                    </button>
                                    {!isLockedMasterRole && (
                                        <button type="submit" className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73]">
                                            Simpan Permissions
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabel Roles */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">Daftar Roles ({roles.length})</span>
                    <button
                        type="button"
                        onClick={() => setShowRoleModal(true)}
                        className="px-3.5 py-1.5 bg-[#0E3A8F] text-white text-xs font-semibold rounded-lg hover:bg-[#0A2D73]"
                    >
                        + Tambah Role
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                            <tr>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Portal Akses</th>
                                <th className="px-4 py-3">Modul Aktif</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {roles.map((r) => {
                                const pMeta = PORTAL_META[r.portal] || PORTAL_META.hr;
                                const totalInPortal = permissions.filter((p) => p.portal === r.portal).length;
                                const activeCount = r.name === 'hr_admin'
                                    ? totalInPortal
                                    : (r.permission_ids || []).filter((id) => permissions.some((p) => Number(p.id) === Number(id) && p.portal === r.portal)).length;

                                return (
                                    <tr key={r.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">{r.name}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${pMeta.badge}`}>
                                                {pMeta.label}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600 font-mono">
                                            {activeCount} / {totalInPortal} modul
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => openPermModal(r)}
                                                className="px-2.5 py-1 rounded-md border border-slate-300 text-slate-800 bg-white text-xs font-medium hover:bg-slate-50"
                                            >
                                                Permissions
                                            </button>
                                            {!['hr_admin', 'manager', 'finance', 'employee'].includes(r.name) && (
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteRole(r)}
                                                    className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 bg-rose-50/50 text-xs font-medium hover:bg-rose-50"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Tabel Akun User Perusahaan */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                    <span className="text-sm font-semibold text-slate-800">Akun User Workspace ({companyUsers.length})</span>
                </div>
                <div className="overflow-x-auto">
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
                                <tr key={u.id} className="hover:bg-slate-50/70">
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
                                                className="border border-slate-200 rounded-md px-2 py-1 text-xs bg-white font-mono focus:outline-none focus:border-[#0E3A8F]"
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
                                                type="button"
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
            </div>
        </PortalLayout>
    );
}
