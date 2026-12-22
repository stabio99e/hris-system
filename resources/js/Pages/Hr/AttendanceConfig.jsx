import React from 'react';
import { useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

export default function AttendanceConfig({ config = null }) {
    const { flash = {} } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        require_selfie: config?.require_selfie ?? true,
        require_gps: config?.require_gps ?? true,
        allow_wfh: config?.allow_wfh ?? false,
        max_radius_meters: config?.max_radius_meters ?? 100,
        late_tolerance_minutes: config?.late_tolerance_minutes ?? 15,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/portal/hr/attendance-config');
    };

    return (
        <PortalLayout portal="hr" title="Attendance Configuration" subtitle="Aturan absensi GPS & Selfie perusahaan">
            {flash.success && (
                <div className="max-w-xl mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {flash.success}
                </div>
            )}
            {Object.keys(errors).length > 0 && (
                <div className="max-w-xl mb-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    {Object.values(errors)[0]}
                </div>
            )}
            <form onSubmit={submit} className="max-w-xl bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs space-y-5">
                <label className="flex items-center justify-between">
                    <div>
                        <div className="text-sm font-medium text-slate-800">Wajib Foto Selfie</div>
                        <div className="text-xs text-slate-500">Matikan jika absensi boleh tanpa foto muka</div>
                    </div>
                    <input
                        type="checkbox"
                        checked={data.require_selfie}
                        onChange={(e) => setData('require_selfie', e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                </label>

                <label className="flex items-center justify-between">
                    <div>
                        <div className="text-sm font-medium text-slate-800">Wajib Validasi GPS</div>
                        <div className="text-xs text-slate-500">Cek radius lokasi cabang saat clock-in</div>
                    </div>
                    <input
                        type="checkbox"
                        checked={data.require_gps}
                        onChange={(e) => setData('require_gps', e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                </label>

                <label className="flex items-center justify-between">
                    <div>
                        <div className="text-sm font-medium text-slate-800">Izinkan WFH</div>
                        <div className="text-xs text-slate-500">Karyawan dapat absen dari luar radius kantor</div>
                    </div>
                    <input
                        type="checkbox"
                        checked={data.allow_wfh}
                        onChange={(e) => setData('allow_wfh', e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                </label>

                <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Maks. Radius (meter)</label>
                        <input
                            type="number"
                            value={data.max_radius_meters}
                            onChange={(e) => setData('max_radius_meters', e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Toleransi Telat (menit)</label>
                        <input
                            type="number"
                            value={data.late_tolerance_minutes}
                            onChange={(e) => setData('late_tolerance_minutes', e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition"
                >
                    {processing ? 'Menyimpan...' : 'Simpan Konfigurasi'}
                </button>
            </form>
        </PortalLayout>
    );
}
