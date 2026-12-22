import React from 'react';
import { Link, useForm } from '@inertiajs/react';

export default function Register({ selectedPlan = 'business', selectedBilling = 'per_employee' }) {
    const { data, setData, post, processing, errors } = useForm({
        company_name: '',
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        subscription_plan: selectedPlan,
        billing_type: selectedBilling,
        employee_count: 10,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <div className="min-h-screen flex bg-white text-slate-900">
            {/* Left: Animated HRIS Visual */}
            <div className="hidden lg:flex lg:w-1/2 bg-slate-900 text-white relative overflow-hidden items-center justify-center p-12">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" />

                <div className="relative z-10 max-w-md w-full space-y-6">
                    <div className="bg-slate-800/80 backdrop-blur border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-emerald-400">Onboarding Otomatis</span>
                            <span className="text-xs text-slate-400">14 Hari Trial</span>
                        </div>
                        <div className="space-y-2.5 text-sm">
                            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900/70 border border-white/5">
                                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">1</span>
                                <span>Workspace Perusahaan &amp; Kantor Pusat</span>
                            </div>
                            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900/70 border border-white/5">
                                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">2</span>
                                <span>Portal HR, Manager &amp; Finance Aktif</span>
                            </div>
                            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900/70 border border-white/5">
                                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">3</span>
                                <span>Siap Hubungkan Employee Mobile</span>
                            </div>
                        </div>
                    </div>

                    <div className="text-center">
                        <h2 className="text-xl font-semibold">Mulai Digitalisasi HR dalam 1 Menit</h2>
                        <p className="mt-2 text-sm text-slate-400">
                            Tanpa instalasi rumit. Data sensitif terenkripsi penuh sejak hari pertama.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right: Register Form */}
            <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
                <div className="w-full max-w-md mx-auto">
                    <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
                        <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-base">
                            T
                        </div>
                        <span className="text-xl font-bold tracking-tight">TepatHR</span>
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Daftarkan Perusahaan</h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Buat workspace HRIS Anda dan coba gratis 14 hari.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Nama Perusahaan</label>
                            <input
                                type="text"
                                required
                                value={data.company_name}
                                onChange={(e) => setData('company_name', e.target.value)}
                                placeholder="PT Maju Bersama"
                                className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            {errors.company_name && <p className="mt-1 text-xs text-rose-600">{errors.company_name}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700">Nama Lengkap (Admin / HR)</label>
                            <input
                                type="text"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Budi Santoso"
                                className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Email Kerja</label>
                                <input
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="hr@perusahaan.co.id"
                                    className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">No. WhatsApp</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="0812..."
                                    className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Pilih Paket</label>
                                <select
                                    value={data.subscription_plan}
                                    onChange={(e) => setData('subscription_plan', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                                >
                                    <option value="starter">Starter</option>
                                    <option value="business">Business</option>
                                    <option value="enterprise">Enterprise</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Skema Tagihan</label>
                                <select
                                    value={data.billing_type}
                                    onChange={(e) => setData('billing_type', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                                >
                                    <option value="per_employee">Per Karyawan / Bulan</option>
                                    <option value="flat">Flat Bulanan (Kuota)</option>
                                </select>
                            </div>
                        </div>

                        {data.billing_type === 'per_employee' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Estimasi Jumlah Karyawan</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={data.employee_count}
                                    onChange={(e) => setData('employee_count', e.target.value)}
                                    className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Kata Sandi</label>
                                <input
                                    type="password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Min. 8 karakter"
                                    className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                                />
                                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Konfirmasi Sandi</label>
                                <input
                                    type="password"
                                    required
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Ulangi sandi"
                                    className="mt-1 block w-full rounded-lg border-0 py-2 px-3 text-sm ring-1 ring-inset ring-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 transition disabled:opacity-50"
                        >
                            {processing ? 'Mendaftarkan Workspace...' : 'Buat Workspace Perusahaan'}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-sm text-slate-500">
                        Sudah punya akun?{' '}
                        <Link href="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
                            Masuk di sini
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
