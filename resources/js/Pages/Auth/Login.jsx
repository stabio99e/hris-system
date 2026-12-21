import React from 'react';
import { useForm } from '@inertiajs/react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        workspace: '',
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
                            T
                        </div>
                        <span className="text-xl font-bold tracking-tight text-slate-900">TepatHR</span>
                    </div>
                </div>
                <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight text-slate-900">
                    Masuk ke akun Anda
                </h1>
                <p className="mt-1.5 text-center text-sm text-slate-500">
                    Portal HR, Manager, dan Finance
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-[420px]">
                <div className="bg-white py-8 px-6 shadow-sm ring-1 ring-slate-200/80 rounded-xl sm:px-8">
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label htmlFor="workspace" className="block text-sm font-medium text-slate-700">
                                ID Perusahaan <span className="text-slate-400 font-normal">(opsional)</span>
                            </label>
                            <div className="mt-1.5 flex rounded-lg shadow-xs ring-1 ring-inset ring-slate-300 focus-within:ring-2 focus-within:ring-emerald-600">
                                <input
                                    id="workspace"
                                    type="text"
                                    value={data.workspace}
                                    onChange={(e) => setData('workspace', e.target.value)}
                                    placeholder="nama-perusahaan"
                                    className="block flex-1 border-0 bg-transparent py-2 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                                />
                                <span className="flex select-none items-center pr-3 text-slate-400 text-sm">.tepathr.id</span>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email</label>
                            <input
                                id="email"
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@perusahaan.co.id"
                                className="mt-1.5 block w-full rounded-lg border-0 py-2 px-3 text-sm text-slate-900 shadow-xs ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="block text-sm font-medium text-slate-700">Kata Sandi</label>
                                <a href="#" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">Lupa kata sandi?</a>
                            </div>
                            <input
                                id="password"
                                type="password"
                                required
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="mt-1.5 block w-full rounded-lg border-0 py-2 px-3 text-sm text-slate-900 shadow-xs ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                        </div>

                        <div className="flex items-center">
                            <input
                                id="remember"
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                            />
                            <label htmlFor="remember" className="ml-2 block text-sm text-slate-600">Ingat saya</label>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full flex justify-center py-2.5 px-4 rounded-lg bg-emerald-600 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 transition disabled:opacity-50"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                    &copy; 2026 TepatHR. Seluruh hak cipta dilindungi.
                </p>
            </div>
        </div>
    );
}
