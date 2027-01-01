import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '../../Components/PublicLayout';
import { trackEvent } from '../../lib/analytics';

export default function Consultation({ selectedPlan = 'full_service' }) {
    const { props } = usePage();
    const flashSuccess = props?.flash?.success;

    const normalizedInitial = ['attendance', 'payroll', 'full_service'].includes(selectedPlan)
        ? selectedPlan
        : 'full_service';

    const { data, setData, post, processing, errors, reset } = useForm({
        company_name: '',
        name: '',
        email: '',
        phone: '',
        subscription_plan: normalizedInitial,
        employee_count: 25,
    });

    const submit = (e) => {
        e.preventDefault();
        trackEvent('submit_consultation', {
            plan: data.subscription_plan,
            employee_count: Number(data.employee_count || 0),
        });
        post('/konsultasi', {
            preserveScroll: true,
            onSuccess: () => reset('company_name', 'name', 'email', 'phone'),
        });
    };

    const inputCls =
        'w-full rounded-xl border border-[#D4E0F2] bg-white py-2.5 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/20 focus:border-[#0E3A8F] transition';

    return (
        <PublicLayout>
            <Head>
                <title>Konsultasikan Kebutuhan Anda Sekarang — TepatHR.ID</title>
                <meta
                    head-key="description"
                    name="description"
                    content="Konsultasikan kebutuhan HRIS, absensi multi-cabang, dan payroll service perusahaan Anda bersama tim TepatHR.ID. Dapatkan simulasi dan penawaran khusus sesuai jumlah pegawai."
                />
            </Head>

            <section className="bg-[#F8FAFC] border-b border-slate-200/70 py-14 sm:py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    {/* Left Info Column */}
                    <div className="lg:col-span-5 space-y-5">
                        <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FC] border border-[#DCE5F5] text-xs font-bold text-[#0E3A8F]">
                            Konsultasi Solusi HR &amp; Payroll
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0E3A8F] tracking-tight leading-tight">
                            Konsultasikan Kebutuhan Anda Sekarang
                        </h1>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                            Ceritakan struktur cabang, aturan shift, maupun skema penggajian perusahaan Anda. Tim konsultan TepatHR.ID siap membantu memetakan modul terbaik dan penawaran yang sesuai.
                        </p>

                        <div className="space-y-3 pt-2">
                            {[
                                {
                                    title: 'Pemetaan Kebutuhan Modul',
                                    desc: 'Pilih Modul Absensi & HRIS, Payroll Service, atau kombinasi keduanya sesuai prioritas perusahaan.',
                                },
                                {
                                    title: 'Penawaran Fleksibel Sesuai Skala',
                                    desc: 'Biaya dan kuota pegawai disesuaikan langsung melalui diskusi dengan tim kami.',
                                },
                                {
                                    title: 'Atau Ingin Langsung Mencoba Sendiri?',
                                    desc: 'Anda juga bisa langsung mendaftar untuk uji coba mandiri selama 14 hari.',
                                },
                            ].map((item) => (
                                <div key={item.title} className="p-4 rounded-xl bg-white border border-slate-200">
                                    <div className="text-xs font-bold text-[#0A1E46]">{item.title}</div>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                                </div>
                            ))}
                        </div>

                        <div className="pt-1 flex flex-wrap items-center gap-4">
                            <Link
                                href="/register"
                                className="inline-flex items-center gap-2 text-xs font-bold text-[#0E3A8F] hover:underline"
                            >
                                <span>Daftar Coba Langsung 14 Hari</span>
                                <span>&rarr;</span>
                            </Link>
                            <a
                                href="mailto:andretriramadana@tepathr.id"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0E3A8F] hover:underline"
                            >
                                <span>Email: andretriramadana@tepathr.id</span>
                            </a>
                        </div>
                    </div>

                    {/* Right Consultation Form Card */}
                    <div className="lg:col-span-7">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
                            <h2 className="text-lg font-extrabold text-[#0A1E46]">
                                Formulir Konsultasi Perusahaan
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                Tim kami akan menghubungi Anda melalui WhatsApp atau email kerja untuk menjadwalkan diskusi.
                            </p>

                            {flashSuccess && (
                                <div className="mt-5 px-4 py-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed">
                                    {flashSuccess}
                                </div>
                            )}

                            <form onSubmit={submit} className="mt-6 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
                                            Nama Perusahaan *
                                        </label>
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
                                        <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
                                            Nama Lengkap (PIC / HR) *
                                        </label>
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
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
                                            Email Kerja *
                                        </label>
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
                                        <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
                                            Nomor WhatsApp *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            placeholder="0812..."
                                            className={inputCls}
                                        />
                                        {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
                                            Kebutuhan Modul
                                        </label>
                                        <select
                                            value={data.subscription_plan}
                                            onChange={(e) => setData('subscription_plan', e.target.value)}
                                            className={inputCls}
                                        >
                                            <option value="full_service">Absensi + Payroll Service (Lengkap)</option>
                                            <option value="attendance">Modul Absensi &amp; Core HRIS</option>
                                            <option value="payroll">Modul Payroll Service</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#0A1E46] mb-1.5">
                                            Estimasi Jumlah Pegawai
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={data.employee_count}
                                            onChange={(e) => setData('employee_count', e.target.value)}
                                            className={inputCls}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-3 px-5 rounded-xl bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-sm font-bold transition disabled:opacity-50"
                                >
                                    {processing ? 'Mengirim Permintaan...' : 'Konsultasikan Kebutuhan Anda Sekarang'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
