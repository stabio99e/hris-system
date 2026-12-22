import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';

export default function Register({ selectedPlan = 'business', selectedBilling = 'per_employee' }) {
    const [showPassword, setShowPassword] = useState(false);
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

    const inputCls =
        'w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900 transition';

    return (
        <div className="min-h-screen w-full bg-white text-slate-900 grid grid-cols-1 lg:grid-cols-2 font-sans">
            {/* Left: Full-height Monochrome Panel */}
            <div className="hidden lg:flex flex-col justify-between bg-slate-50 border-r border-slate-200/80 p-14">
                <div className="mt-10 space-y-3 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700">
                        <svg className="w-3.5 h-3.5 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>14 Hari Trial Gratis</span>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Bangun Workspace HR Modern</h2>
                    <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                        Otomatis terhubung dengan Employee Mobile, Portal Manager, HR &amp; Admin, serta Finance Portal.
                    </p>
                </div>

                <div className="space-y-3 max-w-md mx-auto w-full my-auto">
                    {[
                        { num: '1', title: 'Workspace & Cabang Siap Pakai', sub: 'Multi-company & multi-branch switcher' },
                        { num: '2', title: 'Payroll BPJS & PPh 21 TER', sub: 'Perhitungan otomatis sesuai PP 58/2023' },
                        { num: '3', title: 'Enkripsi Data Sensitif', sub: 'NIK, NPWP, BPJS & rekening terenkripsi penuh' },
                    ].map((step) => (
                        <div key={step.num} className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-slate-200/80">
                            <span className="w-7 h-7 rounded-lg bg-[#0B0F17] text-white text-xs font-bold flex items-center justify-center shrink-0">
                                {step.num}
                            </span>
                            <div>
                                <div className="text-xs font-semibold text-slate-900">{step.title}</div>
                                <div className="text-[11px] text-slate-500">{step.sub}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center text-xs text-slate-400">
                    &copy; 2026 TepatHR. Enterprise HRIS Platform.
                </div>
            </div>

            {/* Right: Full-height Form */}
            <div className="flex flex-col justify-center px-6 py-10 sm:px-14 lg:px-16 bg-white">
                <div className="w-full max-w-md mx-auto">
                    <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
                        <div className="w-8 h-8 rounded-lg bg-[#0B0F17] flex items-center justify-center text-white font-bold text-sm">
                            T
                        </div>
                        <span className="text-lg font-bold tracking-tight text-slate-900">TepatHR</span>
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Daftarkan Perusahaan Anda
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Buat workspace perusahaan dan mulai kelola tim Anda.
                    </p>

                    {/* Segmented Tab Switcher */}
                    <div className="mt-5 p-1 bg-slate-100 rounded-xl grid grid-cols-2 text-xs font-semibold">
                        <Link href="/login" className="py-2 text-center rounded-lg text-slate-500 hover:text-slate-900">
                            Sign In
                        </Link>
                        <Link href="/register" className="py-2 text-center rounded-lg bg-white text-slate-900 shadow-xs">
                            Sign Up
                        </Link>
                    </div>

                    <form onSubmit={submit} className="mt-5 space-y-3.5">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Perusahaan</label>
                            <input
                                type="text"
                                required
                                value={data.company_name}
                                onChange={(e) => setData('company_name', e.target.value)}
                                placeholder="PT Maju Bersama"
                                className={inputCls}
                            />
                            {errors.company_name && <p className="mt-1 text-xs text-rose-600">{errors.company_name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Lengkap (Admin / HR)</label>
                            <input
                                type="text"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Budi Santoso"
                                className={inputCls}
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Email Kerja</label>
                                <input
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="hr@perusahaan.co.id"
                                    className={inputCls}
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">No. WhatsApp</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="0812..."
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Paket</label>
                                <select
                                    value={data.subscription_plan}
                                    onChange={(e) => setData('subscription_plan', e.target.value)}
                                    className={inputCls}
                                >
                                    <option value="starter">Starter</option>
                                    <option value="business">Business</option>
                                    <option value="enterprise">Enterprise</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Skema Tagihan</label>
                                <select
                                    value={data.billing_type}
                                    onChange={(e) => setData('billing_type', e.target.value)}
                                    className={inputCls}
                                >
                                    <option value="per_employee">Per Karyawan / Bln</option>
                                    <option value="flat">Flat Bulanan (Kuota)</option>
                                </select>
                            </div>
                        </div>

                        {data.billing_type === 'per_employee' && (
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Estimasi Jumlah Karyawan</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={data.employee_count}
                                    onChange={(e) => setData('employee_count', e.target.value)}
                                    className={inputCls}
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Kata Sandi</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Min. 8 karakter"
                                        className={`${inputCls} pr-9`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                        aria-label="Toggle password"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </button>
                                </div>
                                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Konfirmasi Sandi</label>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Ulangi sandi"
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3 px-4 rounded-xl bg-[#0B0F17] text-white text-sm font-semibold hover:bg-slate-800 transition disabled:opacity-50"
                        >
                            {processing ? 'Mendaftarkan...' : 'Buat Workspace Perusahaan'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
