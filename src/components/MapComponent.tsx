import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Doc } from '../../convex/_generated/dataModel';

interface MapComponentProps {
  stations: Doc<"stations">[];
  onStationSelect: (station: Doc<"stations">) => void;
  userLocation?: { lat: number; lng: number } | null;
}

function getMarkerColor(station: Doc<"stations">) {
  const ratio = station.availableSlots / station.totalSlots;
  if (ratio === 0) return { bg: '#ef4444', shadow: 'rgba(239,68,68,0.5)', label: 'Full' };
  if (ratio <= 0.3) return { bg: '#f59e0b', shadow: 'rgba(245,158,11,0.5)', label: 'Busy' };
  return { bg: '#10b981', shadow: 'rgba(16,185,129,0.5)', label: 'Open' };
}

function createCustomIcon(station: Doc<"stations">) {
  const color = getMarkerColor(station);
  return L.divIcon({
    html: `
      <div style="position:relative;display:inline-block;">
        <div style="
          background: ${color.bg};
          width: 36px; height: 36px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 3px 10px ${color.shadow};
          display: flex; align-items: center; justify-content: center;
        ">
          <span style="transform: rotate(45deg); font-size: 16px; line-height:1;">⚡</span>
        </div>
        <div style="
          position: absolute; bottom: -4px; left: 50%;
          transform: translateX(-50%);
          background: ${color.bg};
          color: white;
          font-size: 9px;
          font-weight: 700;
          padding: 1px 4px;
          border-radius: 4px;
          white-space: nowrap;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        ">${station.availableSlots}/${station.totalSlots}</div>
      </div>
    `,
    className: 'ev-marker',
    iconSize: [36, 46],
    iconAnchor: [18, 46],
    popupAnchor: [0, -46],
  });
}

function createUserIcon() {
  return L.divIcon({
    html: `
      <div style="
        position: relative;
        width: 20px; height: 20px;
      ">
        <div style="
          width: 20px; height: 20px;
          background: #3b82f6;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(59,130,246,0.6);
        "></div>
        <div style="
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 40px; height: 40px;
          background: rgba(59,130,246,0.2);
          border-radius: 50%;
          animation: none;
        "></div>
      </div>
    `,
    className: '',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function buildPopupHTML(station: Doc<"stations">) {
  const color = getMarkerColor(station);
  const stars = station.rating
    ? '★'.repeat(Math.round(station.rating)) + '☆'.repeat(5 - Math.round(station.rating))
    : '';
  return `
    <div style="width:240px; font-family: 'Inter', sans-serif; overflow:hidden;">
      <div style="background: linear-gradient(135deg, #1e3a5f, #0f2d1f); padding: 12px 14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
          <h3 style="margin:0; font-size:14px; font-weight:700; color:white; line-height:1.3;">${station.name}</h3>
          <span style="
            background:${color.bg};
            color:white; font-size:10px; font-weight:700;
            padding: 2px 8px; border-radius:20px; white-space:nowrap; margin-left:8px;
          ">${color.label}</span>
        </div>
        <p style="margin:0; font-size:11px; color:rgba(255,255,255,0.7);">📍 ${station.address}</p>
      </div>
      <div style="padding:12px 14px; background:white;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
          <div style="background:#f0fdf4; border-radius:8px; padding:8px; text-align:center;">
            <div style="font-size:18px; font-weight:800; color:${color.bg};">${station.availableSlots}/${station.totalSlots}</div>
            <div style="font-size:10px; color:#6b7280;">Slots</div>
          </div>
          <div style="background:#eff6ff; border-radius:8px; padding:8px; text-align:center;">
            <div style="font-size:18px; font-weight:800; color:#3b82f6;">₹${station.pricePerHour}</div>
            <div style="font-size:10px; color:#6b7280;">per hour</div>
          </div>
        </div>
        ${station.rating ? `
        <div style="margin-bottom:8px;">
          <span style="color:#f59e0b; font-size:13px;">${stars}</span>
          <span style="font-size:11px; color:#6b7280; margin-left:4px;">${station.rating.toFixed(1)} (${station.totalReviews || 0} reviews)</span>
        </div>` : ''}
        <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:10px;">
          ${station.plugTypes.map(t => `<span style="background:#dbeafe; color:#1d4ed8; font-size:10px; padding:2px 8px; border-radius:20px; font-weight:600;">${t}</span>`).join('')}
        </div>
        <button
          onclick="window.selectStation('${station._id}')"
          ${station.availableSlots === 0 ? 'disabled' : ''}
          style="
            width:100%; padding:8px;
            background: ${station.availableSlots > 0 ? 'linear-gradient(135deg, #3b82f6, #10b981)' : '#9ca3af'};
            color:white; border:none; border-radius:8px;
            font-size:13px; font-weight:700; cursor:${station.availableSlots > 0 ? 'pointer' : 'not-allowed'};
          "
        >
          ${station.availableSlots > 0 ? '⚡ Book Now' : '🔴 Fully Booked'}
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

  // Init map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: true,
    }).setView([20.5937, 78.9629], 5); // India center

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Custom zoom control position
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

  // Update station markers
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;
    const map = mapInstanceRef.current;

    // Remove old markers (keep user marker)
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

    // Fit bounds if stations exist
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

  // Update user location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady || !userLocation) return;
    const map = mapInstanceRef.current;

    if (userMarkerRef.current) map.removeLayer(userMarkerRef.current);

    const userMarker = L.marker([userLocation.lat, userLocation.lng], {
      icon: createUserIcon(),
      zIndexOffset: 1000,
    }).addTo(map);
    userMarker.bindPopup('<div style="font-weight:600; padding:4px 8px;">📍 You are here</div>');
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
          userMarker.bindPopup('<div style="font-weight:600; padding:4px 8px;">📍 You are here</div>').openPopup();
          userMarkerRef.current = userMarker;
        }
        setIsLocating(false);
      },
      () => setIsLocating(false)
    );
  };

  return (
    <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700">
      {/* Map container */}
      <div ref={mapRef} style={{ height: '520px', width: '100%' }} />

      {/* Locate me button */}
      <button
        onClick={handleLocate}
        disabled={isLocating}
        className="absolute top-4 left-4 z-[1000] flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-gray-700 transition-all font-medium text-sm"
      >
        {isLocating ? (
          <><span className="animate-spin">⟳</span> Locating...</>
        ) : (
          <><span>📍</span> Use My Location</>
        )}
      </button>

      {/* Legend */}
      <div className="absolute bottom-10 left-4 z-[1000] flex flex-col gap-1 bg-white dark:bg-gray-800 rounded-xl p-3 shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Availability</div>
        {[
          { color: '#10b981', label: 'Available' },
          { color: '#f59e0b', label: 'Busy (≤30%)' },
          { color: '#ef4444', label: 'Full' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div style={{ background: item.color }} className="w-3 h-3 rounded-full" />
            <span className="text-xs text-gray-600 dark:text-gray-400">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
