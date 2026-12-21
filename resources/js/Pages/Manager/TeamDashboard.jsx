import React from 'react';
import PortalLayout from '../../Layouts/PortalLayout';
import {
    Users, UserCheck, UserMinus, UserPlus, RefreshCw, CalendarCheck,
    Download, Sparkles, Check, X, Eye, ArrowRight
} from 'lucide-react';

export default function TeamDashboard({ stats = {} }) {
    const kpis = [
        { label: 'Total Employees', value: stats.total_team ?? '1.250', trend: '+10 this month', up: true, icon: Users, color: 'text-blue-600 bg-blue-50' },
        { label: 'Active', value: stats.present ?? '1.100', trend: '97% of total', up: true, icon: UserCheck, color: 'text-emerald-600 bg-emerald-50' },
        { label: 'Inactive / Leave', value: stats.pending_leaves ?? '150', trend: '-2% v last month', up: true, icon: UserMinus, color: 'text-amber-600 bg-amber-50' },
        { label: 'New Employee', value: '23', trend: 'in this month', up: true, icon: UserPlus, color: 'text-indigo-600 bg-indigo-50' },
        { label: 'Turnover Rate', value: '3,2%', trend: '0,5% v last month', up: false, icon: RefreshCw, color: 'text-rose-600 bg-rose-50' },
        { label: 'Avg. Attendance', value: '97,5%', trend: '1% v last month', up: false, icon: CalendarCheck, color: 'text-cyan-600 bg-cyan-50' },
    ];

    const approvals = [
        { name: 'Kathryn Murphy', type: 'Leave', badge: 'bg-blue-50 text-blue-600', detail: 'Annual Leave • 15-18 Jul 2026 • 4 Days' },
        { name: 'Luz Heaney', type: 'Overtime', badge: 'bg-amber-50 text-amber-600', detail: 'Sprint Deployment • 13 Jul 2026 • 5 Hours' },
        { name: 'Marshall Adams', type: 'Contract', badge: 'bg-emerald-50 text-emerald-600', detail: 'Renewal • 15-18 Jul 2026 • 4 Days' },
        { name: 'Leslie Mann', type: 'Overtime', badge: 'bg-amber-50 text-amber-600', detail: 'Annual Leave • 15-18 Jul 2026 • 4 Days' },
    ];

    return (
        <PortalLayout portal="manager" title="Dashboard">
            {/* Greeting & Report */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">Welcome back, Marjorie Koelpin!</h1>
                    <p className="text-xs text-slate-500 mt-0.5">A snapshot of your workforce, updated in real time.</p>
                </div>
                <button className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-sm self-start">
                    <Download className="w-3.5 h-3.5" />
                    Report
                </button>
            </div>

            {/* AI Insights Banner */}
            <div className="mb-5 p-4 rounded-xl bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 border border-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-indigo-700">AI detected 3 insights that need your attention today</div>
                        <div className="text-xs text-slate-600 mt-0.5">
                            2 employees are at high turnover risk • 5 contracts expiring this month • Attendance rate dropped 4% vs last week
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2.5">
                            {['Show Turnover Risk', 'Review Expiring Contracts', 'Attendance Analysis', 'Generate Monthly Report'].map((pill) => (
                                <button key={pill} className="px-2.5 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-medium text-slate-700 hover:bg-slate-50">
                                    {pill} &rsaquo;
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 self-start">
                    Dismiss
                </button>
            </div>

            {/* 6 KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-5">
                {kpis.map((k) => {
                    const Icon = k.icon;
                    return (
                        <div key={k.label} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
                            <div className={`w-8 h-8 rounded-lg ${k.color} flex items-center justify-center mb-3`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <div className="text-xs text-slate-500">{k.label}</div>
                            <div className="text-xl font-bold text-slate-900 mt-0.5">{k.value}</div>
                            <div className={`text-[11px] mt-1 ${k.up ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {k.trend}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Middle Row: Pending Approval + Att. Heatmap */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-slate-800 border-l-2 border-indigo-600 pl-2.5">Pending Approval</h2>
                        <button className="text-xs font-medium text-slate-600 hover:text-indigo-600 inline-flex items-center gap-1">
                            View All <ArrowRight className="w-3 h-3" />
                        </button>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {approvals.map((item) => (
                            <div key={item.name} className="py-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center shrink-0">
                                        {item.name.split(' ').map((n) => n[0]).join('')}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-xs font-semibold text-slate-800 truncate">{item.name}</div>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${item.badge}`}>{item.type}</span>
                                            <span className="text-[11px] text-slate-500 truncate">{item.detail}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <button className="p-1.5 rounded-lg border border-slate-200 text-emerald-600 hover:bg-emerald-50"><Check className="w-3.5 h-3.5" /></button>
                                    <button className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"><X className="w-3.5 h-3.5" /></button>
                                    <button className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"><Eye className="w-3.5 h-3.5" /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-slate-800 border-l-2 border-indigo-600 pl-2.5">Att. Heatmap</h2>
                        <span className="text-xs text-slate-500 border border-slate-200 rounded-md px-2 py-1">May-Jul</span>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                        {Array.from({ length: 49 }).map((_, idx) => {
                            const shades = ['bg-indigo-100', 'bg-indigo-200', 'bg-indigo-400', 'bg-indigo-500', 'bg-indigo-600'];
                            const shade = shades[(idx * 7) % shades.length];
                            return <div key={idx} className={`aspect-square rounded ${shade}`} />;
                        })}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3">
                        <span>High</span>
                        <div className="flex-1 mx-3 h-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-100" />
                        <span>Low</span>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Headcount Trend + Contract Types */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-800 border-l-2 border-indigo-600 pl-2.5">Headcount Trend</h2>
                            <p className="text-[11px] text-slate-400 pl-3 mt-0.5">Monthly employee growth over the past year</p>
                        </div>
                        <div className="flex bg-slate-100 rounded-lg p-0.5 text-[11px]">
                            {['3m', '6m', '1y', '3y'].map((t, i) => (
                                <button key={t} className={`px-2.5 py-1 rounded-md ${i === 1 ? 'bg-white shadow-sm font-medium text-slate-800' : 'text-slate-500'}`}>
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="h-44 flex items-end gap-3 pt-4 border-b border-slate-100">
                        {[65, 72, 78, 84, 80, 92].map((h, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                <div className="w-full bg-emerald-500/20 border-t-2 border-emerald-500 rounded-t" style={{ height: `${h}%` }} />
                                <span className="text-[10px] text-slate-400">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i]} 26</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5">
                    <h2 className="text-sm font-semibold text-slate-800 border-l-2 border-indigo-600 pl-2.5">Contract Types</h2>
                    <p className="text-[11px] text-slate-400 pl-3 mt-0.5 mb-4">Distribution of all employees</p>
                    <div className="flex items-center justify-center my-4">
                        <div className="w-28 h-28 rounded-full border-[12px] border-indigo-600 border-t-amber-400 border-l-slate-300 flex flex-col items-center justify-center">
                            <span className="text-base font-bold text-slate-900">1.250</span>
                            <span className="text-[10px] text-slate-400">Total</span>
                        </div>
                    </div>
                    <div className="space-y-2 text-xs">
                        <div className="flex justify-between"><span className="text-slate-600">● Permanent</span><span className="font-medium">850 (68%)</span></div>
                        <div className="flex justify-between"><span className="text-slate-600">● Contract</span><span className="font-medium">250 (20%)</span></div>
                        <div className="flex justify-between"><span className="text-slate-600">● Intern</span><span className="font-medium">150 (12%)</span></div>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
