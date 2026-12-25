import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';

const TABS = [
    { id: 'overview', label: 'Overview & Tenant' },
    { id: 'zones', label: 'Multi-Zone Storage' },
    { id: 'backups', label: 'Backup & Replikasi' },
    { id: 'security', label: 'Keamanan, CDN & SSO' },
];

const ROLE_LABELS = {
    primary: 'Primary (Aktif)',
    failover: 'Failover (Otomatis saat penuh)',
    backup: 'Backup (Replikasi)',
};

const HEALTH_BADGE = {
    healthy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    degraded: 'bg-amber-50 text-amber-700 border-amber-200',
    offline: 'bg-red-50 text-red-700 border-red-200',
};

export default function OpsDashboard({
    opsBasePath = '/platform-ops',
    operator = {},
    stats = {},
    localDisk = {},
    zones = [],
    tenants = [],
    backupLogs = [],
    s3DriverInstalled = false,
    security = {},
}) {
    const { props } = usePage();
    const flashSuccess = props?.flash?.success;
    const pageErrors = props?.errors || {};

    const [activeTab, setActiveTab] = useState('overview');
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

    const handleLogout = () => {
        router.post(`${opsBasePath}/logout`);
    };

    const diskPercent = Number(localDisk.usage_percent || 0);
    const diskHigh = diskPercent >= 80;

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
            <Head title="Central Operator Panel — TepatHR.ID">
                <meta name="robots" content="noindex, nofollow, noarchive" />
            </Head>

            {/* Top Navigation Bar */}
            <header className="bg-[#0B0F17] text-white border-b border-slate-800 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-white text-[#0B0F17] flex items-center justify-center font-bold text-xs shrink-0">
                            OPS
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h1 className="text-sm font-bold tracking-tight truncate">
                                    TepatHR.ID Central Operator
                                </h1>
                                <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[11px] text-slate-300">
                                    {security.opsDomain || 'ops.tepathr.id'}
                                </span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate">
                                Multi-Zone Storage Control, Tenant Monitor, Backup & Security
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Link
                            href="/registration-orders"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors"
                        >
                            <span>Order Registrasi</span>
                            {Number(stats.pending_orders_count || 0) > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-[#0B0F17] text-[10px] font-bold">
                                    {stats.pending_orders_count}
                                </span>
                            )}
                        </Link>

                        <div className="hidden md:flex flex-col text-right leading-tight">
                            <span className="text-xs font-semibold text-white">{operator.name || 'Operator'}</span>
                            <span className="text-[11px] text-slate-400 font-mono">{operator.email}</span>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
                        >
                            Keluar
                        </button>
                    </div>
                </div>

                {/* Sub-Tab Bar */}
                <div className="bg-white text-slate-700 border-b border-slate-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
                        {TABS.map((tab) => {
                            const active = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                                        active
                                            ? 'border-[#0B0F17] text-[#0B0F17]'
                                            : 'border-transparent text-slate-500 hover:text-slate-900'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
                {/* Flash Messages */}
                {flashSuccess && (
                    <div className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                        {flashSuccess}
                    </div>
                )}
                {Object.keys(pageErrors).length > 0 && (
                    <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs space-y-1">
                        {Object.values(pageErrors).map((err, idx) => (
                            <div key={idx}>{err}</div>
                        ))}
                    </div>
                )}

                {/* TAB 1: OVERVIEW & TENANTS */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-white rounded-xl border border-slate-200 p-5">
                                <div className="text-xs font-medium text-slate-500">Total Perusahaan (Tenant)</div>
                                <div className="text-2xl font-bold text-slate-950 mt-1">{stats.companies_count ?? 0}</div>
                                <div className="text-[11px] text-slate-400 mt-1">{stats.users_count ?? 0} akun pengguna terdaftar</div>
                            </div>
                            <div className="bg-white rounded-xl border border-slate-200 p-5">
                                <div className="text-xs font-medium text-slate-500">Total Karyawan Aktif</div>
                                <div className="text-2xl font-bold text-slate-950 mt-1">{stats.employees_count ?? 0}</div>
                                <div className="text-[11px] text-slate-400 mt-1">Tersebar lintas perusahaan & cabang</div>
                            </div>
                            <div className="bg-white rounded-xl border border-slate-200 p-5">
                                <div className="text-xs font-medium text-slate-500">Total Berkas Privat</div>
                                <div className="text-2xl font-bold text-slate-950 mt-1">{stats.total_files ?? 0}</div>
                                <div className="text-[11px] text-slate-400 mt-1">Ukuran: {stats.total_stored_formatted || '0 B'}</div>
                            </div>
                            <div className="bg-white rounded-xl border border-slate-200 p-5">
                                <div className="text-xs font-medium text-slate-500">Zona Routing Aktif Saat Ini</div>
                                <div className="text-sm font-bold text-slate-950 mt-1.5 truncate">
                                    {stats.active_target_zone || 'Local Private Server'}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-1 font-mono">
                                    driver: {stats.active_target_driver || 'local_private'}
                                </div>
                            </div>
                        </div>

                        {/* Local Server Disk Monitor */}
                        <div className="bg-white rounded-xl border border-slate-200 p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                                <div>
                                    <h2 className="text-sm font-bold text-slate-950">Kapasitas Disk Server Lokal (Private)</h2>
                                    <p className="text-xs text-slate-500 font-mono mt-0.5">{localDisk.path}</p>
                                </div>
                                <div className="text-xs font-semibold text-slate-700">
                                    Terpakai {localDisk.used_formatted || '0 B'} / {localDisk.total_formatted || '0 B'} ({diskPercent}%)
                                </div>
                            </div>
                            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all ${diskHigh ? 'bg-red-600' : 'bg-[#0B0F17]'}`}
                                    style={{ width: `${Math.min(100, Math.max(2, diskPercent))}%` }}
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-2.5 text-xs text-slate-500">
                                <span>Sisa ruang kosong: <strong className="text-slate-800">{localDisk.free_formatted || '0 B'}</strong></span>
                                {diskHigh ? (
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('zones')}
                                        className="text-red-700 font-semibold hover:underline text-left sm:text-right"
                                    >
                                        Kapasitas melewati 80% — Tambah Object Storage & jalankan Migrasi Zona sekarang
                                    </button>
                                ) : (
                                    <span>Routing otomatis aktif: tenant baru otomatis memakai zona terbaik tanpa perlu memilih manual.</span>
                                )}
                            </div>
                        </div>

                        {/* Tenant Table */}
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                                <div>
                                    <h2 className="text-sm font-bold text-slate-950">Daftar Perusahaan (Tenant) & Kontrol Zona</h2>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Secara default semua perusahaan menggunakan routing otomatis. Khusus klien Enterprise dapat di-pin ke Storage Zone tertentu.
                                    </p>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                                            <th className="px-5 py-3 font-semibold">Perusahaan</th>
                                            <th className="px-5 py-3 font-semibold">SSO UUID</th>
                                            <th className="px-5 py-3 font-semibold">Cabang / Staf</th>
                                            <th className="px-5 py-3 font-semibold">Berkas Privat</th>
                                            <th className="px-5 py-3 font-semibold">Storage Zone</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {tenants.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                                                    Belum ada perusahaan terdaftar.
                                                </td>
                                            </tr>
                                        ) : (
                                            tenants.map((t) => (
                                                <tr key={t.id} className="hover:bg-slate-50/70">
                                                    <td className="px-5 py-3.5">
                                                        <div className="font-semibold text-slate-900">{t.name}</div>
                                                        <div className="text-[11px] text-slate-400">ID #{t.id} {t.slug ? `• ${t.slug}` : ''}</div>
                                                    </td>
                                                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-500">
                                                        {t.uuid || '-'}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-700">
                                                        {t.branches_count} cabang • {t.employees_count} staf
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-700">
                                                        {t.files_count} berkas ({t.storage_formatted})
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <select
                                                            value={t.pinned_storage_zone_id || ''}
                                                            onChange={(e) => handlePinTenantZone(t.id, e.target.value)}
                                                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                                                        >
                                                            <option value="">Otomatis (Ikuti Primary/Failover)</option>
                                                            {zones.map((z) => (
                                                                <option key={z.id} value={z.id}>
                                                                    Pin: {z.name} ({z.code})
                                                                </option>
                                                            ))}
                                                        </select>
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

                {/* TAB 2: MULTI-ZONE STORAGE */}
                {activeTab === 'zones' && (
                    <div className="space-y-5">
                        {!s3DriverInstalled && (
                            <div className="px-4 py-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                    <strong className="font-semibold">Info Driver Object Storage (S3/R2/MinIO):</strong> Paket{' '}
                                    <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">league/flysystem-aws-s3-v3</code> belum terpasang di server.
                                    Saat ini penyimpanan <strong>Local Private Server</strong> aktif penuh. Saat siap migrasi ke Object Storage, jalankan{' '}
                                    <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">composer require league/flysystem-aws-s3-v3</code>.
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-slate-950">Manajemen Multi-Zone Storage</h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Mulai dari disk server lokal privat, lalu tambahkan 1 atau lebih Object Storage (Cloudflare R2, AWS S3, MinIO, Biznet Gio) saat kapasitas penuh.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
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
                                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors"
                                    >
                                        Migrasi Antar Zona
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={openCreateZone}
                                    className="px-3.5 py-2 rounded-lg bg-[#0B0F17] hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                                >
                                    + Tambah Storage Zone
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {zones.map((z) => (
                                <div key={z.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="text-sm font-bold text-slate-950">{z.name}</h3>
                                                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[11px] text-slate-700">
                                                        {z.code}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-500 flex-wrap">
                                                    <span className="font-semibold text-slate-700">{ROLE_LABELS[z.role] || z.role}</span>
                                                    <span>•</span>
                                                    <span className="font-mono">{z.driver}</span>
                                                    <span>•</span>
                                                    <span>Prioritas #{z.priority}</span>
                                                    {!z.is_active && (
                                                        <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">Nonaktif</span>
                                                    )}
                                                </div>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${HEALTH_BADGE[z.health_status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                                                {z.health_status}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2.5 mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                                            <div>
                                                <div className="text-[11px] text-slate-500">Berkas</div>
                                                <div className="font-bold text-slate-900 mt-0.5">{z.files_count}</div>
                                            </div>
                                            <div>
                                                <div className="text-[11px] text-slate-500">Terpakai</div>
                                                <div className="font-bold text-slate-900 mt-0.5">{z.used_formatted}</div>
                                            </div>
                                            <div>
                                                <div className="text-[11px] text-slate-500">Ambang Offload</div>
                                                <div className="font-bold text-slate-900 mt-0.5">{z.auto_offload_threshold_percent}%</div>
                                            </div>
                                        </div>

                                        <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                                            {z.bucket && (
                                                <div>Bucket: <span className="font-mono text-slate-800">{z.bucket}</span> ({z.region || 'auto'})</div>
                                            )}
                                            {z.endpoint && (
                                                <div className="truncate">Endpoint: <span className="font-mono text-slate-800">{z.endpoint}</span></div>
                                            )}
                                            {z.cdn_base_url && (
                                                <div className="truncate">CDN URL: <span className="font-mono text-slate-800">{z.cdn_base_url}</span></div>
                                            )}
                                            {z.driver === 's3' && (
                                                <div>
                                                    Kredensial:{' '}
                                                    <span className={z.has_credentials ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
                                                        {z.has_credentials ? 'Tersimpan terenkripsi (AES-256)' : 'Belum diatur'}
                                                    </span>
                                                </div>
                                            )}
                                            {z.notes && <p className="text-slate-500 pt-1">{z.notes}</p>}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 flex-wrap">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleTestZone(z.id)}
                                                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800"
                                            >
                                                Tes Koneksi
                                            </button>
                                            {!(z.role === 'primary' && z.priority === 1) && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleSetPrimary(z.id)}
                                                    className="px-3 py-1.5 rounded-lg bg-[#0B0F17] hover:bg-slate-800 text-xs font-medium text-white"
                                                >
                                                    Jadikan Primary
                                                </button>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => openEditZone(z)}
                                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB 3: BACKUP & REPLIKASI */}
                {activeTab === 'backups' && (
                    <div className="space-y-5">
                        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-sm font-bold text-slate-950">Replikasi Backup & Riwayat Migrasi</h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Berkas privat menunggu replikasi backup:{' '}
                                    <strong className="text-slate-900">{stats.pending_backup_files ?? 0} berkas</strong>.
                                    Pastikan minimal 1 Storage Zone ber-role <strong>Backup</strong> aktif untuk menyalin berkas otomatis.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleRunBackup}
                                className="px-4 py-2 rounded-lg bg-[#0B0F17] hover:bg-slate-800 text-white text-xs font-semibold shrink-0"
                            >
                                Jalankan Replikasi Backup Sekarang
                            </button>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                                            <th className="px-5 py-3 font-semibold">Jenis</th>
                                            <th className="px-5 py-3 font-semibold">Sumber → Tujuan</th>
                                            <th className="px-5 py-3 font-semibold">Status</th>
                                            <th className="px-5 py-3 font-semibold">Volume</th>
                                            <th className="px-5 py-3 font-semibold">Ringkasan</th>
                                            <th className="px-5 py-3 font-semibold">Waktu</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {backupLogs.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                                                    Belum ada riwayat migrasi atau replikasi backup.
                                                </td>
                                            </tr>
                                        ) : (
                                            backupLogs.map((log) => (
                                                <tr key={log.id} className="hover:bg-slate-50/70">
                                                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-800">
                                                        {log.type}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-700">
                                                        {log.source_zone_name} → {log.target_zone_name}
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${
                                                            log.status === 'completed'
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                : log.status === 'failed'
                                                                    ? 'bg-red-50 text-red-700 border-red-200'
                                                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                                        }`}>
                                                            {log.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-700">
                                                        {log.files_processed} berkas ({log.bytes_formatted})
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-600 max-w-md">
                                                        {log.error_message || log.summary || '-'}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-[11px] text-slate-400 whitespace-nowrap font-mono">
                                                        {log.finished_at}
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

                {/* TAB 4: KEAMANAN, CDN & SSO */}
                {activeTab === 'security' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                            <h2 className="text-sm font-bold text-slate-950">Status Keamanan & Anti-Indexing</h2>
                            <div className="divide-y divide-slate-100 text-xs">
                                <div className="py-3 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="font-semibold text-slate-900">Subdomain Operator</div>
                                        <div className="text-slate-500 font-mono">{security.opsDomain}</div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[11px]">
                                        {security.appEnv}
                                    </span>
                                </div>
                                <div className="py-3 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="font-semibold text-slate-900">Cloudflare Zero Trust Access</div>
                                        <div className="text-slate-500">
                                            Header: <span className="font-mono">Cf-Access-Authenticated-User-Email</span>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
                                        security.cfZeroTrustRequired
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                    }`}>
                                        {security.cfZeroTrustRequired ? 'WAJIB AKTIF' : 'OPSIONAL (LOCAL)'}
                                    </span>
                                </div>
                                <div className="py-3 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="font-semibold text-slate-900">HTTP Header X-Robots-Tag</div>
                                        <div className="text-slate-500">Aktif pada /platform-ops, /portal/*, dan /media/private/*</div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                                        noindex, nofollow
                                    </span>
                                </div>
                                <div className="py-3 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="font-semibold text-slate-900">Private Signed Media Gateway</div>
                                        <div className="text-slate-500 font-mono">{security.cdnBaseUrl}/media/private/{'{uuid}'}</div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                                        Signed URL
                                    </span>
                                </div>
                                <div className="py-3 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="font-semibold text-slate-900">Kesiapan Ekosistem SSO</div>
                                        <div className="text-slate-500">Kolom users.uuid & companies.uuid sudah terisi untuk OAuth2/OIDC</div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                                        READY
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                            <h2 className="text-sm font-bold text-slate-950">Konfigurasi Produksi (.env & Cloudflare)</h2>
                            <p className="text-xs text-slate-500">
                                Pasang variabel berikut di server produksi agar subdomain <span className="font-mono text-slate-800">ops.tepathr.id</span> terkunci ganda oleh Cloudflare Zero Trust + login email & password, dan media privat melewati <span className="font-mono text-slate-800">cdn.tepathr.id</span>.
                            </p>
                            <pre className="p-4 rounded-lg bg-[#0B0F17] text-slate-200 text-[11px] font-mono overflow-x-auto leading-relaxed">
{`OPS_DOMAIN=ops.tepathr.id
CDN_BASE_URL=https://cdn.tepathr.id
OPS_REQUIRE_CF_ACCESS=true
PLATFORM_ADMIN_EMAILS=admin@tepathr.id,ops@tepathr.id`}
                            </pre>
                            <div className="text-xs text-slate-600 space-y-1.5 pt-1">
                                <p><strong>1. Cloudflare Zero Trust:</strong> Buat Access Application untuk <span className="font-mono">ops.tepathr.id</span> dengan policy Email/OTP khusus tim internal.</p>
                                <p><strong>2. Cloudflare CDN:</strong> Arahkan CNAME <span className="font-mono">cdn.tepathr.id</span> ke origin/R2 dengan aturan bypass cache untuk <span className="font-mono">/media/private/*</span> dan header <span className="font-mono">X-Robots-Tag: noindex</span>.</p>
                                <p><strong>3. Migrasi Tanpa Putus:</strong> Karena seluruh berkas diakses via UUID Signed URL, memindahkan berkas dari Local Server ke Object Storage tidak pernah merusak tautan di aplikasi HR maupun Mobile.</p>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* MODAL: ADD / EDIT STORAGE ZONE */}
            {zoneModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-950">
                                {editingZone ? `Edit Storage Zone: ${editingZone.name}` : 'Tambah Storage Zone Baru'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setZoneModalOpen(false)}
                                className="text-xs text-slate-500 hover:text-slate-900"
                            >
                                Tutup
                            </button>
                        </div>

                        <form onSubmit={submitZone} className="p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Kode Zona</label>
                                    <input
                                        type="text"
                                        required
                                        disabled={Boolean(editingZone)}
                                        value={zoneForm.data.code}
                                        onChange={(e) => zoneForm.setData('code', e.target.value)}
                                        placeholder="r2-jkt-01"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono disabled:bg-slate-100"
                                    />
                                    {zoneForm.errors.code && <p className="text-red-600 mt-1">{zoneForm.errors.code}</p>}
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Nama Zona</label>
                                    <input
                                        type="text"
                                        required
                                        value={zoneForm.data.name}
                                        onChange={(e) => zoneForm.setData('name', e.target.value)}
                                        placeholder="Cloudflare R2 Jakarta"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Driver</label>
                                    <select
                                        disabled={Boolean(editingZone)}
                                        value={zoneForm.data.driver}
                                        onChange={(e) => zoneForm.setData('driver', e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                                    >
                                        <option value="s3">Object Storage (S3 / R2 / MinIO)</option>
                                        <option value="local_private">Local Private Server</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Peran Zona</label>
                                    <select
                                        value={zoneForm.data.role}
                                        onChange={(e) => zoneForm.setData('role', e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                                    >
                                        <option value="primary">Primary</option>
                                        <option value="failover">Failover (Otomatis)</option>
                                        <option value="backup">Backup (Replikasi)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Prioritas</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="999"
                                        value={zoneForm.data.priority}
                                        onChange={(e) => zoneForm.setData('priority', e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Ambang Auto-Offload (%)</label>
                                    <input
                                        type="number"
                                        min="20"
                                        max="98"
                                        value={zoneForm.data.auto_offload_threshold_percent}
                                        onChange={(e) => zoneForm.setData('auto_offload_threshold_percent', e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Kuota Maks (GB, Opsional)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={zoneForm.data.max_quota_gb}
                                        onChange={(e) => zoneForm.setData('max_quota_gb', e.target.value)}
                                        placeholder="Kosongkan jika unlimited"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                                    />
                                </div>
                            </div>

                            {zoneForm.data.driver === 's3' && (
                                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                                    <div className="font-semibold text-slate-800">Konfigurasi Object Storage (S3 Compatible)</div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-medium text-slate-700 mb-1">Bucket Name</label>
                                            <input
                                                type="text"
                                                value={zoneForm.data.bucket}
                                                onChange={(e) => zoneForm.setData('bucket', e.target.value)}
                                                placeholder="tepathr-private-prod"
                                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                                            />
                                            {zoneForm.errors.bucket && <p className="text-red-600 mt-1">{zoneForm.errors.bucket}</p>}
                                        </div>
                                        <div>
                                            <label className="block font-medium text-slate-700 mb-1">Region</label>
                                            <input
                                                type="text"
                                                value={zoneForm.data.region}
                                                onChange={(e) => zoneForm.setData('region', e.target.value)}
                                                placeholder="auto / ap-southeast-1"
                                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">Endpoint URL (R2 / MinIO / Biznet Gio)</label>
                                        <input
                                            type="url"
                                            value={zoneForm.data.endpoint}
                                            onChange={(e) => zoneForm.setData('endpoint', e.target.value)}
                                            placeholder="https://<account-id>.r2.cloudflarestorage.com"
                                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-medium text-slate-700 mb-1">
                                                Access Key {editingZone ? '(Kosongkan jika tetap)' : ''}
                                            </label>
                                            <input
                                                type="password"
                                                value={zoneForm.data.access_key}
                                                onChange={(e) => zoneForm.setData('access_key', e.target.value)}
                                                placeholder="Disimpan terenkripsi"
                                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-medium text-slate-700 mb-1">
                                                Secret Key {editingZone ? '(Kosongkan jika tetap)' : ''}
                                            </label>
                                            <input
                                                type="password"
                                                value={zoneForm.data.secret_key}
                                                onChange={(e) => zoneForm.setData('secret_key', e.target.value)}
                                                placeholder="Disimpan terenkripsi"
                                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">CDN Base URL (Opsional)</label>
                                <input
                                    type="url"
                                    value={zoneForm.data.cdn_base_url}
                                    onChange={(e) => zoneForm.setData('cdn_base_url', e.target.value)}
                                    placeholder="https://cdn.tepathr.id"
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Catatan</label>
                                <textarea
                                    rows={2}
                                    value={zoneForm.data.notes}
                                    onChange={(e) => zoneForm.setData('notes', e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                                />
                            </div>

                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={zoneForm.data.is_active}
                                    onChange={(e) => zoneForm.setData('is_active', e.target.checked)}
                                    className="rounded border-slate-300 text-slate-900"
                                />
                                <span className="font-medium text-slate-700">Aktifkan zona ini dalam routing otomatis</span>
                            </label>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setZoneModalOpen(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={zoneForm.processing}
                                    className="px-4 py-2 rounded-lg bg-[#0B0F17] hover:bg-slate-800 text-white font-semibold disabled:opacity-60"
                                >
                                    {zoneForm.processing ? 'Menyimpan...' : 'Simpan Zona'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: MIGRATE FILES BETWEEN ZONES */}
            {migrateModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-950">Migrasi Berkas Antar Storage Zone</h3>
                            <button
                                type="button"
                                onClick={() => setMigrateModalOpen(false)}
                                className="text-xs text-slate-500 hover:text-slate-900"
                            >
                                Tutup
                            </button>
                        </div>
                        <form onSubmit={submitMigrate} className="p-6 space-y-4 text-xs">
                            <p className="text-slate-600 leading-relaxed">
                                Berkas dari zona sumber akan disalin ke zona tujuan, diverifikasi checksum <strong>SHA-256</strong>, lalu pointer database diperbarui tanpa memutus tautan berkas di aplikasi HR maupun Mobile.
                            </p>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Zona Sumber</label>
                                <select
                                    value={migrateForm.data.source_zone_id}
                                    onChange={(e) => migrateForm.setData('source_zone_id', e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                                >
                                    {zones.map((z) => (
                                        <option key={z.id} value={z.id}>
                                            {z.name} ({z.files_count} berkas • {z.used_formatted})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Zona Tujuan</label>
                                <select
                                    value={migrateForm.data.target_zone_id}
                                    onChange={(e) => migrateForm.setData('target_zone_id', e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                                >
                                    {zones.map((z) => (
                                        <option key={z.id} value={z.id}>
                                            {z.name} ({z.driver})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Batas Berkas per Batch</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="500"
                                    value={migrateForm.data.limit}
                                    onChange={(e) => migrateForm.setData('limit', e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setMigrateModalOpen(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={migrateForm.processing}
                                    className="px-4 py-2 rounded-lg bg-[#0B0F17] hover:bg-slate-800 text-white font-semibold disabled:opacity-60"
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
