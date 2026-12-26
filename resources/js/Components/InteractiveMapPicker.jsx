import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const PIN_ICON = L.divIcon({
    className: 'tepathr-map-pin',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#0E3A8F;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(10,30,70,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#FBBF24;"></div></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
});

export default function InteractiveMapPicker({
    latitude,
    longitude,
    radiusMeters = 100,
    onChange,
}) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const circleRef = useRef(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState('');

    const fallbackLat = -6.2088123;
    const fallbackLng = 106.8456789;
    const lat = Number.isFinite(Number(latitude)) && latitude !== '' ? Number(latitude) : fallbackLat;
    const lng = Number.isFinite(Number(longitude)) && longitude !== '' ? Number(longitude) : fallbackLng;
    const radius = Math.max(10, Number(radiusMeters) || 100);

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const map = L.map(containerRef.current, {
            center: [lat, lng],
            zoom: 16,
            zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        const marker = L.marker([lat, lng], {
            icon: PIN_ICON,
            draggable: true,
        }).addTo(map);

        const circle = L.circle([lat, lng], {
            radius,
            color: '#0E3A8F',
            weight: 2,
            fillColor: '#0E3A8F',
            fillOpacity: 0.14,
        }).addTo(map);

        marker.on('dragend', () => {
            const pos = marker.getLatLng();
            onChange?.(pos.lat.toFixed(7), pos.lng.toFixed(7));
        });

        map.on('click', (e) => {
            const { lat: clickLat, lng: clickLng } = e.latlng;
            marker.setLatLng([clickLat, clickLng]);
            circle.setLatLng([clickLat, clickLng]);
            onChange?.(clickLat.toFixed(7), clickLng.toFixed(7));
        });

        mapRef.current = map;
        markerRef.current = marker;
        circleRef.current = circle;

        return () => {
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
            circleRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (!mapRef.current || !markerRef.current || !circleRef.current) return;
        markerRef.current.setLatLng([lat, lng]);
        circleRef.current.setLatLng([lat, lng]);
        mapRef.current.panTo([lat, lng], { animate: true });
    }, [lat, lng]);

    useEffect(() => {
        if (!mapRef.current || !circleRef.current) return;
        circleRef.current.setRadius(radius);
        try {
            mapRef.current.fitBounds(circleRef.current.getBounds(), {
                padding: [28, 28],
                maxZoom: 17,
                animate: true,
            });
        } catch {
            // Abaikan jika bounds belum siap saat inisialisasi awal
        }
    }, [radius]);

    const handleSearchLocation = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setSearching(true);
        setSearchError('');
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(searchQuery.trim())}`
            );
            const items = await res.json();
            if (!Array.isArray(items) || items.length === 0) {
                setSearchError('Lokasi tidak ditemukan. Coba nama jalan, gedung, atau kota.');
                return;
            }
            const foundLat = Number(items[0].lat).toFixed(7);
            const foundLng = Number(items[0].lon).toFixed(7);
            onChange?.(foundLat, foundLng);
        } catch {
            setSearchError('Gagal mencari lokasi. Periksa koneksi internet.');
        } finally {
            setSearching(false);
        }
    };

    return (
        <div className="space-y-2.5">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSearchLocation(e);
                        }
                    }}
                    placeholder="Cari alamat / gedung / kota di peta (mis. Jl. Sudirman Medan)..."
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:outline-none focus:border-[#0E3A8F]"
                />
                <button
                    type="button"
                    disabled={searching}
                    onClick={handleSearchLocation}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0E3A8F] hover:bg-[#0A2D73] text-white text-xs font-semibold transition disabled:opacity-50"
                >
                    {searching ? 'Mencari...' : 'Cari di Peta'}
                </button>
            </div>
            {searchError && <p className="text-[11px] text-rose-600">{searchError}</p>}
            <div
                ref={containerRef}
                className="w-full h-64 rounded-lg border border-slate-200 z-0"
            />
            <p className="text-[11px] text-slate-500">
                Klik langsung di peta atau geser pin biru untuk menentukan titik koordinat kantor. Lingkaran biru menunjukkan area radius <strong>{radius} meter</strong>.
            </p>
        </div>
    );
}
