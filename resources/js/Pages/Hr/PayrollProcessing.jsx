import React, { useEffect, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';
import PlacementBadges from '../../Components/PlacementBadges';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const PAYSLIP_PAGE_SIZE = 8;
const RUNS_PAGE_SIZE = 6;

export default function PayrollProcessing({ runs = [], config = null, employees = [], severances = [], annual1721 = [], selectedYear = new Date().getFullYear() }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [activeTab, setActiveTab] = useState('monthly');
    const [showConfigModal, setShowConfigModal] = useState(false);
    const [detailRun, setDetailRun] = useState(null);
    const [payslipSearch, setPayslipSearch] = useState('');
    const [payslipVisibleCount, setPayslipVisibleCount] = useState(PAYSLIP_PAGE_SIZE);
    const [runsVisibleCount, setRunsVisibleCount] = useState(RUNS_PAGE_SIZE);
    const [financeTarget, setFinanceTarget] = useState(null);
    const [recalcTarget, setRecalcTarget] = useState(null);
    const [recalcProcessing, setRecalcProcessing] = useState(false);
    const [editingPayslip, setEditingPayslip] = useState(null);
    const [savingPayslip, setSavingPayslip] = useState(false);
    const [bonusTargetRun, setBonusTargetRun] = useState(null);
    const [reportMonth, setReportMonth] = useState(new Date().getMonth() + 1);
    const [reportYear, setReportYear] = useState(selectedYear || new Date().getFullYear());

    const bonusForm = useForm({
        mode: 'thr_auto',
        bonus_label: 'THR Keagamaan',
        bonus_amount: '',
        multiplier: '1',
        employee_id: '',
    });

    const severanceForm = useForm({
        employee_id: employees[0]?.id ?? '',
        termination_date: new Date().toISOString().slice(0, 10),
        termination_type: 'efficiency',
        years_of_service: '1',
        monthly_wage: '',
        uph_amount: '0',
        notes: '',
    });

    // Sinkronkan detailRun saat data runs diperbarui setelah Hitung Ulang / Revisi Slip
    useEffect(() => {
        if (!detailRun) return;
        const fresh = runs.find((r) => r.id === detailRun.id);
        if (fresh) {
            setDetailRun(fresh);
        }
    }, [runs]);

    const { data, setData, post, processing } = useForm({
        period_month: new Date().getMonth() + 1,
        period_year: new Date().getFullYear(),
        cutoff_start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10),
        cutoff_end: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().slice(0, 10),
    });

    const configForm = useForm({
        jkk_risk_rate: config?.jkk_risk_rate ?? 0.0024,
        bpjs_kes_max_wage: config?.bpjs_kes_max_wage ?? 12000000,
        bpjs_jp_max_wage: config?.bpjs_jp_max_wage ?? 10042300,
        pph21_method: config?.pph21_method ?? 'ter_gross',
        default_meal_allowance: config?.default_meal_allowance ?? 25000,
        meal_based_on_attendance: config?.meal_based_on_attendance ?? true,
    });

    const openDetailRun = (run) => {
        setDetailRun(run);
        setPayslipSearch('');
        setPayslipVisibleCount(PAYSLIP_PAGE_SIZE);
        setEditingPayslip(null);
    };

    const startEditPayslip = (ps) => {
        setEditingPayslip({
            id: ps.id,
            attendance_days: ps.attendance_days ?? 0,
            basic_salary: Number(ps.basic_salary || 0),
            meal_allowance_amount: Number(ps.meal_allowance_amount || 0),
            overtime_amount: Number(ps.overtime_amount || 0),
            bonus_amount: Number(ps.bonus_amount || 0),
            bonus_label: ps.bonus_label || 'Bonus / THR',
        });
    };

    const saveEditedPayslip = () => {
        if (!detailRun || !editingPayslip) return;
        setSavingPayslip(true);
        router.post(
            `/portal/hr/payroll/${detailRun.id}/payslips/${editingPayslip.id}`,
            {
                attendance_days: editingPayslip.attendance_days,
                basic_salary: editingPayslip.basic_salary,
                meal_allowance_amount: editingPayslip.meal_allowance_amount,
                overtime_amount: editingPayslip.overtime_amount,
                bonus_amount: editingPayslip.bonus_amount,
                bonus_label: editingPayslip.bonus_label,
            },
            {
                preserveScroll: true,
                onFinish: () => setSavingPayslip(false),
                onSuccess: () => setEditingPayslip(null),
            }
        );
    };

    const submitBonus = (e) => {
        e.preventDefault();
        if (!bonusTargetRun) return;
        bonusForm.post(`/portal/hr/payroll/${bonusTargetRun.id}/bonus`, {
            preserveScroll: true,
            onSuccess: () => {
                setBonusTargetRun(null);
                bonusForm.reset('bonus_amount', 'employee_id');
            },
        });
    };

    const submitSeverance = (e) => {
        e.preventDefault();
        severanceForm.post('/portal/hr/payroll/severance', {
            preserveScroll: true,
            onSuccess: () => severanceForm.reset('monthly_wage', 'uph_amount', 'notes'),
        });
    };

    const confirmRecalculate = () => {
        if (!recalcTarget) return;
        setRecalcProcessing(true);
        router.post(
            `/portal/hr/payroll/${recalcTarget.id}/recalculate`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setRecalcProcessing(false),
                onSuccess: () => {
                    setRecalcTarget(null);
                    setEditingPayslip(null);
                },
            }
        );
    };

    const submit = (e) => {
        e.preventDefault();
        post('/portal/hr/payroll/run', { preserveScroll: true });
    };

    const submitConfig = (e) => {
        e.preventDefault();
        configForm.post('/portal/hr/payroll/config', {
            preserveScroll: true,
            onSuccess: () => setShowConfigModal(false),
        });
    };

    const confirmSubmitToFinance = () => {
        router.post(`/portal/hr/payroll/${financeTarget.id}/submit-finance`, {}, {
            preserveScroll: true,
            onSuccess: () => setFinanceTarget(null),
        });
    };

    const allDetailPayslips = detailRun?.payslips || [];
    const filteredPayslips = allDetailPayslips.filter((ps) => {
        if (!payslipSearch.trim()) return true;
        const q = payslipSearch.toLowerCase();
        const emp = ps.employee || {};
        const pInfo = emp.placement_info || {};
        return (
            (emp.full_name || '').toLowerCase().includes(q) ||
            (emp.employee_code || '').toLowerCase().includes(q) ||
            (pInfo.company_name || '').toLowerCase().includes(q) ||
            (pInfo.branch_name || '').toLowerCase().includes(q) ||
            (pInfo.department_name || '').toLowerCase().includes(q) ||
            (pInfo.role_name || '').toLowerCase().includes(q)
        );
    });
    const visiblePayslips = filteredPayslips.slice(0, payslipVisibleCount);
    const visibleRuns = runs.slice(0, runsVisibleCount);

    return (
        <PortalLayout portal="hr" title="Payroll Processing" subtitle="BPJS Kesehatan, BPJS TK (JHT, JKK, JKM, JP), PPh 21 TER & Uang Makan">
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
                open={!!financeTarget}
                title="Kirim Payroll ke Finance"
                description={
                    <>
                        Batch payroll periode <strong>{financeTarget?.period_month}/{financeTarget?.period_year}</strong> sebesar <strong>{rp(financeTarget?.total_net)}</strong> akan dikirim ke Finance Portal untuk verifikasi pembayaran.
                    </>
                }
                confirmLabel="Kirim ke Finance"
                variant="primary"
                onClose={() => setFinanceTarget(null)}
                onConfirm={confirmSubmitToFinance}
            />

            <ConfirmModal
                open={!!recalcTarget}
                title="Hitung Ulang (Re-run) Batch Payroll"
                description={
                    <>
                        Seluruh slip gaji pada batch Draft periode <strong>{recalcTarget?.period_month}/{recalcTarget?.period_year}</strong> akan dihitung ulang dari data terbaru (Gaji Pokok, PTKP, BPJS, Kehadiran &amp; Konfigurasi) tanpa membuat baris periode duplikat.
                    </>
                }
                confirmLabel="Hitung Ulang Sekarang"
                variant="primary"
                processing={recalcProcessing}
                onClose={() => setRecalcTarget(null)}
                onConfirm={confirmRecalculate}
            />

            {/* Modal Konfigurasi Payroll */}
            {showConfigModal && (
                <div onClick={() => setShowConfigModal(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Konfigurasi BPJS, PPh 21 TER &amp; Uang Makan</h3>
                            <button type="button" onClick={() => setShowConfigModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitConfig} className="p-6 space-y-4 text-sm">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tingkat Risiko JKK</label>
                                    <select value={configForm.data.jkk_risk_rate} onChange={(e) => configForm.setData('jkk_risk_rate', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
                                        <option value={0.0024}>0.24% (Sangat Rendah)</option>
                                        <option value={0.0054}>0.54% (Rendah)</option>
                                        <option value={0.0089}>0.89% (Sedang)</option>
                                        <option value={0.0127}>1.27% (Tinggi)</option>
                                        <option value={0.0174}>1.74% (Sangat Tinggi)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Metode PPh 21</label>
                                    <select value={configForm.data.pph21_method} onChange={(e) => configForm.setData('pph21_method', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
                                        <option value="ter_gross">TER Gross (PP 58/2023)</option>
                                        <option value="ter_gross_up">TER Gross-Up</option>
                                        <option value="net">Net</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Batas Upah BPJS Kes (Rp)</label>
                                    <input type="number" value={configForm.data.bpjs_kes_max_wage} onChange={(e) => configForm.setData('bpjs_kes_max_wage', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Batas Upah BPJS JP (Rp)</label>
                                    <input type="number" value={configForm.data.bpjs_jp_max_wage} onChange={(e) => configForm.setData('bpjs_jp_max_wage', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Uang Makan Harian / Cost Meal (Rp)</label>
                                <input type="number" value={configForm.data.default_meal_allowance} onChange={(e) => configForm.setData('default_meal_allowance', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                            </div>
                            <label className="flex items-center gap-2 text-xs text-slate-700">
                                <input type="checkbox" checked={!!configForm.data.meal_based_on_attendance} onChange={(e) => configForm.setData('meal_based_on_attendance', e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-[#0B0F17]" />
                                Hitung uang makan berdasarkan jumlah hari hadir di periode cut-off
                            </label>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowConfigModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Batal</button>
                                <button type="submit" disabled={configForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73]">Simpan Konfigurasi</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Detail Slip Gaji per Karyawan (dengan Info PT, Cabang, Departemen, Role & Load More) */}
            {detailRun && (
                <div onClick={() => setDetailRun(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">
                                    Rincian Payroll Periode {detailRun.period_month}/{detailRun.period_year}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Cut-off: {String(detailRun.cutoff_start).slice(0, 10)} s/d {String(detailRun.cutoff_end).slice(0, 10)} &bull; {allDetailPayslips.length} Karyawan &bull; Total Net:{' '}
                                    <strong className="text-emerald-700">{rp(detailRun.total_net)}</strong>
                                </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <input
                                    type="text"
                                    value={payslipSearch}
                                    onChange={(e) => {
                                        setPayslipSearch(e.target.value);
                                        setPayslipVisibleCount(PAYSLIP_PAGE_SIZE);
                                    }}
                                    placeholder="Cari nama, NIK, PT, cabang..."
                                    className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-56 focus:outline-none focus:border-[#0E3A8F]"
                                />
                                <button type="button" onClick={() => setDetailRun(null)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                            </div>
                        </div>

                        {detailRun.status === 'draft' && detailRun.revision_info?.status === 'returned_by_finance' && (
                            <div className="mx-6 mt-3 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span className="font-semibold">Catatan Revisi dari Finance ({detailRun.revision_info.rejected_by_name} &bull; {detailRun.revision_info.rejected_at}):</span>{' '}
                                    {detailRun.revision_info.note}
                                </div>
                                <span className="text-[11px] text-amber-700 font-medium">
                                    Klik &ldquo;Edit Slip&rdquo; per karyawan atau &ldquo;Hitung Ulang Batch&rdquo; di bawah
                                </span>
                            </div>
                        )}

                        <div className="overflow-auto flex-1">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0 z-10">
                                    <tr>
                                        <th className="px-3.5 py-2.5">Karyawan &amp; Penugasan (PT / Cabang)</th>
                                        <th className="px-3 py-2.5 text-center">Hadir</th>
                                        <th className="px-3 py-2.5 text-right">Gaji Pokok</th>
                                        <th className="px-3 py-2.5 text-right">Uang Makan</th>
                                        <th className="px-3 py-2.5 text-right">Lembur &amp; Bonus</th>
                                        <th className="px-3 py-2.5 text-right">BPJS Kes (4% / 1%)</th>
                                        <th className="px-3 py-2.5 text-right">BPJS TK (JHT/JKK/JKM/JP)</th>
                                        <th className="px-3 py-2.5 text-right">PPh 21 TER</th>
                                        <th className="px-3.5 py-2.5 text-right">Take Home Pay</th>
                                        {detailRun.status === 'draft' && (
                                            <th className="px-3 py-2.5 text-right">Revisi</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {visiblePayslips.length === 0 && (
                                        <tr>
                                            <td colSpan={detailRun.status === 'draft' ? 10 : 9} className="px-4 py-10 text-center text-slate-400">
                                                Tidak ada data karyawan sesuai pencarian.
                                            </td>
                                        </tr>
                                    )}
                                    {visiblePayslips.map((ps) => {
                                        const bpjsTkComp = Number(ps.bpjs_jht_company) + Number(ps.bpjs_jkk_company) + Number(ps.bpjs_jkm_company) + Number(ps.bpjs_jp_company);
                                        const bpjsTkEmp = Number(ps.bpjs_jht_employee) + Number(ps.bpjs_jp_employee);
                                        const isEditing = editingPayslip?.id === ps.id;
                                        return (
                                            <tr key={ps.id} className={`align-top ${isEditing ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'}`}>
                                                <td className="px-3.5 py-3 min-w-[250px]">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-semibold text-slate-900">{ps.employee?.full_name}</span>
                                                        {ps.employee?.employment_status && (
                                                            <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px] capitalize">
                                                                {ps.employee.employment_status}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400 font-mono">
                                                        {ps.employee?.employee_code} &bull; PTKP {ps.ptkp_status}
                                                    </div>
                                                    <PlacementBadges info={ps.employee?.placement_info} />
                                                </td>
                                                <td className="px-3 py-3 text-center font-mono whitespace-nowrap">
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="31"
                                                            value={editingPayslip.attendance_days}
                                                            onChange={(e) => setEditingPayslip({ ...editingPayslip, attendance_days: e.target.value })}
                                                            className="w-16 border border-slate-300 rounded px-2 py-1 text-center text-xs bg-white"
                                                        />
                                                    ) : (
                                                        `${ps.attendance_days} hr`
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            value={editingPayslip.basic_salary}
                                                            onChange={(e) => setEditingPayslip({ ...editingPayslip, basic_salary: e.target.value })}
                                                            className="w-28 border border-slate-300 rounded px-2 py-1 text-right text-xs bg-white"
                                                        />
                                                    ) : (
                                                        rp(ps.basic_salary)
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            value={editingPayslip.meal_allowance_amount}
                                                            onChange={(e) => setEditingPayslip({ ...editingPayslip, meal_allowance_amount: e.target.value })}
                                                            className="w-24 border border-slate-300 rounded px-2 py-1 text-right text-xs bg-white"
                                                        />
                                                    ) : (
                                                        rp(ps.meal_allowance_amount)
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                    {isEditing ? (
                                                        <div className="space-y-1">
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                placeholder="Lembur"
                                                                value={editingPayslip.overtime_amount}
                                                                onChange={(e) => setEditingPayslip({ ...editingPayslip, overtime_amount: e.target.value })}
                                                                className="w-24 border border-slate-300 rounded px-2 py-1 text-right text-xs bg-white block ml-auto"
                                                            />
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                placeholder="Bonus/THR"
                                                                value={editingPayslip.bonus_amount}
                                                                onChange={(e) => setEditingPayslip({ ...editingPayslip, bonus_amount: e.target.value })}
                                                                className="w-24 border border-slate-300 rounded px-2 py-1 text-right text-xs bg-white block ml-auto"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <div className="text-slate-700">
                                                                Lbr: {rp(ps.overtime_amount)}
                                                                {Number(ps.overtime_minutes) > 0 && (
                                                                    <span className="text-[10px] text-slate-400"> ({Math.round(Number(ps.overtime_minutes) / 60 * 10) / 10}j)</span>
                                                                )}
                                                            </div>
                                                            {Number(ps.bonus_amount) > 0 && (
                                                                <div className="text-[11px] text-[#0E3A8F] font-medium">
                                                                    {ps.bonus_label || 'Bonus'}: {rp(ps.bonus_amount)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                    <div className="text-slate-500">PT: {rp(ps.bpjs_kes_company)}</div>
                                                    <div className="text-rose-600">Pot: {rp(ps.bpjs_kes_employee)}</div>
                                                </td>
                                                <td className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                    <div className="text-slate-500">PT: {rp(bpjsTkComp)}</div>
                                                    <div className="text-rose-600">Pot: {rp(bpjsTkEmp)}</div>
                                                </td>
                                                <td className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                    <div className="text-rose-600 font-medium">{rp(ps.pph21_amount)}</div>
                                                    <div className="text-[10px] text-slate-400">TER {ps.ter_category} ({(Number(ps.ter_rate) * 100).toFixed(2)}%)</div>
                                                </td>
                                                <td className="px-3.5 py-3 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                                                    {rp(ps.net_salary)}
                                                </td>
                                                {detailRun.status === 'draft' && (
                                                    <td className="px-3 py-3 text-right whitespace-nowrap">
                                                        {isEditing ? (
                                                            <div className="flex items-center justify-end gap-1">
                                                                <button
                                                                    type="button"
                                                                    disabled={savingPayslip}
                                                                    onClick={saveEditedPayslip}
                                                                    className="px-2 py-1 rounded bg-[#0E3A8F] text-white text-[11px] font-semibold hover:bg-[#0A2D73] disabled:opacity-50"
                                                                >
                                                                    {savingPayslip ? '...' : 'Simpan'}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingPayslip(null)}
                                                                    className="px-2 py-1 rounded border border-slate-300 bg-white text-slate-600 text-[11px] hover:bg-slate-50"
                                                                >
                                                                    Batal
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => startEditPayslip(ps)}
                                                                className="px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-700 text-[11px] font-medium hover:bg-slate-100"
                                                            >
                                                                Edit Slip
                                                            </button>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Load More Footer inside Modal */}
                        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <span>
                                Menampilkan <strong>{visiblePayslips.length}</strong> dari <strong>{filteredPayslips.length}</strong> slip gaji karyawan
                            </span>
                            <div className="flex items-center gap-2">
                                {visiblePayslips.length < filteredPayslips.length && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setPayslipVisibleCount((c) => c + PAYSLIP_PAGE_SIZE)}
                                            className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white font-semibold hover:bg-[#0A2D73] transition"
                                        >
                                            Load More (+{Math.min(PAYSLIP_PAGE_SIZE, filteredPayslips.length - visiblePayslips.length)} lagi)
                                        </button>
                                        {filteredPayslips.length - visiblePayslips.length > PAYSLIP_PAGE_SIZE && (
                                            <button
                                                type="button"
                                                onClick={() => setPayslipVisibleCount(filteredPayslips.length)}
                                                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition font-medium"
                                            >
                                                Tampilkan Semua
                                            </button>
                                        )}
                                    </>
                                )}
                                {detailRun.status === 'draft' && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setRecalcTarget(detailRun)}
                                            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 transition font-medium"
                                        >
                                            Hitung Ulang Batch
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const target = detailRun;
                                                setDetailRun(null);
                                                setFinanceTarget(target);
                                            }}
                                            className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white font-semibold hover:bg-[#0A2D73] transition"
                                        >
                                            Kirim ke Finance
                                        </button>
                                    </>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setDetailRun(null)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Bonus / THR Batch */}
            {bonusTargetRun && (
                <div onClick={() => setBonusTargetRun(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">
                                Terapkan Bonus / THR ({bonusTargetRun.period_month}/{bonusTargetRun.period_year})
                            </h3>
                            <button type="button" onClick={() => setBonusTargetRun(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitBonus} className="p-6 space-y-4 text-sm">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Metode Perhitungan</label>
                                <select
                                    value={bonusForm.data.mode}
                                    onChange={(e) => {
                                        const m = e.target.value;
                                        bonusForm.setData({
                                            ...bonusForm.data,
                                            mode: m,
                                            bonus_label: m === 'thr_auto' ? 'THR Keagamaan' : m === 'salary_multiplier' ? 'Bonus Akhir Tahun' : bonusForm.data.bonus_label,
                                        });
                                    }}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                >
                                    <option value="thr_auto">Otomatis THR (Proporsional Masa Kerja - Permenaker 6/2016)</option>
                                    <option value="salary_multiplier">Otomatis Pengali Gaji Pokok (Misal 1x, 1.5x, 2x Gaji)</option>
                                    <option value="fixed">Nominal Tetap / Flat (Rp)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Label Komponen</label>
                                <input type="text" required value={bonusForm.data.bonus_label} onChange={(e) => bonusForm.setData('bonus_label', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs" />
                            </div>
                            {bonusForm.data.mode === 'thr_auto' && (
                                <div className="px-3 py-2.5 rounded-lg bg-[#F4F7FC] border border-[#0E3A8F]/20 text-xs text-slate-700 leading-relaxed">
                                    Sistem menghitung otomatis dari tanggal bergabung (<code className="font-mono">join_date</code>): masa kerja &ge; 12 bulan dapat <strong>1x Gaji Pokok</strong>, masa kerja 1–11 bulan dihitung proporsional <code className="font-mono">(bulan / 12) &times; Gaji Pokok</code>.
                                </div>
                            )}
                            {bonusForm.data.mode === 'salary_multiplier' && (
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Pengali Gaji Pokok (contoh: 1, 1.5, 2)</label>
                                    <input type="number" step="0.1" min="0" max="24" required value={bonusForm.data.multiplier} onChange={(e) => bonusForm.setData('multiplier', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                                </div>
                            )}
                            {bonusForm.data.mode === 'fixed' && (
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Nominal Bonus / THR (Rp)</label>
                                    <input type="number" min="0" required value={bonusForm.data.bonus_amount} onChange={(e) => bonusForm.setData('bonus_amount', e.target.value)} placeholder="Contoh: 5000000" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Target Karyawan</label>
                                <select value={bonusForm.data.employee_id} onChange={(e) => bonusForm.setData('employee_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
                                    <option value="">Semua Karyawan di Batch Ini</option>
                                    {(bonusTargetRun.payslips || []).map((ps) => (
                                        <option key={ps.employee_id} value={ps.employee_id}>
                                            {ps.employee?.full_name} ({ps.employee?.employee_code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setBonusTargetRun(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Batal</button>
                                <button type="submit" disabled={bonusForm.processing} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73]">
                                    {bonusForm.processing ? 'Menerapkan...' : 'Terapkan & Hitung Ulang TER'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-3">
                {[
                    { id: 'monthly', label: 'Payroll Bulanan (Lembur & Bonus)' },
                    { id: 'severance', label: 'Pesangon & Slip Pesangon' },
                    { id: 'compliance', label: '1721-A1 & Pelaporan (PPh 21 / BPJS)' },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                            activeTab === tab.id
                                ? 'bg-[#0E3A8F] text-white shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'monthly' && (
            <>
            {/* Form Run Payroll */}
            <form onSubmit={submit} className="bg-white p-5 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Bulan</label>
                    <input type="number" min="1" max="12" value={data.period_month} onChange={(e) => setData('period_month', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Tahun</label>
                    <input type="number" value={data.period_year} onChange={(e) => setData('period_year', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Cutoff Start</label>
                    <input type="date" required value={data.cutoff_start} onChange={(e) => setData('cutoff_start', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Cutoff End</label>
                    <input type="date" required value={data.cutoff_end} onChange={(e) => setData('cutoff_end', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <button type="button" onClick={() => setShowConfigModal(true)} className="px-4 py-2 border border-slate-300 bg-white text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50">
                    Konfigurasi BPJS/TER
                </button>
                <button type="submit" disabled={processing} className="bg-[#0E3A8F] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#0A2D73]">
                    {processing ? 'Menghitung...' : 'Run Payroll'}
                </button>
            </form>

            {/* Tabel Riwayat Payroll */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <tr>
                            <th className="px-4 py-3">Periode</th>
                            <th className="px-4 py-3">Karyawan</th>
                            <th className="px-4 py-3">Total Gross</th>
                            <th className="px-4 py-3">Total Potongan</th>
                            <th className="px-4 py-3">Total Net (THP)</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {visibleRuns.length === 0 && (
                            <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-400">Belum ada proses payroll.</td></tr>
                        )}
                        {visibleRuns.map((run) => (
                            <tr key={run.id} className="hover:bg-slate-50/70">
                                <td className="px-4 py-3 font-medium">
                                    <div>{run.period_month}/{run.period_year}</div>
                                    <div className="text-[11px] text-slate-400 font-mono">
                                        {String(run.cutoff_start).slice(0, 10)} s/d {String(run.cutoff_end).slice(0, 10)}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-xs text-slate-600 font-mono">
                                    {(run.payslips || []).length} orang
                                </td>
                                <td className="px-4 py-3 font-mono text-xs">{rp(run.total_gross)}</td>
                                <td className="px-4 py-3 font-mono text-xs text-rose-600">{rp(run.total_deductions)}</td>
                                <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-700">{rp(run.total_net)}</td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${
                                            run.status === 'paid'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : run.status === 'verified'
                                                ? 'bg-slate-900 text-white border-slate-900'
                                                : run.status === 'pending_finance'
                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                : run.revision_info?.status === 'returned_by_finance'
                                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                : 'bg-slate-100 text-slate-600 border-slate-200'
                                        }`}>
                                            {run.status === 'pending_finance'
                                                ? 'Pending Finance'
                                                : run.status === 'draft' && run.revision_info?.status === 'returned_by_finance'
                                                ? 'Draft (Revisi Finance)'
                                                : run.status}
                                        </span>
                                    </div>
                                    {run.status === 'draft' && run.revision_info?.status === 'returned_by_finance' && (
                                        <div className="mt-1 text-[11px] text-rose-600 max-w-xs leading-snug">
                                            Catatan Finance: {run.revision_info.note}
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                    <button type="button" onClick={() => openDetailRun(run)} className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                        {run.status === 'draft' ? 'Lihat / Edit Slip' : 'Lihat Detail'}
                                    </button>
                                    {run.status === 'draft' && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setBonusTargetRun(run)}
                                                className="px-2.5 py-1 rounded-md border border-[#0E3A8F]/30 bg-[#F4F7FC] text-xs font-medium text-[#0E3A8F] hover:bg-blue-100/60"
                                            >
                                                Bonus / THR
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRecalcTarget(run)}
                                                className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-100"
                                            >
                                                Hitung Ulang
                                            </button>
                                            <button type="button" onClick={() => setFinanceTarget(run)} className="px-2.5 py-1 rounded-md bg-[#0E3A8F] text-white text-xs font-medium hover:bg-[#0A2D73]">
                                                Kirim ke Finance
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {runs.length > RUNS_PAGE_SIZE && (
                    <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/60 flex items-center justify-between text-xs text-slate-500">
                        <span>Menampilkan {visibleRuns.length} dari {runs.length} periode payroll</span>
                        {visibleRuns.length < runs.length ? (
                            <button
                                type="button"
                                onClick={() => setRunsVisibleCount((c) => c + RUNS_PAGE_SIZE)}
                                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold hover:bg-slate-100 transition"
                            >
                                Load More (+{Math.min(RUNS_PAGE_SIZE, runs.length - visibleRuns.length)} periode)
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setRunsVisibleCount(RUNS_PAGE_SIZE)}
                                className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-800"
                            >
                                Ringkas Tampilan
                            </button>
                        )}
                    </div>
                )}
            </div>
            </>
            )}

            {activeTab === 'severance' && (
                <div className="space-y-6">
                    <form onSubmit={submitSeverance} className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Karyawan</label>
                            <select required value={severanceForm.data.employee_id} onChange={(e) => severanceForm.setData('employee_id', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
                                <option value="">Pilih Karyawan</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>{emp.full_name} ({emp.employee_code})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Alasan Berakhir (PP 35/2021)</label>
                            <select value={severanceForm.data.termination_type} onChange={(e) => severanceForm.setData('termination_type', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs">
                                <option value="efficiency">Efisiensi / PHK (1x UP + 1x UPMK)</option>
                                <option value="redundancy">Restrukturisasi / Tutup Usaha (1x UP)</option>
                                <option value="retirement">Pensiun (1.75x UP + 1x UPMK)</option>
                                <option value="death">Meninggal Dunia (2x UP + 1x UPMK)</option>
                                <option value="resignation">Mengundurkan Diri (UPH saja)</option>
                                <option value="contract_end">Habis Kontrak (Kompensasi)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Berakhir</label>
                            <input type="date" required value={severanceForm.data.termination_date} onChange={(e) => severanceForm.setData('termination_date', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Masa Kerja (Tahun)</label>
                            <input type="number" step="0.5" min="0" required value={severanceForm.data.years_of_service} onChange={(e) => severanceForm.setData('years_of_service', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Upah Dasar / Bln (Kosongkan = Gaji Pokok)</label>
                            <input type="number" min="0" value={severanceForm.data.monthly_wage} onChange={(e) => severanceForm.setData('monthly_wage', e.target.value)} placeholder="Otomatis dari Gaji Pokok" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Uang Penggantian Hak / UPH (Rp)</label>
                            <input type="number" min="0" value={severanceForm.data.uph_amount} onChange={(e) => severanceForm.setData('uph_amount', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">Catatan</label>
                            <input type="text" value={severanceForm.data.notes} onChange={(e) => severanceForm.setData('notes', e.target.value)} placeholder="Keterangan tambahan" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs" />
                        </div>
                        <button type="submit" disabled={severanceForm.processing} className="bg-[#0E3A8F] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-[#0A2D73]">
                            {severanceForm.processing ? 'Menghitung...' : 'Hitung & Simpan Pesangon'}
                        </button>
                    </form>

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Karyawan</th>
                                    <th className="px-4 py-3">Tanggal &amp; Tipe</th>
                                    <th className="px-4 py-3 text-right">UP + UPMK + UPH</th>
                                    <th className="px-4 py-3 text-right">PPh 21 Final</th>
                                    <th className="px-4 py-3 text-right">Pesangon Bersih</th>
                                    <th className="px-4 py-3 text-right">Slip Pesangon</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {severances.length === 0 && (
                                    <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-400">Belum ada perhitungan pesangon.</td></tr>
                                )}
                                {severances.map((sev) => (
                                    <tr key={sev.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 font-semibold text-slate-900">
                                            {sev.employee_name}
                                            <div className="text-[11px] font-mono text-slate-400 font-normal">{sev.employee_code} &bull; {sev.years_of_service} thn</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>{String(sev.termination_date).slice(0, 10)}</div>
                                            <div className="text-[11px] text-slate-500 uppercase">{sev.reason || sev.termination_type}</div>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono">{rp(sev.gross_severance ?? sev.gross_amount)}</td>
                                        <td className="px-4 py-3 text-right font-mono text-rose-600">{rp(sev.pph21_final_amount)}</td>
                                        <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700">{rp(sev.net_severance ?? sev.net_amount)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <a
                                                href={`/portal/hr/payroll/severance/${sev.id}/pdf`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-block px-3 py-1.5 rounded-md bg-[#0E3A8F] text-white text-[11px] font-semibold hover:bg-[#0A2D73]"
                                            >
                                                Unduh PDF Slip Pesangon
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'compliance' && (
                <div className="space-y-6">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-wrap items-end justify-between gap-4">
                        <div className="flex flex-wrap items-end gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Masa Pajak (Bulan)</label>
                                <input type="number" min="1" max="12" value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} className="w-24 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Tahun Pajak</label>
                                <input type="number" min="2020" max="2100" value={reportYear} onChange={(e) => setReportYear(e.target.value)} className="w-28 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono" />
                            </div>
                            <button
                                type="button"
                                onClick={() => router.get('/portal/hr/payroll', { year: reportYear }, { preserveState: true, preserveScroll: true })}
                                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Muat Tahun {reportYear}
                            </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <a
                                href={`/portal/hr/payroll/reports/pph21-csv?month=${reportMonth}&year=${reportYear}`}
                                className="px-4 py-2 rounded-lg bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73]"
                            >
                                Ekspor Pelaporan PPh 21 (CSV)
                            </a>
                            <a
                                href={`/portal/hr/payroll/reports/bpjs-csv?month=${reportMonth}&year=${reportYear}`}
                                className="px-4 py-2 rounded-lg bg-[#0A1E46] text-white text-xs font-semibold hover:bg-slate-800"
                            >
                                Ekspor Pelaporan BPJS (CSV)
                            </a>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900">Rekonsiliasi Tahunan PPh 21 Pasal 17 UU HPP &amp; Formulir 1721-A1 ({selectedYear})</h3>
                                <p className="text-xs text-slate-500">Akumulasi bruto setahun, Biaya Jabatan (5% maks 6 jt), JHT/JP, PTKP, PKP, dan selisih kurang/lebih potong Desember.</p>
                            </div>
                        </div>
                        <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">Karyawan</th>
                                    <th className="px-4 py-3 text-center">Bulan</th>
                                    <th className="px-4 py-3 text-right">Bruto Setahun</th>
                                    <th className="px-4 py-3 text-right">PKP (Pasal 17)</th>
                                    <th className="px-4 py-3 text-right">PPh 21 Setahun</th>
                                    <th className="px-4 py-3 text-right">Dipotong Jan-Nov</th>
                                    <th className="px-4 py-3 text-right">Selisih Des</th>
                                    <th className="px-4 py-3 text-right">1721-A1</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {annual1721.length === 0 && (
                                    <tr><td colSpan="8" className="px-4 py-8 text-center text-slate-400">Belum ada data slip gaji untuk tahun pajak {selectedYear}.</td></tr>
                                )}
                                {annual1721.map((row) => (
                                    <tr key={row.employee_id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-900">{row.full_name}</div>
                                            <div className="text-[11px] font-mono text-slate-400">{row.employee_code} &bull; PTKP {row.ptkp_status}</div>
                                        </td>
                                        <td className="px-4 py-3 text-center font-mono">{row.months_worked} bln</td>
                                        <td className="px-4 py-3 text-right font-mono">{rp(row.annual_gross)}</td>
                                        <td className="px-4 py-3 text-right font-mono">{rp(row.pkp)}</td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">{rp(row.annual_pph21_pasal17)}</td>
                                        <td className="px-4 py-3 text-right font-mono text-slate-600">{rp(row.jan_nov_pph21)}</td>
                                        <td className={`px-4 py-3 text-right font-mono font-semibold ${row.december_adjustment >= 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                                            {rp(row.december_adjustment)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <a
                                                href={`/portal/hr/payroll/1721-a1/${row.employee_id}/${selectedYear}/pdf`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-block px-3 py-1.5 rounded-md bg-[#0E3A8F] text-white text-[11px] font-semibold hover:bg-[#0A2D73]"
                                            >
                                                Unduh 1721-A1 PDF
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </PortalLayout>
    );
}
