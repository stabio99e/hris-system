import React, { useEffect, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const TABS = [
    { id: 'job', label: 'Pekerjaan', fields: ['employee_code', 'full_name', 'department_id', 'branch_id', 'employment_status', 'join_date', 'email', 'phone'] },
    { id: 'identity', label: 'Identitas', fields: ['nik_ktp', 'gender', 'birth_date', 'marital_status', 'address'] },
    { id: 'tax', label: 'Pajak & BPJS', fields: ['npwp', 'ptkp_status', 'bpjs_kes_number', 'bpjs_tk_number', 'is_bpjs_kes_active', 'is_bpjs_tk_active'] },
    { id: 'salary', label: 'Gaji & Bank', fields: ['basic_salary', 'bank_name', 'bank_account_number', 'bank_account_holder'] },
];

const EMPTY = {
    branch_id: '',
    department_id: '',
    employee_code: '',
    full_name: '',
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

const inputCls = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600';

function Field({ label, error, children, className = '' }) {
    return (
        <div className={className}>
            <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
            {children}
            {error && <p className="mt-1 text-[11px] text-rose-600">{error}</p>}
        </div>
    );
}

export default function EmployeeDatabase({ employees = [], branches = [], departments = [], ptkpOptions = [] }) {
    const { flash = {} } = usePage().props;
    const [showModal, setShowModal] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [activeTab, setActiveTab] = useState('job');
    const [search, setSearch] = useState('');

    const { data, setData, post, put, processing, reset, errors, clearErrors } = useForm({
        ...EMPTY,
        branch_id: branches[0]?.id || '',
    });
    const importForm = useForm({ file: null });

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
        const used = employees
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
        setData({ ...EMPTY, branch_id: branches[0]?.id || '', employee_code: nextCode('') });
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
            join_date: toDateInput(emp.join_date),
            birth_date: toDateInput(emp.birth_date),
            basic_salary: emp.basic_salary ?? '',
        });
        setActiveTab('job');
        setShowModal(true);
    };

    const submit = (e) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: () => closeModal() };
        editingId ? put(`/portal/hr/employees/${editingId}`, opts) : post('/portal/hr/employees', opts);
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
        if (confirm(`Hapus karyawan ${emp.full_name}?`)) {
            router.delete(`/portal/hr/employees/${emp.id}`, { preserveScroll: true });
        }
    };

    const filtered = employees.filter((e) =>
        `${e.employee_code} ${e.full_name} ${e.department?.name ?? ''}`.toLowerCase().includes(search.toLowerCase())
    );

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
                                        activeTab === t.id ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'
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
                                        <Field label="Nama Lengkap *" error={errors.full_name} className="sm:col-span-2">
                                            <input type="text" value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} className={inputCls} />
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
                                            <input type="text" value={data.bank_name} onChange={(e) => setData('bank_name', e.target.value)} placeholder="BCA / Mandiri / BRI" className={inputCls} />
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
                                    <button type="submit" disabled={processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50">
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
                                <button type="submit" disabled={importForm.processing || !importForm.data.file} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50">
                                    {importForm.processing ? 'Mengimpor...' : 'Import Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabel */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-slate-700">Daftar Karyawan ({employees.length})</span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama / NIK / departemen..."
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-56 focus:outline-none focus:border-emerald-500"
                        />
                    </div>
                    <div className="flex gap-2">
                        <a href="/portal/hr/employees/template" className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">
                            Download Template
                        </a>
                        <button onClick={() => setShowImport(true)} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg hover:bg-slate-900">
                            Import Excel/CSV
                        </button>
                        <button onClick={startCreate} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700">
                            + Tambah Karyawan
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">NIK</th>
                                <th className="px-4 py-3">Nama</th>
                                <th className="px-4 py-3">Departemen</th>
                                <th className="px-4 py-3">Cabang</th>
                                <th className="px-4 py-3">PTKP</th>
                                <th className="px-4 py-3">KTP</th>
                                <th className="px-4 py-3 text-right">Gaji Pokok</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 && (
                                <tr><td colSpan="9" className="px-4 py-8 text-center text-slate-400">Belum ada data karyawan.</td></tr>
                            )}
                            {filtered.map((emp) => (
                                <tr key={emp.id} className="hover:bg-slate-50/60">
                                    <td className="px-4 py-3 font-mono text-xs">{emp.employee_code}</td>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-slate-900">{emp.full_name}</div>
                                        <div className="text-[11px] text-slate-400">{emp.email || '-'}</div>
                                    </td>
                                    <td className="px-4 py-3">{emp.department?.name || '-'}</td>
                                    <td className="px-4 py-3">{emp.branch?.name}</td>
                                    <td className="px-4 py-3 font-mono text-xs">{emp.ptkp_status}</td>
                                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{mask(emp.nik_ktp)}</td>
                                    <td className="px-4 py-3 text-right font-mono text-xs">{rupiah(emp.basic_salary)}</td>
                                    <td className="px-4 py-3 capitalize">{emp.employment_status}</td>
                                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                        <button onClick={() => startEdit(emp)} className="text-xs text-emerald-600 font-medium hover:underline">Edit</button>
                                        <button onClick={() => destroy(emp)} className="text-xs text-rose-600 font-medium hover:underline">Hapus</button>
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
