import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Doc } from '../../convex/_generated/dataModel';
import { MapPinIcon, RefreshIcon } from './Icons';

interface MapComponentProps {
  stations: Doc<"stations">[];
  onStationSelect: (station: Doc<"stations">) => void;
  userLocation?: { lat: number; lng: number } | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getMarkerColor(station: Doc<"stations">) {
  const ratio = station.availableSlots / station.totalSlots;
  if (ratio === 0) return { bg: '#dc2626', shadow: 'rgba(220,38,38,0.45)', label: 'Full' };
  if (ratio <= 0.3) return { bg: '#d97706', shadow: 'rgba(217,119,6,0.45)', label: 'Busy' };
  return { bg: '#059669', shadow: 'rgba(5,150,105,0.45)', label: 'Open' };
}

function createCustomIcon(station: Doc<"stations">) {
  const color = getMarkerColor(station);
  return L.divIcon({
    html: `
      <div style="position:relative;display:inline-block;">
        <div style="
          background: ${color.bg};
          width: 34px; height: 34px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 2.5px solid white;
          box-shadow: 0 3px 10px ${color.shadow};
          display: flex; align-items: center; justify-content: center;
        ">
          <svg style="transform: rotate(45deg); width: 15px; height: 15px;" viewBox="0 0 24 24" fill="white">
            <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>
          </svg>
        </div>
        <div style="
          position: absolute; bottom: -4px; left: 50%;
          transform: translateX(-50%);
          background: #0f172a;
          color: white;
          font-size: 9px;
          font-weight: 700;
          padding: 1px 5px;
          border-radius: 4px;
          white-space: nowrap;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        ">${station.availableSlots}/${station.totalSlots}</div>
      </div>
    `,
    className: 'ev-marker',
    iconSize: [34, 44],
    iconAnchor: [17, 44],
    popupAnchor: [0, -44],
  });
}

function createUserIcon() {
  return L.divIcon({
    html: `
      <div style="position: relative; width: 18px; height: 18px;">
        <div style="
          width: 18px; height: 18px;
          background: #2563eb;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(37,99,235,0.55);
        "></div>
      </div>
    `,
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function buildPopupHTML(station: Doc<"stations">) {
  const color = getMarkerColor(station);
  const name = escapeHtml(station.name);
  const address = escapeHtml(station.address);
  const plugTags = station.plugTypes
    .map(t => `<span style="background:#f1f5f9; color:#334155; font-size:10px; padding:2px 7px; border-radius:6px; font-weight:600;">${escapeHtml(t)}</span>`)
    .join('');

  return `
    <div style="width:240px; font-family: 'DM Sans', sans-serif; overflow:hidden;">
      <div style="background: #0f172a; padding: 12px 14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
          <h3 style="margin:0; font-size:14px; font-weight:700; color:white; line-height:1.3;">${name}</h3>
          <span style="
            background:${color.bg};
            color:white; font-size:10px; font-weight:700;
            padding: 2px 8px; border-radius:99px; white-space:nowrap; margin-left:8px;
          ">${color.label}</span>
        </div>
        <p style="margin:0; font-size:11px; color:#94a3b8;">${address}</p>
      </div>
      <div style="padding:12px 14px; background:white;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px; text-align:center;">
            <div style="font-size:16px; font-weight:700; color:${color.bg};">${station.availableSlots}/${station.totalSlots}</div>
            <div style="font-size:10px; color:#64748b;">Slots</div>
          </div>
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px; text-align:center;">
            <div style="font-size:16px; font-weight:700; color:#0f172a;">₹${station.pricePerHour}</div>
            <div style="font-size:10px; color:#64748b;">per hour</div>
          </div>
        </div>
        ${station.rating ? `
        <div style="margin-bottom:8px; font-size:11px; color:#475569; font-weight:600;">
          Rating: ${station.rating.toFixed(1)} / 5 (${station.totalReviews || 0} reviews)
        </div>` : ''}
        <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:10px;">
          ${plugTags}
        </div>
        <button
          onclick="window.selectStation('${escapeHtml(station._id)}')"
          ${station.availableSlots === 0 ? 'disabled' : ''}
          style="
            width:100%; padding:8px;
            background: ${station.availableSlots > 0 ? '#059669' : '#94a3b8'};
            color:white; border:none; border-radius:8px;
            font-size:13px; font-weight:600; cursor:${station.availableSlots > 0 ? 'pointer' : 'not-allowed'};
          "
        >
          ${station.availableSlots > 0 ? 'Book Slot' : 'Fully Booked'}
        </button>
      </div>
    </div>
  `;
}

export function MapComponent({ stations, onStationSelect, userLocation }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: true,
    }).setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapInstanceRef.current = map;
    setMapReady(true);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;
    const map = mapInstanceRef.current;

    map.eachLayer((layer) => {
      if (layer instanceof L.Marker && layer !== userMarkerRef.current) {
        map.removeLayer(layer);
      }
    });

    stations.forEach((station) => {
      const icon = createCustomIcon(station);
      const marker = L.marker([station.latitude, station.longitude], { icon }).addTo(map);
      const popup = L.popup({ maxWidth: 260, minWidth: 240, closeButton: true })
        .setContent(buildPopupHTML(station));
      marker.bindPopup(popup);
      marker.on('click', () => onStationSelect(station));
    });

    if (stations.length > 0 && !userLocation) {
      const group = L.featureGroup(
        stations.map((s) => L.marker([s.latitude, s.longitude]))
      );
      map.fitBounds(group.getBounds().pad(0.2));
    }

    (window as any).selectStation = (stationId: string) => {
      const station = stations.find((s) => s._id === stationId);
      if (station) onStationSelect(station);
    };
  }, [stations, mapReady, onStationSelect, userLocation]);

  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady || !userLocation) return;
    const map = mapInstanceRef.current;

    if (userMarkerRef.current) map.removeLayer(userMarkerRef.current);

    const userMarker = L.marker([userLocation.lat, userLocation.lng], {
      icon: createUserIcon(),
      zIndexOffset: 1000,
    }).addTo(map);
    userMarker.bindPopup('<div style="font-weight:600; padding:4px 8px;">Your location</div>');
    userMarkerRef.current = userMarker;
    map.setView([userLocation.lat, userLocation.lng], 13, { animate: true });
  }, [userLocation, mapReady]);

  const handleLocate = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 13, { animate: true });

          if (userMarkerRef.current) mapInstanceRef.current.removeLayer(userMarkerRef.current);
          const userMarker = L.marker([latitude, longitude], {
            icon: createUserIcon(),
            zIndexOffset: 1000,
          }).addTo(mapInstanceRef.current);
          userMarker.bindPopup('<div style="font-weight:600; padding:4px 8px;">Your location</div>').openPopup();
          userMarkerRef.current = userMarker;
        }
        setIsLocating(false);
      },
      () => setIsLocating(false)
    );
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm">
      <div ref={mapRef} style={{ height: '520px', width: '100%' }} />

      <button
        onClick={handleLocate}
        disabled={isLocating}
        className="absolute top-4 left-4 z-[1000] flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl shadow-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium text-xs"
      >
        {isLocating ? (
          <><RefreshIcon className="w-3.5 h-3.5 animate-spin" /> Locating...</>
        ) : (
          <><MapPinIcon className="w-3.5 h-3.5 text-emerald-600" /> Use My Location</>
        )}
      </button>

      <div className="absolute bottom-10 left-4 z-[1000] flex flex-col gap-1 bg-white dark:bg-slate-900 rounded-xl p-3 shadow-md border border-slate-200 dark:border-slate-700">
        <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-0.5">Availability</div>
        {[
          { color: '#059669', label: 'Available' },
          { color: '#d97706', label: 'Busy (≤30%)' },
          { color: '#dc2626', label: 'Full' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div style={{ background: item.color }} className="w-2.5 h-2.5 rounded-full" />
            <span className="text-[11px] text-slate-600 dark:text-slate-400">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
