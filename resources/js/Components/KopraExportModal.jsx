import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const rp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export default function KopraExportModal({
    open,
    batch = null,
    kopraSettings = {},
    onClose,
}) {
    const todayStr = new Date().toISOString().slice(0, 10);

    const [debitAccountNo, setDebitAccountNo] = useState(kopraSettings?.debit_account_no || '');
    const [transferDate, setTransferDate] = useState(todayStr);
    const [interbankMethod, setInterbankMethod] = useState(kopraSettings?.interbank_method || 'BI FAST');
    const [chargeInstruction, setChargeInstruction] = useState(kopraSettings?.charge_instruction || 'OUR');
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (open) {
            setDebitAccountNo(kopraSettings?.debit_account_no || '');
            setTransferDate(todayStr);
            setInterbankMethod(kopraSettings?.interbank_method || 'BI FAST');
            setChargeInstruction(kopraSettings?.charge_instruction || 'OUR');
            setErrorMsg('');
        }
    }, [open, batch?.id]);

    if (!open || !batch) return null;

    const triggerDownload = (format) => {
        const cleanAcc = String(debitAccountNo || '').replace(/\D+/g, '');
        if (!cleanAcc) {
            setErrorMsg('Nomor Rekening Debit Bank Mandiri perusahaan wajib diisi (hanya angka).');
            return;
        }
        setErrorMsg('');

        const params = new URLSearchParams({
            format,
            debit_account_no: cleanAcc,
            transfer_date: transferDate || todayStr,
            interbank_method: interbankMethod,
            charge_instruction: chargeInstruction,
        });

        window.location.href = `/portal/finance/payments/${batch.id}/export-kopra?${params.toString()}`;
    };

    const modalNode = (
        <div
            onClick={onClose}
            style={{ zIndex: 105 }}
            className="fixed inset-0 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-semibold text-slate-900">
                            Bulk Upload Payroll — Kopra by Mandiri
                        </h3>
                        <p className="text-xs text-slate-500">
                            Ref: <span className="font-mono font-medium text-slate-700">{batch.reference_number}</span>
                            {batch.period_month && batch.period_year ? ` • Periode ${batch.period_month}/${batch.period_year}` : ''}
                            {batch.total_amount !== undefined ? ` • ${rp(batch.total_amount)}` : ''}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl leading-none"
                    >
                        &times;
                    </button>
                </div>

                <div className="p-6 space-y-4 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-600 leading-relaxed">
                        File diekspor mengikuti struktur resmi <strong>INPUT TRANSACTION HERE</strong> Kopra Bank Mandiri (baris <strong>HEADER</strong> &amp; 23 kolom <strong>RECORDS</strong> + pemetaan otomatis 140+ kode SWIFT bank domestik seperti <code className="font-mono">BRINIDJA</code>, <code className="font-mono">CENAIDJA</code>, <code className="font-mono">BNINIDJA</code>, <code className="font-mono">BSMDIDJA</code>).
                    </div>

                    {errorMsg && (
                        <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-medium">
                            {errorMsg}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="sm:col-span-2">
                            <label className="block font-semibold text-slate-700 mb-1">
                                Debit Account No. (No. Rekening Giro/Payroll Mandiri Perusahaan) *
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                value={debitAccountNo}
                                onChange={(e) => setDebitAccountNo(e.target.value.replace(/\D+/g, ''))}
                                placeholder="Contoh: 1234567890993"
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-slate-900"
                            />
                            <p className="mt-1 text-[11px] text-slate-400">
                                Otomatis tersimpan untuk proses ekspor payroll bulan berikutnya (diisi ke sel <code className="font-mono">C14</code>).
                            </p>
                        </div>

                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                                Transfer Date (Tanggal Eksekusi) *
                            </label>
                            <input
                                type="date"
                                value={transferDate}
                                onChange={(e) => setTransferDate(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-slate-900"
                            />
                            <p className="mt-1 text-[10px] text-slate-400">
                                Hari ini = Immediate &bull; Tanggal maju = Pukul 05:00 WIB
                            </p>
                        </div>

                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                                Beban Biaya (Charge Instruction)
                            </label>
                            <select
                                value={chargeInstruction}
                                onChange={(e) => setChargeInstruction(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white focus:outline-none focus:border-slate-900"
                            >
                                <option value="OUR">OUR — Ditanggung Perusahaan</option>
                                <option value="BEN">BEN — Ditanggung Penerima</option>
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block font-semibold text-slate-700 mb-1">
                                Metode Transfer Antarbank (Rekening Selain Mandiri)
                            </label>
                            <select
                                value={interbankMethod}
                                onChange={(e) => setInterbankMethod(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white focus:outline-none focus:border-slate-900"
                            >
                                <option value="BI FAST">BI FAST (Rekomendasi — Mandiri otomatis In-House, Bank lain BI FAST)</option>
                                <option value="Online">Online (Mandiri otomatis In-House, Bank lain Realtime Online)</option>
                                <option value="SKN">SKN / Kliring BI (Mandiri otomatis In-House, Bank lain SKN)</option>
                                <option value="RTGS">RTGS (Mandiri otomatis In-House, Bank lain RTGS)</option>
                                <option value="In-House">Priority Payroll 00:00 (Semua baris In-House Sesama Mandiri)</option>
                            </select>
                        </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                        <a
                            href={`/portal/finance/payments/${batch.id}/export-csv`}
                            className="text-[11px] text-slate-500 hover:text-slate-900 underline"
                        >
                            Unduh CSV Rekap Umum
                        </a>

                        <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => triggerDownload('xlsx')}
                                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-50 transition"
                            >
                                Excel Resmi Kopra (.xlsx)
                            </button>
                            <button
                                type="button"
                                onClick={() => triggerDownload('csv')}
                                className="px-4 py-2 rounded-lg bg-[#0B0F17] text-white font-semibold hover:bg-slate-800 transition"
                            >
                                Download CSV Kopra (.csv)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
