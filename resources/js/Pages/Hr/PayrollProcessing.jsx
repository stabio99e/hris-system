import React from 'react';
import { useForm } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function PayrollProcessing({ runs = [] }) {
    const { data, setData, post, processing } = useForm({
        period_month: new Date().getMonth() + 1,
        period_year: new Date().getFullYear(),
        cutoff_start: '',
        cutoff_end: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/portal/hr/payroll/run');
    };

    return (
        <PortalLayout portal="hr" title="Payroll Processing (BPJS & PPh 21 TER)">
            <form onSubmit={submit} className="bg-white p-5 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Month</label>
                    <input
                        type="number"
                        min="1"
                        max="12"
                        value={data.period_month}
                        onChange={(e) => setData('period_month', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Year</label>
                    <input
                        type="number"
                        value={data.period_year}
                        onChange={(e) => setData('period_year', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Cutoff Start</label>
                    <input
                        type="date"
                        value={data.cutoff_start}
                        onChange={(e) => setData('cutoff_start', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Cutoff End</label>
                    <input
                        type="date"
                        value={data.cutoff_end}
                        onChange={(e) => setData('cutoff_end', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                    />
                </div>
                <button
                    type="submit"
                    disabled={processing}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                    Run Payroll
                </button>
            </form>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Period</th>
                            <th className="px-4 py-3">Total Gross</th>
                            <th className="px-4 py-3">Total Net</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {runs.length === 0 && (
                            <tr>
                                <td colSpan="4" className="px-4 py-8 text-center text-slate-400">
                                    No payroll runs yet.
                                </td>
                            </tr>
                        )}
                        {runs.map((run) => (
                            <tr key={run.id}>
                                <td className="px-4 py-3 font-medium">{run.period_month}/{run.period_year}</td>
                                <td className="px-4 py-3">Rp {Number(run.total_gross).toLocaleString('id-ID')}</td>
                                <td className="px-4 py-3">Rp {Number(run.total_net).toLocaleString('id-ID')}</td>
                                <td className="px-4 py-3 capitalize">{run.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
