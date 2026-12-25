import React from 'react';
import { Head, Link } from '@inertiajs/react';

const ERROR_CONFIG = {
    401: {
        badge: '401 • UNAUTHORIZED',
        title: 'Autentikasi Diperlukan',
        description: 'Anda belum masuk atau sesi login Anda telah berakhir. Silakan masuk terlebih dahulu untuk mengakses halaman ini.',
        icon: 'M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z',
    },
    403: {
        badge: '403 • ACCESS FORBIDDEN',
        title: 'Akses Portal Dibatasi',
        description: 'Akun Anda tidak memiliki izin role untuk membuka halaman atau portal ini. Gunakan portal yang sesuai dengan hak akses Anda.',
        icon: 'M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z',
    },
    404: {
        badge: '404 • NOT FOUND',
        title: 'Halaman Tidak Ditemukan',
        description: 'Tautan yang Anda tuju tidak tersedia, telah dipindahkan, atau alamat URL yang diketik tidak valid.',
        icon: 'M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM13.5 10.5h-6',
    },
    405: {
        badge: '405 • METHOD NOT ALLOWED',
        title: 'Metode Permintaan Tidak Didukung',
        description: 'Endpoint ini tidak dapat diakses secara langsung menggunakan metode HTTP tersebut.',
        icon: 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636',
    },
    419: {
        badge: '419 • SESSION EXPIRED',
        title: 'Sesi Halaman Kedaluwarsa',
        description: 'Halaman terlalu lama tidak aktif sehingga token keamanan berakhir. Muat ulang halaman untuk melanjutkan.',
        icon: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
    },
    429: {
        badge: '429 • RATE LIMITED',
        title: 'Terlalu Banyak Permintaan',
        description: 'Sistem mendeteksi aktivitas permintaan berulang dalam waktu singkat. Mohon tunggu beberapa detik sebelum mencoba kembali.',
        icon: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    500: {
        badge: '500 • SERVER ERROR',
        title: 'Terjadi Kendala pada Server',
        description: 'Permintaan Anda belum dapat diproses saat ini karena kendala internal sistem. Silakan muat ulang atau coba beberapa saat lagi.',
        icon: 'M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7m0 0a3 3 0 01-3 3m0 3h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008zm-3 6h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008z',
    },
    503: {
        badge: '503 • MAINTENANCE',
        title: 'Sistem Sedang Pemeliharaan',
        description: 'TepatHR sedang melakukan peningkatan layanan terjadwal. Kami akan segera kembali online dalam beberapa menit.',
        icon: 'M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z',
    },
};

export default function ErrorPage({
    status = 404,
    customMessage = null,
    requestPath = null,
    homeUrl = '/',
    homeLabel = 'Kembali ke Beranda',
    isAuthenticated = false,
}) {
    const meta = ERROR_CONFIG[status] || {
        badge: `${status} • HTTP ERROR`,
        title: 'Permintaan Tidak Dapat Diproses',
        description: 'Terjadi kendala saat membuka halaman yang Anda minta.',
        icon: ERROR_CONFIG[404].icon,
    };

    const goBack = () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back();
        } else if (typeof window !== 'undefined') {
            window.location.href = homeUrl;
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans antialiased flex flex-col justify-between relative overflow-hidden">
            <Head title={`${status} — ${meta.title} | TepatHR`} />

            {/* Subtle Monochrome Grid Background */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                    backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                }}
            />

            {/* Top Brand Bar */}
            <header className="relative z-10 h-16 px-6 sm:px-10 flex items-center justify-between border-b border-slate-200/80 bg-white/80 backdrop-blur-xs">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#0E3A8F] flex items-center justify-center text-white font-bold text-xs">
                        T
                    </div>
                    <span className="font-bold text-[15px] text-slate-900 tracking-tight">TepatHR</span>
                </Link>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-mono font-semibold text-slate-700">
                    {meta.badge}
                </span>
            </header>

            {/* Center Error Card */}
            <main className="relative z-10 flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-11 text-center relative overflow-hidden">
                    {/* Large Editorial Status Watermark */}
                    <div className="select-none pointer-events-none text-[108px] sm:text-[136px] font-black leading-none tracking-tighter text-slate-100 tabular-nums">
                        {status}
                    </div>

                    {/* Monochrome Icon Badge overlapping watermark */}
                    <div className="-mt-12 sm:-mt-14 mb-5 flex justify-center">
                        <div className="w-14 h-14 rounded-2xl bg-[#0E3A8F] text-white flex items-center justify-center shadow-lg ring-8 ring-white">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d={meta.icon} />
                            </svg>
                        </div>
                    </div>

                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                        {meta.title}
                    </h1>

                    <p className="mt-2.5 text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
                        {customMessage || meta.description}
                    </p>

                    {requestPath && (
                        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-500 max-w-full truncate">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                            <span className="truncate">/{requestPath.replace(/^\/+/, '')}</span>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        {status === 419 ? (
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="px-5 py-2.5 rounded-xl bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73] transition inline-flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                                </svg>
                                <span>Muat Ulang Halaman</span>
                            </button>
                        ) : status === 401 ? (
                            <Link
                                href="/login"
                                className="px-5 py-2.5 rounded-xl bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73] transition inline-flex items-center gap-2"
                            >
                                <span>Masuk ke Akun</span>
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                </svg>
                            </Link>
                        ) : (
                            <Link
                                href={homeUrl}
                                className="px-5 py-2.5 rounded-xl bg-[#0E3A8F] text-white text-xs font-semibold hover:bg-[#0A2D73] transition inline-flex items-center gap-2"
                            >
                                <span>{homeLabel}</span>
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                </svg>
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={goBack}
                            className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                            </svg>
                            <span>Halaman Sebelumnya</span>
                        </button>

                        {status === 403 && isAuthenticated && (
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 transition"
                            >
                                Ganti Akun
                            </Link>
                        )}
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 py-4 px-6 text-center text-[11px] text-slate-400 border-t border-slate-200/70 bg-white/60">
                TepatHR Cloud Multi-Tenant HRIS &bull; Kode Status HTTP {status}
            </footer>
        </div>
    );
}
