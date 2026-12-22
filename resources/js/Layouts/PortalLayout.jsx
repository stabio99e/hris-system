import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

const ICON_PATHS = {
    dashboard: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
    users: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
    briefcase: 'M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0',
    network: 'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5',
    clock: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
    calendar: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
    wallet: 'M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3',
    award: 'M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0',
    document: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
    chart: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
    shield: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
    settings: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z',
};

const MenuIcon = ({ name, active }) => (
    <svg
        className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-500'}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.8"
    >
        <path strokeLinecap="round" strokeLinejoin="round" d={ICON_PATHS[name] || ICON_PATHS.dashboard} />
    </svg>
);

const PORTAL_MENUS = {
    manager: [
        {
            group: 'Menu Utama',
            items: [
                { label: 'Team Dashboard', href: '/portal/manager/dashboard', icon: 'dashboard' },
                { label: 'Team Attendance', href: '/portal/manager/attendance', icon: 'clock' },
                { label: 'Leave Approval', href: '/portal/manager/leave-approvals', icon: 'calendar' },
                { label: 'Reimbursement Approval', href: '/portal/manager/reimbursements', icon: 'wallet' },
                { label: 'Performance Review', href: '/portal/manager/performance', icon: 'award' },
                { label: 'Team Directory', href: '/portal/manager/directory', icon: 'users' },
            ],
        },
    ],
    hr: [
        {
            group: 'Menu Utama',
            items: [
                { label: 'Ringkasan & Analitik', href: '/portal/hr/dashboard', icon: 'dashboard' },
                { label: 'Employee Database', href: '/portal/hr/employees', icon: 'users' },
                { label: 'Monitoring Absensi', href: '/portal/hr/attendances', icon: 'clock' },
                { label: 'Recruitment', href: '/portal/hr/recruitment', icon: 'briefcase' },
                { label: 'Organization Structure', href: '/portal/hr/organization', icon: 'network' },
                { label: 'Attendance Configuration', href: '/portal/hr/attendance-config', icon: 'clock' },
                { label: 'Shift & Work Schedule', href: '/portal/hr/shifts', icon: 'calendar' },
                { label: 'Leave Policy', href: '/portal/hr/leave-policies', icon: 'shield' },
            ],
        },
        {
            group: 'Payroll & Pengaturan',
            items: [
                { label: 'Payroll Processing', href: '/portal/hr/payroll', icon: 'wallet' },
                { label: 'Performance Management', href: '/portal/hr/performance', icon: 'award' },
                { label: 'Training Management', href: '/portal/hr/trainings', icon: 'award' },
                { label: 'Document Management', href: '/portal/hr/documents', icon: 'document' },
                { label: 'Reports & Analytics', href: '/portal/hr/reports', icon: 'chart' },
                { label: 'User Roles & Permissions', href: '/portal/hr/roles', icon: 'shield' },
                { label: 'Company Settings', href: '/portal/hr/settings', icon: 'settings' },
            ],
        },
    ],
    finance: [
        {
            group: 'Finance & Payroll',
            items: [
                { label: 'Finance Dashboard', href: '/portal/finance/dashboard', icon: 'dashboard' },
                { label: 'Reimbursement Verification', href: '/portal/finance/reimbursements', icon: 'shield' },
                { label: 'Expense Management', href: '/portal/finance/expenses', icon: 'wallet' },
                { label: 'Payroll Verification', href: '/portal/finance/payroll-verification', icon: 'document' },
                { label: 'Payment Status', href: '/portal/finance/payments', icon: 'clock' },
                { label: 'Financial Reports', href: '/portal/finance/reports', icon: 'chart' },
            ],
        },
    ],
};

export default function PortalLayout({ portal = 'hr', title = 'Ringkasan & Analitik', subtitle = 'Siklus Payroll Berjalan', children }) {
    const { url, props } = usePage();
    const user = props.auth?.user;
    const workspaces = props.workspaces?.length ? props.workspaces : [{ id: 1, name: 'Workspace', branches: [] }];

    const [selectedCompany, setSelectedCompany] = useState(props.currentCompanyId || workspaces[0]?.id || 1);
    const [selectedBranch, setSelectedBranch] = useState(props.currentBranchId || '');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const currentCompany = workspaces.find((w) => w.id === Number(selectedCompany)) || workspaces[0];
    const groups = PORTAL_MENUS[portal] || PORTAL_MENUS.hr;
    const allMenus = groups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.group })));
    const filteredMenus = allMenus.filter((m) => m.label.toLowerCase().includes(searchQuery.toLowerCase()));
    const initials = (user?.name || 'HR')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="h-screen overflow-hidden flex bg-[#F8FAFC] text-slate-900 font-sans antialiased">
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" />
            )}

            {/* Dark Sidebar (#0B0F17) */}
            <aside className={`fixed inset-y-0 left-0 z-40 w-[268px] h-screen bg-[#0B0F17] text-slate-300 flex flex-col justify-between border-r border-white/[0.06] shrink-0 transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex-1 overflow-y-auto min-h-0">
                    <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.06]">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-sm font-bold text-sm">
                                T
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-[15px] text-white tracking-tight">TepatHR</span>
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/[0.08] text-slate-300">Cloud</span>
                            </div>
                        </Link>
                    </div>

                    {/* Company Workspace Card */}
                    <div className="p-4 border-b border-white/[0.06] space-y-2">
                        <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">
                                {currentCompany?.name?.slice(0, 2).toUpperCase()}
                            </div>
                            <select
                                value={selectedCompany}
                                onChange={(e) => {
                                    const cid = Number(e.target.value);
                                    setSelectedCompany(cid);
                                    router.post('/portal/hr/switch-workspace', { company_id: cid });
                                }}
                                className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none"
                            >
                                {workspaces.map((w) => (
                                    <option key={w.id} value={w.id} className="bg-[#0B0F17]">{w.name}</option>
                                ))}
                            </select>
                        </div>
                        <Link
                            href="/portal/hr/settings"
                            className="block w-full text-center py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-[11px] font-medium text-emerald-400 border border-emerald-500/20 transition"
                        >
                            + Buat Workspace / Cabang
                        </Link>
                    </div>

                    {/* Role-based Grouped Navigation */}
                    <nav className="p-3 space-y-5">
                        {groups.map((grp) => (
                            <div key={grp.group}>
                                <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    {grp.group}
                                </div>
                                <div className="space-y-0.5">
                                    {grp.items.map((item) => {
                                        const isActive = url.startsWith(item.href);
                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition ${
                                                    isActive
                                                        ? 'bg-white/[0.08] text-white font-medium'
                                                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                                                }`}
                                            >
                                                <MenuIcon name={item.icon} active={isActive} />
                                                <span>{item.label}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>

                {/* Bottom User Card (Dynamic from Auth Session) */}
                <div className="p-4 border-t border-white/[0.06] space-y-2">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-700 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">{user?.name || 'User'}</div>
                            <div className="text-[11px] text-slate-400 truncate">{user?.email || ''}</div>
                        </div>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="block w-full text-center py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs text-slate-300 border border-white/[0.06] transition"
                    >
                        Keluar Sesi
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
                            aria-label="Buka menu"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                            </svg>
                        </button>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h1 className="text-sm font-bold text-slate-900 truncate">{title}</h1>
                                <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    {currentCompany?.name}
                                </span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">{subtitle}</div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <select
                            value={selectedBranch}
                            onChange={(e) => {
                                const bid = e.target.value ? Number(e.target.value) : null;
                                setSelectedBranch(bid || '');
                                router.post('/portal/hr/switch-workspace', { company_id: selectedCompany, branch_id: bid });
                            }}
                            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:outline-none"
                        >
                            <option value="">Semua Cabang ({currentCompany?.branches?.length || 0})</option>
                            {(currentCompany?.branches || []).map((b) => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => { setSearchQuery(''); setSearchOpen(true); }}
                            className="hidden md:flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-400 w-56 hover:border-slate-300 transition text-left"
                        >
                            <span>Cari menu atau karyawan...</span>
                            <kbd className="px-1.5 py-0.5 text-[10px] bg-white border border-slate-200 rounded text-slate-400">⌘K</kbd>
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-6 overflow-y-auto">{children}</main>
            </div>

            {/* Modal Search / Command Palette */}
            {searchOpen && (
                <div onClick={() => setSearchOpen(false)} className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/50 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="p-3 border-b border-slate-200 flex items-center gap-2.5">
                            <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                            </svg>
                            <input
                                type="text"
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Ketik nama menu atau nama karyawan..."
                                className="flex-1 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                            />
                            <button type="button" onClick={() => setSearchOpen(false)} className="text-xs text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                ESC
                            </button>
                        </div>
                        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                            {searchQuery.trim() && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchOpen(false);
                                        router.get('/portal/hr/employees', { search: searchQuery });
                                    }}
                                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs bg-emerald-50/70 text-emerald-800 hover:bg-emerald-50 text-left"
                                >
                                    <span>Cari karyawan: <strong>"{searchQuery}"</strong> di Employee Database</span>
                                    <span className="text-[11px] font-medium">Enter &rarr;</span>
                                </button>
                            )}
                            {filteredMenus.length === 0 && (
                                <div className="py-6 text-center text-xs text-slate-400">Menu tidak ditemukan.</div>
                            )}
                            {filteredMenus.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setSearchOpen(false)}
                                    className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-slate-100 transition"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <MenuIcon name={item.icon} active={url.startsWith(item.href)} />
                                        <span className="font-medium">{item.label}</span>
                                    </div>
                                    <span className="text-[11px] text-slate-400">{item.group}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
