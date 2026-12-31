import React from 'react';
import { Head, Link } from '@inertiajs/react';

const STATUS_COPY = {
    200: {
        label: 'OK',
        title: 'Permintaan berhasil diproses.',
        description: 'Semua berjalan normal dan data sudah diperbarui.',
        accent: 'text-emerald-600',
    },
    201: {
        label: 'Created',
        title: 'Data baru berhasil dibuat.',
        description: 'Entri yang Anda kirimkan telah tersimpan di sistem.',
        accent: 'text-emerald-600',
    },
    401: {
        label: 'Unauthorized',
        title: 'Anda perlu masuk terlebih dahulu.',
        description: 'Sesi login Anda tidak ditemukan atau sudah berakhir. Silakan masuk kembali untuk melanjutkan.',
        accent: 'text-amber-600',
    },
    403: {
        label: 'Forbidden',
        title: 'Anda tidak memiliki akses ke halaman ini.',
        description: 'Periksa kembali role akun Anda atau gunakan portal yang sesuai dengan izin akses Anda.',
        accent: 'text-amber-600',
    },
    404: {
        label: 'Not Found',
        title: 'Halaman tidak ditemukan.',
        description: 'Tautan yang Anda buka mungkin sudah dipindahkan, dihapus, atau alamat URL-nya keliru.',
        accent: 'text-[#0E3A8F]',
    },
    405: {
        label: 'Method Not Allowed',
        title: 'Metode permintaan tidak didukung.',
        description: 'Halaman ini tidak bisa dibuka langsung dengan metode HTTP tersebut.',
        accent: 'text-amber-600',
    },
    410: {
        label: 'Gone',
        title: 'Halaman ini sudah tidak tersedia.',
        description: 'Sumber daya atau portal yang Anda tuju telah dinonaktifkan secara permanen.',
        accent: 'text-rose-600',
    },
    419: {
        label: 'Page Expired',
        title: 'Sesi halaman kedaluwarsa.',
        description: 'Halaman terlalu lama dibuka tanpa aktivitas. Muat ulang halaman untuk memperbarui sesi.',
        accent: 'text-amber-600',
    },
    429: {
        label: 'Too Many Requests',
        title: 'Terlalu banyak permintaan dalam waktu singkat.',
        description: 'Mohon tunggu beberapa saat sebelum mencoba mengakses kembali.',
        accent: 'text-amber-600',
    },
    500: {
        label: 'Internal Server Error',
        title: 'Terjadi kesalahan pada server.',
        description: 'Sistem sedang mengalami gangguan internal. Coba muat ulang halaman atau ulangi beberapa saat lagi.',
        accent: 'text-rose-600',
    },
    503: {
        label: 'Service Unavailable',
        title: 'Layanan sedang dalam pemeliharaan.',
        description: 'Kami sedang melakukan pembaruan sistem singkat. Silakan kembali beberapa menit lagi.',
        accent: 'text-rose-600',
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
    const meta = STATUS_COPY[status] || {
        label: 'HTTP Status',
        title: 'Permintaan tidak dapat diproses.',
        description: 'Terjadi kendala saat membuka halaman yang Anda minta.',
        accent: status >= 200 && status < 300 ? 'text-emerald-600' : status >= 500 ? 'text-rose-600' : 'text-[#0E3A8F]',
    };

    const goBack = () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back();
        } else if (typeof window !== 'undefined') {
            window.location.href = homeUrl;
        }
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans antialiased flex items-center justify-center px-6 py-16">
            <Head title={`${status} ${meta.label} — TepatHR.ID`} />

            <main className="w-full max-w-lg">
                <Link href="/" className="inline-block mb-10">
                    <img
                        src="/assets/logo/logo.png"
                        alt="TepatHR.ID"
                        className="h-7 w-auto object-contain"
                    />
                </Link>

                <div className="flex items-baseline gap-3">
                    <span className={`font-mono text-sm font-semibold tracking-tight ${meta.accent}`}>
                        {status}
                    </span>
                    <span className="text-slate-300">/</span>
                    <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                        {meta.label}
                    </span>
                </div>

                <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                    {meta.title}
                </h1>

                <p className="mt-4 text-base text-slate-600 leading-relaxed">
                    {customMessage || meta.description}
                </p>

                {requestPath && requestPath !== '/' && (
                    <p className="mt-4 font-mono text-xs text-slate-400 break-all">
                        /{requestPath.replace(/^\/+/, '')}
                    </p>
                )}

                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
                    {status === 419 || status === 500 ? (
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="px-4 py-2.5 rounded-lg bg-[#0E3A8F] text-white text-sm font-medium hover:bg-[#0A2D73] transition"
                        >
                            Muat Ulang Halaman
                        </button>
                    ) : status === 401 ? (
                        <Link
                            href="/login"
                            className="px-4 py-2.5 rounded-lg bg-[#0E3A8F] text-white text-sm font-medium hover:bg-[#0A2D73] transition"
                        >
                            Masuk ke Akun
                        </Link>
                    ) : (
                        <Link
                            href={homeUrl}
                            className="px-4 py-2.5 rounded-lg bg-[#0E3A8F] text-white text-sm font-medium hover:bg-[#0A2D73] transition"
                        >
                            {homeLabel}
                        </Link>
                    )}

                    {status === 500 && (
                        <Link
                            href={homeUrl}
                            className="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition"
                        >
                            {homeLabel}
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={goBack}
                        className="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition"
                    >
                        &larr; Kembali
                    </button>

                    {status === 403 && isAuthenticated && (
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="px-3 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition"
                        >
                            Ganti Akun
                        </Link>
                    )}
                </div>
            </main>
        </div>
    );
}
