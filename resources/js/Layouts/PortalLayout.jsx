import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, Activity, Users, Building2, Network, Briefcase,
    CalendarClock, FileCheck2, Wallet, Award, FileText, BarChart3,
    ShieldCheck, Settings, Search, Bell, ChevronDown, Building
} from 'lucide-react';

const PORTAL_MENUS = {
    manager: [
        { label: 'Team Dashboard', href: '/portal/manager/dashboard', icon: LayoutDashboard },
        { label: 'Team Attendance', href: '/portal/manager/attendance', icon: CalendarClock },
        { label: 'Leave Approval', href: '/portal/manager/leave-approvals', icon: FileCheck2 },
        { label: 'Reimbursement Approval', href: '/portal/manager/reimbursements', icon: Wallet },
        { label: 'Performance Review', href: '/portal/manager/performance', icon: Award },
        { label: 'Team Directory', href: '/portal/manager/directory', icon: Users },
    ],
    hr: [
        { label: 'Employee Database', href: '/portal/hr/employees', icon: Users },
        { label: 'Recruitment', href: '/portal/hr/recruitment', icon: Briefcase },
        { label: 'Organization Structure', href: '/portal/hr/organization', icon: Network },
        { label: 'Attendance Configuration', href: '/portal/hr/attendance-config', icon: CalendarClock },
        { label: 'Shift & Work Schedule', href: '/portal/hr/shifts', icon: Activity },
        { label: 'Leave Policy', href: '/portal/hr/leave-policies', icon: FileCheck2 },
        { label: 'Payroll Processing', href: '/portal/hr/payroll', icon: Wallet },
        { label: 'Performance Management', href: '/portal/hr/performance', icon: Award },
        { label: 'Training Management', href: '/portal/hr/trainings', icon: Award },
        { label: 'Document Management', href: '/portal/hr/documents', icon: FileText },
        { label: 'Reports & Analytics', href: '/portal/hr/reports', icon: BarChart3 },
        { label: 'User Roles & Permissions', href: '/portal/hr/roles', icon: ShieldCheck },
        { label: 'Company Settings', href: '/portal/hr/settings', icon: Settings },
    ],
    finance: [
        { label: 'Reimbursement Verification', href: '/portal/finance/reimbursements', icon: FileCheck2 },
        { label: 'Expense Management', href: '/portal/finance/expenses', icon: Wallet },
        { label: 'Payroll Verification', href: '/portal/finance/payroll-verification', icon: ShieldCheck },
        { label: 'Payment Status', href: '/portal/finance/payments', icon: Activity },
        { label: 'Financial Reports', href: '/portal/finance/reports', icon: BarChart3 },
    ],
};

export default function PortalLayout({ portal = 'manager', title = 'Dashboard', children }) {
    const { url, props } = usePage();
    const [activePortal, setActivePortal] = useState(portal);
    const workspaces = props.workspaces || [
        { id: 1, name: 'PT Maju Bersama', branches: [{ id: 1, name: 'HQ Jakarta' }, { id: 2, name: 'Cabang Surabaya' }] },
        { id: 2, name: 'PT Karya Nusantara', branches: [{ id: 3, name: 'Cabang Bandung' }] },
    ];
    const [selectedCompany, setSelectedCompany] = useState(workspaces[0]?.id || 1);
    const [selectedBranch, setSelectedBranch] = useState(workspaces[0]?.branches?.[0]?.id || '');

    const currentCompany = workspaces.find((w) => w.id === Number(selectedCompany));
    const menuItems = PORTAL_MENUS[activePortal] || [];

    return (
        <div className="min-h-screen flex bg-[#F8F9FB] text-slate-900 font-sans">
            {/* Dark Sidebar with subtle bottom-left blue glow */}
            <aside className="w-64 bg-[#111318] text-slate-300 flex flex-col shrink-0 relative overflow-hidden">
                <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-indigo-600/25 blur-3xl" />

                {/* Brand */}
                <div className="px-5 pt-5 pb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/30">
                            OP
                        </div>
                        <span className="text-white font-semibold tracking-tight text-base">OrbitPeople</span>
                    </div>
                </div>

                {/* Search Anything */}
                <div className="px-4 mb-3">
                    <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search Anything..."
                            className="w-full bg-[#1B1E26] text-xs text-slate-200 placeholder-slate-500 rounded-lg pl-8 pr-3 py-2 border border-white/5 focus:outline-none focus:border-indigo-500/50"
                        />
                    </div>
                </div>

                {/* Workspace & Branch Switcher */}
                <div className="px-4 mb-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 bg-[#1B1E26] rounded-lg px-2.5 py-1.5 border border-white/5">
                        <Building className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <select
                            value={selectedCompany}
                            onChange={(e) => {
                                const cid = Number(e.target.value);
                                setSelectedCompany(cid);
                                const comp = workspaces.find((w) => w.id === cid);
                                setSelectedBranch(comp?.branches?.[0]?.id || '');
                            }}
                            className="w-full bg-transparent text-xs text-slate-200 focus:outline-none"
                        >
                            {workspaces.map((w) => (
                                <option key={w.id} value={w.id} className="bg-[#1B1E26]">{w.name}</option>
                            ))}
                        </select>
                    </div>
                    <select
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch(e.target.value)}
                        className="w-full bg-[#1B1E26] text-[11px] text-slate-400 rounded-lg px-2.5 py-1.5 border border-white/5 focus:outline-none"
                    >
                        <option value="" className="bg-[#1B1E26]">All Branches</option>
                        {(currentCompany?.branches || []).map((b) => (
                            <option key={b.id} value={b.id} className="bg-[#1B1E26]">{b.name}</option>
                        ))}
                    </select>
                </div>

                {/* Portal Switcher */}
                <div className="px-4 pb-3 border-b border-white/5 flex gap-1">
                    {['manager', 'hr', 'finance'].map((p) => (
                        <button
                            key={p}
                            onClick={() => setActivePortal(p)}
                            className={`flex-1 py-1.5 text-[11px] font-medium rounded-md capitalize transition ${
                                activePortal === p
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5 relative z-10">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = url.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition ${
                                    isActive
                                        ? 'bg-white/10 text-white font-medium'
                                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-14 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between">
                    <div className="text-sm font-medium text-slate-600">{title}</div>
                    <div className="flex items-center gap-4">
                        <button className="relative p-1.5 text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-100">
                            <Bell className="w-4 h-4" />
                            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                2
                            </span>
                        </button>
                        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center">
                                MK
                            </div>
                            <div className="hidden sm:block text-left">
                                <div className="text-xs font-semibold text-slate-800">Marjorie Koelpin</div>
                                <div className="text-[11px] text-slate-400">{currentCompany?.name}</div>
                            </div>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-6 overflow-y-auto">{children}</main>
            </div>
        </div>
    );
}
