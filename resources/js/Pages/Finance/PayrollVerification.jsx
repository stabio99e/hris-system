import React from 'react';
import { router } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function PayrollVerification({ runs = [] }) {
    const verify = (id) => {
        router.post(`/portal/finance/payroll-verification/${id}/verify`);
    };

    return (
        <PortalLayout portal="finance" title="Payroll Verification">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Period</th>
                            <th className="px-4 py-3">Total Net</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {runs.length === 0 && (
                            <tr>
                                <td colSpan="4" className="px-4 py-8 text-center text-slate-400">
                                    No payroll runs awaiting verification.
                                </td>
                            </tr>
                        )}
                        {runs.map((run) => (
                            <tr key={run.id}>
                                <td className="px-4 py-3 font-medium">{run.period_month}/{run.period_year}</td>
                                <td className="px-4 py-3">Rp {Number(run.total_net).toLocaleString('id-ID')}</td>
                                <td className="px-4 py-3 capitalize">{run.status}</td>
                                <td className="px-4 py-3 text-right">
                                    <button
                                        onClick={() => verify(run.id)}
                                        className="px-3 py-1 bg-indigo-600 text-white rounded text-xs"
                                    >
                                        Verify & Approve
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
