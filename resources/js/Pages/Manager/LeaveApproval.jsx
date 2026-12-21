import React from 'react';
import { router } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function LeaveApproval({ requests = [] }) {
    const handleAction = (id, status) => {
        router.post(`/portal/manager/leave-approvals/${id}`, { status });
    };

    return (
        <PortalLayout portal="manager" title="Leave Approval">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Employee</th>
                            <th className="px-4 py-3">Dates</th>
                            <th className="px-4 py-3">Days</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-4 py-8 text-center text-slate-400">
                                    No pending leave requests.
                                </td>
                            </tr>
                        )}
                        {requests.map((req) => (
                            <tr key={req.id}>
                                <td className="px-4 py-3 font-medium">{req.employee?.full_name}</td>
                                <td className="px-4 py-3">{req.start_date} - {req.end_date}</td>
                                <td className="px-4 py-3">{req.total_days}</td>
                                <td className="px-4 py-3 capitalize">{req.status}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <button
                                        onClick={() => handleAction(req.id, 'approved_manager')}
                                        className="px-3 py-1 bg-emerald-600 text-white rounded text-xs"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleAction(req.id, 'rejected')}
                                        className="px-3 py-1 bg-rose-600 text-white rounded text-xs"
                                    >
                                        Reject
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
