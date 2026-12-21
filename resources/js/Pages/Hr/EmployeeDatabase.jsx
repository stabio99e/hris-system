import React from 'react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function EmployeeDatabase({ employees = [] }) {
    return (
        <PortalLayout portal="hr" title="Employee Database">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-700">All Employees</span>
                    <button className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg">
                        + Add Employee
                    </button>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">NIK</th>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Branch</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {employees.length === 0 && (
                            <tr>
                                <td colSpan="4" className="px-4 py-8 text-center text-slate-400">
                                    No employees found.
                                </td>
                            </tr>
                        )}
                        {employees.map((emp) => (
                            <tr key={emp.id}>
                                <td className="px-4 py-3 font-mono text-xs">{emp.employee_code}</td>
                                <td className="px-4 py-3 font-medium">{emp.full_name}</td>
                                <td className="px-4 py-3">{emp.branch?.name}</td>
                                <td className="px-4 py-3 capitalize">{emp.employment_status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
