import React, { useEffect, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';
import PlacementBadges from '../../Components/PlacementBadges';

const TABS = [
    { id: 'job', label: 'Pekerjaan', fields: ['employee_code', 'full_name', 'department_id', 'position_id', 'manager_id', 'branch_id', 'employment_status', 'join_date', 'email', 'phone'] },
    { id: 'identity', label: 'Identitas', fields: ['nik_ktp', 'gender', 'birth_date', 'marital_status', 'address'] },
    { id: 'tax', label: 'Pajak & BPJS', fields: ['npwp', 'ptkp_status', 'bpjs_kes_number', 'bpjs_tk_number', 'is_bpjs_kes_active', 'is_bpjs_tk_active'] },
    { id: 'salary', label: 'Gaji & Bank', fields: ['basic_salary', 'bank_name', 'bank_account_number', 'bank_account_holder'] },
];

const EMPTY = {
    branch_id: '',
    department_id: '',
    position_id: '',
    manager_id: '',
    employee_code: '',
    full_name: '',
    photo: null,
    email: '',
    phone: '',
    employment_status: 'permanent',
    join_date: '',
    nik_ktp: '',
    gender: '',
    birth_date: '',
    marital_status: '',
    address: '',
    npwp: '',
    ptkp_status: 'TK/0',
    bpjs_kes_number: '',
    bpjs_tk_number: '',
    is_bpjs_kes_active: true,
    is_bpjs_tk_active: true,
    basic_salary: '',
    bank_name: '',
    bank_account_number: '',
    bank_account_holder: '',
};

const rupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
const toDateInput = (v) => (v ? String(v).slice(0, 10) : '');
const mask = (v, visible = 4) => (v ? `${'•'.repeat(Math.max(0, String(v).length - visible))}${String(v).slice(-visible)}` : '-');

const inputCls = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F]';

function Field({ label, error, children, className = '' }) {
    return (
        <div className={className}>
            <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
            {children}
            {error && <p className="mt-1 text-[11px] text-rose-600">{error}</p>}
        </div>
    );
}

export default function EmployeeDatabase({ employees = { data: [], links: [], total: 0 }, currentBranchId = null, filters = {}, branches = [], departments = [], positions = [], managers = [], roles = [], ptkpOptions = [] }) {
    const { flash = {}, errors: pageErrors = {}, workspaces = [], currentCompanyId = null } = usePage().props;
    const rows = employees.data || [];
    const [showModal, setShowModal] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [detailEmp, setDetailEmp] = useState(null);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [selectedMap, setSelectedMap] = useState({});
    const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
    const [assignTargets, setAssignTargets] = useState([]);
    const [accountEmp, setAccountEmp] = useState(null);
    const [deleteEmp, setDeleteEmp] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [activeTab, setActiveTab] = useState('job');
    const [search, setSearch] = useState(filters.search || '');
    const [deptFilter, setDeptFilter] = useState(filters.department_id || '');

    const { data, setData, post, put, processing, reset, errors, clearErrors } = useForm({
        ...EMPTY,
        branch_id: currentBranchId ? String(currentBranchId) : (branches[0]?.id || ''),
    });
    const importForm = useForm({ file: null });
    const accountForm = useForm({ email: '', password: '', role: 'employee' });
    const bulkAssignForm = useForm({
        employee_ids: [],
        assignments: [], // [{ company_id, branch_ids: [] }]
        revoke_unchecked: false,
    });

    // Lompat ke tab yang punya error validasi
    useEffect(() => {
        const keys = Object.keys(errors);
        if (!keys.length) return;
        const tab = TABS.find((t) => t.fields.some((f) => keys.includes(f)));
        if (tab) setActiveTab(tab.id);
    }, [errors]);

    const nextCode = (deptId) => {
        const dept = departments.find((d) => String(d.id) === String(deptId));
        const prefix = dept?.code ? `${dept.code.toUpperCase()}-` : 'EMP-';
        const used = rows
            .map((e) => e.employee_code)
            .filter((c) => c?.toUpperCase().startsWith(prefix))
            .map((c) => parseInt(c.slice(prefix.length), 10))
            .filter((n) => !Number.isNaN(n));
        const next = (used.length ? Math.max(...used) : 0) + 1;
        return `${prefix}${String(next).padStart(3, '0')}`;
    };

    const handleDepartmentChange = (deptId) => {
        setData((prev) => ({
            ...prev,
            department_id: deptId,
            employee_code: editingId ? prev.employee_code : nextCode(deptId),
        }));
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        clearErrors();
    };

    const startCreate = () => {
        setEditingId(null);
        reset();
        clearErrors();
        setData({ ...EMPTY, branch_id: currentBranchId ? String(currentBranchId) : (branches[0]?.id || ''), employee_code: nextCode('') });
        setActiveTab('job');
        setShowModal(true);
    };

    const startEdit = (emp) => {
        setEditingId(emp.id);
        clearErrors();
        setData({
            ...EMPTY,
            ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, emp[k] ?? EMPTY[k]])),
            department_id: emp.department_id || '',
            position_id: emp.position_id || '',
            manager_id: emp.manager_id || '',
            join_date: toDateInput(emp.join_date),
            birth_date: toDateInput(emp.birth_date),
            basic_salary: emp.basic_salary ?? '',
        });
        setActiveTab('job');
        setShowModal(true);
    };

    const submit = (e) => {
        e.preventDefault();
        const opts = { forceFormData: true, preserveScroll: true, onSuccess: () => closeModal() };
        if (editingId) {
            router.post(`/portal/hr/employees/${editingId}`, { ...data, _method: 'put' }, opts);
        } else {
            post('/portal/hr/employees', opts);
        }
    };

    const submitImport = (e) => {
        e.preventDefault();
        importForm.post('/portal/hr/employees/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                importForm.reset();
                setShowImport(false);
            },
        });
    };

    const destroy = (emp) => {
        setDeleteEmp(emp);
    };

    const confirmDestroy = (password) => {
        setDeleting(true);
        router.delete(`/portal/hr/employees/${deleteEmp.id}`, {
            data: { password },
            preserveScroll: true,
            onFinish: () => setDeleting(false),
            onSuccess: () => setDeleteEmp(null),
        });
    };

    const selectedList = Object.values(selectedMap);
    const allPageSelected = rows.length > 0 && rows.every((r) => !!selectedMap[r.id]);

    const toggleSelectAllPage = () => {
        if (allPageSelected) {
            setSelectedMap((prev) => {
                const next = { ...prev };
                rows.forEach((r) => { delete next[r.id]; });
                return next;
            });
        } else {
            setSelectedMap((prev) => {
                const next = { ...prev };
                rows.forEach((r) => {
                    next[r.id] = {
                        id: r.id,
                        full_name: r.full_name,
                        employee_code: r.employee_code,
                        branch_id: r.branch_id,
                        workspace_assignments: r.workspace_assignments,
                    };
                });
                return next;
            });
        }
    };

    const toggleSelectRow = (emp) => {
        setSelectedMap((prev) => {
            const next = { ...prev };
            if (next[emp.id]) {
                delete next[emp.id];
            } else {
                next[emp.id] = {
                    id: emp.id,
                    full_name: emp.full_name,
                    employee_code: emp.employee_code,
                    branch_id: emp.branch_id,
                    workspace_assignments: emp.workspace_assignments,
                };
            }
            return next;
        });
    };

    const availableWorkspaces = workspaces.length > 0
        ? workspaces
        : [{ id: currentCompanyId || 1, name: 'Workspace Saat Ini', branches }];

    const getBranchesForWorkspace = (compId) => {
        const found = availableWorkspaces.find((w) => Number(w.id) === Number(compId));
        if (found?.branches?.length) return found.branches;
        return Number(compId) === Number(currentCompanyId) ? branches : [];
    };

    const openAssignModal = (empList) => {
        const targets = empList.filter(Boolean);
        if (!targets.length) return;
        setAssignTargets(targets);

        let initialAssignments = [];
        if (targets.length === 1 && targets[0].workspace_assignments) {
            const mapObj = targets[0].workspace_assignments;
            initialAssignments = availableWorkspaces
                .filter((w) => Array.isArray(mapObj[String(w.id)]) && mapObj[String(w.id)].length > 0)
                .map((w) => ({
                    company_id: Number(w.id),
                    branch_ids: mapObj[String(w.id)].map(Number),
                }));
        }

        if (initialAssignments.length === 0) {
            const initCompId = Number(currentCompanyId || availableWorkspaces[0]?.id || 1);
            const initBranches = getBranchesForWorkspace(initCompId);
            const defBranch = targets.length === 1
                ? Number(targets[0].branch_id || initBranches[0]?.id || 0)
                : Number(initBranches[0]?.id || 0);

            initialAssignments = defBranch
                ? [{ company_id: initCompId, branch_ids: [defBranch] }]
                : [];
        }

        bulkAssignForm.setData({
            employee_ids: targets.map((t) => t.id),
            assignments: initialAssignments,
            revoke_unchecked: targets.length === 1,
        });
        bulkAssignForm.clearErrors();
        setBulkAssignOpen(true);
    };

    const isWorkspaceChecked = (compId) =>
        (bulkAssignForm.data.assignments || []).some((a) => Number(a.company_id) === Number(compId));

    const getCheckedBranches = (compId) => {
        const found = (bulkAssignForm.data.assignments || []).find((a) => Number(a.company_id) === Number(compId));
        return found ? found.branch_ids : [];
    };

    const toggleWorkspaceCheckbox = (compId) => {
        const cid = Number(compId);
        const current = bulkAssignForm.data.assignments || [];
        const exists = current.some((a) => Number(a.company_id) === cid);

        if (exists) {
            bulkAssignForm.setData('assignments', current.filter((a) => Number(a.company_id) !== cid));
        } else {
            const wsBranches = getBranchesForWorkspace(cid);
            const firstBranchId = wsBranches[0]?.id ? [Number(wsBranches[0].id)] : [];
            bulkAssignForm.setData('assignments', [
                ...current,
                { company_id: cid, branch_ids: firstBranchId },
            ]);
        }
    };

    const toggleWorkspaceBranch = (compId, branchId) => {
        const cid = Number(compId);
        const bid = Number(branchId);
        const current = bulkAssignForm.data.assignments || [];
        const existingWs = current.find((a) => Number(a.company_id) === cid);

        if (!existingWs) {
            bulkAssignForm.setData('assignments', [
                ...current,
                { company_id: cid, branch_ids: [bid] },
            ]);
            return;
        }

        const nextBranchIds = existingWs.branch_ids.includes(bid)
            ? existingWs.branch_ids.filter((x) => x !== bid)
            : [...existingWs.branch_ids, bid];

        if (nextBranchIds.length === 0) {
            // Unchecking the last branch unchecks that workspace cleanly
            bulkAssignForm.setData('assignments', current.filter((a) => Number(a.company_id) !== cid));
        } else {
            bulkAssignForm.setData(
                'assignments',
                current.map((a) => (Number(a.company_id) === cid ? { ...a, branch_ids: nextBranchIds } : a))
            );
        }
    };

    const selectAllBranchesInWorkspace = (compId) => {
        const cid = Number(compId);
        const allIds = getBranchesForWorkspace(cid).map((b) => Number(b.id));
        if (!allIds.length) return;
        const current = bulkAssignForm.data.assignments || [];
        const exists = current.some((a) => Number(a.company_id) === cid);
        bulkAssignForm.setData(
            'assignments',
            exists
                ? current.map((a) => (Number(a.company_id) === cid ? { ...a, branch_ids: allIds } : a))
                : [...current, { company_id: cid, branch_ids: allIds }]
        );
    };

    const submitBulkAssign = (e) => {
        e.preventDefault();
        bulkAssignForm.post('/portal/hr/employees/bulk-assign', {
            preserveScroll: true,
            onSuccess: () => {
                setBulkAssignOpen(false);
                setAssignTargets([]);
                setSelectedMap({});
            },
        });
    };

    const openAccountModal = (emp) => {
        setAccountEmp(emp);
        accountForm.setData({
            email: emp.account_email || emp.email || '',
            password: '',
            role: emp.account_role || 'employee',
        });
        accountForm.clearErrors();
    };

    const submitAccount = (e) => {
        e.preventDefault();
        accountForm.post(`/portal/hr/employees/${accountEmp.id}/account`, {
            preserveScroll: true,
            onSuccess: () => {
                setAccountEmp(null);
                accountForm.reset();
            },
        });
    };

    const applyFilters = (nextSearch, nextDept) => {
        router.get('/portal/hr/employees', { search: nextSearch, department_id: nextDept }, { preserveState: true, replace: true });
    };

    const statusBadge = (status) => {
        const map = {
            permanent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            contract: 'bg-blue-50 text-blue-700 border-blue-200',
            probation: 'bg-amber-50 text-amber-700 border-amber-200',
            internship: 'bg-purple-50 text-purple-700 border-purple-200',
            freelance: 'bg-cyan-50 text-cyan-700 border-cyan-200',
            resigned: 'bg-slate-100 text-slate-600 border-slate-200',
        };
        return map[status] || 'bg-slate-100 text-slate-600 border-slate-200';
    };

    const tabHasError = (tab) => tab.fields.some((f) => errors[f]);

    return (
        <PortalLayout portal="hr" title="Employee Database" subtitle="Kelola data induk karyawan perusahaan">
            {/* Flash */}
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {flash.import_errors?.length > 0 && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-0.5 max-h-40 overflow-y-auto">
                    <div className="font-semibold mb-1">Beberapa baris dilewati:</div>
                    {flash.import_errors.map((err, i) => <div key={i}>{err}</div>)}
                </div>
            )}

            <ConfirmModal
                open={!!deleteEmp}
                title="Hapus Karyawan"
                description={
                    <>
                        Data karyawan <strong>{deleteEmp?.full_name}</strong> ({deleteEmp?.employee_code}) akan dipindahkan ke <strong>Sampah (Trash)</strong>. Masukkan kata sandi akun Anda untuk melanjutkan:
                    </>
                }
                confirmLabel="Hapus Karyawan"
                requirePassword
                processing={deleting}
                error={pageErrors.delete_password || pageErrors.password}
                onClose={() => setDeleteEmp(null)}
                onConfirm={confirmDestroy}
            />

            {/* Modal Tambah / Edit */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                {editingId ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}
                            </h3>
                            <button type="button" onClick={closeModal} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                        </div>

                        <div className="px-6 pt-3 border-b border-slate-200 flex gap-1 overflow-x-auto">
                            {TABS.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setActiveTab(t.id)}
                                    className={`relative px-3 py-2 text-xs font-medium border-b-2 -mb-px whitespace-nowrap ${
                                        activeTab === t.id ? 'border-[#0E3A8F] text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'
                                    }`}
                                >
                                    {t.label}
                                    {tabHasError(t) && <span className="absolute top-1.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-rose-500" />}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={submit} className="flex-1 overflow-y-auto">
                            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {activeTab === 'job' && (
                                    <>
                                        <Field label="Departemen" error={errors.department_id}>
                                            <select value={data.department_id} onChange={(e) => handleDepartmentChange(e.target.value)} className={inputCls}>
                                                <option value="">Pilih Departemen</option>
                                                {departments.map((d) => (
                                                    <option key={d.id} value={d.id}>{d.name} ({d.code || 'NO-CODE'})</option>
                                                ))}
                                            </select>
                                        </Field>
                                        <Field label="NIK / Kode Karyawan *" error={errors.employee_code}>
                                            <input type="text" value={data.employee_code} onChange={(e) => setData('employee_code', e.target.value.toUpperCase())} className={`${inputCls} font-mono`} />
                                        </Field>
                                        <Field label="Jabatan / Posisi (Opsional)" error={errors.position_id}>
                                            <select value={data.position_id} onChange={(e) => setData('position_id', e.target.value)} className={inputCls}>
                                                <option value="">— Belum Ditentukan —</option>
                                                {positions.map((p) => (
                                                    <option key={p.id} value={p.id}>
                                                        {p.title}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                        <Field label="Atasan Langsung / Manager (Opsional)" error={errors.manager_id}>
                                            <select value={data.manager_id} onChange={(e) => setData('manager_id', e.target.value)} className={inputCls}>
                                                <option value="">— Otomatis sesuai Cabang/Role —</option>
                                                {managers
                                                    .filter((m) => Number(m.id) !== Number(editingId))
                                                    .map((m) => (
                                                        <option key={m.id} value={m.id}>
                                                            {m.full_name} ({m.employee_code})
                                                        </option>
                                                    ))}
                                            </select>
                                        </Field>
                                        <Field label="Nama Lengkap *" error={errors.full_name} className="sm:col-span-2">
                                            <input type="text" value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} className={inputCls} />
                                        </Field>
                                        <Field label="Foto Karyawan (Opsional)" error={errors.photo} className="sm:col-span-2">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setData('photo', e.target.files[0] || null)}
                                                className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold"
                                            />
                                        </Field>
                                        <Field label="Cabang *" error={errors.branch_id}>
                                            <select value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)} className={inputCls}>
                                                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                            </select>
                                        </Field>
                                        <Field label="Status Kepegawaian *" error={errors.employment_status}>
                                            <select value={data.employment_status} onChange={(e) => setData('employment_status', e.target.value)} className={inputCls}>
                                                <option value="permanent">Permanent (PKWTT)</option>
                                                <option value="contract">Contract (PKWT)</option>
                                                <option value="probation">Probation</option>
                                                <option value="internship">Internship</option>
                                                <option value="freelance">Freelance</option>
                                                <option value="resigned">Resigned</option>
                                            </select>
                                        </Field>
                                        <Field label="Tanggal Bergabung" error={errors.join_date}>
                                            <input type="date" value={data.join_date} onChange={(e) => setData('join_date', e.target.value)} className={inputCls} />
                                        </Field>
                                        <Field label="No. HP" error={errors.phone}>
                                            <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} placeholder="0812..." className={inputCls} />
                                        </Field>
                                        <Field label="Email" error={errors.email} className="sm:col-span-2">
                                            <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="nama@perusahaan.co.id" className={inputCls} />
                                        </Field>
                                    </>
                                )}

                                {activeTab === 'identity' && (
                                    <>
                                        <Field label="NIK KTP (16 digit)" error={errors.nik_ktp} className="sm:col-span-2">
                                            <input type="text" inputMode="numeric" maxLength={16} value={data.nik_ktp} onChange={(e) => setData('nik_ktp', e.target.value.replace(/\D/g, ''))} className={`${inputCls} font-mono`} />
                                        </Field>
                                        <Field label="Jenis Kelamin" error={errors.gender}>
                                            <select value={data.gender} onChange={(e) => setData('gender', e.target.value)} className={inputCls}>
                                                <option value="">-</option>
                                                <option value="male">Laki-laki</option>
                                                <option value="female">Perempuan</option>
                                            </select>
                                        </Field>
                                        <Field label="Tanggal Lahir" error={errors.birth_date}>
                                            <input type="date" value={data.birth_date} onChange={(e) => setData('birth_date', e.target.value)} className={inputCls} />
                                        </Field>
                                        <Field label="Status Pernikahan" error={errors.marital_status} className="sm:col-span-2">
                                            <select value={data.marital_status} onChange={(e) => setData('marital_status', e.target.value)} className={inputCls}>
                                                <option value="">-</option>
                                                <option value="single">Belum Menikah</option>
                                                <option value="married">Menikah</option>
                                                <option value="divorced">Cerai Hidup</option>
                                                <option value="widowed">Cerai Mati</option>
                                            </select>
                                        </Field>
                                        <Field label="Alamat Domisili" error={errors.address} className="sm:col-span-2">
                                            <textarea rows={3} value={data.address} onChange={(e) => setData('address', e.target.value)} className={inputCls} />
                                        </Field>
                                    </>
                                )}

                                {activeTab === 'tax' && (
                                    <>
                                        <Field label="NPWP" error={errors.npwp}>
                                            <input type="text" value={data.npwp} onChange={(e) => setData('npwp', e.target.value)} placeholder="12.345.678.9-012.000" className={`${inputCls} font-mono`} />
                                        </Field>
                                        <Field label="Status PTKP *" error={errors.ptkp_status}>
                                            <select value={data.ptkp_status} onChange={(e) => setData('ptkp_status', e.target.value)} className={inputCls}>
                                                {ptkpOptions.map((p) => <option key={p} value={p}>{p}</option>)}
                                            </select>
                                            <p className="mt-1 text-[11px] text-slate-400">Menentukan kategori TER PPh 21 (A/B/C).</p>
                                        </Field>
                                        <Field label="No. BPJS Kesehatan" error={errors.bpjs_kes_number}>
                                            <input type="text" value={data.bpjs_kes_number} onChange={(e) => setData('bpjs_kes_number', e.target.value)} className={`${inputCls} font-mono`} />
                                        </Field>
                                        <Field label="No. BPJS Ketenagakerjaan" error={errors.bpjs_tk_number}>
                                            <input type="text" value={data.bpjs_tk_number} onChange={(e) => setData('bpjs_tk_number', e.target.value)} className={`${inputCls} font-mono`} />
                                        </Field>
                                        <label className="flex items-center gap-2 text-sm text-slate-700">
                                            <input type="checkbox" checked={!!data.is_bpjs_kes_active} onChange={(e) => setData('is_bpjs_kes_active', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                                            Ikut BPJS Kesehatan
                                        </label>
                                        <label className="flex items-center gap-2 text-sm text-slate-700">
                                            <input type="checkbox" checked={!!data.is_bpjs_tk_active} onChange={(e) => setData('is_bpjs_tk_active', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                                            Ikut BPJS Ketenagakerjaan
                                        </label>
                                    </>
                                )}

                                {activeTab === 'salary' && (
                                    <>
                                        <Field label="Gaji Pokok (Rp) *" error={errors.basic_salary} className="sm:col-span-2">
                                            <input type="number" min="0" step="1000" value={data.basic_salary} onChange={(e) => setData('basic_salary', e.target.value)} placeholder="8000000" className={`${inputCls} font-mono`} />
                                            <p className="mt-1 text-[11px] text-slate-400">Dipakai sebagai dasar perhitungan BPJS & PPh 21 saat proses payroll.</p>
                                        </Field>
                                        <Field label="Nama Bank" error={errors.bank_name}>
                                            <input type="text" list="kopra-bank-suggestions" value={data.bank_name} onChange={(e) => setData('bank_name', e.target.value)} placeholder="Bank Mandiri / BCA / BRI / BNI" className={inputCls} />
                                            <datalist id="kopra-bank-suggestions">
                                                <option value="Bank Mandiri" />
                                                <option value="BRI" />
                                                <option value="BCA" />
                                                <option value="BNI" />
                                                <option value="BSI" />
                                                <option value="CIMB Niaga" />
                                                <option value="BTN" />
                                                <option value="Bank Permata" />
                                                <option value="Bank Danamon" />
                                                <option value="Bank Mega" />
                                                <option value="OCBC NISP" />
                                                <option value="Maybank Indonesia" />
                                                <option value="Panin Bank" />
                                                <option value="Bank Jago" />
                                                <option value="SeaBank" />
                                                <option value="BTPN" />
                                                <option value="Bank Muamalat" />
                                                <option value="BJB" />
                                                <option value="Bank Sumut" />
                                                <option value="Bank Jatim" />
                                                <option value="Bank Jateng" />
                                                <option value="Bank DKI" />
                                            </datalist>
                                        </Field>
                                        <Field label="No. Rekening" error={errors.bank_account_number}>
                                            <input type="text" value={data.bank_account_number} onChange={(e) => setData('bank_account_number', e.target.value)} className={`${inputCls} font-mono`} />
                                        </Field>
                                        <Field label="Nama Pemilik Rekening" error={errors.bank_account_holder} className="sm:col-span-2">
                                            <input type="text" value={data.bank_account_holder} onChange={(e) => setData('bank_account_holder', e.target.value)} className={inputCls} />
                                        </Field>
                                        <p className="sm:col-span-2 text-[11px] text-slate-400">
                                            NIK KTP, NPWP, No. BPJS, dan rekening disimpan terenkripsi (AES-256) di database.
                                        </p>
                                    </>
                                )}
                            </div>

                            <div className="px-6 py-4 border-t border-slate-200 flex justify-between items-center gap-2 sticky bottom-0 bg-white">
                                <span className="text-[11px] text-slate-400">* wajib diisi</span>
                                <div className="flex gap-2">
                                    <button type="button" onClick={closeModal} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                    <button type="submit" disabled={processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73] disabled:opacity-50">
                                        {processing ? 'Menyimpan...' : editingId ? 'Update' : 'Simpan'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Import */}
            {showImport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Import Karyawan (Excel / CSV)</h3>
                            <button type="button" onClick={() => setShowImport(false)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                        </div>
                        <form onSubmit={submitImport} className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium text-slate-700">1. Download template</span>
                                    <a href="/portal/hr/employees/template" className="text-emerald-600 font-semibold hover:underline">template_karyawan.csv</a>
                                </div>
                                <div>2. Isi di Excel, lalu <em>Save As → CSV</em>.</div>
                                <div>3. <code>department_code</code> &amp; <code>branch_code</code> diisi sesuai kode yang sudah dibuat. NIK karyawan yang sudah ada akan di-update.</div>
                            </div>
                            <div>
                                <input
                                    type="file"
                                    accept=".csv,.txt"
                                    onChange={(e) => importForm.setData('file', e.target.files[0])}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold"
                                />
                                {importForm.errors.file && <p className="mt-1 text-[11px] text-rose-600">{importForm.errors.file}</p>}
                            </div>
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setShowImport(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={importForm.processing || !importForm.data.file} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73] disabled:opacity-50">
                                    {importForm.processing ? 'Mengimpor...' : 'Import Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Detail Karyawan */}
            {detailEmp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {detailEmp.photo_url ? (
                                    <img src={detailEmp.photo_url} alt={detailEmp.full_name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 font-bold text-sm flex items-center justify-center">
                                        {detailEmp.full_name?.slice(0, 2).toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-base font-semibold text-slate-900">{detailEmp.full_name}</h3>
                                    <p className="text-xs text-slate-500 font-mono">{detailEmp.employee_code} &bull; {detailEmp.department?.name || 'Tanpa Departemen'}</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setDetailEmp(null)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 sm:col-span-2">
                                <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">Penugasan Perusahaan &amp; Cabang</div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {(detailEmp.placement_info?.placements || []).map((pl) => (
                                        <div key={pl.company_id} className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2">
                                            <div>
                                                <div className="font-semibold text-slate-900">{pl.company_name}</div>
                                                <div className="text-[11px] text-slate-500">{(pl.branches || []).join(', ') || detailEmp.branch?.name || '-'}</div>
                                            </div>
                                            {pl.role && (
                                                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px]">
                                                    {pl.role}
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                                <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">Pekerjaan</div>
                                <div className="flex justify-between"><span className="text-slate-500">Jabatan</span><span className="font-medium">{detailEmp.position_title || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Atasan / Manager</span><span className="font-medium">{detailEmp.manager ? `${detailEmp.manager.full_name} (${detailEmp.manager.employee_code})` : 'Otomatis'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Cabang</span><span className="font-medium">{detailEmp.branch?.name || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-medium capitalize">{detailEmp.employment_status}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Tgl Bergabung</span><span className="font-medium">{toDateInput(detailEmp.join_date) || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="font-medium">{detailEmp.email || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">No. HP</span><span className="font-medium">{detailEmp.phone || '-'}</span></div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                                <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">Identitas</div>
                                <div className="flex justify-between"><span className="text-slate-500">NIK KTP</span><span className="font-mono font-medium">{detailEmp.nik_ktp || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Gender</span><span className="font-medium capitalize">{detailEmp.gender || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Tgl Lahir</span><span className="font-medium">{toDateInput(detailEmp.birth_date) || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Pernikahan</span><span className="font-medium capitalize">{detailEmp.marital_status || '-'}</span></div>
                                <div><span className="text-slate-500 block">Alamat</span><span className="font-medium">{detailEmp.address || '-'}</span></div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                                <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">Pajak &amp; BPJS</div>
                                <div className="flex justify-between"><span className="text-slate-500">NPWP</span><span className="font-mono font-medium">{detailEmp.npwp || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">PTKP</span><span className="font-mono font-medium">{detailEmp.ptkp_status}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">BPJS Kes</span><span className="font-mono font-medium">{detailEmp.bpjs_kes_number || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">BPJS TK</span><span className="font-mono font-medium">{detailEmp.bpjs_tk_number || '-'}</span></div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                                <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">Gaji &amp; Bank</div>
                                <div className="flex justify-between"><span className="text-slate-500">Gaji Pokok</span><span className="font-mono font-semibold text-emerald-700">{rupiah(detailEmp.basic_salary)}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Bank</span><span className="font-medium">{detailEmp.bank_name || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">No. Rekening</span><span className="font-mono font-medium">{detailEmp.bank_account_number || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Atas Nama</span><span className="font-medium">{detailEmp.bank_account_holder || '-'}</span></div>
                            </div>
                        </div>
                        <div className="px-6 py-3 border-t border-slate-200 flex justify-end gap-2">
                            <button type="button" onClick={() => { const e = detailEmp; setDetailEmp(null); startEdit(e); }} className="px-4 py-1.5 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73]">
                                Edit Data
                            </button>
                            <button type="button" onClick={() => setDetailEmp(null)} className="px-4 py-1.5 border border-slate-300 rounded-lg text-xs">
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Multi-Workspace & Multi-Cabang */}
            {bulkAssignOpen && (
                <div onClick={() => setBulkAssignOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">
                                    Assign Multi-Workspace &amp; Cabang ({assignTargets.length} Karyawan)
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Centang 1 atau lebih perusahaan beserta cabang yang menjadi tanggung jawabnya
                                </p>
                            </div>
                            <button type="button" onClick={() => setBulkAssignOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                        </div>

                        <form onSubmit={submitBulkAssign} className="p-6 space-y-4 overflow-y-auto">
                            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                                {assignTargets.slice(0, 8).map((t) => (
                                    <span key={t.id} className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                                        {t.full_name} <span className="text-slate-400 font-mono">({t.employee_code})</span>
                                    </span>
                                ))}
                                {assignTargets.length > 8 && (
                                    <span className="px-2 py-0.5 rounded-md bg-slate-200 text-[11px] font-semibold text-slate-700">
                                        +{assignTargets.length - 8} lainnya
                                    </span>
                                )}
                            </div>

                            {(bulkAssignForm.errors.assignments || bulkAssignForm.errors.employee_ids || pageErrors.employee_code) && (
                                <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                                    {bulkAssignForm.errors.assignments || bulkAssignForm.errors.employee_ids || pageErrors.employee_code}
                                </div>
                            )}

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs font-semibold text-slate-700">
                                        Daftar Perusahaan &amp; Cabang ({(bulkAssignForm.data.assignments || []).length} perusahaan dipilih)
                                    </label>
                                </div>

                                <div className="space-y-3 max-h-72 overflow-y-auto pr-0.5">
                                    {availableWorkspaces.map((ws) => {
                                        const wsChecked = isWorkspaceChecked(ws.id);
                                        const wsBranches = getBranchesForWorkspace(ws.id);
                                        const checkedBranchIds = getCheckedBranches(ws.id);

                                        return (
                                            <div
                                                key={ws.id}
                                                className={`rounded-xl border transition overflow-hidden ${
                                                    wsChecked ? 'border-slate-900 bg-white' : 'border-slate-200 bg-slate-50/60'
                                                }`}
                                            >
                                                {/* Workspace Header Checkbox */}
                                                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b border-slate-100">
                                                    <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-900">
                                                        <input
                                                            type="checkbox"
                                                            checked={wsChecked}
                                                            onChange={() => toggleWorkspaceCheckbox(ws.id)}
                                                            className="h-4 w-4 rounded border-slate-300 accent-[#0B0F17]"
                                                        />
                                                        <span>{ws.name}</span>
                                                        {Number(ws.id) === Number(currentCompanyId) && (
                                                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium">
                                                                Saat Ini
                                                            </span>
                                                        )}
                                                    </label>

                                                    <div className="flex items-center gap-2 text-[11px]">
                                                        <span className="text-slate-400 font-mono">
                                                            {checkedBranchIds.length}/{wsBranches.length} cabang
                                                        </span>
                                                        {wsBranches.length > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => selectAllBranchesInWorkspace(ws.id)}
                                                                className="text-slate-700 font-semibold hover:underline"
                                                            >
                                                                Semua Cabang
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Nested Branch Checkboxes */}
                                                <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-50/40">
                                                    {wsBranches.length === 0 && (
                                                        <div className="col-span-2 text-[11px] text-slate-400 py-1 px-2">
                                                            Belum ada cabang pada workspace ini.
                                                        </div>
                                                    )}
                                                    {wsBranches.map((b) => {
                                                        const bChecked = checkedBranchIds.includes(Number(b.id));
                                                        const isPrimary = bChecked && Number(checkedBranchIds[0]) === Number(b.id);
                                                        return (
                                                            <label
                                                                key={b.id}
                                                                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border cursor-pointer text-xs transition ${
                                                                    bChecked
                                                                        ? 'bg-white border-slate-800 font-medium text-slate-900 shadow-2xs'
                                                                        : 'bg-white/70 border-slate-200 text-slate-500 hover:border-slate-300'
                                                                }`}
                                                            >
                                                                <div className="flex items-center gap-2 truncate">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={bChecked}
                                                                        onChange={() => toggleWorkspaceBranch(ws.id, b.id)}
                                                                        className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0B0F17] shrink-0"
                                                                    />
                                                                    <span className="truncate">{b.name}</span>
                                                                </div>
                                                                {isPrimary && (
                                                                    <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold shrink-0">
                                                                        Utama
                                                                    </span>
                                                                )}
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <p className="mt-1.5 text-[11px] text-slate-400">
                                    Akun Manager, Finance, atau staf yang dipilih hanya dapat melihat perusahaan &amp; cabang yang dicentang di atas.
                                </p>
                            </div>

                            {availableWorkspaces.length > 1 && (
                                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer text-xs">
                                    <input
                                        type="checkbox"
                                        checked={!!bulkAssignForm.data.revoke_unchecked}
                                        onChange={(e) => bulkAssignForm.setData('revoke_unchecked', e.target.checked)}
                                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0B0F17]"
                                    />
                                    <div>
                                        <div className="font-semibold text-slate-800">Sinkronkan Penuh (Cabut perusahaan yang tidak dicentang)</div>
                                        <div className="text-slate-500 text-[11px] mt-0.5">
                                            Jika dicentang, akses karyawan pada perusahaan lain yang tidak dipilih di atas akan otomatis dicabut/dimutasi.
                                        </div>
                                    </div>
                                </label>
                            )}

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setBulkAssignOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={bulkAssignForm.processing || !(bulkAssignForm.data.assignments || []).length}
                                    className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                >
                                    {bulkAssignForm.processing ? 'Menyimpan...' : `Terapkan ke ${assignTargets.length} Karyawan`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Akun Login Mobile / Portal */}
            {accountEmp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                {accountEmp.user_id ? 'Reset Akun Login' : 'Buat Akun Login'} — {accountEmp.full_name}
                            </h3>
                            <button type="button" onClick={() => setAccountEmp(null)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                        </div>
                        <form onSubmit={submitAccount} className="p-6 space-y-4">
                            {(accountForm.errors.email || accountForm.errors.password || accountForm.errors.role) && (
                                <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                                    {accountForm.errors.email || accountForm.errors.password || accountForm.errors.role}
                                </div>
                            )}
                            <Field label="Email Login *">
                                <input
                                    type="email"
                                    required
                                    value={accountForm.data.email}
                                    onChange={(e) => accountForm.setData('email', e.target.value)}
                                    placeholder="karyawan@perusahaan.co.id"
                                    className={inputCls}
                                />
                            </Field>
                            <Field label={accountEmp.user_id ? 'Password Baru (Opsional)' : 'Password *'}>
                                <input
                                    type="password"
                                    required={!accountEmp.user_id}
                                    minLength={6}
                                    value={accountForm.data.password}
                                    onChange={(e) => accountForm.setData('password', e.target.value)}
                                    placeholder={accountEmp.user_id ? 'Kosongkan jika hanya ubah role / email' : 'Minimal 6 karakter'}
                                    className={inputCls}
                                />
                            </Field>
                            <Field label="Role Akses *">
                                <select
                                    value={accountForm.data.role}
                                    onChange={(e) => accountForm.setData('role', e.target.value)}
                                    className={inputCls}
                                >
                                    {(roles.length ? roles : ['employee', 'manager', 'finance', 'hr_admin']).map((r) => (
                                        <option key={r} value={r}>{r}</option>
                                    ))}
                                </select>
                            </Field>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setAccountEmp(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Batal</button>
                                <button type="submit" disabled={accountForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                                    {accountForm.processing ? 'Menyimpan...' : 'Simpan Akun'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabel */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-semibold text-slate-800">Daftar Karyawan ({employees.total ?? rows.length})</span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters(e.target.value, deptFilter);
                            }}
                            placeholder="Cari nama / NIK..."
                            className="border border-slate-200 rounded-xl px-3 py-2 text-xs w-52 focus:outline-none focus:border-[#0E3A8F]"
                        />
                        <select
                            value={deptFilter}
                            onChange={(e) => {
                                setDeptFilter(e.target.value);
                                applyFilters(search, e.target.value);
                            }}
                            className="border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 bg-white focus:outline-none focus:border-[#0E3A8F]"
                        >
                            <option value="">Semua Departemen</option>
                            {departments.map((d) => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <a href="/portal/hr/employees/template" className="px-3.5 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50 transition">
                            Download Template
                        </a>
                        <button onClick={() => setShowImport(true)} className="px-3.5 py-2 bg-[#0A1E46] text-white text-xs font-semibold rounded-xl hover:bg-[#0E3A8F] transition">
                            Import Excel/CSV
                        </button>
                        <button onClick={startCreate} className="px-4 py-2 bg-[#0E3A8F] text-white text-xs font-bold rounded-xl hover:bg-[#0A2D73] transition">
                            + Tambah Karyawan
                        </button>
                    </div>
                </div>
                {selectedList.length > 0 && (
                    <div className="px-4 py-2.5 bg-[#0E3A8F] text-white flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-md bg-white text-slate-900 font-bold text-[11px]">
                                {selectedList.length}
                            </span>
                            <span className="font-medium">karyawan dipilih</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => openAssignModal(selectedList)}
                                className="px-3 py-1.5 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 transition"
                            >
                                Assign Workspace / Pindah Cabang
                            </button>
                            <button
                                type="button"
                                onClick={() => setSelectedMap({})}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition"
                            >
                                Batal Pilih
                            </button>
                        </div>
                    </div>
                )}
                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200">
                            <tr>
                                <th className="pl-4 pr-2 py-3 w-9">
                                    <input
                                        type="checkbox"
                                        checked={allPageSelected}
                                        onChange={toggleSelectAllPage}
                                        aria-label="Pilih semua karyawan di halaman ini"
                                        className="h-4 w-4 rounded border-slate-300 accent-[#0B0F17] cursor-pointer"
                                    />
                                </th>
                                <th className="px-4 py-3">Karyawan</th>
                                <th className="px-4 py-3">Departemen &amp; Cabang</th>
                                <th className="px-4 py-3">PTKP</th>
                                <th className="px-4 py-3 text-right">Gaji Pokok</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada data karyawan.</td></tr>
                            )}
                            {rows.map((emp) => {
                                const isChecked = !!selectedMap[emp.id];
                                return (
                                <tr key={emp.id} className={`transition ${isChecked ? 'bg-slate-100/70' : 'hover:bg-slate-50/70'}`}>
                                    <td className="pl-4 pr-2 py-3 whitespace-nowrap">
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => toggleSelectRow(emp)}
                                            aria-label={`Pilih ${emp.full_name}`}
                                            className="h-4 w-4 rounded border-slate-300 accent-[#0B0F17] cursor-pointer"
                                        />
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            {emp.photo_url ? (
                                                <img src={emp.photo_url} alt={emp.full_name} loading="lazy" decoding="async" className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0" />
                                            ) : (
                                                <div className="w-9 h-9 rounded-full bg-[#EEF3FC] border border-[#DCE5F5] text-[#0E3A8F] text-xs font-bold flex items-center justify-center shrink-0">
                                                    {emp.full_name?.slice(0, 2).toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-semibold text-slate-900 text-sm">{emp.full_name}</div>
                                                <div className="text-[11px] text-slate-500 font-mono">{emp.employee_code} &bull; {emp.email || '-'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-slate-800">
                                            {emp.department?.name || '-'}
                                            {emp.position_title && <span className="text-slate-400 font-normal"> &bull; {emp.position_title}</span>}
                                        </div>
                                        <PlacementBadges info={emp.placement_info} compact />
                                        {emp.manager && (
                                            <div className="mt-0.5 text-[10.5px] text-slate-500">
                                                Atasan: <span className="font-medium text-slate-700">{emp.manager.full_name}</span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 font-mono whitespace-nowrap text-slate-700">{emp.ptkp_status}</td>
                                    <td className="px-4 py-3 text-right font-mono font-medium whitespace-nowrap text-slate-800">{rupiah(emp.basic_salary)}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${statusBadge(emp.employment_status)}`}>
                                            {emp.employment_status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap relative">
                                        <div className="inline-flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => setDetailEmp(emp)}
                                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-semibold transition"
                                            >
                                                Detail
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(emp)}
                                                className="px-2.5 py-1.5 rounded-lg border border-[#DCE5F5] bg-[#F4F7FC] text-[#0E3A8F] hover:bg-[#EEF3FC] font-semibold transition"
                                            >
                                                Edit
                                            </button>
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => setOpenMenuId(openMenuId === emp.id ? null : emp.id)}
                                                    className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-bold transition"
                                                    title="Aksi lainnya"
                                                >
                                                    &#8942;
                                                </button>
                                                {openMenuId === emp.id && (
                                                    <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-xl border border-slate-200 shadow-xl py-1 z-30 text-left">
                                                        <button
                                                            type="button"
                                                            onClick={() => { setOpenMenuId(null); openAssignModal([emp]); }}
                                                            className="w-full px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-[#F4F7FC] hover:text-[#0E3A8F] block text-left"
                                                        >
                                                            Atur Cabang / PT
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => { setOpenMenuId(null); openAccountModal(emp); }}
                                                            className="w-full px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-[#F4F7FC] hover:text-[#0E3A8F] block text-left"
                                                        >
                                                            {emp.user_id ? `Akun (${emp.account_role || 'employee'})` : '+ Buat Akun Login'}
                                                        </button>
                                                        <div className="my-1 border-t border-slate-100" />
                                                        <button
                                                            type="button"
                                                            onClick={() => { setOpenMenuId(null); destroy(emp); }}
                                                            className="w-full px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 block text-left"
                                                        >
                                                            Hapus Karyawan
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {employees.links?.length > 3 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {employees.from}–{employees.to} dari {employees.total} karyawan</span>
                        <div className="flex flex-wrap gap-1">
                            {employees.links.map((link, idx) => (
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
