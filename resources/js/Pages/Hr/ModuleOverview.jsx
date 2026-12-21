import React from 'react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function ModuleOverview({ title, description, items = [], columns = {} }) {
    const colKeys = Object.keys(columns);

    return (
        <PortalLayout portal="hr" title={title} subtitle={description}>
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">{title}</span>
                    <span className="text-xs text-slate-500">{items.length} data</span>
                </div>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                            {colKeys.map((key) => (
                                <th key={key} className="px-4 py-3 font-medium">{columns[key]}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {items.length === 0 && (
                            <tr>
                                <td colSpan={colKeys.length || 1} className="px-4 py-10 text-center text-slate-400">
                                    Belum ada data pada modul ini.
                                </td>
                            </tr>
                        )}
                        {items.map((item, idx) => (
                            <tr key={item.id ?? idx} className="hover:bg-slate-50/60">
                                {colKeys.map((key) => (
                                    <td key={key} className="px-4 py-3 text-slate-700">
                                        {item[key] ?? '-'}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PortalLayout>
    );
}
