import React, { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';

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
    trash: 'M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0',
};

const MenuIcon = ({ name, active }) => (
    <svg
        className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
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
            group: 'Overview',
            items: [
                { label: 'Team Dashboard', href: '/portal/manager/dashboard', icon: 'dashboard' },
                { label: 'Team Directory', href: '/portal/manager/directory', icon: 'users', perm: 'manager.directory.manage' },
            ],
        },
        {
            group: 'Approvals & Time',
            items: [
                { label: 'Team Attendance', href: '/portal/manager/attendance', icon: 'clock', perm: 'manager.attendance.manage', feature: 'attendance', minPlan: 'Absensi' },
                { label: 'Leave Approval', href: '/portal/manager/leave-approvals', icon: 'calendar', perm: 'manager.leaves.approve', feature: 'leave', minPlan: 'Absensi' },
                { label: 'Reimbursement Approval', href: '/portal/manager/reimbursements', icon: 'wallet', perm: 'manager.reimbursements.approve', feature: 'reimbursement', minPlan: 'Payroll' },
                { label: 'Performance Review', href: '/portal/manager/performance', icon: 'award', perm: 'manager.performance.review', feature: 'performance', minPlan: 'Absensi' },
            ],
        },
    ],
    hr: [
        {
            group: 'Utama',
            items: [
                { label: 'Dashboard HR', href: '/portal/hr/dashboard', icon: 'dashboard' },
                { label: 'Laporan & Analitik', href: '/portal/hr/reports', icon: 'chart', perm: 'hr.reports.view' },
            ],
        },
        {
            group: 'Karyawan & Organisasi',
            items: [
                { label: 'Data Karyawan', href: '/portal/hr/employees', icon: 'users', perm: 'hr.employees.manage' },
                { label: 'Struktur & Jabatan', href: '/portal/hr/organization', icon: 'network', perm: 'hr.organization.manage' },
                { label: 'Rekrutmen', href: '/portal/hr/recruitment', icon: 'briefcase', perm: 'hr.recruitment.manage', feature: 'recruitment', minPlan: 'Absensi' },
            ],
        },
        {
            group: 'Kehadiran & Payroll',
            items: [
                { label: 'Rekap Absensi', href: '/portal/hr/attendances', icon: 'clock', perm: 'hr.attendances.view', feature: 'attendance', minPlan: 'Absensi' },
                { label: 'Lokasi & Aturan Absen', href: '/portal/hr/attendance-config', icon: 'settings', perm: 'hr.attendance_config.manage', feature: 'attendance', minPlan: 'Absensi' },
                { label: 'Jadwal Shift', href: '/portal/hr/shifts', icon: 'calendar', perm: 'hr.shifts.manage', feature: 'shift', minPlan: 'Absensi' },
                { label: 'Cuti & Izin', href: '/portal/hr/leave-policies', icon: 'shield', perm: 'hr.leave_policies.manage', feature: 'leave', minPlan: 'Absensi' },
                { label: 'Payroll & 1721-A1', href: '/portal/hr/payroll', icon: 'wallet', perm: 'hr.payroll.run', feature: 'payroll', minPlan: 'Payroll' },
            ],
        },
        {
            group: 'Performa & Dokumen',
            items: [
                { label: 'KPI & Performa', href: '/portal/hr/performance', icon: 'award', perm: 'hr.performance.manage', feature: 'performance', minPlan: 'Absensi' },
                { label: 'Pelatihan & Sertifikasi', href: '/portal/hr/trainings', icon: 'award', perm: 'hr.trainings.manage', feature: 'training', minPlan: 'Absensi' },
                { label: 'Dokumen & Surat', href: '/portal/hr/documents', icon: 'document', perm: 'hr.documents.manage' },
            ],
        },
        {
            group: 'Pengaturan Sistem',
            items: [
                { label: 'Hak Akses (RBAC)', href: '/portal/hr/roles', icon: 'shield', perm: 'hr.roles.manage' },
                { label: 'Pengaturan Perusahaan', href: '/portal/hr/settings', icon: 'settings', perm: 'hr.settings.manage' },
                { label: 'Billing & Tagihan', href: '/portal/hr/billing', icon: 'wallet', perm: 'hr.settings.manage' },
                { label: 'Sampah (Trash)', href: '/portal/hr/trash', icon: 'trash', perm: 'hr.trash.manage' },
            ],
        },
    ],
    finance: [
        {
            group: 'Overview',
            items: [
                { label: 'Finance Dashboard', href: '/portal/finance/dashboard', icon: 'dashboard' },
                { label: 'Financial Reports', href: '/portal/finance/reports', icon: 'chart', perm: 'finance.reports.view' },
            ],
        },
        {
            group: 'Transactions',
            items: [
                { label: 'Reimbursement Verification', href: '/portal/finance/reimbursements', icon: 'shield', perm: 'finance.reimbursements.verify' },
                { label: 'Expense Management', href: '/portal/finance/expenses', icon: 'wallet', perm: 'finance.expenses.manage' },
                { label: 'Payroll Verification', href: '/portal/finance/payroll-verification', icon: 'document', perm: 'finance.payroll.verify' },
                { label: 'Payment Status', href: '/portal/finance/payments', icon: 'clock', perm: 'finance.payments.disburse' },
            ],
        },
    ],
};

export default function PortalLayout({ portal = 'hr', title = 'Dashboard', subtitle = '', children }) {
    const { url, props } = usePage();
    const user = props.auth?.user;
    const accessiblePortals = props.auth?.accessible_portals || [];
    const currentPlan = props.auth?.plan || null;
    const subscriptionExpired = !!props.subscriptionExpired;
    const planFeatures = currentPlan?.features || {};
    const hasFeature = (feature) => {
        if (!feature || !currentPlan) return true;
        return Boolean(planFeatures[feature]);
    };
    const userPerms = props.auth?.permissions || ['*'];
    const hasPerm = (perm) => {
        if (!perm || userPerms.includes('*')) return true;
        return userPerms.includes(perm);
    };
    const workspaces = props.workspaces?.length ? props.workspaces : [{ id: 1, name: 'Workspace', branches: [] }];

    const [selectedCompany, setSelectedCompany] = useState(props.currentCompanyId || workspaces[0]?.id || 1);
    const [selectedBranch, setSelectedBranch] = useState(props.currentBranchId || '');

    useEffect(() => {
        if (props.currentCompanyId) setSelectedCompany(props.currentCompanyId);
        setSelectedBranch(props.currentBranchId || '');
    }, [props.currentCompanyId, props.currentBranchId]);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [portalWidgetOpen, setPortalWidgetOpen] = useState(false);
    const [wsModalOpen, setWsModalOpen] = useState(false);
    const [wsTab, setWsTab] = useState('company');
    const [wsName, setWsName] = useState('');
    const [wsIndustry, setWsIndustry] = useState('');
    const [brName, setBrName] = useState('');
    const [brCode, setBrCode] = useState('');
    const [brCity, setBrCity] = useState('');
    const [brRadius, setBrRadius] = useState(100);
    const [wsSubmitting, setWsSubmitting] = useState(false);

    const rawGroups = PORTAL_MENUS[portal] || PORTAL_MENUS.hr;
    const groups = rawGroups
        .map((g) => ({
            ...g,
            items: g.items.filter((item) => hasPerm(item.perm)),
        }))
        .filter((g) => g.items.length > 0);

    // Buka semua grup menu secara default agar seluruh fitur langsung terlihat jelas
    const [openGroups, setOpenGroups] = useState(() => {
        const initial = {};
        groups.forEach((g) => {
            initial[g.group] = true;
        });
        return initial;
    });

    const toggleGroup = (name) => {
        setOpenGroups((prev) => ({ ...prev, [name]: !prev[name] }));
    };

    const currentCompany = workspaces.find((w) => w.id === Number(selectedCompany)) || workspaces[0];
    const allowedBranches = currentCompany?.branches || [];
    const canAllBranches = currentCompany?.can_all_branches ?? (portal === 'hr');
    const allMenus = groups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.group })));
    const filteredMenus = allMenus.filter((m) => m.label.toLowerCase().includes(searchQuery.toLowerCase()));

    const initials = (user?.name || 'HR')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="h-screen overflow-hidden flex bg-[#F4F7FC] text-slate-900 font-sans antialiased">
            <Head title={`TepatHR.ID - ${title}`} />
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-[#0A1E46]/45 lg:hidden" />
            )}

            {/* TepatHR.ID Brand Sidebar matching Landing Page */}
            <aside className={`fixed inset-y-0 left-0 z-40 w-[262px] h-screen bg-white border-r border-[#DCE5F5] flex flex-col justify-between shrink-0 transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Brand */}
                    <div className="h-16 px-5 flex items-center justify-between border-b border-[#E8EFFA] shrink-0">
                        <Link href="/" className="flex items-center">
                            <img
                                src="/assets/logo/logo.png"
                                alt="TepatHR.ID"
                                className="h-8 w-auto object-contain"
                            />
                        </Link>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#EEF3FC] border border-[#D4E2FA] text-[#0E3A8F]">
                            {portal}
                        </span>
                    </div>

                    {/* Compact Company Switcher */}
                    <div className="px-4 py-3 border-b border-[#E8EFFA] shrink-0">
                        <div className="flex items-center gap-1.5">
                            <div className="flex-1 min-w-0 px-2.5 py-2 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-[#0E3A8F] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                    {currentCompany?.name?.slice(0, 2).toUpperCase()}
                                </span>
                                {workspaces.length <= 1 && portal !== 'hr' ? (
                                    <span className="w-full text-xs font-bold text-[#0A1E46] truncate">
                                        {currentCompany?.name}
                                    </span>
                                ) : (
                                    <select
                                        value={selectedCompany}
                                        onChange={(e) => {
                                            const cid = Number(e.target.value);
                                            setSelectedCompany(cid);
                                            router.post('/portal/switch-workspace', { company_id: cid });
                                        }}
                                        className="w-full bg-transparent text-xs font-bold text-[#0A1E46] focus:outline-none truncate"
                                    >
                                        {workspaces.map((w) => (
                                            <option key={w.id} value={w.id}>{w.name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            {portal === 'hr' && hasPerm('hr.settings.manage') && (
                                <button
                                    type="button"
                                    onClick={() => setWsModalOpen(true)}
                                    title="Tambah Workspace / Cabang"
                                    className="w-9 h-9 rounded-xl bg-[#EEF3FC] hover:bg-[#0E3A8F] text-[#0E3A8F] hover:text-white border border-[#DCE5F5] flex items-center justify-center font-bold text-base shrink-0 transition"
                                >
                                    +
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Collapsible Grouped Navigation */}
                    <nav className="flex-1 overflow-y-auto p-3 space-y-2">
                        {groups.map((grp) => {
                            const isOpen = !!openGroups[grp.group];
                            return (
                                <div key={grp.group}>
                                    <button
                                        type="button"
                                        onClick={() => toggleGroup(grp.group)}
                                        className="w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-[#0E3A8F]"
                                    >
                                        <span>{grp.group}</span>
                                        <svg className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                        </svg>
                                    </button>
                                    {isOpen && (
                                        <div className="mt-0.5 space-y-0.5">
                                            {grp.items.map((item) => {
                                                const isActive = url.startsWith(item.href);
                                                const locked = !hasFeature(item.feature);
                                                return (
                                                    <Link
                                                        key={item.href}
                                                        href={item.href}
                                                        title={locked ? `Tersedia mulai paket ${item.minPlan}` : undefined}
                                                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] transition ${
                                                            isActive
                                                                ? 'bg-[#0A1E46] text-white font-semibold shadow-xs'
                                                                : locked
                                                                    ? 'text-slate-500 hover:bg-[#F4F7FC] hover:text-[#0A1E46]'
                                                                    : 'text-slate-600 hover:bg-[#EEF3FC] hover:text-[#0E3A8F]'
                                                        }`}
                                                    >
                                                        <span className="flex items-center gap-2.5 min-w-0">
                                                            <MenuIcon name={item.icon} active={isActive} />
                                                            <span className="truncate">{item.label}</span>
                                                        </span>
                                                        {locked && item.minPlan && (
                                                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase shrink-0 ${
                                                                item.minPlan === 'Payroll'
                                                                    ? 'bg-[#FEF3C7] text-[#92400E]'
                                                                    : 'bg-[#EEF3FC] text-[#0E3A8F]'
                                                            }`}>
                                                                {item.minPlan}
                                                            </span>
                                                        )}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>
                </div>

                {/* Bottom User Card */}
                <div className="p-3 border-t border-[#E8EFFA] space-y-2 shrink-0">
                    <div className="flex items-center gap-2.5 px-1">
                        <div className="w-8 h-8 rounded-full bg-[#0E3A8F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0A1E46] truncate">{user?.name || 'User'}</div>
                            <div className="text-[11px] text-slate-400 truncate">{user?.email || ''}</div>
                        </div>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="block w-full text-center py-1.5 rounded-xl bg-[#F1F5FD] hover:bg-[#E2ECFB] text-xs font-semibold text-[#0E3A8F] transition"
                    >
                        Keluar Sesi
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-[#DCE5F5] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-[#EEF3FC] hover:text-[#0E3A8F]"
                            aria-label="Buka menu"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                            </svg>
                        </button>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                <span className="uppercase font-bold text-[#0E3A8F]">{portal}</span>
                                <span>/</span>
                                <span className="text-[#0A1E46] font-bold truncate">{title}</span>
                            </div>
                            {subtitle && <div className="text-[11px] text-slate-500 truncate">{subtitle}</div>}
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => { setSearchQuery(''); setSearchOpen(true); }}
                            className="hidden md:flex items-center justify-between gap-3 bg-[#F4F7FC] border border-[#DCE5F5] rounded-xl px-3.5 py-1.5 text-xs text-slate-500 w-56 hover:border-[#0E3A8F]/40 transition text-left whitespace-nowrap"
                        >
                            <span>{portal === 'hr' ? 'Cari menu atau karyawan...' : 'Cari menu portal...'}</span>
                            <kbd className="px-1.5 py-0.5 text-[10px] bg-white border border-[#DCE5F5] rounded text-[#0E3A8F] font-semibold shrink-0">⌘K</kbd>
                        </button>
                        {!canAllBranches && allowedBranches.length <= 1 ? (
                            <div className="bg-[#F4F7FC] border border-[#DCE5F5] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0A1E46] flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5 text-[#0E3A8F] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                                </svg>
                                <span className="truncate">{allowedBranches[0]?.name || 'Cabang Aktif'}</span>
                            </div>
                        ) : (
                            <select
                                value={selectedBranch}
                                onChange={(e) => {
                                    const bid = e.target.value ? Number(e.target.value) : null;
                                    setSelectedBranch(bid || '');
                                    router.post('/portal/switch-workspace', { company_id: selectedCompany, branch_id: bid });
                                }}
                                className="bg-white border border-[#DCE5F5] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0A1E46] focus:outline-none focus:border-[#0E3A8F]"
                            >
                                {canAllBranches && (
                                    <option value="">Semua Cabang ({allowedBranches.length})</option>
                                )}
                                {allowedBranches.map((b) => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        )}
                    </div>
                </header>

                <main className="flex-1 p-6 overflow-y-auto">
                    {subscriptionExpired && (
                        <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
                            <div>
                                <strong>Masa aktif langganan berakhir.</strong> Akun karyawan dan menu lainnya dibekukan hingga tagihan diperpanjang.
                            </div>
                            <Link
                                href="/portal/hr/billing"
                                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
                            >
                                Buka Billing &amp; Tagihan &rarr;
                            </Link>
                        </div>
                    )}
                    {children}
                </main>

                {/* Floating Portal Switcher Widget (Bottom Right) */}
                {accessiblePortals.length > 1 && (
                    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
                        {portalWidgetOpen && (
                            <div className="mb-2.5 w-60 bg-white rounded-2xl border border-[#DCE5F5] shadow-xl p-2 space-y-1">
                                <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Ganti Mode Portal
                                </div>
                                {accessiblePortals.map((p) => {
                                    const active = portal === p;
                                    const meta = p === 'hr'
                                        ? { title: 'HR Portal', desc: 'Karyawan, absensi, shift & payroll' }
                                        : p === 'manager'
                                        ? { title: 'Manager Portal', desc: 'Tim cabang, cuti, lembur & KPI' }
                                        : { title: 'Finance Portal', desc: 'Verifikasi payroll, expense & CSV' };
                                    return (
                                        <Link
                                            key={p}
                                            href={`/portal/${p}/dashboard`}
                                            onClick={() => setPortalWidgetOpen(false)}
                                            className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                                                active
                                                    ? 'bg-[#0E3A8F] text-white'
                                                    : 'hover:bg-[#F4F7FC] text-[#0A1E46]'
                                            }`}
                                        >
                                            <div>
                                                <div className="text-xs font-bold">{meta.title}</div>
                                                <div className={`text-[10px] mt-0.5 ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                                                    {meta.desc}
                                                </div>
                                            </div>
                                            {active && (
                                                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setPortalWidgetOpen((v) => !v)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0A1E46] hover:bg-[#0E3A8F] text-white text-xs font-bold shadow-lg border border-white/15 transition"
                        >
                            <svg className="w-4 h-4 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                            </svg>
                            <span>Mode: {portal === 'hr' ? 'HR' : portal === 'manager' ? 'Manager' : 'Finance'}</span>
                            <svg className={`w-3.5 h-3.5 transition-transform ${portalWidgetOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>

            {/* Global Modal Buat Workspace / Cabang */}
            {portal === 'hr' && wsModalOpen && (
                <div onClick={() => setWsModalOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900">Kelola Workspace &amp; Cabang</h3>
                            <button type="button" onClick={() => setWsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                        </div>

                        <div className="px-6 pt-3 border-b border-slate-100 flex gap-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setWsTab('company')}
                                className={`pb-2.5 border-b-2 transition ${wsTab === 'company' ? 'border-[#0E3A8F] text-[#0E3A8F]' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
                            >
                                + Workspace Perusahaan
                            </button>
                            <button
                                type="button"
                                onClick={() => setWsTab('branch')}
                                className={`pb-2.5 border-b-2 transition ${wsTab === 'branch' ? 'border-[#0E3A8F] text-[#0E3A8F]' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
                            >
                                + Cabang ({currentCompany?.name})
                            </button>
                        </div>

                        {wsTab === 'company' ? (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setWsSubmitting(true);
                                    router.post('/portal/hr/workspaces', { name: wsName, industry: wsIndustry }, {
                                        preserveScroll: true,
                                        onFinish: () => setWsSubmitting(false),
                                        onSuccess: () => { setWsName(''); setWsIndustry(''); setWsModalOpen(false); },
                                    });
                                }}
                                className="p-6 space-y-4"
                            >
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Nama Perusahaan *</label>
                                    <input type="text" required value={wsName} onChange={(e) => setWsName(e.target.value)} placeholder="PT Anak Perusahaan" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Industri</label>
                                    <input type="text" value={wsIndustry} onChange={(e) => setWsIndustry(e.target.value)} placeholder="Teknologi, Retail, Logistik..." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                </div>
                                {props.errors?.name && <p className="text-xs text-rose-600">{props.errors.name}</p>}
                                <div className="flex justify-end gap-2 pt-2">
                                    <button type="button" onClick={() => setWsModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Batal</button>
                                    <button type="submit" disabled={wsSubmitting} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] disabled:opacity-50">
                                        {wsSubmitting ? 'Menyimpan...' : 'Buat Workspace'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setWsSubmitting(true);
                                    router.post('/portal/hr/branches', { name: brName, code: brCode, city: brCity, radius_meters: brRadius }, {
                                        preserveScroll: true,
                                        onFinish: () => setWsSubmitting(false),
                                        onSuccess: () => { setBrName(''); setBrCode(''); setBrCity(''); setWsModalOpen(false); },
                                    });
                                }}
                                className="p-6 space-y-4"
                            >
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Nama Cabang *</label>
                                        <input type="text" required value={brName} onChange={(e) => setBrName(e.target.value)} placeholder="Cabang Surabaya" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Kode Cabang</label>
                                        <input type="text" value={brCode} onChange={(e) => setBrCode(e.target.value.toUpperCase())} placeholder="SBY" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Kota</label>
                                        <input type="text" value={brCity} onChange={(e) => setBrCity(e.target.value)} placeholder="Surabaya" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Radius GPS (m)</label>
                                        <input type="number" min="10" value={brRadius} onChange={(e) => setBrRadius(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                                    </div>
                                </div>
                                {props.errors?.name && <p className="text-xs text-rose-600">{props.errors.name}</p>}
                                <div className="flex justify-end gap-2 pt-2">
                                    <button type="button" onClick={() => setWsModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-xs">Batal</button>
                                    <button type="submit" disabled={wsSubmitting} className="px-4 py-2 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] disabled:opacity-50">
                                        {wsSubmitting ? 'Menyimpan...' : 'Simpan Cabang'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Modal Search / Command Palette */}
            {searchOpen && (
                <div onClick={() => setSearchOpen(false)} className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/40 backdrop-blur-xs p-4">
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
                                placeholder={portal === 'hr' ? 'Ketik nama menu atau nama karyawan...' : 'Ketik nama menu...'}
                                className="flex-1 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                            />
                            <button type="button" onClick={() => setSearchOpen(false)} className="text-xs text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                ESC
                            </button>
                        </div>
                        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                            {portal === 'hr' && hasPerm('hr.employees.manage') && searchQuery.trim() && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchOpen(false);
                                        router.get('/portal/hr/employees', { search: searchQuery });
                                    }}
                                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs bg-slate-100 text-slate-900 hover:bg-slate-200 text-left"
                                >
                                    <span>Cari karyawan: <strong>"{searchQuery}"</strong> di Employee Database</span>
                                    <span className="text-[11px] font-medium">Enter &rarr;</span>
                                </button>
                            )}
                            {portal === 'finance' && searchQuery.trim() && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchOpen(false);
                                        router.get('/portal/finance/expenses', { search: searchQuery });
                                    }}
                                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs bg-slate-100 text-slate-900 hover:bg-slate-200 text-left"
                                >
                                    <span>Cari pengeluaran: <strong>"{searchQuery}"</strong> di Expense Management</span>
                                    <span className="text-[11px] font-medium">Enter &rarr;</span>
                                </button>
                            )}
                            {portal === 'manager' && searchQuery.trim() && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchOpen(false);
                                        router.get('/portal/manager/directory', { search: searchQuery });
                                    }}
                                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs bg-slate-100 text-slate-900 hover:bg-slate-200 text-left"
                                >
                                    <span>Cari anggota tim: <strong>"{searchQuery}"</strong> di Team Directory</span>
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
                                        <MenuIcon name={item.icon} active={false} />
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
