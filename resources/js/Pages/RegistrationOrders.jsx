import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';

const OPS_NAV = [
    {
        id: 'overview',
        label: 'Overview & Tenant',
        icon: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
    },
    {
        id: 'zones',
        label: 'Storage Zones',
        icon: 'M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125',
    },
    {
        id: 'backups',
        label: 'Backup & Log',
        icon: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
    },
    {
        id: 'logs',
        label: 'Log Laravel',
        icon: 'M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z',
    },
    {
        id: 'security',
        label: 'Keamanan & CDN',
        icon: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
    },
];

export default function RegistrationOrders({
    orders = [],
    opsBasePath = '/platform-ops',
    opsDomain = 'ops.tepathr.id',
    appEnv = 'production',
    operator = {},
}) {
    const { props } = usePage();
    const flashSuccess = props?.flash?.success;

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState('all');
    const [search, setSearch] = useState('');

    const approve = (id) => router.post(`/registration-orders/${id}/approve`, {}, { preserveScroll: true });
    const reject = (id) => router.post(`/registration-orders/${id}/reject`, {}, { preserveScroll: true });
    const handleLogout = () => router.post(`${opsBasePath}/logout`);

    const opsRoot = opsBasePath !== '' ? opsBasePath : '/';

    const pendingCount = orders.filter((o) => o.payment_status === 'pending').length;
    const approvedCount = orders.filter((o) => o.payment_status === 'approved').length;
    const rejectedCount = orders.filter((o) => o.payment_status === 'rejected').length;

    const filteredOrders = orders.filter((o) => {
        if (statusFilter !== 'all' && o.payment_status !== statusFilter) return false;
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            (o.order_number || '').toLowerCase().includes(q) ||
            (o.company_name || '').toLowerCase().includes(q) ||
            (o.name || '').toLowerCase().includes(q) ||
            (o.email || '').toLowerCase().includes(q)
        );
    });

    const badgeStyle = (status) => {
        if (status === 'approved') return 'bg-emerald-50 text-emerald-700';
        if (status === 'rejected') return 'bg-rose-50 text-rose-700';
        return 'bg-amber-50 text-amber-800';
    };

    const initials = (operator.name || 'OP')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="h-screen overflow-hidden flex bg-[#F4F7FC] text-slate-900 font-sans antialiased">
            <Head title="Order Registrasi — Ops TepatHR.ID">
                <meta name="robots" content="noindex, nofollow, noarchive" />
            </Head>

            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-[#0A1E46]/45 lg:hidden" />
            )}

            {/* Left Sidebar — 100% konsisten dengan Ops Dashboard */}
            <aside className={`fixed inset-y-0 left-0 z-40 w-[256px] h-screen bg-white border-r border-[#DCE5F5] flex flex-col justify-between shrink-0 transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="h-16 px-5 flex items-center justify-between border-b border-[#E8EFFA] shrink-0">
                        <Link href={opsRoot}>
                            <img
                                src="/assets/logo/logo.png"
                                alt="TepatHR.ID"
                                className="h-8 w-auto object-contain"
                            />
                        </Link>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#0A1E46] text-white">
                            OPS
                        </span>
                    </div>

                    <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                        <div className="px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Platform Control
                        </div>
                        {OPS_NAV.map((item) => (
                            <Link
                                key={item.id}
                                href={`${opsRoot}?tab=${item.id}`}
                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-slate-600 hover:bg-[#EEF3FC] hover:text-[#0E3A8F] transition"
                            >
                                <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                                </svg>
                                <span className="truncate">{item.label}</span>
                            </Link>
                        ))}

                        <div className="px-2.5 pt-4 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Registrasi &amp; Billing
                        </div>
                        <Link
                            href="/registration-orders"
                            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] bg-[#0A1E46] text-white font-semibold"
                        >
                            <span className="flex items-center gap-2.5 truncate">
                                <svg className="w-4 h-4 text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                                </svg>
                                <span className="truncate">Order Registrasi</span>
                            </span>
                            {pendingCount > 0 && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[#FBBF24] text-[#0A1E46] text-[10px] font-extrabold tabular-nums">
                                    {pendingCount}
                                </span>
                            )}
                        </Link>
                    </nav>
                </div>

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
                        <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
                            <span className="font-mono font-semibold text-[#0E3A8F]">{opsDomain}</span>
                            <span>/</span>
                            <span className="text-[#0A1E46] font-bold truncate">Order Registrasi</span>
                        </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg bg-[#EEF3FC] text-[#0E3A8F] font-mono text-[11px] font-semibold shrink-0">
                        {appEnv}
                    </span>
                </header>

                <main className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-5">
                    {flashSuccess && (
                        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                            {flashSuccess}
                        </div>
                    )}

                    {/* Compact KPI Row */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                            <div className="text-[11px] font-semibold text-slate-500">Total Order</div>
                            <div className="text-2xl font-extrabold text-[#0A1E46] mt-1 tabular-nums">{orders.length}</div>
                        </div>
                        <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                            <div className="text-[11px] font-semibold text-slate-500">Menunggu Approval</div>
                            <div className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">{pendingCount}</div>
                        </div>
                        <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                            <div className="text-[11px] font-semibold text-slate-500">Disetujui</div>
                            <div className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">{approvedCount}</div>
                        </div>
                        <div className="bg-white rounded-xl border border-[#DCE5F5] p-4">
                            <div className="text-[11px] font-semibold text-slate-500">Ditolak</div>
                            <div className="text-2xl font-extrabold text-rose-600 mt-1 tabular-nums">{rejectedCount}</div>
                        </div>
                    </div>

                    {/* Orders Table */}
                    <div className="bg-white rounded-xl border border-[#DCE5F5] overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-[#E8EFFA] flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                {[
                                    { id: 'all', label: `Semua (${orders.length})` },
                                    { id: 'pending', label: `Pending (${pendingCount})` },
                                    { id: 'approved', label: `Approved (${approvedCount})` },
                                    { id: 'rejected', label: `Rejected (${rejectedCount})` },
                                ].map((f) => (
                                    <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => setStatusFilter(f.id)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                            statusFilter === f.id
                                                ? 'bg-[#0A1E46] text-white'
                                                : 'bg-[#F4F7FC] text-slate-600 hover:text-[#0E3A8F]'
                                        }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari order, perusahaan, PIC..."
                                className="w-full md:w-64 px-3 py-1.5 rounded-lg border border-[#D4E0F2] text-xs focus:outline-none focus:border-[#0E3A8F]"
                            />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F8FAFD] border-b border-[#E8EFFA] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        <th className="px-5 py-3">Order ID</th>
                                        <th className="px-5 py-3">Perusahaan &amp; Owner</th>
                                        <th className="px-5 py-3">Paket</th>
                                        <th className="px-5 py-3">Nominal</th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EEF3FA] text-xs">
                                    {filteredOrders.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                                                Tidak ada transaksi pendaftaran.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-[#F8FAFD]">
                                                <td className="px-5 py-3.5 font-mono text-[11px] font-bold text-[#0A1E46]">
                                                    {order.order_number}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="font-semibold text-[#0A1E46]">{order.company_name}</div>
                                                    <div className="text-[11px] text-slate-500">
                                                        {order.name} &bull; <span className="font-mono">{order.email}</span>
                                                        {order.phone ? ` • ${order.phone}` : ''}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <span className="px-2 py-0.5 rounded bg-[#EEF3FC] text-[#0E3A8F] font-bold text-[10px] uppercase">
                                                        {order.subscription_plan}
                                                    </span>
                                                    <div className="text-[11px] text-slate-400 mt-0.5">
                                                        {order.employee_count || 0} staf
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 font-semibold text-[#0A1E46] tabular-nums">
                                                    Rp {Number(order.amount || 0).toLocaleString('id-ID')}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${badgeStyle(order.payment_status)}`}>
                                                        {order.payment_status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                                                    {order.payment_status === 'pending' ? (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => approve(order.id)}
                                                                className="px-3 py-1.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-[11px] font-bold"
                                                            >
                                                                Approve
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => reject(order.id)}
                                                                className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold"
                                                            >
                                                                Reject
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <span className="text-[11px] text-slate-400">Selesai</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
