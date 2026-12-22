import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

const STATUS_STYLES = {
    draft: { label: 'Draft HR', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
    pending_finance: { label: 'Menunggu Verifikasi', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    verified: { label: 'Terverifikasi Finance', cls: 'bg-slate-900 text-white border-slate-900' },
    paid: { label: 'Sudah Dicairkan (Paid)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export default function PayrollVerification({ runs = { data: [], links: [] }, filters = {} }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = Array.isArray(runs) ? runs : (runs.data || []);

    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [detailRun, setDetailRun] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null); // { type: 'verify' | 'reject', run }
    const [processing, setProcessing] = useState(false);

    const applyFilter = (nextStatus) => {
        setStatusFilter(nextStatus);
        router.get('/portal/finance/payroll-verification', { status: nextStatus }, { preserveState: true, replace: true });
    };

    const executeAction = (password) => {
        if (!confirmAction) return;
        setProcessing(true);
        const endpoint = confirmAction.type === 'verify'
            ? `/portal/finance/payroll-verification/${confirmAction.run.id}/verify`
            : `/portal/finance/payroll-verification/${confirmAction.run.id}/reject`;

        router.post(endpoint, { password }, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                setConfirmAction(null);
                setDetailRun(null);
            },
        });
    };

    const tabs = [
        { key: '', label: 'Semua Batch' },
        { key: 'pending_finance', label: 'Menunggu Verifikasi' },
        { key: 'verified', label: 'Terverifikasi' },
        { key: 'paid', label: 'Sudah Dibayar' },
    ];

    return (
        <PortalLayout portal="finance" title="Payroll Verification" subtitle="Audit perhitungan gaji, BPJS, PPh 21 TER, dan validasi rekening bank sebelum pencairan">
            {flash.success && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(pageErrors).length > 0 && !confirmAction && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {Object.values(pageErrors)[0]}
                </div>
            )}

            <ConfirmModal
                open={!!confirmAction}
                title={confirmAction?.type === 'verify' ? 'Verifikasi & Kunci Payroll' : 'Kembalikan Payroll ke HR'}
                description={
                    confirmAction?.type === 'verify' ? (
                        <>
                            Anda akan menyetujui batch payroll periode{' '}
                            <strong>{confirmAction?.run?.period_month}/{confirmAction?.run?.period_year}</strong> dengan total Take Home Pay{' '}
                            <strong>{rp(confirmAction?.run?.total_net)}</strong> ({confirmAction?.run?.payslips_count ?? 0} karyawan).
                            Payment Batch pencairan akan dibuat otomatis. Masukkan kata sandi Anda:
                        </>
                    ) : (
                        <>
                            Batch payroll periode <strong>{confirmAction?.run?.period_month}/{confirmAction?.run?.period_year}</strong> akan dikembalikan ke status{' '}
                            <strong>Draft</strong> agar tim HR dapat melakukan revisi perhitungan. Masukkan kata sandi Anda:
                        </>
                    )
                }
                confirmLabel={confirmAction?.type === 'verify' ? 'Verifikasi & Buat Payment Batch' : 'Kembalikan ke HR'}
                variant={confirmAction?.type === 'verify' ? 'primary' : 'danger'}
                requirePassword={true}
                processing={processing}
                error={pageErrors.password}
                onClose={() => setConfirmAction(null)}
                onConfirm={executeAction}
            />

            {/* Modal Rincian Slip Gaji & Rekening Bank */}
            {detailRun && (
                <div onClick={() => setDetailRun(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">
                                    Audit Slip Gaji &amp; Rekening — Periode {detailRun.period_month}/{detailRun.period_year}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Cut-off: {detailRun.cutoff_start} s/d {detailRun.cutoff_end} &bull; {detailRun.branch_name} &bull; Total THP:{' '}
                                    <strong className="text-slate-900">{rp(detailRun.total_net)}</strong>
                                </p>
                            </div>
                            <button type="button" onClick={() => setDetailRun(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>

                        <div className="overflow-auto flex-1">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                                    <tr>
                                        <th className="px-3 py-2.5">Karyawan</th>
                                        <th className="px-3 py-2.5">Rekening Bank</th>
                                        <th className="px-3 py-2.5 text-center">Hadir</th>
                                        <th className="px-3 py-2.5 text-right">Gaji Pokok + Makan</th>
                                        <th className="px-3 py-2.5 text-right">BPJS Kes (PT / Kar)</th>
                                        <th className="px-3 py-2.5 text-right">BPJS TK (PT / Kar)</th>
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
                                                <td className="px-3 py-2.5 whitespace-nowrap">
                                                    <div className="font-medium text-slate-800">{ps.employee?.bank_name || '-'}</div>
                                                    <div className="text-[11px] text-slate-500 font-mono">
                                                        {ps.employee?.bank_account_number || 'Belum ada no. rek'}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2.5 text-center font-mono">{ps.attendance_days} hr</td>
                                                <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                                                    <div>{rp(ps.basic_salary)}</div>
                                                    <div className="text-[11px] text-slate-400">+ Makan {rp(ps.meal_allowance_amount)}</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                                                    <div className="text-slate-500">PT: {rp(ps.bpjs_kes_company)}</div>
                                                    <div className="text-rose-600">Kar: {rp(ps.bpjs_kes_employee)}</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                                                    <div className="text-slate-500">PT: {rp(bpjsTkComp)}</div>
                                                    <div className="text-rose-600">Kar: {rp(bpjsTkEmp)}</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                                                    <div className="text-rose-600 font-medium">{rp(ps.pph21_amount)}</div>
                                                    <div className="text-[10px] text-slate-400">TER {ps.ter_category} ({(Number(ps.ter_rate) * 100).toFixed(2)}%)</div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                                                    {rp(ps.net_salary)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {detailRun.status === 'pending_finance' && (
                            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setConfirmAction({ type: 'reject', run: detailRun })}
                                    className="px-4 py-2 rounded-lg border border-rose-200 bg-white text-rose-700 text-xs font-semibold hover:bg-rose-50"
                                >
                                    Kembalikan ke HR
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConfirmAction({ type: 'verify', run: detailRun })}
                                    className="px-4 py-2 rounded-lg bg-[#0B0F17] text-white text-xs font-semibold hover:bg-slate-800"
                                >
                                    Verifikasi &amp; Setujui Payroll
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Table Card */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                        {tabs.map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => applyFilter(t.key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                    statusFilter === t.key
                                        ? 'bg-[#0B0F17] text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                    <Link href="/portal/finance/payments" className="text-xs font-semibold text-slate-700 hover:text-slate-950 hover:underline">
                        Buka Payment Batches &rarr;
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Periode</th>
                                <th className="px-4 py-3">Cabang &amp; Karyawan</th>
                                <th className="px-4 py-3 text-right">Total Gross</th>
                                <th className="px-4 py-3 text-right">Total Potongan</th>
                                <th className="px-4 py-3 text-right">Total Net (THP)</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rows.length === 0 && (
                                <tr><td colSpan="7" className="px-4 py-10 text-center text-slate-400">Belum ada data batch payroll pada status ini.</td></tr>
                            )}
                            {rows.map((run) => {
                                const st = STATUS_STYLES[run.status] || { label: run.status, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
                                return (
                                    <tr key={run.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-slate-900">Periode {run.period_month}/{run.period_year}</div>
                                            <div className="text-[11px] text-slate-400 font-mono">{run.cutoff_start} s/d {run.cutoff_end}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-medium text-slate-800">{run.branch_name}</div>
                                            <div className="text-[11px] text-slate-400">{run.payslips_count ?? (run.payslips || []).length} slip gaji</div>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono whitespace-nowrap">{rp(run.total_gross)}</td>
                                        <td className="px-4 py-3 text-right font-mono text-rose-600 whitespace-nowrap">{rp(run.total_deductions)}</td>
                                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">{rp(run.total_net)}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${st.cls}`}>
                                                {st.label}
                                            </span>
                                            {run.payment_batch && (
                                                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                                    Ref: {run.payment_batch.reference_number}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                            <button
                                                type="button"
                                                onClick={() => setDetailRun(run)}
                                                className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                            >
                                                Audit Rincian
                                            </button>
                                            {run.status === 'pending_finance' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ type: 'verify', run })}
                                                        className="px-2.5 py-1 rounded-md bg-[#0B0F17] text-white hover:bg-slate-800 font-medium"
                                                    >
                                                        Setujui
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmAction({ type: 'reject', run })}
                                                        className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium"
                                                    >
                                                        Revisi HR
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {!Array.isArray(runs) && rows.length > 0 && (
                    <div className="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Menampilkan {runs.from ?? 1}–{runs.to ?? rows.length} dari {runs.total ?? rows.length} batch payroll</span>
                        {runs.links?.length > 3 && (
                            <div className="flex flex-wrap gap-1">
                                {runs.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-2.5 py-1 rounded-md border ${
                                            link.active
                                                ? 'bg-[#0B0F17] text-white border-[#0B0F17] font-medium'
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
