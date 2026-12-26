import React, { Suspense, lazy, useEffect, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import PortalLayout from '../../Layouts/PortalLayout';

const InteractiveMapPicker = lazy(() => import('../../Components/InteractiveMapPicker'));

const TIMEZONES = [
    { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)' },
    { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)' },
    { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)' },
];

const formatTimeInput = (raw) => {
    if (!raw) return '';
    return String(raw).slice(0, 5);
};

export default function AttendanceConfig({
    config = null,
    globalConfig = null,
    branches = [],
    selectedBranchId = null,
    hasBranchOverride = false,
}) {
    const { flash = {} } = usePage().props;

    // Rule scope: '' = Global Default, or branch id
    const [ruleScopeId, setRuleScopeId] = useState(selectedBranchId ? String(selectedBranchId) : '');
    const [coordBranchId, setCoordBranchId] = useState(
        selectedBranchId || branches[0]?.id || null
    );
    const [pasteText, setPasteText] = useState('');
    const [geoStatus, setGeoStatus] = useState('');

    useEffect(() => {
        setRuleScopeId(selectedBranchId ? String(selectedBranchId) : '');
        if (selectedBranchId) {
            setCoordBranchId(selectedBranchId);
        } else if (branches.length > 0 && !branches.some((b) => b.id === coordBranchId)) {
            setCoordBranchId(branches[0].id);
        }
    }, [selectedBranchId, branches.length]);

    const activeBranchForRule = ruleScopeId
        ? branches.find((b) => String(b.id) === String(ruleScopeId))
        : null;
    const ruleSource = activeBranchForRule?.custom_config || globalConfig || config;

    const ruleForm = useForm({
        branch_id: ruleScopeId ? Number(ruleScopeId) : null,
        require_selfie: Boolean(ruleSource?.require_selfie ?? true),
        require_gps: Boolean(ruleSource?.require_gps ?? true),
        allow_wfh: Boolean(ruleSource?.allow_wfh ?? false),
        max_radius_meters: ruleSource?.max_radius_meters ?? activeBranchForRule?.radius_meters ?? 100,
        late_tolerance_minutes: ruleSource?.late_tolerance_minutes ?? 15,
        auto_checkout_time: formatTimeInput(ruleSource?.auto_checkout_time),
    });

    useEffect(() => {
        const src = activeBranchForRule?.custom_config || globalConfig || config;
        ruleForm.setData({
            branch_id: ruleScopeId ? Number(ruleScopeId) : null,
            require_selfie: Boolean(src?.require_selfie ?? true),
            require_gps: Boolean(src?.require_gps ?? true),
            allow_wfh: Boolean(src?.allow_wfh ?? false),
            max_radius_meters: src?.max_radius_meters ?? activeBranchForRule?.radius_meters ?? 100,
            late_tolerance_minutes: src?.late_tolerance_minutes ?? 15,
            auto_checkout_time: formatTimeInput(src?.auto_checkout_time),
        });
    }, [ruleScopeId, activeBranchForRule?.id, globalConfig?.updated_at]);

    const activeCoordBranch = branches.find((b) => b.id === Number(coordBranchId)) || branches[0] || null;

    const locForm = useForm({
        latitude: activeCoordBranch?.latitude ?? '',
        longitude: activeCoordBranch?.longitude ?? '',
        radius_meters: activeCoordBranch?.radius_meters ?? 100,
        timezone: activeCoordBranch?.timezone || 'Asia/Jakarta',
        city: activeCoordBranch?.city || '',
        address: activeCoordBranch?.address || '',
    });

    useEffect(() => {
        if (!activeCoordBranch) return;
        locForm.clearErrors();
        locForm.setData({
            latitude: activeCoordBranch.latitude ?? '',
            longitude: activeCoordBranch.longitude ?? '',
            radius_meters: activeCoordBranch.radius_meters ?? 100,
            timezone: activeCoordBranch.timezone || 'Asia/Jakarta',
            city: activeCoordBranch.city || '',
            address: activeCoordBranch.address || '',
        });
        setPasteText('');
        setGeoStatus('');
    }, [activeCoordBranch?.id]);

    const submitRules = (e) => {
        e.preventDefault();
        ruleForm.post('/portal/hr/attendance-config', { preserveScroll: true });
    };

    const revertToGlobal = () => {
        if (!ruleScopeId) return;
        router.post(
            '/portal/hr/attendance-config',
            {
                branch_id: Number(ruleScopeId),
                use_global: true,
                require_selfie: true,
                require_gps: true,
                allow_wfh: false,
                max_radius_meters: 100,
                late_tolerance_minutes: 15,
            },
            { preserveScroll: true }
        );
    };

    const submitLocation = (e) => {
        e.preventDefault();
        if (!activeCoordBranch) return;
        locForm.put(`/portal/hr/attendance-config/branches/${activeCoordBranch.id}`, {
            preserveScroll: true,
        });
    };

    const handlePasteCoordinates = (val) => {
        setPasteText(val);
        const match = val.match(/(-?\d{1,2}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)/);
        if (match) {
            locForm.setData((prev) => ({
                ...prev,
                latitude: parseFloat(match[1]).toFixed(7),
                longitude: parseFloat(match[2]).toFixed(7),
            }));
            setGeoStatus('Koordinat berhasil dipisahkan ke Latitude & Longitude.');
        }
    };

    const useBrowserLocation = () => {
        if (!navigator.geolocation) {
            setGeoStatus('Browser tidak mendukung deteksi lokasi GPS.');
            return;
        }
        setGeoStatus('Mengambil titik GPS saat ini...');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                locForm.setData((prev) => ({
                    ...prev,
                    latitude: pos.coords.latitude.toFixed(7),
                    longitude: pos.coords.longitude.toFixed(7),
                }));
                setGeoStatus(`Titik ditemukan (akurasi ~${Math.round(pos.coords.accuracy)} m).`);
            },
            (err) => {
                setGeoStatus(`Gagal mengambil lokasi: ${err.message}. Pastikan izin lokasi diaktifkan.`);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const parsedLat = parseFloat(locForm.data.latitude);
    const parsedLng = parseFloat(locForm.data.longitude);
    const hasValidCoords =
        !Number.isNaN(parsedLat) &&
        !Number.isNaN(parsedLng) &&
        parsedLat >= -90 &&
        parsedLat <= 90 &&
        parsedLng >= -180 &&
        parsedLng <= 180;

    const mapDelta = 0.004;
    const osmEmbedUrl = hasValidCoords
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${parsedLng - mapDelta}%2C${parsedLat - mapDelta}%2C${parsedLng + mapDelta}%2C${parsedLat + mapDelta}&layer=mapnik&marker=${parsedLat}%2C${parsedLng}`
        : null;

    const googleMapsUrl = hasValidCoords
        ? `https://www.google.com/maps?q=${parsedLat},${parsedLng}`
        : null;

    return (
        <PortalLayout
            portal="hr"
            title="Attendance Configuration"
            subtitle="Aturan absensi GPS, selfie, WFH, toleransi keterlambatan, dan koordinat titik cabang"
        >
            <div className="space-y-5">
                {flash.success && (
                    <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                        {flash.success}
                    </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    {/* LEFT: Attendance Rules */}
                    <form
                        onSubmit={submitRules}
                        className="xl:col-span-5 bg-white p-6 rounded-xl border border-slate-200 space-y-5"
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">Kebijakan Absensi</h2>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                    Berlaku default untuk seluruh perusahaan atau khusus cabang tertentu.
                                </p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                Cakupan Aturan
                            </label>
                            <select
                                value={ruleScopeId}
                                onChange={(e) => setRuleScopeId(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white font-medium text-slate-800"
                            >
                                <option value="">Default Seluruh Perusahaan</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        Cabang: {b.name} {b.has_custom_config ? '(Override Aktif)' : '(Ikut Default)'}
                                    </option>
                                ))}
                            </select>
                            {activeBranchForRule && !activeBranchForRule.has_custom_config && (
                                <p className="text-[11px] text-slate-400 mt-1">
                                    Saat ini mengikuti default perusahaan. Klik Simpan untuk membuat aturan khusus cabang ini.
                                </p>
                            )}
                            {activeBranchForRule && activeBranchForRule.has_custom_config && (
                                <div className="mt-1.5 flex items-center justify-between text-[11px]">
                                    <span className="text-amber-700 font-medium">
                                        Aturan khusus cabang sedang aktif
                                    </span>
                                    <button
                                        type="button"
                                        onClick={revertToGlobal}
                                        className="text-slate-600 underline hover:text-slate-900"
                                    >
                                        Kembali ke Default
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-3 pt-1">
                            <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                <div>
                                    <div className="text-xs font-semibold text-slate-900">Wajib Foto Selfie</div>
                                    <div className="text-[11px] text-slate-500">Wajibkan foto wajah saat clock-in</div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={ruleForm.data.require_selfie}
                                    onChange={(e) => ruleForm.setData('require_selfie', e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                <div>
                                    <div className="text-xs font-semibold text-slate-900">Wajib Validasi GPS</div>
                                    <div className="text-[11px] text-slate-500">Tolak clock-in jika di luar radius cabang</div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={ruleForm.data.require_gps}
                                    onChange={(e) => ruleForm.setData('require_gps', e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                <div>
                                    <div className="text-xs font-semibold text-slate-900">Izinkan WFH</div>
                                    <div className="text-[11px] text-slate-500">Karyawan boleh absen di luar area kantor</div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={ruleForm.data.allow_wfh}
                                    onChange={(e) => ruleForm.setData('allow_wfh', e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                                />
                            </label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">
                                    Default Radius (meter)
                                </label>
                                <input
                                    type="number"
                                    min="10"
                                    max="50000"
                                    value={ruleForm.data.max_radius_meters}
                                    onChange={(e) => ruleForm.setData('max_radius_meters', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                                {ruleForm.errors.max_radius_meters && (
                                    <p className="text-[11px] text-rose-600 mt-1">{ruleForm.errors.max_radius_meters}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">
                                    Toleransi Telat (menit)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="240"
                                    value={ruleForm.data.late_tolerance_minutes}
                                    onChange={(e) => ruleForm.setData('late_tolerance_minutes', e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                />
                                {ruleForm.errors.late_tolerance_minutes && (
                                    <p className="text-[11px] text-rose-600 mt-1">{ruleForm.errors.late_tolerance_minutes}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                                Auto Check-Out (Opsional)
                            </label>
                            <input
                                type="time"
                                value={ruleForm.data.auto_checkout_time}
                                onChange={(e) => ruleForm.setData('auto_checkout_time', e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                            />
                            <p className="text-[11px] text-slate-400 mt-1">
                                Jam otomatis penutupan absensi bagi karyawan yang lupa clock-out.
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={ruleForm.processing}
                            className="w-full px-4 py-2.5 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] disabled:opacity-50 transition"
                        >
                            {ruleForm.processing ? 'Menyimpan...' : 'Simpan Kebijakan Absensi'}
                        </button>
                    </form>

                    {/* RIGHT: Branch GPS Coordinates & Map Preview */}
                    <div className="xl:col-span-7 bg-white p-6 rounded-xl border border-slate-200 space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">
                                    Titik Koordinat GPS Cabang (Geofencing)
                                </h2>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                    Tentukan Latitude, Longitude, radius meter, dan zona waktu untuk validasi absensi tiap cabang.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={useBrowserLocation}
                                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                            >
                                Ambil Lokasi Saya
                            </button>
                        </div>

                        {/* Branch Selector Pills */}
                        <div className="flex flex-wrap gap-2">
                            {branches.map((b) => {
                                const active = activeCoordBranch?.id === b.id;
                                const configured = b.latitude !== null && b.longitude !== null;
                                return (
                                    <button
                                        key={b.id}
                                        type="button"
                                        onClick={() => setCoordBranchId(b.id)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${
                                            active
                                                ? 'bg-[#0E3A8F] text-white border-[#0E3A8F]'
                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span
                                            className={`w-2 h-2 rounded-full ${
                                                configured
                                                    ? active
                                                        ? 'bg-emerald-400'
                                                        : 'bg-emerald-500'
                                                    : 'bg-amber-400'
                                            }`}
                                        />
                                        <span>{b.name}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {activeCoordBranch ? (
                            <form onSubmit={submitLocation} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">
                                        Paste Cepat dari Google Maps (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={pasteText}
                                        onChange={(e) => handlePasteCoordinates(e.target.value)}
                                        placeholder="Contoh: -6.2088123, 106.8456789"
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono bg-slate-50"
                                    />
                                    {geoStatus && (
                                        <p className="text-[11px] text-slate-600 mt-1">{geoStatus}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">
                                            Latitude *
                                        </label>
                                        <input
                                            type="number"
                                            step="any"
                                            required
                                            value={locForm.data.latitude}
                                            onChange={(e) => locForm.setData('latitude', e.target.value)}
                                            placeholder="-6.2088123"
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                                        />
                                        {locForm.errors.latitude && (
                                            <p className="text-[11px] text-rose-600 mt-1">{locForm.errors.latitude}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">
                                            Longitude *
                                        </label>
                                        <input
                                            type="number"
                                            step="any"
                                            required
                                            value={locForm.data.longitude}
                                            onChange={(e) => locForm.setData('longitude', e.target.value)}
                                            placeholder="106.8456789"
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                                        />
                                        {locForm.errors.longitude && (
                                            <p className="text-[11px] text-rose-600 mt-1">{locForm.errors.longitude}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">
                                            Radius Kantor (m) *
                                        </label>
                                        <input
                                            type="number"
                                            min="10"
                                            max="50000"
                                            required
                                            value={locForm.data.radius_meters}
                                            onChange={(e) => locForm.setData('radius_meters', e.target.value)}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                                        />
                                        {locForm.errors.radius_meters && (
                                            <p className="text-[11px] text-rose-600 mt-1">{locForm.errors.radius_meters}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">
                                            Zona Waktu
                                        </label>
                                        <select
                                            value={locForm.data.timezone}
                                            onChange={(e) => locForm.setData('timezone', e.target.value)}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                                        >
                                            {TIMEZONES.map((tz) => (
                                                <option key={tz.value} value={tz.value}>
                                                    {tz.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">
                                            Kota
                                        </label>
                                        <input
                                            type="text"
                                            value={locForm.data.city}
                                            onChange={(e) => locForm.setData('city', e.target.value)}
                                            placeholder="Medan / Jakarta Selatan"
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">
                                        Alamat Lengkap Cabang
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={locForm.data.address}
                                        onChange={(e) => locForm.setData('address', e.target.value)}
                                        placeholder="Jl. Sudirman No. 1..."
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                                    />
                                </div>

                                {/* Map Preview */}
                                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                                    <div className="px-3 py-2 border-b border-slate-200 bg-white flex items-center justify-between text-[11px]">
                                        <span className="font-semibold text-slate-700">
                                            Preview Lokasi Peta ({activeCoordBranch.name})
                                        </span>
                                        {googleMapsUrl && (
                                            <a
                                                href={googleMapsUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="font-semibold text-slate-900 underline"
                                            >
                                                Buka di Google Maps
                                            </a>
                                        )}
                                    </div>
                                    <div className="p-3 bg-white">
                                        <Suspense fallback={<div className="h-64 flex items-center justify-center text-xs text-slate-400">Memuat peta interaktif...</div>}>
                                            <InteractiveMapPicker
                                                latitude={hasValidCoords ? parsedLat : ''}
                                                longitude={hasValidCoords ? parsedLng : ''}
                                                radiusMeters={locForm.data.radius_meters}
                                                onChange={(newLat, newLng) => {
                                                    locForm.setData((prev) => ({
                                                        ...prev,
                                                        latitude: newLat,
                                                        longitude: newLng,
                                                    }));
                                                    setGeoStatus('Titik koordinat diperbarui dari peta.');
                                                }}
                                            />
                                        </Suspense>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={locForm.processing}
                                        className="px-5 py-2.5 bg-[#0E3A8F] text-white rounded-lg text-xs font-semibold hover:bg-[#0A2D73] disabled:opacity-50 transition"
                                    >
                                        {locForm.processing
                                            ? 'Menyimpan...'
                                            : `Simpan Titik GPS (${activeCoordBranch.name})`}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="py-12 text-center text-xs text-slate-400">
                                Belum ada cabang pada workspace ini.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
