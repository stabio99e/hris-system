import React from 'react';
import { Head, Link } from '@inertiajs/react';

const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));

export default function RegisterSuccess({ order = {} }) {
    const planLabel = (order.subscription_plan || 'business').toUpperCase();

    return (
        <div className="min-h-screen bg-[#F4F7FC] text-slate-900 flex flex-col justify-between font-sans">
            <Head title="Pendaftaran Berhasil — TepatHR.ID">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="h-1.5 w-full bg-[#0E3A8F]" />

            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-lg bg-white rounded-2xl border border-[#DCE5F5] shadow-sm p-7 sm:p-8">
                    <div className="flex items-center justify-between mb-6">
                        <Link href="/">
                            <img
                                src="/assets/logo/logo.png"
                                alt="TepatHR.ID"
                                className="h-9 w-auto object-contain"
                            />
                        </Link>
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                            Menunggu Aktivasi
                        </span>
                    </div>

                    <div className="flex items-start gap-3.5 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-extrabold text-[#0A1E46] tracking-tight">
                                Pendaftaran Workspace Diterima
                            </h1>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                Terima kasih, <strong>{order.name}</strong>. Permintaan pembuatan workspace untuk <strong>{order.company_name}</strong> sedang diverifikasi oleh tim TepatHR.ID.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl bg-[#F8FAFD] border border-[#DCE5F5] p-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Nomor Order</span>
                            <span className="font-mono font-bold text-[#0A1E46]">{order.order_number}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Perusahaan</span>
                            <span className="font-semibold text-[#0A1E46]">{order.company_name}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Email Admin</span>
                            <span className="font-mono text-slate-700">{order.email}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Paket Dipilih</span>
                            <span className="px-2 py-0.5 rounded bg-[#EEF3FC] text-[#0E3A8F] font-bold text-[11px]">
                                {planLabel}
                            </span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#E8EFFA]">
                            <span className="text-slate-500">Estimasi Tagihan</span>
                            <span className="font-extrabold text-[#0A1E46] text-sm">
                                {formatRupiah(order.amount)}
                            </span>
                        </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-5 leading-relaxed">
                        Setelah akun Anda diaktifkan oleh tim kami, Anda dapat langsung masuk melalui halaman Login menggunakan email dan kata sandi yang baru saja didaftarkan.
                    </p>

                    <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                        <Link
                            href="/login"
                            className="flex-1 text-center py-2.5 px-4 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-bold transition"
                        >
                            Ke Halaman Masuk
                        </Link>
                        <Link
                            href="/"
                            className="flex-1 text-center py-2.5 px-4 rounded-xl border border-[#D4E0F2] bg-white hover:bg-[#F4F7FC] text-[#0A1E46] text-xs font-semibold transition"
                        >
                            Kembali ke Beranda
                        </Link>
                    </div>
                </div>
            </main>

            <footer className="py-5 text-center text-[11px] text-slate-400">
                &copy; 2026 TepatHR.ID — Smart HR Solution for Your Business.
            </footer>
        </div>
    );
}
