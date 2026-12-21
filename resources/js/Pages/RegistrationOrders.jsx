import React from 'react';
import { Link, router } from '@inertiajs/react';

export default function RegistrationOrders({ orders = [] }) {
    const approve = (id) => router.post(`/registration-orders/${id}/approve`);
    const reject = (id) => router.post(`/registration-orders/${id}/reject`);

    const badgeColor = (status) => {
        if (status === 'approved') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        if (status === 'rejected') return 'bg-rose-50 text-rose-700 border-rose-200';
        return 'bg-amber-50 text-amber-700 border-amber-200';
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            History Payment &amp; Approval Pendaftaran
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Cek transaksi pendaftaran workspace. Klik Approve untuk langsung membuat akun &amp; perusahaan.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/register" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
                            + Daftar Baru
                        </Link>
                        <Link href="/login" className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50">
                            Ke Login
                        </Link>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Order ID</th>
                                <th className="px-4 py-3">Perusahaan &amp; PIC</th>
                                <th className="px-4 py-3">Paket</th>
                                <th className="px-4 py-3">Nominal</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-4 py-10 text-center text-slate-400">
                                        Belum ada transaksi pendaftaran.
                                    </td>
                                </tr>
                            )}
                            {orders.map((order) => (
                                <tr key={order.id}>
                                    <td className="px-4 py-3 font-mono text-xs font-semibold">{order.order_number}</td>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-slate-900">{order.company_name}</div>
                                        <div className="text-xs text-slate-500">{order.name} &bull; {order.email}</div>
                                    </td>
                                    <td className="px-4 py-3 capitalize font-medium">{order.subscription_plan}</td>
                                    <td className="px-4 py-3">Rp {Number(order.amount).toLocaleString('id-ID')}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${badgeColor(order.payment_status)}`}>
                                            {order.payment_status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        {order.payment_status === 'pending' ? (
                                            <>
                                                <button
                                                    onClick={() => approve(order.id)}
                                                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-md text-xs font-medium hover:bg-emerald-700"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => reject(order.id)}
                                                    className="px-3 py-1.5 bg-rose-600 text-white rounded-md text-xs font-medium hover:bg-rose-700"
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        ) : (
                                            <span className="text-xs text-slate-400">Selesai</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
