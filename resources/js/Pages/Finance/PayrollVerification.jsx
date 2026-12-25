import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';
import ConfirmModal from '../../Components/ConfirmModal';
import PlacementBadges from '../../Components/PlacementBadges';
import KopraExportModal from '../../Components/KopraExportModal';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
const PAYSLIP_PAGE_SIZE = 8;

const STATUS_STYLES = {
    draft: { label: 'Draft HR', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
    pending_finance: { label: 'Menunggu Verifikasi', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    verified: { label: 'Terverifikasi Finance', cls: 'bg-slate-900 text-white border-slate-900' },
    paid: { label: 'Sudah Dicairkan (Paid)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export default function PayrollVerification({ runs = { data: [], links: [] }, filters = {}, kopraSettings = {} }) {
    const { flash = {}, errors: pageErrors = {} } = usePage().props;
    const rows = Array.isArray(runs) ? runs : (runs.data || []);

    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [detailRun, setDetailRun] = useState(null);
    const [payslipSearch, setPayslipSearch] = useState('');
    const [payslipVisibleCount, setPayslipVisibleCount] = useState(PAYSLIP_PAGE_SIZE);
    const [confirmAction, setConfirmAction] = useState(null); // { type: 'verify' | 'reject', run }
    const [revisionNote, setRevisionNote] = useState('');
    const [kopraBatch, setKopraBatch] = useState(null);
    const [processing, setProcessing] = useState(false);

    const openConfirmAction = (type, run) => {
        setRevisionNote(type === 'reject' ? (run?.revision_info?.note || '') : '');
        setConfirmAction({ type, run });
    };

    const openDetailRun = (run) => {
        setDetailRun(run);
        setPayslipSearch('');
        setPayslipVisibleCount(PAYSLIP_PAGE_SIZE);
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
            (emp.bank_name || '').toLowerCase().includes(q) ||
            (pInfo.company_name || '').toLowerCase().includes(q) ||
            (pInfo.branch_name || '').toLowerCase().includes(q) ||
            (pInfo.department_name || '').toLowerCase().includes(q)
        );
    });
    const visiblePayslips = filteredPayslips.slice(0, payslipVisibleCount);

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

        const payload = confirmAction.type === 'verify'
            ? { password }
            : { password, revision_note: revisionNote };

        router.post(endpoint, payload, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                setConfirmAction(null);
                setRevisionNote('');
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

            <KopraExportModal
                open={!!kopraBatch}
                batch={kopraBatch}
                kopraSettings={kopraSettings}
                onClose={() => setKopraBatch(null)}
            />

            <ConfirmModal
                open={!!confirmAction}
                title={confirmAction?.type === 'verify' ? 'Verifikasi & Kunci Payroll' : 'Kembalikan Payroll ke HR'}
                description={
                    confirmAction?.type === 'verify' ? (
                        <>
                            Anda akan menyetujui batch payroll periode{' '}
                            <strong>{confirmAction?.run?.period_month}/{confirmAction?.run?.period_year}</strong> dengan total Take Home Pay{' '}
                            <strong>{rp(confirmAction?.run?.total_net)}</strong> ({confirmAction?.run?.payslips_count ?? 0} karyawan).
                            Masukkan kata sandi Anda:
                        </>
                    ) : (
                        <div className="space-y-3">
                            <p>
                                Batch payroll periode <strong>{confirmAction?.run?.period_month}/{confirmAction?.run?.period_year}</strong> akan dikembalikan ke status{' '}
                                <strong>Draft</strong> agar tim HR dapat melakukan revisi perhitungan atau hitung ulang (re-run).
                            </p>
                            <div>
                                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                    Catatan Revisi untuk HR (Opsional)
                                </label>
                                <textarea
                                    rows={2}
                                    value={revisionNote}
                                    onChange={(e) => setRevisionNote(e.target.value)}
                                    placeholder="Contoh: Mohon koreksi gaji pokok / hari hadir karyawan sebelum dikirim ulang..."
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0E3A8F]"
                                />
                            </div>
                            <p className="text-[11px] text-slate-500">Masukkan kata sandi akun Finance Anda untuk konfirmasi:</p>
                        </div>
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
                        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">
                                    Audit Slip Gaji &amp; Rekening — Periode {detailRun.period_month}/{detailRun.period_year}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Cut-off: {detailRun.cutoff_start} s/d {detailRun.cutoff_end} &bull; {detailRun.branch_name} &bull; Total THP:{' '}
                                    <strong className="text-slate-900">{rp(detailRun.total_net)}</strong>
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
                                    placeholder="Cari karyawan, PT, cabang, bank..."
                                    className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs w-56 focus:outline-none focus:border-[#0E3A8F]"
                                />
                                <button type="button" onClick={() => setDetailRun(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                            </div>
                        </div>

                        <div className="overflow-auto flex-1">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0 z-10">
                                    <tr>
                                        <th className="px-3.5 py-2.5">Karyawan &amp; Penugasan (PT / Cabang)</th>
                                        <th className="px-3 py-2.5">Rekening Bank</th>
                                        <th className="px-3 py-2.5 text-center">Hadir</th>
                                        <th className="px-3 py-2.5 text-right">Gaji Pokok + Makan</th>
                                        <th className="px-3 py-2.5 text-right">BPJS Kes (PT / Kar)</th>
                                        <th className="px-3 py-2.5 text-right">BPJS TK (PT / Kar)</th>
                                        <th className="px-3 py-2.5 text-right">PPh 21 TER</th>
                                        <th className="px-3.5 py-2.5 text-right">Take Home Pay</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {visiblePayslips.length === 0 && (
                                        <tr><td colSpan="8" className="px-4 py-10 text-center text-slate-400">Tidak ada slip gaji sesuai pencarian.</td></tr>
                                    )}
                                    {visiblePayslips.map((ps) => {
                                        const bpjsTkComp = Number(ps.bpjs_jht_company) + Number(ps.bpjs_jkk_company) + Number(ps.bpjs_jkm_company) + Number(ps.bpjs_jp_company);
                                        const bpjsTkEmp = Number(ps.bpjs_jht_employee) + Number(ps.bpjs_jp_employee);
                                        return (
                                            <tr key={ps.id} className="hover:bg-slate-50/70 align-top">
                                                <td className="px-3.5 py-3 min-w-[250px]">
                                                    <div className="font-semibold text-slate-900">{ps.employee?.full_name}</div>
                                                    <div className="text-[11px] text-slate-400 font-mono">{ps.employee?.employee_code} &bull; {ps.ptkp_status}</div>
                                                    <PlacementBadges info={ps.employee?.placement_info} />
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

                        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 text-slate-500">
                                <span>
                                    Menampilkan <strong>{visiblePayslips.length}</strong> dari <strong>{filteredPayslips.length}</strong> karyawan
                                </span>
                                {visiblePayslips.length < filteredPayslips.length && (
                                    <button
                                        type="button"
                                        onClick={() => setPayslipVisibleCount((c) => c + PAYSLIP_PAGE_SIZE)}
                                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold hover:bg-slate-100 transition"
                                    >
                                        Load More (+{Math.min(PAYSLIP_PAGE_SIZE, filteredPayslips.length - visiblePayslips.length)} lagi)
                                    </button>
                                )}
                            </div>
                            {detailRun.status === 'pending_finance' ? (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openConfirmAction('reject', detailRun)}
                                        className="px-4 py-2 rounded-lg border border-rose-200 bg-white text-rose-700 text-xs font-semibold hover:bg-rose-50"
                                    >
                                        Kembalikan ke HR
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openConfirmAction('verify', detailRun)}
                                        className="px-4 py-2 rounded-lg bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73]"
                                    >
                                        Verifikasi &amp; Setujui Payroll
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    {detailRun.payment_batch && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setKopraBatch({
                                                    ...detailRun.payment_batch,
                                                    period_month: detailRun.period_month,
                                                    period_year: detailRun.period_year,
                                                    total_amount: detailRun.total_net,
                                                })
                                            }
                                            className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] text-white font-semibold hover:bg-[#0A2D73]"
                                        >
                                            Download Kopra Mandiri
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setDetailRun(null)}
                                        className="px-4 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                    >
                                        Tutup
                                    </button>
                                </div>
                            )}
                        </div>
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
                                        ? 'bg-[#0E3A8F] text-white'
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
                                            {run.revision_info?.status === 'returned_by_finance' && run.status === 'draft' && (
                                                <div className="text-[10px] text-rose-600 mt-1 max-w-[220px] truncate" title={run.revision_info.note}>
                                                    Dikembalikan: {run.revision_info.note}
                                                </div>
                                            )}
                                            {run.revision_info?.status === 'resubmitted' && run.status === 'pending_finance' && (
                                                <div className="text-[10px] text-amber-700 font-medium mt-0.5">
                                                    Hasil Revisi HR (ke-{run.revision_info.revision_count || 1})
                                                </div>
                                            )}
                                            {run.payment_batch && (
                                                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                                    Ref: {run.payment_batch.reference_number}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openDetailRun(run)}
                                                className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                            >
                                                Audit Rincian
                                            </button>
                                            {run.payment_batch && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setKopraBatch({
                                                            ...run.payment_batch,
                                                            period_month: run.period_month,
                                                            period_year: run.period_year,
                                                            total_amount: run.total_net,
                                                        })
                                                    }
                                                    className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 font-semibold"
                                                >
                                                    Kopra Mandiri
                                                </button>
                                            )}
                                            {run.status === 'pending_finance' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => openConfirmAction('verify', run)}
                                                        className="px-2.5 py-1 rounded-md bg-[#0E3A8F] text-white hover:bg-[#0A2D73] font-medium"
                                                    >
                                                        Setujui
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openConfirmAction('reject', run)}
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
                                                ? 'bg-[#0E3A8F] text-white border-[#0E3A8F] font-medium'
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
