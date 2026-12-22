import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export default function PayrollProcessing({ runs = [], config = null }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const [showConfigModal, setShowConfigModal] = useState(false);
    const [detailRun, setDetailRun] = useState(null);
    const [financeTarget, setFinanceTarget] = useState(null);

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

            {/* Modal Konfigurasi Payroll */}
            {showConfigModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg">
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
                                <input type="checkbox" checked={!!configForm.data.meal_based_on_attendance} onChange={(e) => configForm.setData('meal_based_on_attendance', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-emerald-600" />
                                Hitung uang makan berdasarkan jumlah hari hadir di periode cut-off
                            </label>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowConfigModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Batal</button>
                                <button type="submit" disabled={configForm.processing} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700">Simpan Konfigurasi</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Detail Slip Gaji per Karyawan */}
            {detailRun && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">
                                    Rincian Payroll Periode {detailRun.period_month}/{detailRun.period_year}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Cut-off: {String(detailRun.cutoff_start).slice(0, 10)} s/d {String(detailRun.cutoff_end).slice(0, 10)} &bull; Total Net: <strong className="text-emerald-700">{rp(detailRun.total_net)}</strong>
                                </p>
                            </div>
                            <button type="button" onClick={() => setDetailRun(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <div className="overflow-auto flex-1">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                                    <tr>
                                        <th className="px-3 py-2.5">Karyawan</th>
                                        <th className="px-3 py-2.5 text-center">Hadir</th>
                                        <th className="px-3 py-2.5 text-right">Gaji Pokok</th>
                                        <th className="px-3 py-2.5 text-right">Uang Makan</th>
                                        <th className="px-3 py-2.5 text-right">BPJS Kes (4% / 1%)</th>
                                        <th className="px-3 py-2.5 text-right">BPJS TK (JHT/JKK/JKM/JP)</th>
                                        <th className="px-3 py-2.5 text-right">PPh 21 TER</th>
                                        <th className="px-3 py-2.5 text-right">Take Home Pay</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {(detailRun.payslips || []).map((ps) => {
                                        const bpjsTkComp = Number(ps.bpjs_jht_company) + Number(ps.bpjs_jkk_company) + Number(ps.bpjs_jkm_company) + Number(ps.bpjs_jp_company);
                                        const bpjsTkEmp = Number(ps.bpjs_jht_employee) + Number(ps.bpjs_jp_employee);
                                        return (
                                            <tr key={ps.id} className="hover:bg-slate-50/70">
                                                <td className="px-3 py-2.5 whitespace-nowrap">
                                                    <div className="font-semibold text-slate-900">{ps.employee?.full_name}</div>
                                                    <div className="text-[11px] text-slate-400 font-mono">{ps.employee?.employee_code} &bull; {ps.ptkp_status}</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-center font-mono">{ps.attendance_days} hr</td>
                                                <td className="px-3 py-2.5 text-right font-mono">{rp(ps.basic_salary)}</td>
                                                <td className="px-3 py-2.5 text-right font-mono">{rp(ps.meal_allowance_amount)}</td>
                                                <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                                                    <div className="text-slate-500">PT: {rp(ps.bpjs_kes_company)}</div>
                                                    <div className="text-rose-600">Pot: {rp(ps.bpjs_kes_employee)}</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                                                    <div className="text-slate-500">PT: {rp(bpjsTkComp)}</div>
                                                    <div className="text-rose-600">Pot: {rp(bpjsTkEmp)}</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                                                    <div className="text-rose-600 font-medium">{rp(ps.pph21_amount)}</div>
                                                    <div className="text-[10px] text-slate-400">TER {ps.ter_category} ({(Number(ps.ter_rate) * 100).toFixed(2)}%)</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                                                    {rp(ps.net_salary)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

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
                <button type="submit" disabled={processing} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700">
                    {processing ? 'Menghitung...' : 'Run Payroll'}
                </button>
            </form>

            {/* Tabel Riwayat Payroll */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <tr>
                            <th className="px-4 py-3">Periode</th>
                            <th className="px-4 py-3">Total Gross</th>
                            <th className="px-4 py-3">Total Potongan</th>
                            <th className="px-4 py-3">Total Net (THP)</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {runs.length === 0 && (
                            <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-400">Belum ada proses payroll.</td></tr>
                        )}
                        {runs.map((run) => (
                            <tr key={run.id}>
                                <td className="px-4 py-3 font-medium">{run.period_month}/{run.period_year}</td>
                                <td className="px-4 py-3 font-mono text-xs">{rp(run.total_gross)}</td>
                                <td className="px-4 py-3 font-mono text-xs text-rose-600">{rp(run.total_deductions)}</td>
                                <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-700">{rp(run.total_net)}</td>
                                <td className="px-4 py-3 capitalize">{run.status}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button onClick={() => setDetailRun(run)} className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                        Lihat Detail
                                    </button>
                                    {run.status === 'draft' && (
                                        <button onClick={() => setFinanceTarget(run)} className="px-2.5 py-1 rounded-md bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700">
                                            Kirim ke Finance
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
