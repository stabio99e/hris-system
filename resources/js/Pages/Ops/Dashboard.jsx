import React, { Suspense, lazy, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';

const OpsBlogManager = lazy(() => import('../../Components/OpsBlogManager'));
const RichTextEditor = lazy(() => import('../../Components/RichTextEditor'));

const NAV_ITEMS = [
    {
        id: 'overview',
        label: 'Overview & Tenant',
        icon: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
    },
    {
        id: 'billing',
        label: 'Billing & Tagihan',
        icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z',
    },
    {
        id: 'transactions',
        label: 'Transaksi',
        icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
    },
    {
        id: 'zones',
        label: 'Storage Zones',
        superAdminOnly: true,
        icon: 'M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125',
    },
    {
        id: 'backups',
        label: 'Backup & Log',
        superAdminOnly: true,
        icon: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
    },
    {
        id: 'logs',
        label: 'Log Laravel',
        superAdminOnly: true,
        icon: 'M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z',
    },
    {
        id: 'audit',
        label: 'Audit Logs',
        superAdminOnly: true,
        icon: 'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z',
    },
    {
        id: 'security',
        label: 'Keamanan & CDN',
        superAdminOnly: true,
        icon: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
    },
    {
        id: 'blog',
        label: 'Blog & Artikel SEO',
        icon: 'M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z',
    },
    {
        id: 'announcements',
        label: 'Pengumuman',
        icon: 'M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 110-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 01-1.44-4.282m3.102.069a18.03 18.03 0 01-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 018.835 2.535M10.34 6.66a23.847 23.847 0 008.835-2.535m0 0A23.74 23.74 0 0018.795 3m.38 1.125a23.91 23.91 0 011.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 001.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 010 3.46',
    },
    {
        id: 'tripay',
        label: 'Payment Gateway (TriPay)',
        superAdminOnly: true,
        icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z',
    },
    {
        id: 'ops-users',
        label: 'Admin & Staf Ops',
        superAdminOnly: true,
        icon: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
    },
];

const ROLE_LABELS = {
    primary: 'Primary',
    failover: 'Failover',
    backup: 'Backup',
};

const HEALTH_DOT = {
    healthy: 'bg-emerald-500',
    degraded: 'bg-amber-500',
    offline: 'bg-rose-500',
};

export default function OpsDashboard({
    opsBasePath = '/platform-ops',
    operator = {},
    stats = {},
    localDisk = {},
    serverTelemetry = {},
    maintenanceMode = false,
    maintenanceMessage = '',
    tripay = {},
    transactions = [],
    opsUsers = [],
    charts = {},
    laravelLog = {},
    zones = [],
    tenants = [],
    backupLogs = [],
    auditLogs = [],
    announcements = [],
    s3DriverInstalled = false,
    blog = { articles: [], categories: [], tags: [], geminiConfigured: false },
    security = {},
}) {
    const { props } = usePage();
    const flashSuccess = props?.flash?.success;
    const pageErrors = props?.errors || {};

    const isSuperAdmin = operator?.is_super_admin !== false;
    const visibleNavItems = NAV_ITEMS.filter((item) => !item.superAdminOnly || isSuperAdmin);

    const [activeTab, setActiveTab] = useState(() => {
        if (typeof window !== 'undefined') {
            const tabParam = new URLSearchParams(window.location.search).get('tab');
            const allowed = visibleNavItems.map((i) => i.id);
            if (allowed.includes(tabParam)) {
                return tabParam;
            }
        }
        return 'overview';
    });
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [tenantSearch, setTenantSearch] = useState('');
    const [billingFilter, setBillingFilter] = useState('all');
    const [maintenanceInput, setMaintenanceInput] = useState(maintenanceMessage || '');
    const [txStatusFilter, setTxStatusFilter] = useState('ALL');
    const [txSearch, setTxSearch] = useState('');
    const [checkingTxId, setCheckingTxId] = useState(null);
    const opsUserForm = useForm({
        name: '',
        email: '',
        password: '',
        platform_role: 'staff',
    });
    const [syncingTripay, setSyncingTripay] = useState(false);
    const tripayForm = useForm({
        enabled: !!tripay.enabled,
        mode: tripay.mode || 'sandbox',
        merchant_code: tripay.merchant_code || '',
        api_key: '',
        private_key: '',
    });

    const submitTripayConfig = (e) => {
        e.preventDefault();
        tripayForm.post(`${opsBasePath}/tripay/config`, {
            preserveScroll: true,
            onSuccess: () => {
                tripayForm.setData('api_key', '');
                tripayForm.setData('private_key', '');
            },
        });
    };

    const handleSyncTripayChannels = () => {
        setSyncingTripay(true);
        router.post(`${opsBasePath}/tripay/sync-channels`, {}, {
            preserveScroll: true,
            onFinish: () => setSyncingTripay(false),
        });
    };
    const [billingSearch, setBillingSearch] = useState('');
    const [editingBillingTenant, setEditingBillingTenant] = useState(null);
    const [editingCareerTenant, setEditingCareerTenant] = useState(null);
    const [addingEmployeeTenant, setAddingEmployeeTenant] = useState(null);
    const [auditSearch, setAuditSearch] = useState('');

    const tenantEmployeeForm = useForm({
        full_name: '',
        employee_code: '',
        email: '',
        password: '',
        phone: '',
        role: 'employee',
    });

    const openAddEmployeeModal = (t) => {
        setAddingEmployeeTenant(t);
        tenantEmployeeForm.reset();
    };

    const submitTenantEmployee = (e) => {
        e.preventDefault();
        if (!addingEmployeeTenant) return;
        tenantEmployeeForm.post(`${opsBasePath}/tenants/${addingEmployeeTenant.id}/employees`, {
            preserveScroll: true,
            onSuccess: () => {
                setAddingEmployeeTenant(null);
                tenantEmployeeForm.reset();
            },
        });
    };

    const careerModerationForm = useForm({
        career_suspended_by_ops: false,
        career_enabled: true,
        career_suspended_reason: '',
    });

    const openCareerModal = (t) => {
        setEditingCareerTenant(t);
        careerModerationForm.setData({
            career_suspended_by_ops: !!t.career_suspended_by_ops,
            career_enabled: t.career_enabled !== false,
            career_suspended_reason: t.career_suspended_reason || '',
        });
    };

    const submitCareerModeration = (e) => {
        e.preventDefault();
        if (!editingCareerTenant) return;
        careerModerationForm.post(`${opsBasePath}/tenants/${editingCareerTenant.id}/career-portal`, {
            preserveScroll: true,
            onSuccess: () => setEditingCareerTenant(null),
        });
    };

    const billingForm = useForm({
        subscription_plan: 'full_service',
        billing_mode: 'per_employee',
        billing_per_employee: '0',
        billing_amount: '0',
        billing_cycle: 'monthly',
        subscription_status: 'active',
        subscription_ends_at: '',
        extend_months: '0',
        billing_notes: '',
    });

    const openBillingModal = (t) => {
        setEditingBillingTenant(t);
        billingForm.setData({
            subscription_plan: t.subscription_plan || 'full_service',
            billing_mode: t.billing_mode || 'per_employee',
            billing_per_employee: String(t.billing_per_employee || 0),
            billing_amount: String(t.flat_billing_amount ?? t.billing_amount ?? 0),
            billing_cycle: t.billing_cycle || 'monthly',
            subscription_status: t.subscription_status || 'active',
            subscription_ends_at: t.effective_due_at || '',
            extend_months: '0',
            billing_notes: t.billing_notes || '',
        });
    };

    const submitBilling = (e) => {
        e.preventDefault();
        if (!editingBillingTenant) return;
        billingForm.post(`${opsBasePath}/tenants/${editingBillingTenant.id}/billing`, {
            preserveScroll: true,
            onSuccess: () => setEditingBillingTenant(null),
        });
    };
    const [editingAnnouncementId, setEditingAnnouncementId] = useState(null);

    const announcementForm = useForm({
        title: '',
        badge: 'INFO',
        summary: '',
        content: '',
        bg_color: '#0A1E46',
        is_active: true,
    });

    const submitAnnouncement = (e) => {
        e.preventDefault();
        if (editingAnnouncementId) {
            announcementForm.put(`${opsBasePath}/announcements/${editingAnnouncementId}`, {
                preserveScroll: true,
                onSuccess: () => {
                    announcementForm.reset();
                    setEditingAnnouncementId(null);
                },
            });
        } else {
            announcementForm.post(`${opsBasePath}/announcements`, {
                preserveScroll: true,
                onSuccess: () => announcementForm.reset(),
            });
        }
    };

    const startEditAnnouncement = (item) => {
        setEditingAnnouncementId(item.id);
        announcementForm.setData({
            title: item.title || '',
            badge: item.badge || 'INFO',
            summary: item.summary || '',
            content: item.content || '',
            bg_color: item.bg_color || '#0A1E46',
            is_active: !!item.is_active,
        });
    };
    const [logLevelFilter, setLogLevelFilter] = useState('ALL');
    const [logSearch, setLogSearch] = useState('');
    const [expandedLogId, setExpandedLogId] = useState(null);
    const [chartMetric, setChartMetric] = useState('attendances');
    const [refreshing, setRefreshing] = useState(false);
    const [zoneModalOpen, setZoneModalOpen] = useState(false);
    const [editingZone, setEditingZone] = useState(null);
    const [migrateModalOpen, setMigrateModalOpen] = useState(false);

    const zoneForm = useForm({
        code: '',
        name: '',
        driver: 's3',
        role: 'failover',
        priority: 20,
        auto_offload_threshold_percent: 80,
        max_quota_gb: '',
        endpoint: '',
        region: 'auto',
        bucket: '',
        cdn_base_url: security.cdnBaseUrl || '',
        access_key: '',
        secret_key: '',
        notes: '',
        is_active: true,
    });

    const migrateForm = useForm({
        source_zone_id: zones[0]?.id || '',
        target_zone_id: zones[1]?.id || '',
        limit: 100,
    });

    const openCreateZone = () => {
        setEditingZone(null);
        zoneForm.setData({
            code: '',
            name: '',
            driver: 's3',
            role: 'failover',
            priority: 20,
            auto_offload_threshold_percent: 80,
            max_quota_gb: '',
            endpoint: '',
            region: 'auto',
            bucket: '',
            cdn_base_url: security.cdnBaseUrl || '',
            access_key: '',
            secret_key: '',
            notes: '',
            is_active: true,
        });
        zoneForm.clearErrors();
        setZoneModalOpen(true);
    };

    const openEditZone = (zone) => {
        setEditingZone(zone);
        zoneForm.setData({
            code: zone.code,
            name: zone.name,
            driver: zone.driver,
            role: zone.role,
            priority: zone.priority,
            auto_offload_threshold_percent: zone.auto_offload_threshold_percent,
            max_quota_gb: zone.max_quota_gb ?? '',
            endpoint: zone.endpoint || '',
            region: zone.region || 'auto',
            bucket: zone.bucket || '',
            cdn_base_url: zone.cdn_base_url || '',
            access_key: '',
            secret_key: '',
            notes: zone.notes || '',
            is_active: zone.is_active,
        });
        zoneForm.clearErrors();
        setZoneModalOpen(true);
    };

    const submitZone = (e) => {
        e.preventDefault();
        if (editingZone) {
            zoneForm.put(`${opsBasePath}/zones/${editingZone.id}`, {
                preserveScroll: true,
                onSuccess: () => setZoneModalOpen(false),
            });
        } else {
            zoneForm.post(`${opsBasePath}/zones`, {
                preserveScroll: true,
                onSuccess: () => setZoneModalOpen(false),
            });
        }
    };

    const submitMigrate = (e) => {
        e.preventDefault();
        migrateForm.post(`${opsBasePath}/zones/migrate`, {
            preserveScroll: true,
            onSuccess: () => setMigrateModalOpen(false),
        });
    };

    const handleTestZone = (id) => {
        router.post(`${opsBasePath}/zones/${id}/test`, {}, { preserveScroll: true });
    };

    const handleSetPrimary = (id) => {
        router.post(`${opsBasePath}/zones/${id}/set-primary`, {}, { preserveScroll: true });
    };

    const handleRunBackup = () => {
        router.post(`${opsBasePath}/backups/run`, {}, { preserveScroll: true });
    };

    const handlePinTenantZone = (companyId, zoneId) => {
        router.put(
            `${opsBasePath}/tenants/${companyId}/zone`,
            { pinned_storage_zone_id: zoneId || null },
            { preserveScroll: true }
        );
    };

    const handleUpdateTenantPlan = (companyId, plan, maxEmployees) => {
        router.put(
            `${opsBasePath}/tenants/${companyId}/plan`,
            {
                subscription_plan: plan,
                max_employees: maxEmployees || null,
            },
            { preserveScroll: true }
        );
    };

    const handleLogout = () => {
        router.post(`${opsBasePath}/logout`);
    };

    const handleRefreshMetrics = () => {
        setRefreshing(true);
        router.reload({
            only: ['stats', 'localDisk', 'serverTelemetry', 'charts', 'laravelLog'],
            onFinish: () => setRefreshing(false),
        });
    };

    const handleClearLog = () => {
        if (window.confirm('Kosongkan seluruh isi storage/logs/laravel.log?')) {
            router.post(`${opsBasePath}/logs/clear`, {}, { preserveScroll: true });
        }
    };

    const logEntries = laravelLog?.entries || [];
    const filteredLogEntries = logEntries.filter((entry) => {
        if (logLevelFilter !== 'ALL' && entry.level !== logLevelFilter) return false;
        const q = logSearch.trim().toLowerCase();
        if (!q) return true;
        return (
            (entry.message || '').toLowerCase().includes(q) ||
            (entry.trace || '').toLowerCase().includes(q) ||
            (entry.timestamp || '').toLowerCase().includes(q)
        );
    });

    const dailySeries = charts?.daily || [];
    const maxSeriesValue = Math.max(
        1,
        ...dailySeries.map((d) => Number(d[chartMetric] || 0))
    );
    const totalSeriesValue = dailySeries.reduce(
        (acc, d) => acc + Number(d[chartMetric] || 0),
        0
    );

    const billingTenants = [...tenants].sort((a, b) => {
        const da = a.days_remaining ?? 9999;
        const db = b.days_remaining ?? 9999;
        return da - db;
    });

    const dueSoonCount = billingTenants.filter((t) => t.days_remaining !== null && t.days_remaining >= 0 && t.days_remaining <= 7).length;
    const expiredCount = billingTenants.filter((t) => t.days_remaining !== null && t.days_remaining < 0).length;
    const totalScheduledBilling = billingTenants.reduce((acc, t) => acc + Number(t.billing_amount || 0), 0);

    const filteredBillingTenants = billingTenants.filter((t) => {
        if (billingFilter === 'due_soon' && !(t.days_remaining !== null && t.days_remaining >= 0 && t.days_remaining <= 7)) return false;
        if (billingFilter === 'expired' && !(t.days_remaining !== null && t.days_remaining < 0)) return false;
        if (billingFilter === 'trial' && t.subscription_status !== 'trial') return false;
        const q = billingSearch.trim().toLowerCase();
        if (!q) return true;
        return (
            (t.name || '').toLowerCase().includes(q) ||
            (t.owner_name || '').toLowerCase().includes(q) ||
            (t.owner_email || '').toLowerCase().includes(q)
        );
    });

    const filteredAuditLogs = (auditLogs || []).filter((log) => {
        const q = auditSearch.trim().toLowerCase();
        if (!q) return true;
        return (
            (log.action || '').toLowerCase().includes(q) ||
            (log.auditable_type || '').toLowerCase().includes(q) ||
            (log.company_name || '').toLowerCase().includes(q) ||
            (log.user_name || '').toLowerCase().includes(q) ||
            (log.user_email || '').toLowerCase().includes(q) ||
            (log.ip_address || '').toLowerCase().includes(q)
        );
    });

    const filteredTenants = tenants.filter((t) => {
        const q = tenantSearch.trim().toLowerCase();
        if (!q) return true;
        return (
            (t.name || '').toLowerCase().includes(q) ||
            (t.owner_name || '').toLowerCase().includes(q) ||
            (t.owner_email || '').toLowerCase().includes(q) ||
            (t.uuid || '').toLowerCase().includes(q)
        );
    });

    const diskPercent = Number(localDisk.usage_percent || 0);
    const diskHigh = diskPercent >= 80;
    const activeTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Overview';
    const initials = (operator.name || 'OP')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="h-screen overflow-hidden flex bg-[#F4F7FC] text-slate-900 font-sans antialiased">
            <Head title={`${activeTitle} — Ops TepatHR.ID`}>
                <meta name="robots" content="noindex, nofollow, noarchive" />
            </Head>

            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-[#0A1E46]/45 lg:hidden" />
            )}

            {/* Left Sidebar — konsisten dengan PortalLayout */}
            <aside className={`fixed inset-y-0 left-0 z-40 w-[256px] h-screen bg-white border-r border-[#DCE5F5] flex flex-col justify-between shrink-0 transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="h-16 px-5 flex items-center justify-between border-b border-[#E8EFFA] shrink-0">
                        <img
                            src="/assets/logo/logo.png"
                            alt="TepatHR.ID"
                            className="h-8 w-auto object-contain"
                        />
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${isSuperAdmin ? 'bg-[#0A1E46] text-white' : 'bg-sky-100 text-sky-800'}`}>
                            {isSuperAdmin ? 'SUPER ADMIN' : 'STAF OPS'}
                        </span>
                    </div>

                    <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                        <div className="px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Platform Control
                        </div>
                        {visibleNavItems.map((item) => {
                            const active = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        setActiveTab(item.id);
                                        setSidebarOpen(false);
                                    }}
                                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-left transition ${
                                        active
                                            ? 'bg-[#0A1E46] text-white font-semibold'
                                            : 'text-slate-600 hover:bg-[#EEF3FC] hover:text-[#0E3A8F]'
                                    }`}
                                >
                                    <svg
                                        className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                                    </svg>
                                    <span className="truncate">{item.label}</span>
                                </button>
                            );
                        })}

                        <div className="px-2.5 pt-4 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Registrasi & Billing
                        </div>
                        <Link
                            href="/registration-orders"
                            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] text-slate-600 hover:bg-[#EEF3FC] hover:text-[#0E3A8F] transition"
                        >
                            <span className="flex items-center gap-2.5 truncate">
                                <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                                </svg>
                                <span className="truncate">Order Registrasi</span>
                            </span>
                            {Number(stats.pending_orders_count || 0) > 0 && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[#FBBF24] text-[#0A1E46] text-[10px] font-extrabold tabular-nums">
                                    {stats.pending_orders_count}
                                </span>
                            )}
                        </Link>
                    </nav>
                </div>

                {/* Operator Footer */}
                <div className="p-3 border-t border-[#E8EFFA] space-y-2 shrink-0">
                    <div className="flex items-center gap-2.5 px-1">
                        <div className="w-8 h-8 rounded-full bg-[#0E3A8F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0A1E46] truncate">{operator.name || 'Operator'}</div>
                            <div className="text-[11px] text-slate-400 truncate font-mono">{operator.email}</div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="block w-full text-center py-1.5 rounded-xl bg-[#F1F5FD] hover:bg-[#E2ECFB] text-xs font-semibold text-[#0E3A8F] transition"
                    >
                        Keluar
                    </button>
                </div>
            </aside>

            {/* Main Area */}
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
                                <span className="font-mono font-semibold text-[#0E3A8F]">{security.opsDomain || 'ops.tepathr.id'}</span>
                                <span>/</span>
                                <span className="text-[#0A1E46] font-bold truncate">{activeTitle}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-xs shrink-0">
                        {isSuperAdmin && (
                        <button
                            type="button"
                            onClick={() => {
                                const nextState = !maintenanceMode;
                                const msg = nextState
                                    ? 'Aktifkan Mode Maintenance untuk Frontend Web? (API & Ops tetap online)'
                                    : 'Nonaktifkan Mode Maintenance dan kembalikan Web Frontend ke Online?';
                                if (window.confirm(msg)) {
                                    router.post(`${opsBasePath}/maintenance`, { enabled: nextState }, { preserveScroll: true });
                                }
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[11px] font-semibold transition ${
                                maintenanceMode
                                    ? 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
                                    : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                            }`}
                            title="Klik untuk mengaktifkan/menonaktifkan Maintenance Frontend (API & Ops tetap berjalan)"
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${maintenanceMode ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
                            {maintenanceMode ? 'Web: Maintenance' : 'Web: Online'}
                        </button>
                        )}
                        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F7FC] border border-[#DCE5F5] text-slate-600 font-mono text-[11px]">
                            <span className={`w-1.5 h-1.5 rounded-full ${diskHigh ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                            Disk {diskPercent}%
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] font-mono text-[11px] font-semibold">
                            {security.appEnv || 'production'}
                        </span>
                    </div>
                </header>

                <main className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-5">
                    {flashSuccess && (
                        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                            {flashSuccess}
                        </div>
                    )}
                    {Object.keys(pageErrors).length > 0 && (
                        <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-1">
                            {Object.values(pageErrors).map((err, idx) => (
                                <div key={idx}>{err}</div>
                            ))}
                        </div>
                    )}

                    {/* TAB 1: OVERVIEW & TENANTS */}
                    {activeTab === 'overview' && (
                        <div className="space-y-5">
                            {/* Compact Metric Strip */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                    <div className="text-[11px] font-semibold text-slate-500">Perusahaan</div>
                                    <div className="text-2xl font-extrabold text-[#0A1E46] mt-1 tabular-nums">{stats.companies_count ?? 0}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">{stats.users_count ?? 0} akun terdaftar</div>
                                </div>
                                <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                    <div className="text-[11px] font-semibold text-slate-500">Total Karyawan</div>
                                    <div className="text-2xl font-extrabold text-[#0A1E46] mt-1 tabular-nums">{stats.employees_count ?? 0}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">Aktif di seluruh tenant</div>
                                </div>
                                <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                    <div className="text-[11px] font-semibold text-slate-500">Berkas Privat</div>
                                    <div className="text-2xl font-extrabold text-[#0A1E46] mt-1 tabular-nums">{stats.total_files ?? 0}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">{stats.total_stored_formatted || '0 B'}</div>
                                </div>
                                <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                    <div className="text-[11px] font-semibold text-slate-500">Target Upload Aktif</div>
                                    <div className="text-sm font-bold text-[#0E3A8F] mt-1.5 truncate">
                                        {stats.active_target_zone || 'Local Private Server'}
                                    </div>
                                    <div className="text-[11px] text-slate-400 mt-1 font-mono">
                                        {stats.active_target_driver || 'local_private'}
                                    </div>
                                </div>
                            </div>

                            {/* VPS Uptime & Health Strip */}
                            <div className="bg-white rounded-xl border border-[#DCE5F5] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${serverTelemetry.db_online !== false ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                        <span className="font-bold text-[#0A1E46]">{serverTelemetry.hostname || 'VPS Server'}</span>
                                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                                            Online
                                        </span>
                                    </div>
                                    <div className="text-slate-500">
                                        Uptime: <strong className="text-[#0A1E46] tabular-nums">{serverTelemetry.uptime_formatted || '-'}</strong>
                                    </div>
                                    <div className="text-slate-500">
                                        DB Latency: <strong className="text-[#0A1E46] tabular-nums">{serverTelemetry.db_latency_ms ?? 0} ms</strong>
                                    </div>
                                    <div className="text-slate-500 hidden sm:block">
                                        PHP <strong className="text-[#0A1E46] font-mono">{serverTelemetry.php_version || '-'}</strong> • Laravel <strong className="text-[#0A1E46] font-mono">{serverTelemetry.laravel_version || '-'}</strong>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <span className="text-[11px] text-slate-400 font-mono">{serverTelemetry.server_time || ''}</span>
                                    <button
                                        type="button"
                                        onClick={handleRefreshMetrics}
                                        disabled={refreshing}
                                        className="px-3 py-1.5 rounded-lg border border-[#D4E0F2] bg-[#F4F7FC] hover:bg-[#E8EFFA] text-xs font-semibold text-[#0E3A8F] disabled:opacity-50 transition"
                                    >
                                        {refreshing ? 'Memuat...' : 'Refresh'}
                                    </button>
                                </div>
                            </div>

                            {/* Kontrol Maintenance Frontend (php artisan down / up) — Super Admin only */}
                            {isSuperAdmin && (
                            <div className={`rounded-xl border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${maintenanceMode ? 'bg-rose-50/70 border-rose-200' : 'bg-white border-[#DCE5F5]'}`}>
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${maintenanceMode ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
                                        <h3 className="text-xs font-bold text-[#0A1E46]">
                                            Kontrol Maintenance Frontend ({maintenanceMode ? 'Sedang Maintenance / 503' : 'Online'})
                                        </h3>
                                    </div>
                                    <p className="text-[11px] text-slate-500">
                                        Mengaktifkan <code className="font-mono text-[#0E3A8F]">php artisan down</code> khusus untuk frontend web &amp; portal karir. API (<code className="font-mono">api.tepathr.id</code>) dan Panel Ops (<code className="font-mono">ops.tepathr.id</code>) tetap berjalan normal.
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                                    <input
                                        type="text"
                                        value={maintenanceInput}
                                        onChange={(e) => setMaintenanceInput(e.target.value)}
                                        placeholder="Pesan maintenance opsional..."
                                        className="px-3 py-1.5 rounded-lg border border-[#D4E0F2] bg-white text-xs w-full sm:w-64 focus:outline-none focus:border-[#0E3A8F]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const nextState = !maintenanceMode;
                                            const msg = nextState
                                                ? 'Aktifkan Mode Maintenance untuk Frontend Web? (API & Ops tetap online)'
                                                : 'Nonaktifkan Mode Maintenance dan kembalikan Web Frontend ke Online?';
                                            if (window.confirm(msg)) {
                                                router.post(`${opsBasePath}/maintenance`, { enabled: nextState, message: maintenanceInput }, { preserveScroll: true });
                                            }
                                        }}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-bold text-white transition whitespace-nowrap ${
                                            maintenanceMode
                                                ? 'bg-emerald-600 hover:bg-emerald-700'
                                                : 'bg-rose-600 hover:bg-rose-700'
                                        }`}
                                    >
                                        {maintenanceMode ? 'Online-kan Web (artisan up)' : 'Aktifkan Maintenance (artisan down)'}
                                    </button>
                                </div>
                            </div>
                            )}

                            {/* 7-Day Activity Chart + VPS Resource Telemetry */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                {/* Left 2 cols: 7-Day Bar Chart */}
                                <div className="lg:col-span-2 bg-white rounded-xl border border-[#DCE5F5] p-5 flex flex-col justify-between">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                                        <div>
                                            <h2 className="text-sm font-bold text-[#0A1E46]">Aktivitas 7 Hari Terakhir</h2>
                                            <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                                                Total periode: <strong className="text-[#0A1E46]">{totalSeriesValue}</strong> entri
                                            </p>
                                        </div>
                                        <div className="inline-flex p-1 rounded-lg bg-[#F4F7FC] border border-[#DCE5F5] text-[11px] font-semibold">
                                            {[
                                                { id: 'attendances', label: 'Absensi' },
                                                { id: 'files', label: 'Berkas' },
                                                { id: 'orders', label: 'Order' },
                                            ].map((m) => (
                                                <button
                                                    key={m.id}
                                                    type="button"
                                                    onClick={() => setChartMetric(m.id)}
                                                    className={`px-2.5 py-1 rounded-md transition ${
                                                        chartMetric === m.id
                                                            ? 'bg-[#0E3A8F] text-white'
                                                            : 'text-slate-600 hover:text-[#0E3A8F]'
                                                    }`}
                                                >
                                                    {m.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="h-44 flex items-end justify-between gap-2.5 pt-4 border-b border-[#E8EFFA] pb-2">
                                        {dailySeries.map((item) => {
                                            const val = Number(item[chartMetric] || 0);
                                            const pct = val > 0 ? Math.max(8, Math.round((val / maxSeriesValue) * 100)) : 3;
                                            return (
                                                <div key={item.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group">
                                                    <span className="text-[11px] font-bold text-[#0A1E46] tabular-nums">
                                                        {val}
                                                    </span>
                                                    <div className="w-full max-w-[44px] flex-1 flex items-end">
                                                        <div
                                                            className={`w-full rounded-t-lg transition-all ${
                                                                val > 0 ? 'bg-[#0E3A8F] group-hover:bg-[#0A1E46]' : 'bg-[#E2ECFB]'
                                                            }`}
                                                            style={{ height: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="flex items-center justify-between gap-2.5 pt-2">
                                        {dailySeries.map((item) => (
                                            <div key={item.date} className="flex-1 text-center text-[11px] text-slate-500 font-medium">
                                                {item.label}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Right 1 col: VPS CPU / RAM / Disk / Queue */}
                                <div className="bg-white rounded-xl border border-[#DCE5F5] p-5 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-sm font-bold text-[#0A1E46]">Resource VPS</h2>
                                        <span className="text-[11px] text-slate-400 font-mono">
                                            {serverTelemetry.cpu_cores || 1} vCPU
                                        </span>
                                    </div>

                                    <div className="space-y-3.5 text-xs">
                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-semibold text-slate-600">CPU Load (1m)</span>
                                                <span className="font-bold text-[#0A1E46] tabular-nums">
                                                    {serverTelemetry.load_1m ?? 0} ({serverTelemetry.cpu_percent ?? 0}%)
                                                </span>
                                            </div>
                                            <div className="w-full h-2 bg-[#E8EFFA] rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${(serverTelemetry.cpu_percent ?? 0) >= 85 ? 'bg-rose-600' : 'bg-[#0E3A8F]'}`}
                                                    style={{ width: `${Math.min(100, Math.max(3, Number(serverTelemetry.cpu_percent || 0)))}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-semibold text-slate-600">Memori (RAM)</span>
                                                <span className="font-bold text-[#0A1E46] tabular-nums">
                                                    {serverTelemetry.ram_used_formatted} / {serverTelemetry.ram_total_formatted}
                                                </span>
                                            </div>
                                            <div className="w-full h-2 bg-[#E8EFFA] rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${(serverTelemetry.ram_percent ?? 0) >= 85 ? 'bg-rose-600' : 'bg-[#0A1E46]'}`}
                                                    style={{ width: `${Math.min(100, Math.max(3, Number(serverTelemetry.ram_percent || 0)))}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-semibold text-slate-600">Disk Server</span>
                                                <span className="font-bold text-[#0A1E46] tabular-nums">
                                                    {localDisk.used_formatted || '0 B'} / {localDisk.total_formatted || '0 B'} ({diskPercent}%)
                                                </span>
                                            </div>
                                            <div className="w-full h-2 bg-[#E8EFFA] rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${diskHigh ? 'bg-rose-600' : 'bg-[#0E3A8F]'}`}
                                                    style={{ width: `${Math.min(100, Math.max(2, diskPercent))}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-[#E8EFFA] grid grid-cols-2 gap-2.5 text-xs">
                                        <div className="p-2.5 rounded-lg bg-[#F4F7FC]">
                                            <div className="text-[10px] text-slate-500 font-semibold uppercase">Queue Pending</div>
                                            <div className="text-sm font-extrabold text-[#0A1E46] mt-0.5 tabular-nums">
                                                {serverTelemetry.queue_pending ?? 0}
                                            </div>
                                        </div>
                                        <div className="p-2.5 rounded-lg bg-[#F4F7FC]">
                                            <div className="text-[10px] text-slate-500 font-semibold uppercase">Queue Failed</div>
                                            <div className={`text-sm font-extrabold mt-0.5 tabular-nums ${(serverTelemetry.queue_failed ?? 0) > 0 ? 'text-rose-600' : 'text-[#0A1E46]'}`}>
                                                {serverTelemetry.queue_failed ?? 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {diskHigh && (
                                <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs text-rose-800">
                                    <span>Kapasitas disk lokal melewati 80%. Tambahkan Object Storage dan migrasikan berkas agar disk tetap lega.</span>
                                    <button type="button" onClick={() => setActiveTab('zones')} className="font-bold underline shrink-0 ml-3">
                                        Atur Zona
                                    </button>
                                </div>
                            )}

                            {/* Tenant Table */}
                            <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                                <div className="px-5 py-3.5 border-b border-[#E8EFFA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <h2 className="text-sm font-bold text-[#0A1E46]">Daftar Tenant ({filteredTenants.length})</h2>
                                    <input
                                        type="text"
                                        value={tenantSearch}
                                        onChange={(e) => setTenantSearch(e.target.value)}
                                        placeholder="Cari perusahaan, owner, email..."
                                        className="w-full sm:w-64 px-3 py-1.5 rounded-lg border border-[#D4E0F2] text-xs focus:outline-none focus:border-[#0E3A8F]"
                                    />
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-[#F8FAFD] border-b border-[#E8EFFA] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                <th className="px-5 py-2.5">Perusahaan</th>
                                                <th className="px-5 py-2.5">Owner</th>
                                                <th className="px-5 py-2.5">Modul Aktif</th>
                                                <th className="px-5 py-2.5">Cabang / Staf</th>
                                                <th className="px-5 py-2.5">Storage</th>
                                                <th className="px-5 py-2.5">Routing Zona</th>
                                                <th className="px-5 py-2.5 text-right">Portal Karir</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EEF3FA] text-xs">
                                            {filteredTenants.length === 0 ? (
                                                <tr>
                                                    <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                                                        Tidak ada data perusahaan.
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredTenants.map((t) => (
                                                    <tr key={t.id} className="hover:bg-[#F8FAFD]">
                                                        <td className="px-5 py-3">
                                                            <div className="font-semibold text-[#0A1E46]">{t.name}</div>
                                                            <div className="text-[11px] text-slate-400">#{t.id}{t.slug ? ` • ${t.slug}` : ''}</div>
                                                        </td>
                                                        <td className="px-5 py-3">
                                                            <div className="font-semibold text-slate-800">{t.owner_name || '-'}</div>
                                                            <div className="text-[11px] text-slate-400 font-mono">{t.owner_email || '-'}</div>
                                                        </td>
                                                        <td className="px-5 py-3">
                                                            <select
                                                                value={t.subscription_plan || 'full_service'}
                                                                onChange={(e) => handleUpdateTenantPlan(t.id, e.target.value, t.max_employees)}
                                                                className="px-2.5 py-1.5 rounded-lg border border-[#D4E0F2] bg-white text-xs font-semibold text-[#0E3A8F] focus:outline-none focus:border-[#0E3A8F]"
                                                            >
                                                                <option value="attendance">Modul Absensi</option>
                                                                <option value="payroll">Payroll Service</option>
                                                                <option value="full_service">Full Service</option>
                                                            </select>
                                                        </td>
                                                        <td className="px-5 py-3 text-slate-700 tabular-nums">
                                                            {t.branches_count} cabang • {t.employees_count} staf
                                                        </td>
                                                        <td className="px-5 py-3 text-slate-700 tabular-nums">
                                                            {t.files_count} file ({t.storage_formatted})
                                                        </td>
                                                        <td className="px-5 py-3">
                                                            <select
                                                                value={t.pinned_storage_zone_id || ''}
                                                                onChange={(e) => handlePinTenantZone(t.id, e.target.value)}
                                                                className="px-2.5 py-1.5 rounded-lg border border-[#D4E0F2] bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0E3A8F]"
                                                            >
                                                                <option value="">Otomatis</option>
                                                                {zones.map((z) => (
                                                                    <option key={z.id} value={z.id}>
                                                                        {z.name} ({z.code})
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td className="px-5 py-3 text-right">
                                                            <div className="inline-flex items-center gap-2">
                                                                {t.career_suspended_by_ops ? (
                                                                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">
                                                                        Suspended
                                                                    </span>
                                                                ) : t.career_enabled === false ? (
                                                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                                                                        Nonaktif HR
                                                                    </span>
                                                                ) : (
                                                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                                                        Aktif
                                                                    </span>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openCareerModal(t)}
                                                                    className="px-2.5 py-1 rounded-lg border border-[#D4E0F2] bg-white hover:bg-[#F5F8FD] text-[#0A1E46] font-semibold text-[11px]"
                                                                >
                                                                    Atur
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openAddEmployeeModal(t)}
                                                                    className="px-2.5 py-1 rounded-lg bg-[#EEF3FC] hover:bg-[#DCE5F5] text-[#0E3A8F] font-bold text-[11px]"
                                                                    title="Tambah akun karyawan / admin untuk tenant ini"
                                                                >
                                                                    + Akun
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 1B: BILLING & TAGIHAN USER */}
                    {activeTab === 'billing' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-white rounded-xl border border-amber-200 p-4">
                                    <div className="text-[11px] font-semibold text-amber-700 uppercase">Jatuh Tempo &le; 7 Hari</div>
                                    <div className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">{dueSoonCount}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">Perusahaan segera jatuh tempo</div>
                                </div>
                                <div className="bg-white rounded-xl border border-rose-200 p-4">
                                    <div className="text-[11px] font-semibold text-rose-700 uppercase">Lewat Jatuh Tempo</div>
                                    <div className="text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">{expiredCount}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">Perlu follow-up owner / perpanjang</div>
                                </div>
                                <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                    <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Perusahaan</div>
                                    <div className="text-2xl font-extrabold text-[#0A1E46] mt-1 tabular-nums">{tenants.length}</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">Diurutkan dari jatuh tempo terdekat</div>
                                </div>
                                <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                    <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Tagihan Terjadwal</div>
                                    <div className="text-xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                                        Rp {Number(totalScheduledBilling).toLocaleString('id-ID')}
                                    </div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">Akumulasi nominal negosiasi</div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                                <div className="px-5 py-4 border-b border-[#E8EFFA] flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {[
                                            { id: 'all', label: `Semua (${billingTenants.length})` },
                                            { id: 'due_soon', label: `Mendekati Jatuh Tempo (${dueSoonCount})` },
                                            { id: 'expired', label: `Lewat Jatuh Tempo (${expiredCount})` },
                                            { id: 'trial', label: 'Trial' },
                                        ].map((f) => (
                                            <button
                                                key={f.id}
                                                type="button"
                                                onClick={() => setBillingFilter(f.id)}
                                                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                                                    billingFilter === f.id
                                                        ? 'bg-[#0E3A8F] text-white'
                                                        : 'bg-[#F4F7FC] text-slate-600 hover:text-[#0E3A8F]'
                                                }`}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                    <input
                                        type="text"
                                        value={billingSearch}
                                        onChange={(e) => setBillingSearch(e.target.value)}
                                        placeholder="Cari perusahaan, nama owner, email..."
                                        className="w-full md:w-72 px-3 py-1.5 rounded-lg border border-[#D4E0F2] text-xs focus:outline-none focus:border-[#0E3A8F]"
                                    />
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead className="bg-[#F8FAFD] text-slate-500 uppercase text-[10px] border-b border-[#E8EFFA]">
                                            <tr>
                                                <th className="px-4 py-3">Perusahaan &amp; Karyawan</th>
                                                <th className="px-4 py-3">Owner / PIC</th>
                                                <th className="px-4 py-3">Status &amp; Jatuh Tempo</th>
                                                <th className="px-4 py-3">Nominal Tagihan</th>
                                                <th className="px-4 py-3 text-right">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EEF3FA]">
                                            {filteredBillingTenants.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" className="px-4 py-8 text-center text-slate-400">
                                                        Tidak ada data tagihan perusahaan yang cocok.
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredBillingTenants.map((t) => {
                                                    const d = t.days_remaining;
                                                    const dueBadge =
                                                        d === null
                                                            ? { text: 'Belum diset', cls: 'bg-slate-100 text-slate-600' }
                                                            : d < 0
                                                            ? { text: `Lewat ${Math.abs(d)} hari`, cls: 'bg-rose-50 text-rose-700 border border-rose-200' }
                                                            : d === 0
                                                            ? { text: 'Jatuh Tempo Hari Ini', cls: 'bg-rose-50 text-rose-700 border border-rose-200' }
                                                            : d <= 7
                                                            ? { text: `H-${d} hari`, cls: 'bg-amber-50 text-amber-800 border border-amber-200' }
                                                            : { text: `${d} hari lagi`, cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200' };

                                                    return (
                                                        <tr key={t.id} className="hover:bg-[#F8FAFD]">
                                                            <td className="px-4 py-3">
                                                                <div className="font-bold text-[#0A1E46]">{t.name}</div>
                                                                <div className="text-[11px] text-slate-500">
                                                                    {t.subscription_plan === 'attendance' ? 'Absensi & HRIS' : t.subscription_plan === 'payroll' ? 'Payroll Service' : 'Full Service'} &bull; {t.employees_count} karyawan aktif
                                                                    {t.max_employees ? ` / maks ${t.max_employees}` : ''}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <div className="font-semibold text-slate-800">{t.owner_name || '-'}</div>
                                                                <div className="text-[11px] text-slate-500 font-mono">{t.owner_email || '-'}</div>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <div className="flex flex-wrap items-center gap-1.5">
                                                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                                                                        {t.subscription_status || 'trial'}
                                                                    </span>
                                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${dueBadge.cls}`}>
                                                                        {dueBadge.text}
                                                                    </span>
                                                                </div>
                                                                <div className="text-[11px] text-slate-400 font-mono mt-1">
                                                                    s/d {t.effective_due_at || '-'}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <div className="font-mono font-bold text-[#0A1E46]">
                                                                    {Number(t.billing_amount || 0) > 0
                                                                        ? `Rp ${Number(t.billing_amount).toLocaleString('id-ID')} / ${t.billing_cycle === 'yearly' ? 'thn' : 'bln'}`
                                                                        : 'Belum diset'}
                                                                </div>
                                                                {t.billing_mode === 'per_employee' && Number(t.billing_per_employee || 0) > 0 && (
                                                                    <div className="text-[10px] text-[#0E3A8F] font-semibold">
                                                                        {t.employees_count} &times; Rp {Number(t.billing_per_employee).toLocaleString('id-ID')}/org
                                                                    </div>
                                                                )}
                                                                {t.billing_notes && (
                                                                    <div className="text-[11px] text-slate-500 truncate max-w-[200px]" title={t.billing_notes}>
                                                                        {t.billing_notes}
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3 text-right">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openBillingModal(t)}
                                                                    className="px-3 py-1.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white font-bold text-[11px]"
                                                                >
                                                                    Kelola Tagihan
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: STORAGE ZONES */}
                    {activeTab === 'zones' && (
                        <div className="space-y-4">
                            {!s3DriverInstalled && (
                                <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                                    Paket <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">league/flysystem-aws-s3-v3</code> belum terpasang. Local Private Server aktif; jalankan <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">composer require league/flysystem-aws-s3-v3</code> saat siap menghubungkan R2/S3/MinIO.
                                </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h2 className="text-sm font-bold text-[#0A1E46]">Daftar Storage Zone ({zones.length})</h2>
                                <div className="flex items-center gap-2">
                                    {zones.length >= 2 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                migrateForm.setData({
                                                    source_zone_id: zones[0]?.id || '',
                                                    target_zone_id: zones[1]?.id || '',
                                                    limit: 100,
                                                });
                                                setMigrateModalOpen(true);
                                            }}
                                            className="px-3.5 py-2 rounded-xl border border-[#D4E0F2] bg-white hover:bg-[#F4F7FC] text-xs font-semibold text-[#0A1E46]"
                                        >
                                            Migrasi Zona
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={openCreateZone}
                                        className="px-3.5 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold"
                                    >
                                        + Tambah Zone
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-[#F8FAFD] border-b border-[#E8EFFA] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                <th className="px-5 py-3">Zona</th>
                                                <th className="px-5 py-3">Peran & Driver</th>
                                                <th className="px-5 py-3">Kapasitas</th>
                                                <th className="px-5 py-3">Status</th>
                                                <th className="px-5 py-3 text-right">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EEF3FA] text-xs">
                                            {zones.map((z) => (
                                                <tr key={z.id} className="hover:bg-[#F8FAFD]">
                                                    <td className="px-5 py-3.5">
                                                        <div className="font-bold text-[#0A1E46]">{z.name}</div>
                                                        <div className="text-[11px] text-slate-400 font-mono">
                                                            {z.code}{z.bucket ? ` • bucket: ${z.bucket}` : ''}
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <div className="font-semibold text-slate-800">
                                                            {ROLE_LABELS[z.role] || z.role} <span className="text-slate-400 font-normal">(#{z.priority})</span>
                                                        </div>
                                                        <div className="text-[11px] text-slate-400 font-mono">
                                                            {z.driver} • offload {z.auto_offload_threshold_percent}%
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-3.5 tabular-nums text-slate-700">
                                                        <div className="font-semibold">{z.used_formatted}</div>
                                                        <div className="text-[11px] text-slate-400">{z.files_count} berkas</div>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 capitalize">
                                                            <span className={`w-2 h-2 rounded-full ${HEALTH_DOT[z.health_status] || 'bg-slate-400'}`} />
                                                            {z.health_status}
                                                        </span>
                                                        {!z.is_active && (
                                                            <div className="text-[10px] text-slate-400">Nonaktif</div>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleTestZone(z.id)}
                                                            className="px-2.5 py-1.5 rounded-lg border border-[#D4E0F2] bg-white hover:bg-[#F4F7FC] text-[11px] font-semibold text-slate-700"
                                                        >
                                                            Tes
                                                        </button>
                                                        {!(z.role === 'primary' && z.priority === 1) && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSetPrimary(z.id)}
                                                                className="px-2.5 py-1.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-[11px] font-semibold text-white"
                                                            >
                                                                Set Primary
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditZone(z)}
                                                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#0E3A8F] hover:bg-[#EEF3FC]"
                                                        >
                                                            Edit
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 3: BACKUP & LOG */}
                    {activeTab === 'backups' && (
                        <div className="space-y-4">
                            <div className="bg-white rounded-xl border border-[#DCE5F5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="text-xs text-slate-600">
                                    Menunggu replikasi backup: <strong className="text-[#0A1E46] tabular-nums">{stats.pending_backup_files ?? 0} berkas</strong>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleRunBackup}
                                    className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold shrink-0"
                                >
                                    Jalankan Replikasi Backup
                                </button>
                            </div>

                            <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-[#F8FAFD] border-b border-[#E8EFFA] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                <th className="px-5 py-3">Tipe</th>
                                                <th className="px-5 py-3">Rute</th>
                                                <th className="px-5 py-3">Status</th>
                                                <th className="px-5 py-3">Volume</th>
                                                <th className="px-5 py-3">Keterangan</th>
                                                <th className="px-5 py-3">Waktu</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EEF3FA] text-xs">
                                            {backupLogs.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                                                        Belum ada riwayat migrasi atau backup.
                                                    </td>
                                                </tr>
                                            ) : (
                                                backupLogs.map((log) => (
                                                    <tr key={log.id} className="hover:bg-[#F8FAFD]">
                                                        <td className="px-5 py-3 font-mono text-[11px] text-[#0A1E46]">{log.type}</td>
                                                        <td className="px-5 py-3 text-slate-700">{log.source_zone_name} &rarr; {log.target_zone_name}</td>
                                                        <td className="px-5 py-3">
                                                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                                                                log.status === 'completed'
                                                                    ? 'bg-emerald-50 text-emerald-700'
                                                                    : log.status === 'failed'
                                                                        ? 'bg-rose-50 text-rose-700'
                                                                        : 'bg-slate-100 text-slate-700'
                                                            }`}>
                                                                {log.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-3 tabular-nums text-slate-700">{log.files_processed} file ({log.bytes_formatted})</td>
                                                        <td className="px-5 py-3 text-slate-600 max-w-sm truncate">{log.error_message || log.summary || '-'}</td>
                                                        <td className="px-5 py-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">{log.finished_at}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 4: LOG LARAVEL */}
                    {activeTab === 'logs' && (
                        <div className="space-y-4">
                            <div className="bg-white rounded-xl border border-[#DCE5F5] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div className="text-xs text-slate-600 space-y-0.5">
                                    <div className="font-bold text-[#0A1E46] font-mono">
                                        {laravelLog?.path || 'storage/logs/laravel.log'}
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                        Ukuran: <strong className="text-slate-700">{laravelLog?.size_formatted || '0 B'}</strong>
                                        {laravelLog?.updated_at ? ` • Diperbarui ${laravelLog.updated_at}` : ''}
                                        {' • '}Menampilkan maks. 80 entri terbaru
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={handleRefreshMetrics}
                                        disabled={refreshing}
                                        className="px-3.5 py-2 rounded-xl border border-[#D4E0F2] bg-white hover:bg-[#F4F7FC] text-xs font-semibold text-[#0E3A8F] disabled:opacity-50"
                                    >
                                        {refreshing ? 'Memuat...' : 'Refresh Log'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleClearLog}
                                        className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700"
                                    >
                                        Kosongkan Log
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                                <div className="px-5 py-3.5 border-b border-[#E8EFFA] flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        {['ALL', 'ERROR', 'CRITICAL', 'WARNING', 'INFO'].map((lvl) => (
                                            <button
                                                key={lvl}
                                                type="button"
                                                onClick={() => setLogLevelFilter(lvl)}
                                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                                                    logLevelFilter === lvl
                                                        ? 'bg-[#0A1E46] text-white'
                                                        : 'bg-[#F4F7FC] text-slate-600 hover:text-[#0E3A8F]'
                                                }`}
                                            >
                                                {lvl === 'ALL' ? `Semua (${logEntries.length})` : lvl}
                                            </button>
                                        ))}
                                    </div>
                                    <input
                                        type="text"
                                        value={logSearch}
                                        onChange={(e) => setLogSearch(e.target.value)}
                                        placeholder="Cari pesan error / stack trace..."
                                        className="w-full md:w-72 px-3 py-1.5 rounded-lg border border-[#D4E0F2] text-xs focus:outline-none focus:border-[#0E3A8F]"
                                    />
                                </div>

                                <div className="divide-y divide-[#EEF3FA]">
                                    {filteredLogEntries.length === 0 ? (
                                        <div className="px-5 py-10 text-center text-xs text-slate-400">
                                            {laravelLog?.exists
                                                ? 'Tidak ada entri log yang cocok (atau log kosong).'
                                                : 'File storage/logs/laravel.log belum terbentuk.'}
                                        </div>
                                    ) : (
                                        filteredLogEntries.map((entry) => {
                                            const isExpanded = expandedLogId === entry.id;
                                            const levelColor =
                                                entry.level === 'ERROR' || entry.level === 'CRITICAL' || entry.level === 'EMERGENCY'
                                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                    : entry.level === 'WARNING'
                                                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                        : 'bg-[#EEF3FC] text-[#0E3A8F] border-[#D4E2FA]';

                                            return (
                                                <div key={entry.id} className="px-5 py-3.5 hover:bg-[#F8FAFD]">
                                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                                        <div className="flex items-start gap-2.5 min-w-0">
                                                            <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase shrink-0 mt-0.5 ${levelColor}`}>
                                                                {entry.level}
                                                            </span>
                                                            <div className="min-w-0">
                                                                <div className="text-xs font-semibold text-[#0A1E46] break-words font-mono">
                                                                    {entry.message}
                                                                </div>
                                                                <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                                                                    {entry.timestamp} • {entry.env}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {entry.trace && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setExpandedLogId(isExpanded ? null : entry.id)}
                                                                className="px-2.5 py-1 rounded-lg border border-[#D4E0F2] bg-white text-[11px] font-semibold text-[#0E3A8F] hover:bg-[#EEF3FC] shrink-0 self-start"
                                                            >
                                                                {isExpanded ? 'Tutup Trace' : 'Lihat Trace'}
                                                            </button>
                                                        )}
                                                    </div>
                                                    {isExpanded && entry.trace && (
                                                        <pre className="mt-3 p-3.5 rounded-xl bg-[#0A1E46] text-blue-100 text-[11px] font-mono overflow-x-auto max-h-80 leading-relaxed whitespace-pre-wrap break-all">
                                                            {entry.trace}
                                                        </pre>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 4B: AUDIT LOGS (DATABASE) */}
                    {activeTab === 'audit' && (
                        <div className="space-y-4">
                            <div className="bg-white rounded-xl border border-[#DCE5F5] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div className="text-xs text-slate-600">
                                    <div className="font-bold text-[#0A1E46]">Audit Logs Aktivitas Tenant &amp; Sistem (Tabel audit_logs)</div>
                                    <div className="text-[11px] text-slate-400 mt-0.5">
                                        Menampilkan maks. 150 aktivitas terbaru lintas perusahaan ({auditLogs.length} tercatat)
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={auditSearch}
                                        onChange={(e) => setAuditSearch(e.target.value)}
                                        placeholder="Cari aksi, perusahaan, user, IP..."
                                        className="w-full md:w-72 px-3 py-1.5 rounded-lg border border-[#D4E0F2] text-xs focus:outline-none focus:border-[#0E3A8F]"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleRefreshMetrics}
                                        disabled={refreshing}
                                        className="px-3.5 py-2 rounded-xl border border-[#D4E0F2] bg-white hover:bg-[#F4F7FC] text-xs font-semibold text-[#0E3A8F] disabled:opacity-50 shrink-0"
                                    >
                                        {refreshing ? 'Memuat...' : 'Refresh'}
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead className="bg-[#F8FAFD] text-slate-500 uppercase text-[10px] border-b border-[#E8EFFA]">
                                            <tr>
                                                <th className="px-4 py-3">Waktu</th>
                                                <th className="px-4 py-3">Perusahaan</th>
                                                <th className="px-4 py-3">Aktor &amp; IP</th>
                                                <th className="px-4 py-3">Aksi</th>
                                                <th className="px-4 py-3">Entitas</th>
                                                <th className="px-4 py-3">Detail Perubahan</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EEF3FA]">
                                            {filteredAuditLogs.length === 0 ? (
                                                <tr>
                                                    <td colSpan="6" className="px-4 py-10 text-center text-slate-400">
                                                        Belum ada aktivitas tercatat di tabel audit_logs.
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredAuditLogs.map((log) => (
                                                    <tr key={log.id} className="hover:bg-[#F8FAFD]">
                                                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                                            {String(log.created_at || '').slice(0, 19)}
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-[#0A1E46]">
                                                            {log.company_name || `Company #${log.company_id}`}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="font-medium text-slate-800">{log.user_name || 'Publik / Tamu'}</div>
                                                            <div className="text-[10px] text-slate-400 font-mono">
                                                                {log.user_email || '-'} &bull; {log.ip_address || '-'}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className="px-2 py-0.5 rounded-md bg-[#EEF3FC] text-[#0E3A8F] font-mono text-[11px] font-bold">
                                                                {log.action}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                                                            {log.auditable_type} #{log.auditable_id}
                                                        </td>
                                                        <td className="px-4 py-3 max-w-xs">
                                                            {log.new_values ? (
                                                                <code className="text-[10px] text-slate-600 bg-slate-50 px-2 py-1 rounded block truncate" title={JSON.stringify(log.new_values)}>
                                                                    {JSON.stringify(log.new_values)}
                                                                </code>
                                                            ) : (
                                                                <span className="text-slate-400">-</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 5: KEAMANAN & CDN */}
                    {activeTab === 'security' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="bg-white rounded-xl border border-[#DCE5F5] p-5">
                                <h2 className="text-sm font-bold text-[#0A1E46] mb-3">Status Konfigurasi</h2>
                                <dl className="divide-y divide-[#EEF3FA] text-xs">
                                    <div className="py-2.5 flex items-center justify-between gap-3">
                                        <dt className="text-slate-500">Ops Host</dt>
                                        <dd className="font-mono font-semibold text-[#0A1E46]">{security.opsDomain}</dd>
                                    </div>
                                    <div className="py-2.5 flex items-center justify-between gap-3">
                                        <dt className="text-slate-500">Cloudflare Zero Trust</dt>
                                        <dd className={`font-semibold ${security.cfZeroTrustRequired ? 'text-emerald-700' : 'text-amber-700'}`}>
                                            {security.cfZeroTrustRequired ? 'Wajib Aktif' : 'Opsional'}
                                        </dd>
                                    </div>
                                    <div className="py-2.5 flex items-center justify-between gap-3">
                                        <dt className="text-slate-500">Private Media CDN</dt>
                                        <dd className="font-mono text-[#0A1E46]">{security.cdnBaseUrl}/media/private/{'{uuid}'}</dd>
                                    </div>
                                    <div className="py-2.5 flex items-center justify-between gap-3">
                                        <dt className="text-slate-500">Anti-Indexing</dt>
                                        <dd className="font-mono text-emerald-700 font-semibold">X-Robots-Tag: noindex</dd>
                                    </div>
                                    <div className="py-2.5 flex items-center justify-between gap-3">
                                        <dt className="text-slate-500">SSO UUID (Users & Companies)</dt>
                                        <dd className="text-emerald-700 font-semibold">Aktif</dd>
                                    </div>
                                </dl>
                            </div>

                            <div className="bg-white rounded-xl border border-[#DCE5F5] p-5">
                                <h2 className="text-sm font-bold text-[#0A1E46] mb-3">Variabel .env Produksi</h2>
                                <pre className="p-4 rounded-xl bg-[#0A1E46] text-blue-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
{`OPS_DOMAIN=ops.tepathr.id
OPS_SUBDOMAIN_ONLY=true
OPS_REQUIRE_CF_ACCESS=true
CDN_BASE_URL=https://cdn.tepathr.id
PLATFORM_ADMIN_EMAILS=admin@tepathr.id`}
                                </pre>
                            </div>
                        </div>
                    )}

                    {activeTab === 'blog' && (
                        <Suspense fallback={<div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">Memuat editor blog...</div>}>
                            <OpsBlogManager
                                opsBasePath={opsBasePath}
                                articles={blog.articles || []}
                                categories={blog.categories || []}
                                tags={blog.tags || []}
                                geminiConfigured={!!blog.geminiConfigured}
                            />
                        </Suspense>
                    )}

                    {activeTab === 'announcements' && (
                        <div className="space-y-6">
                            <form onSubmit={submitAnnouncement} className="bg-white rounded-xl border border-[#DCE5F5] p-5 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-sm font-bold text-[#0A1E46]">
                                            {editingAnnouncementId ? 'Edit Pengumuman Navbar' : 'Buat Pengumuman Baru (Tampil di Atas Navbar)'}
                                        </h2>
                                        <p className="text-[11px] text-slate-500">
                                            Pengumuman aktif terbaru akan tampil sebagai bar di atas navbar website publik dan dapat diklik ke halaman detail.
                                        </p>
                                    </div>
                                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1E46] cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={!!announcementForm.data.is_active}
                                            onChange={(e) => announcementForm.setData('is_active', e.target.checked)}
                                            className="h-4 w-4 rounded border-slate-300 accent-[#0E3A8F]"
                                        />
                                        Aktifkan Pengumuman
                                    </label>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 text-xs">
                                    <div className="md:col-span-2">
                                        <label className="block font-semibold text-slate-600 mb-1">Judul Pengumuman (Tampil di Bar) *</label>
                                        <input
                                            type="text"
                                            required
                                            value={announcementForm.data.title}
                                            onChange={(e) => announcementForm.setData('title', e.target.value)}
                                            placeholder="Contoh: Update Fitur Payroll Desember & Rekonsiliasi Pasal 17 PMK 168/2023"
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-600 mb-1">Badge Label</label>
                                        <select
                                            value={announcementForm.data.badge}
                                            onChange={(e) => announcementForm.setData('badge', e.target.value)}
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                        >
                                            <option value="INFO">INFO</option>
                                            <option value="UPDATE">UPDATE</option>
                                            <option value="PROMO">PROMO</option>
                                            <option value="PENTING">PENTING</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-slate-600 mb-1">Warna Bar</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={announcementForm.data.bg_color}
                                                onChange={(e) => announcementForm.setData('bg_color', e.target.value)}
                                                className="h-9 w-11 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                                            />
                                            <input
                                                type="text"
                                                value={announcementForm.data.bg_color}
                                                onChange={(e) => announcementForm.setData('bg_color', e.target.value)}
                                                className="flex-1 border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-mono uppercase"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="text-xs">
                                    <label className="block font-semibold text-slate-600 mb-1">Ringkasan Singkat (Opsional)</label>
                                    <input
                                        type="text"
                                        value={announcementForm.data.summary}
                                        onChange={(e) => announcementForm.setData('summary', e.target.value)}
                                        placeholder="Ringkasan yang tampil di header halaman detail pengumuman..."
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                    />
                                </div>

                                <div className="text-xs">
                                    <label className="block font-semibold text-slate-600 mb-1">Detail Informasi Pengumuman *</label>
                                    <Suspense fallback={<div className="p-4 border border-slate-200 rounded-xl text-xs text-slate-400">Memuat editor...</div>}>
                                        <RichTextEditor
                                            value={announcementForm.data.content}
                                            onChange={(html) => announcementForm.setData('content', html)}
                                            placeholder="Tuliskan detail lengkap pengumuman untuk pengunjung..."
                                        />
                                    </Suspense>
                                </div>

                                <div className="flex justify-end gap-2">
                                    {editingAnnouncementId && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingAnnouncementId(null);
                                                announcementForm.reset();
                                            }}
                                            className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold"
                                        >
                                            Batal Edit
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={announcementForm.processing}
                                        className="px-5 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white rounded-xl text-xs font-bold"
                                    >
                                        {announcementForm.processing ? 'Menyimpan...' : editingAnnouncementId ? 'Update Pengumuman' : 'Simpan Pengumuman'}
                                    </button>
                                </div>
                            </form>

                            <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                                <div className="px-5 py-3.5 border-b border-[#E8EFFA] flex items-center justify-between">
                                    <span className="text-sm font-bold text-[#0A1E46]">Daftar Pengumuman ({announcements.length})</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead className="bg-[#F8FAFD] text-slate-500 uppercase text-[10px] border-b border-[#E8EFFA]">
                                            <tr>
                                                <th className="px-4 py-3">Pengumuman</th>
                                                <th className="px-4 py-3">Badge</th>
                                                <th className="px-4 py-3">Status</th>
                                                <th className="px-4 py-3 text-right">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EEF3FA]">
                                            {announcements.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-4 py-8 text-center text-slate-400">
                                                        Belum ada pengumuman.
                                                    </td>
                                                </tr>
                                            ) : (
                                                announcements.map((item) => (
                                                    <tr key={item.id} className="hover:bg-[#F8FAFD]">
                                                        <td className="px-4 py-3">
                                                            <div className="font-bold text-[#0A1E46]">{item.title}</div>
                                                            <div className="text-[11px] text-slate-400 font-mono">/pengumuman/{item.slug}</div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span
                                                                className="px-2 py-0.5 rounded-full text-white text-[10px] font-bold uppercase"
                                                                style={{ backgroundColor: item.bg_color || '#0A1E46' }}
                                                            >
                                                                {item.badge || 'INFO'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <button
                                                                type="button"
                                                                onClick={() => router.post(`${opsBasePath}/announcements/${item.id}/toggle`, {}, { preserveScroll: true })}
                                                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                                                    item.is_active
                                                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                                        : 'bg-slate-100 border-slate-200 text-slate-500'
                                                                }`}
                                                            >
                                                                {item.is_active ? 'Aktif' : 'Nonaktif'}
                                                            </button>
                                                        </td>
                                                        <td className="px-4 py-3 text-right space-x-2">
                                                            {item.is_active && (
                                                                <a href={`/pengumuman/${item.slug}`} target="_blank" rel="noreferrer" className="text-slate-600 hover:underline font-semibold">
                                                                    Lihat
                                                                </a>
                                                            )}
                                                            <button type="button" onClick={() => startEditAnnouncement(item)} className="text-[#0E3A8F] hover:underline font-semibold">
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => router.delete(`${opsBasePath}/announcements/${item.id}`, { preserveScroll: true })}
                                                                className="text-rose-600 hover:underline font-semibold"
                                                            >
                                                                Hapus
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ============================================================ */}
                    {/* TAB: PAYMENT GATEWAY (TRIPAY) */}
                    {/* ============================================================ */}
                    {activeTab === 'tripay' && (
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                                {/* Config Form */}
                                <form onSubmit={submitTripayConfig} className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE5F5] p-6 space-y-4 text-xs">
                                    <div className="flex items-center justify-between border-b border-[#E8EFFA] pb-3">
                                        <div>
                                            <h3 className="text-sm font-bold text-[#0A1E46]">Konfigurasi Merchant TriPay</h3>
                                            <p className="text-[11px] text-slate-500">Atur environment Sandbox/Production dan kredensial API TriPay.</p>
                                        </div>
                                        <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={!!tripayForm.data.enabled}
                                                onChange={(e) => tripayForm.setData('enabled', e.target.checked)}
                                                className="h-4 w-4 accent-[#0E3A8F]"
                                            />
                                            Aktifkan TriPay
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Environment</label>
                                            <select
                                                value={tripayForm.data.mode}
                                                onChange={(e) => tripayForm.setData('mode', e.target.value)}
                                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                            >
                                                <option value="sandbox">Sandbox (api-sandbox)</option>
                                                <option value="production">Production (api)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Kode Merchant *</label>
                                            <input
                                                type="text"
                                                required
                                                value={tripayForm.data.merchant_code}
                                                onChange={(e) => tripayForm.setData('merchant_code', e.target.value)}
                                                placeholder="T0001"
                                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block font-semibold text-slate-700 mb-1">
                                                API Key {tripay.has_api_key ? <span className="text-emerald-600 font-mono">({tripay.api_key_masked})</span> : '*'}
                                            </label>
                                            <input
                                                type="password"
                                                required={!tripay.has_api_key}
                                                value={tripayForm.data.api_key}
                                                onChange={(e) => tripayForm.setData('api_key', e.target.value)}
                                                placeholder={tripay.has_api_key ? 'Kosongkan jika tidak ingin mengubah API Key' : 'Masukkan API Key TriPay'}
                                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block font-semibold text-slate-700 mb-1">
                                                Private Key {tripay.has_private_key ? <span className="text-emerald-600 font-mono">({tripay.private_key_masked})</span> : '*'}
                                            </label>
                                            <input
                                                type="password"
                                                required={!tripay.has_private_key}
                                                value={tripayForm.data.private_key}
                                                onChange={(e) => tripayForm.setData('private_key', e.target.value)}
                                                placeholder={tripay.has_private_key ? 'Kosongkan jika tidak ingin mengubah Private Key' : 'Masukkan Private Key TriPay'}
                                                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                                        <button
                                            type="submit"
                                            disabled={tripayForm.processing}
                                            className="px-5 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white font-bold"
                                        >
                                            {tripayForm.processing ? 'Menyimpan...' : 'Simpan Konfigurasi TriPay'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSyncTripayChannels}
                                            disabled={syncingTripay}
                                            className="px-4 py-2 rounded-xl border border-[#D4E0F2] bg-[#EEF3FC] hover:bg-[#DCE5F5] text-[#0E3A8F] font-bold"
                                        >
                                            {syncingTripay ? 'Menarik Channel...' : 'Tarik Channel Pembayaran TriPay'}
                                        </button>
                                    </div>
                                </form>

                                {/* Callback & Whitelist Info */}
                                <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE5F5] p-6 space-y-4 text-xs">
                                    <h3 className="text-sm font-bold text-[#0A1E46] border-b border-[#E8EFFA] pb-3">
                                        Callback &amp; Keamanan TriPay
                                    </h3>
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">URL Callback Merchant</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                readOnly
                                                value={tripay.callback_url || 'https://tepathr.id/callbacks/tripay'}
                                                className="w-full border border-slate-200 bg-slate-50 rounded-xl px-3 py-2 text-xs font-mono text-slate-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => navigator.clipboard?.writeText(tripay.callback_url || 'https://tepathr.id/callbacks/tripay')}
                                                className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-semibold shrink-0"
                                            >
                                                Salin
                                            </button>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-1.5">
                                            Tempel URL ini di dashboard Merchant TriPay &rarr; Pengaturan Callback. Signature <code className="font-mono">X-Callback-Signature</code> divalidasi otomatis dengan HMAC-SHA256.
                                        </p>
                                    </div>
                                    <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] space-y-1">
                                        <div className="font-bold text-[#0A1E46]">IP Whitelist TriPay (Cloudflare / Firewall)</div>
                                        <div className="font-mono text-[11px] text-slate-700">IPv4: 95.111.200.230</div>
                                        <div className="font-mono text-[11px] text-slate-700 break-all">IPv6: 2a04:3543:1000:2310:ac92:4cff:fe87:63f9</div>
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                        Sinkronisasi terakhir: <strong className="text-slate-700 font-mono">{tripay.channels_synced_at || 'Belum pernah'}</strong>
                                    </div>
                                </div>
                            </div>

                            {/* Synced Payment Channels */}
                            <div className="bg-white rounded-2xl border border-[#DCE5F5] overflow-hidden">
                                <div className="px-5 py-3.5 border-b border-[#E8EFFA] flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-[#0A1E46]">
                                        Channel Pembayaran Tersinkron ({(tripay.channels || []).length})
                                    </h3>
                                    <span className="text-[11px] text-slate-500">
                                        Channel aktif otomatis muncul di halaman Billing &amp; Tagihan HR
                                    </span>
                                </div>
                                {(tripay.channels || []).length === 0 ? (
                                    <div className="p-8 text-center text-xs text-slate-400">
                                        Belum ada channel pembayaran. Simpan API Key lalu klik <strong>Tarik Channel Pembayaran TriPay</strong>.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5">
                                        {(tripay.channels || []).map((ch) => (
                                            <div key={ch.code} className="p-3.5 rounded-xl border border-slate-200 flex items-start gap-3 bg-[#FAFCFF]">
                                                {ch.icon_url && (
                                                    <img src={ch.icon_url} alt={ch.name} className="w-10 h-6 object-contain shrink-0 mt-0.5" loading="lazy" />
                                                )}
                                                <div className="min-w-0 flex-1 text-xs">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-bold text-[#0A1E46] truncate">{ch.name}</span>
                                                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${ch.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                            {ch.active ? 'Aktif' : 'Nonaktif'}
                                                        </span>
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">{ch.code} &bull; {ch.group}</div>
                                                    <div className="text-[11px] text-slate-500 mt-1">
                                                        Fee: Rp {Number(ch.total_fee?.flat || 0).toLocaleString('id-ID')}
                                                        {Number(ch.total_fee?.percent || 0) > 0 ? ` + ${ch.total_fee.percent}%` : ''}
                                                        {' '}&bull; Min Rp {Number(ch.minimum_amount || 0).toLocaleString('id-ID')}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ============================================================ */}
                    {/* TAB: TRANSAKSI PEMBAYARAN (SUPER ADMIN & STAF) */}
                    {/* ============================================================ */}
                    {activeTab === 'transactions' && (() => {
                        const paidList = transactions.filter((t) => t.status === 'PAID');
                        const unpaidList = transactions.filter((t) => t.status === 'UNPAID');
                        const expiredList = transactions.filter((t) => !['PAID', 'UNPAID'].includes(t.status));
                        const totalPaid = paidList.reduce((acc, t) => acc + Number(t.amount || 0), 0);

                        const filteredTx = transactions.filter((t) => {
                            if (txStatusFilter !== 'ALL') {
                                if (txStatusFilter === 'OTHER' && ['PAID', 'UNPAID'].includes(t.status)) return false;
                                if (txStatusFilter !== 'OTHER' && t.status !== txStatusFilter) return false;
                            }
                            const q = txSearch.trim().toLowerCase();
                            if (!q) return true;
                            return (
                                (t.merchant_ref || '').toLowerCase().includes(q) ||
                                (t.tripay_reference || '').toLowerCase().includes(q) ||
                                (t.company_name || '').toLowerCase().includes(q) ||
                                (t.payment_name || t.payment_method || '').toLowerCase().includes(q)
                            );
                        });

                        return (
                            <div className="space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="bg-white rounded-xl border border-emerald-200 p-4">
                                        <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Total Pemasukan Lunas</div>
                                        <div className="text-2xl font-extrabold font-mono text-[#0A1E46] mt-1">
                                            Rp {totalPaid.toLocaleString('id-ID')}
                                        </div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">{paidList.length} transaksi PAID</div>
                                    </div>
                                    <div className="bg-white rounded-xl border border-amber-200 p-4">
                                        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Menunggu Pembayaran</div>
                                        <div className="text-2xl font-extrabold font-mono text-amber-800 mt-1">{unpaidList.length}</div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">Invoice UNPAID aktif</div>
                                    </div>
                                    <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Kedaluwarsa / Gagal</div>
                                        <div className="text-2xl font-extrabold font-mono text-slate-700 mt-1">{expiredList.length}</div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">EXPIRED / FAILED / REFUND</div>
                                    </div>
                                    <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Transaksi</div>
                                        <div className="text-2xl font-extrabold font-mono text-[#0A1E46] mt-1">{transactions.length}</div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">Riwayat invoice TriPay</div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl border border-[#DCE5F5] overflow-hidden">
                                    <div className="px-5 py-4 border-b border-[#E8EFFA] flex flex-col md:flex-row md:items-center justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                            {[
                                                { id: 'ALL', label: `Semua (${transactions.length})` },
                                                { id: 'PAID', label: `Lunas (${paidList.length})` },
                                                { id: 'UNPAID', label: `Unpaid (${unpaidList.length})` },
                                                { id: 'OTHER', label: `Expired/Lainnya (${expiredList.length})` },
                                            ].map((f) => (
                                                <button
                                                    key={f.id}
                                                    type="button"
                                                    onClick={() => setTxStatusFilter(f.id)}
                                                    className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                                                        txStatusFilter === f.id
                                                            ? 'bg-[#0A1E46] text-white'
                                                            : 'bg-[#F4F7FC] text-slate-600 hover:bg-[#E8EFFA]'
                                                    }`}
                                                >
                                                    {f.label}
                                                </button>
                                            ))}
                                        </div>
                                        <input
                                            type="text"
                                            value={txSearch}
                                            onChange={(e) => setTxSearch(e.target.value)}
                                            placeholder="Cari invoice, referensi TriPay, perusahaan..."
                                            className="w-full md:w-72 px-3 py-1.5 rounded-lg border border-[#D4E0F2] text-xs focus:outline-none focus:border-[#0E3A8F]"
                                        />
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse text-xs">
                                            <thead>
                                                <tr className="bg-[#F8FAFD] border-b border-[#E8EFFA] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                    <th className="px-4 py-3">Referensi</th>
                                                    <th className="px-4 py-3">Perusahaan</th>
                                                    <th className="px-4 py-3">Metode</th>
                                                    <th className="px-4 py-3">Durasi</th>
                                                    <th className="px-4 py-3">Nominal</th>
                                                    <th className="px-4 py-3">Status</th>
                                                    <th className="px-4 py-3">Waktu</th>
                                                    <th className="px-4 py-3 text-right">Aksi</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#EEF3FA]">
                                                {filteredTx.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                                                            Belum ada transaksi pembayaran.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    filteredTx.map((tx) => (
                                                        <tr key={tx.id} className="hover:bg-[#F8FAFD]">
                                                            <td className="px-4 py-3">
                                                                <div className="font-mono font-bold text-[#0A1E46]">{tx.merchant_ref}</div>
                                                                <div className="text-[11px] font-mono text-slate-400">{tx.tripay_reference || '-'}</div>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <div className="font-semibold text-slate-800">{tx.company_name || `#${tx.company_id}`}</div>
                                                                <div className="text-[11px] text-slate-400">{tx.user_email || '-'}</div>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <div className="font-semibold text-slate-700">{tx.payment_name || tx.payment_method}</div>
                                                                {tx.pay_code && (
                                                                    <div className="text-[11px] font-mono text-slate-400">VA: {tx.pay_code}</div>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3 tabular-nums text-slate-700">{tx.months} bulan</td>
                                                            <td className="px-4 py-3 font-mono font-bold text-[#0A1E46]">
                                                                Rp {Number(tx.amount || 0).toLocaleString('id-ID')}
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                                    tx.status === 'PAID'
                                                                        ? 'bg-emerald-100 text-emerald-700'
                                                                        : tx.status === 'UNPAID'
                                                                        ? 'bg-amber-100 text-amber-800'
                                                                        : 'bg-slate-100 text-slate-600'
                                                                }`}>
                                                                    {tx.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-[11px] font-mono text-slate-500">
                                                                {tx.paid_at
                                                                    ? `Lunas: ${String(tx.paid_at).slice(0, 16)}`
                                                                    : tx.created_at
                                                                    ? String(tx.created_at).slice(0, 16)
                                                                    : '-'}
                                                            </td>
                                                            <td className="px-4 py-3 text-right">
                                                                {tx.status === 'UNPAID' ? (
                                                                    <button
                                                                        type="button"
                                                                        disabled={checkingTxId === tx.id}
                                                                        onClick={() => {
                                                                            setCheckingTxId(tx.id);
                                                                            router.post(`${opsBasePath}/transactions/${tx.id}/check`, {}, {
                                                                                preserveScroll: true,
                                                                                onFinish: () => setCheckingTxId(null),
                                                                            });
                                                                        }}
                                                                        className="px-2.5 py-1 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white font-bold text-[11px] disabled:opacity-50"
                                                                    >
                                                                        {checkingTxId === tx.id ? 'Mengecek...' : 'Cek Status'}
                                                                    </button>
                                                                ) : (
                                                                    <span className="text-[11px] text-slate-400">-</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        );
                    })()}

                    {/* ============================================================ */}
                    {/* TAB: ADMIN & STAF OPS (SUPER ADMIN ONLY) */}
                    {/* ============================================================ */}
                    {activeTab === 'ops-users' && isSuperAdmin && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    opsUserForm.post(`${opsBasePath}/ops-users`, {
                                        preserveScroll: true,
                                        onSuccess: () => opsUserForm.reset(),
                                    });
                                }}
                                className="lg:col-span-4 bg-white rounded-2xl border border-[#DCE5F5] p-6 space-y-4 text-xs h-fit"
                            >
                                <div className="border-b border-[#E8EFFA] pb-3">
                                    <h3 className="text-sm font-bold text-[#0A1E46]">Tambah / Atur Operator Ops</h3>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                        <strong>Super Admin</strong> memiliki akses penuh infrastruktur &amp; TriPay. <strong>Staf Ops</strong> mengelola billing, transaksi, order, blog &amp; pengumuman.
                                    </p>
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
                                    <input
                                        type="text"
                                        required
                                        value={opsUserForm.data.name}
                                        onChange={(e) => opsUserForm.setData('name', e.target.value)}
                                        placeholder="Nama Staf / Admin"
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Email *</label>
                                    <input
                                        type="email"
                                        required
                                        value={opsUserForm.data.email}
                                        onChange={(e) => opsUserForm.setData('email', e.target.value)}
                                        placeholder="staf@tepathr.id"
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Password (wajib untuk akun baru)</label>
                                    <input
                                        type="password"
                                        value={opsUserForm.data.password}
                                        onChange={(e) => opsUserForm.setData('password', e.target.value)}
                                        placeholder="Minimal 8 karakter"
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Role Ops</label>
                                    <select
                                        value={opsUserForm.data.platform_role}
                                        onChange={(e) => opsUserForm.setData('platform_role', e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                    >
                                        <option value="staff">Staf Ops (Billing, Transaksi, Konten)</option>
                                        <option value="super_admin">Super Admin (Akses Penuh)</option>
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={opsUserForm.processing}
                                    className="w-full py-2.5 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white font-bold"
                                >
                                    {opsUserForm.processing ? 'Menyimpan...' : 'Simpan Akun Operator'}
                                </button>
                            </form>

                            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DCE5F5] overflow-hidden">
                                <div className="px-5 py-3.5 border-b border-[#E8EFFA]">
                                    <h3 className="text-sm font-bold text-[#0A1E46]">Daftar Operator Panel Ops ({opsUsers.length})</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead>
                                            <tr className="bg-[#F8FAFD] border-b border-[#E8EFFA] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                <th className="px-4 py-3">Nama &amp; Email</th>
                                                <th className="px-4 py-3">Role</th>
                                                <th className="px-4 py-3 text-right">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EEF3FA]">
                                            {opsUsers.map((u) => (
                                                <tr key={u.id} className="hover:bg-[#F8FAFD]">
                                                    <td className="px-4 py-3">
                                                        <div className="font-bold text-[#0A1E46]">{u.name}</div>
                                                        <div className="text-[11px] font-mono text-slate-500">{u.email}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <select
                                                            value={u.platform_role}
                                                            disabled={u.email === operator?.email}
                                                            onChange={(e) => router.put(`${opsBasePath}/ops-users/${u.id}/role`, { platform_role: e.target.value }, { preserveScroll: true })}
                                                            className="px-2.5 py-1 rounded-lg border border-[#D4E0F2] bg-white text-xs font-semibold text-[#0E3A8F] disabled:opacity-60"
                                                        >
                                                            <option value="staff">Staf Ops</option>
                                                            <option value="super_admin">Super Admin</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        {u.email !== operator?.email ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    if (window.confirm(`Cabut akses operator untuk ${u.name}?`)) {
                                                                        router.delete(`${opsBasePath}/ops-users/${u.id}`, { preserveScroll: true });
                                                                    }
                                                                }}
                                                                className="text-rose-600 hover:underline font-semibold"
                                                            >
                                                                Cabut Akses
                                                            </button>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400">Akun Aktif</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* MODAL: KELOLA BILLING & TAGIHAN TENANT */}
            {editingBillingTenant && (
                <div onClick={() => setEditingBillingTenant(null)} className="fixed inset-0 z-50 bg-[#0A1E46]/45 flex items-center justify-center p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-[#DCE5F5] shadow-2xl max-w-lg w-full">
                        <div className="px-6 py-4 border-b border-[#E8EFFA] flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-[#0A1E46]">
                                    Kelola Billing — {editingBillingTenant.name}
                                </h3>
                                <p className="text-[11px] text-slate-500">
                                    Owner: {editingBillingTenant.owner_name || '-'} ({editingBillingTenant.owner_email || '-'})
                                </p>
                            </div>
                            <button type="button" onClick={() => setEditingBillingTenant(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitBilling} className="p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div className="sm:col-span-2">
                                    <label className="block font-semibold text-slate-700 mb-1">Paket Layanan / Modul</label>
                                    <select
                                        value={billingForm.data.subscription_plan}
                                        onChange={(e) => billingForm.setData('subscription_plan', e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                    >
                                        <option value="full_service">Full Service (Absensi &amp; HRIS + Payroll)</option>
                                        <option value="attendance">Per Modul: Absensi &amp; HRIS</option>
                                        <option value="payroll">Per Modul: Payroll Service</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Skema Harga</label>
                                    <select
                                        value={billingForm.data.billing_mode}
                                        onChange={(e) => billingForm.setData('billing_mode', e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                    >
                                        <option value="per_employee">Per Karyawan Aktif</option>
                                        <option value="flat">Flat / Tetap per Periode</option>
                                    </select>
                                </div>

                                {billingForm.data.billing_mode === 'per_employee' ? (
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Harga per Karyawan (Rp) *</label>
                                        <input
                                            type="number"
                                            min="0"
                                            required
                                            value={billingForm.data.billing_per_employee}
                                            onChange={(e) => billingForm.setData('billing_per_employee', e.target.value)}
                                            placeholder="1000"
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Nominal Tagihan Flat (Rp) *</label>
                                        <input
                                            type="number"
                                            min="0"
                                            required
                                            value={billingForm.data.billing_amount}
                                            onChange={(e) => billingForm.setData('billing_amount', e.target.value)}
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Siklus Tagihan</label>
                                    <select
                                        value={billingForm.data.billing_cycle}
                                        onChange={(e) => billingForm.setData('billing_cycle', e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                    >
                                        <option value="monthly">Bulanan</option>
                                        <option value="yearly">Tahunan</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Status Langganan</label>
                                    <select
                                        value={billingForm.data.subscription_status}
                                        onChange={(e) => billingForm.setData('subscription_status', e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                    >
                                        <option value="trial">Trial</option>
                                        <option value="active">Active</option>
                                        <option value="past_due">Past Due (Menunggak)</option>
                                        <option value="suspended">Suspended</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block font-semibold text-slate-700 mb-1">Tanggal Jatuh Tempo</label>
                                    <input
                                        type="date"
                                        value={billingForm.data.subscription_ends_at}
                                        onChange={(e) => billingForm.setData('subscription_ends_at', e.target.value)}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            {billingForm.data.billing_mode === 'per_employee' && (
                                <div className="p-3 rounded-xl bg-[#EEF3FC] border border-[#DCE5F5] text-xs text-[#0A1E46] flex items-center justify-between">
                                    <span>
                                        Kalkulasi Otomatis ({editingBillingTenant.employees_count || 0} karyawan aktif &times; Rp {Number(billingForm.data.billing_per_employee || 0).toLocaleString('id-ID')}):
                                    </span>
                                    <strong className="font-mono text-sm text-[#0E3A8F]">
                                        Rp {(Number(editingBillingTenant.employees_count || 0) * Number(billingForm.data.billing_per_employee || 0)).toLocaleString('id-ID')}
                                    </strong>
                                </div>
                            )}

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Perpanjang Otomatis (Opsional)</label>
                                <select
                                    value={billingForm.data.extend_months}
                                    onChange={(e) => billingForm.setData('extend_months', e.target.value)}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                >
                                    <option value="0">Jangan tambah durasi (pakai tanggal di atas)</option>
                                    <option value="1">+1 Bulan (Aktifkan)</option>
                                    <option value="3">+3 Bulan (Aktifkan)</option>
                                    <option value="6">+6 Bulan (Aktifkan)</option>
                                    <option value="12">+12 Bulan (Aktifkan)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Catatan Sales / Invoice (Opsional)</label>
                                <input
                                    type="text"
                                    value={billingForm.data.billing_notes}
                                    onChange={(e) => billingForm.setData('billing_notes', e.target.value)}
                                    placeholder="Misal: Deal harga khusus 50 karyawan / sudah kirim invoice #INV-01"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button type="button" onClick={() => setEditingBillingTenant(null)} className="px-4 py-2 border border-slate-300 rounded-xl font-semibold">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={billingForm.processing}
                                    className="px-5 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white rounded-xl font-bold"
                                >
                                    {billingForm.processing ? 'Menyimpan...' : 'Simpan Billing'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: TAMBAH AKUN KARYAWAN TENANT */}
            {addingEmployeeTenant && (
                <div onClick={() => setAddingEmployeeTenant(null)} className="fixed inset-0 z-50 bg-[#0A1E46]/45 flex items-center justify-center p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-[#DCE5F5] shadow-2xl max-w-md w-full">
                        <div className="px-6 py-4 border-b border-[#E8EFFA] flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-[#0A1E46]">
                                    Tambah Akun Karyawan — {addingEmployeeTenant.name}
                                </h3>
                                <p className="text-[11px] text-slate-500">
                                    Akun otomatis terhubung ke cabang pusat (HQ) perusahaan ini.
                                </p>
                            </div>
                            <button type="button" onClick={() => setAddingEmployeeTenant(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitTenantEmployee} className="p-6 space-y-3.5 text-xs">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
                                <input
                                    type="text"
                                    required
                                    value={tenantEmployeeForm.data.full_name}
                                    onChange={(e) => tenantEmployeeForm.setData('full_name', e.target.value)}
                                    placeholder="Contoh: Budi Santoso"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">NIK / Kode (Opsional)</label>
                                    <input
                                        type="text"
                                        value={tenantEmployeeForm.data.employee_code}
                                        onChange={(e) => tenantEmployeeForm.setData('employee_code', e.target.value)}
                                        placeholder="Auto jika kosong"
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">No. HP (Opsional)</label>
                                    <input
                                        type="text"
                                        value={tenantEmployeeForm.data.phone}
                                        onChange={(e) => tenantEmployeeForm.setData('phone', e.target.value)}
                                        placeholder="08123456789"
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Email Login *</label>
                                <input
                                    type="email"
                                    required
                                    value={tenantEmployeeForm.data.email}
                                    onChange={(e) => tenantEmployeeForm.setData('email', e.target.value)}
                                    placeholder="budi@perusahaan.com"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Password Login *</label>
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    value={tenantEmployeeForm.data.password}
                                    onChange={(e) => tenantEmployeeForm.setData('password', e.target.value)}
                                    placeholder="Minimal 8 karakter"
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Role Akses *</label>
                                <select
                                    value={tenantEmployeeForm.data.role}
                                    onChange={(e) => tenantEmployeeForm.setData('role', e.target.value)}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                                >
                                    <option value="employee">Karyawan (Aplikasi Mobile ESS)</option>
                                    <option value="hr_admin">HR Admin (Portal HR)</option>
                                    <option value="manager">Manager (Portal Manager)</option>
                                    <option value="finance">Finance (Portal Finance)</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button type="button" onClick={() => setAddingEmployeeTenant(null)} className="px-4 py-2 border border-slate-300 rounded-xl font-semibold">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={tenantEmployeeForm.processing}
                                    className="px-5 py-2 bg-[#0E3A8F] hover:bg-[#0A2D73] text-white rounded-xl font-bold"
                                >
                                    {tenantEmployeeForm.processing ? 'Menyimpan...' : 'Buat Akun Karyawan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: MODERASI PORTAL KARIR TENANT */}
            {editingCareerTenant && (
                <div onClick={() => setEditingCareerTenant(null)} className="fixed inset-0 z-50 bg-[#0A1E46]/45 flex items-center justify-center p-4">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-[#DCE5F5] shadow-2xl max-w-md w-full">
                        <div className="px-6 py-4 border-b border-[#E8EFFA] flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-[#0A1E46]">
                                    Portal Karir — {editingCareerTenant.name}
                                </h3>
                                <p className="text-[11px] text-slate-500 font-mono">
                                    {editingCareerTenant.slug ? `${editingCareerTenant.slug}.tepathr.id` : '-'}
                                </p>
                            </div>
                            <button type="button" onClick={() => setEditingCareerTenant(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
                        </div>
                        <form onSubmit={submitCareerModeration} className="p-6 space-y-4 text-xs">
                            <div className="space-y-2">
                                <label className="block font-semibold text-slate-700">Status Portal Karir</label>
                                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                                    <input
                                        type="radio"
                                        name="career_moderation"
                                        checked={!careerModerationForm.data.career_suspended_by_ops && !!careerModerationForm.data.career_enabled}
                                        onChange={() => {
                                            careerModerationForm.setData('career_suspended_by_ops', false);
                                            careerModerationForm.setData('career_enabled', true);
                                        }}
                                        className="mt-0.5 accent-[#0E3A8F]"
                                    />
                                    <div>
                                        <div className="font-bold text-slate-800">Aktif &amp; Terindex Google</div>
                                        <div className="text-[11px] text-slate-500">Portal dapat diakses publik dan masuk ke sitemap.xml.</div>
                                    </div>
                                </label>

                                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                                    <input
                                        type="radio"
                                        name="career_moderation"
                                        checked={!careerModerationForm.data.career_suspended_by_ops && !careerModerationForm.data.career_enabled}
                                        onChange={() => {
                                            careerModerationForm.setData('career_suspended_by_ops', false);
                                            careerModerationForm.setData('career_enabled', false);
                                        }}
                                        className="mt-0.5 accent-[#0E3A8F]"
                                    />
                                    <div>
                                        <div className="font-bold text-slate-800">Nonaktifkan Sementara</div>
                                        <div className="text-[11px] text-slate-500">Portal ditutup (HR masih bisa mengaktifkan lagi).</div>
                                    </div>
                                </label>

                                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-rose-200 bg-rose-50/50 cursor-pointer hover:bg-rose-50">
                                    <input
                                        type="radio"
                                        name="career_moderation"
                                        checked={!!careerModerationForm.data.career_suspended_by_ops}
                                        onChange={() => {
                                            careerModerationForm.setData('career_suspended_by_ops', true);
                                            careerModerationForm.setData('career_enabled', false);
                                        }}
                                        className="mt-0.5 accent-rose-600"
                                    />
                                    <div>
                                        <div className="font-bold text-rose-700">Suspend (Blokir &amp; Hapus dari Index Google)</div>
                                        <div className="text-[11px] text-rose-600">
                                            Mengembalikan HTTP 410 + header <code className="font-mono">X-Robots-Tag: noindex, nofollow</code>, menghapus dari sitemap, dan mengunci agar HR tidak bisa mengaktifkan kembali.
                                        </div>
                                    </div>
                                </label>
                            </div>

                            {careerModerationForm.data.career_suspended_by_ops && (
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Alasan Suspend</label>
                                    <textarea
                                        rows={2}
                                        value={careerModerationForm.data.career_suspended_reason}
                                        onChange={(e) => careerModerationForm.setData('career_suspended_reason', e.target.value)}
                                        placeholder="Misal: Terindikasi lowongan penipuan / spam / penyalahgunaan portal karir."
                                        className="w-full border border-rose-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                            )}

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button type="button" onClick={() => setEditingCareerTenant(null)} className="px-4 py-2 border border-slate-300 rounded-xl font-semibold">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={careerModerationForm.processing}
                                    className={`px-5 py-2 text-white rounded-xl font-bold ${careerModerationForm.data.career_suspended_by_ops ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#0E3A8F] hover:bg-[#0A2D73]'}`}
                                >
                                    {careerModerationForm.processing ? 'Menyimpan...' : 'Simpan Status Portal'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: ADD / EDIT STORAGE ZONE */}
            {zoneModalOpen && (
                <div className="fixed inset-0 z-50 bg-[#0A1E46]/45 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-[#DCE5F5] shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-[#E8EFFA] flex items-center justify-between">
                            <h3 className="text-sm font-bold text-[#0A1E46]">
                                {editingZone ? `Edit Zone: ${editingZone.name}` : 'Tambah Storage Zone'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setZoneModalOpen(false)}
                                className="text-xs font-semibold text-slate-400 hover:text-[#0A1E46]"
                            >
                                Tutup
                            </button>
                        </div>

                        <form onSubmit={submitZone} className="p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="block font-semibold text-[#0A1E46] mb-1">Kode Zona</label>
                                    <input
                                        type="text"
                                        required
                                        disabled={Boolean(editingZone)}
                                        value={zoneForm.data.code}
                                        onChange={(e) => zoneForm.setData('code', e.target.value)}
                                        placeholder="r2-jkt-01"
                                        className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] font-mono disabled:bg-slate-100"
                                    />
                                    {zoneForm.errors.code && <p className="text-rose-600 mt-1">{zoneForm.errors.code}</p>}
                                </div>
                                <div>
                                    <label className="block font-semibold text-[#0A1E46] mb-1">Nama Zona</label>
                                    <input
                                        type="text"
                                        required
                                        value={zoneForm.data.name}
                                        onChange={(e) => zoneForm.setData('name', e.target.value)}
                                        placeholder="Cloudflare R2 Jakarta"
                                        className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                <div>
                                    <label className="block font-semibold text-[#0A1E46] mb-1">Driver</label>
                                    <select
                                        disabled={Boolean(editingZone)}
                                        value={zoneForm.data.driver}
                                        onChange={(e) => zoneForm.setData('driver', e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white disabled:bg-slate-100"
                                    >
                                        <option value="s3">S3 / R2 / MinIO</option>
                                        <option value="local_private">Local Private</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-semibold text-[#0A1E46] mb-1">Peran</label>
                                    <select
                                        value={zoneForm.data.role}
                                        onChange={(e) => zoneForm.setData('role', e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white"
                                    >
                                        <option value="primary">Primary</option>
                                        <option value="failover">Failover</option>
                                        <option value="backup">Backup</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-semibold text-[#0A1E46] mb-1">Prioritas</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="999"
                                        value={zoneForm.data.priority}
                                        onChange={(e) => zoneForm.setData('priority', e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="block font-semibold text-[#0A1E46] mb-1">Ambang Auto-Offload (%)</label>
                                    <input
                                        type="number"
                                        min="20"
                                        max="98"
                                        value={zoneForm.data.auto_offload_threshold_percent}
                                        onChange={(e) => zoneForm.setData('auto_offload_threshold_percent', e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2]"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-[#0A1E46] mb-1">Kuota Maks (GB)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={zoneForm.data.max_quota_gb}
                                        onChange={(e) => zoneForm.setData('max_quota_gb', e.target.value)}
                                        placeholder="Opsional"
                                        className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2]"
                                    />
                                </div>
                            </div>

                            {zoneForm.data.driver === 's3' && (
                                <div className="p-4 rounded-xl bg-[#F4F7FC] border border-[#DCE5F5] space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-semibold text-[#0A1E46] mb-1">Bucket</label>
                                            <input
                                                type="text"
                                                value={zoneForm.data.bucket}
                                                onChange={(e) => zoneForm.setData('bucket', e.target.value)}
                                                placeholder="tepathr-private-prod"
                                                className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white font-mono"
                                            />
                                            {zoneForm.errors.bucket && <p className="text-rose-600 mt-1">{zoneForm.errors.bucket}</p>}
                                        </div>
                                        <div>
                                            <label className="block font-semibold text-[#0A1E46] mb-1">Region</label>
                                            <input
                                                type="text"
                                                value={zoneForm.data.region}
                                                onChange={(e) => zoneForm.setData('region', e.target.value)}
                                                placeholder="auto"
                                                className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white font-mono"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-[#0A1E46] mb-1">Endpoint URL</label>
                                        <input
                                            type="url"
                                            value={zoneForm.data.endpoint}
                                            onChange={(e) => zoneForm.setData('endpoint', e.target.value)}
                                            placeholder="https://<account-id>.r2.cloudflarestorage.com"
                                            className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white font-mono"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-semibold text-[#0A1E46] mb-1">Access Key</label>
                                            <input
                                                type="password"
                                                value={zoneForm.data.access_key}
                                                onChange={(e) => zoneForm.setData('access_key', e.target.value)}
                                                placeholder={editingZone ? 'Kosongkan jika tetap' : 'Terenkripsi AES-256'}
                                                className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white font-mono"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-semibold text-[#0A1E46] mb-1">Secret Key</label>
                                            <input
                                                type="password"
                                                value={zoneForm.data.secret_key}
                                                onChange={(e) => zoneForm.setData('secret_key', e.target.value)}
                                                placeholder={editingZone ? 'Kosongkan jika tetap' : 'Terenkripsi AES-256'}
                                                className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block font-semibold text-[#0A1E46] mb-1">CDN Base URL</label>
                                <input
                                    type="url"
                                    value={zoneForm.data.cdn_base_url}
                                    onChange={(e) => zoneForm.setData('cdn_base_url', e.target.value)}
                                    placeholder="https://cdn.tepathr.id"
                                    className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] font-mono"
                                />
                            </div>

                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={zoneForm.data.is_active}
                                    onChange={(e) => zoneForm.setData('is_active', e.target.checked)}
                                    className="rounded border-slate-300 text-[#0E3A8F]"
                                />
                                <span className="font-medium text-slate-700">Aktifkan zona</span>
                            </label>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8EFFA]">
                                <button
                                    type="button"
                                    onClick={() => setZoneModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-[#D4E0F2] text-slate-700 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={zoneForm.processing}
                                    className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white font-bold disabled:opacity-60"
                                >
                                    {zoneForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: MIGRATE FILES */}
            {migrateModalOpen && (
                <div className="fixed inset-0 z-50 bg-[#0A1E46]/45 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-[#DCE5F5] shadow-2xl max-w-md w-full">
                        <div className="px-6 py-4 border-b border-[#E8EFFA] flex items-center justify-between">
                            <h3 className="text-sm font-bold text-[#0A1E46]">Migrasi Berkas Antar Zona</h3>
                            <button
                                type="button"
                                onClick={() => setMigrateModalOpen(false)}
                                className="text-xs font-semibold text-slate-400 hover:text-[#0A1E46]"
                            >
                                Tutup
                            </button>
                        </div>
                        <form onSubmit={submitMigrate} className="p-6 space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-[#0A1E46] mb-1">Zona Sumber</label>
                                <select
                                    value={migrateForm.data.source_zone_id}
                                    onChange={(e) => migrateForm.setData('source_zone_id', e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white"
                                >
                                    {zones.map((z) => (
                                        <option key={z.id} value={z.id}>
                                            {z.name} ({z.files_count} file • {z.used_formatted})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-[#0A1E46] mb-1">Zona Tujuan</label>
                                <select
                                    value={migrateForm.data.target_zone_id}
                                    onChange={(e) => migrateForm.setData('target_zone_id', e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2] bg-white"
                                >
                                    {zones.map((z) => (
                                        <option key={z.id} value={z.id}>
                                            {z.name} ({z.driver})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-[#0A1E46] mb-1">Batch Limit</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="500"
                                    value={migrateForm.data.limit}
                                    onChange={(e) => migrateForm.setData('limit', e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-[#D4E0F2]"
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8EFFA]">
                                <button
                                    type="button"
                                    onClick={() => setMigrateModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-[#D4E0F2] text-slate-700 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={migrateForm.processing}
                                    className="px-4 py-2 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white font-bold disabled:opacity-60"
                                >
                                    {migrateForm.processing ? 'Memindahkan...' : 'Mulai Migrasi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
