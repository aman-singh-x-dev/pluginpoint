import { useState } from "react";
import { Doc } from "../../convex/_generated/dataModel";

interface StationCardProps {
  station: Doc<"stations"> & { distance?: number | null };
  onBook: () => void;
}

export function StationCard({ station, onBook }: StationCardProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);

  const availRatio = station.availableSlots / station.totalSlots;
  const statusColor =
    availRatio === 0 ? "text-red-600" :
    availRatio <= 0.3 ? "text-amber-500" :
    "text-green-600";
  const statusBg =
    availRatio === 0 ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800" :
    availRatio <= 0.3 ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" :
    "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800";
  const statusLabel = availRatio === 0 ? "Fully Booked" : availRatio <= 0.3 ? "Almost Full" : "Available";

  const progressWidth = `${(station.availableSlots / station.totalSlots) * 100}%`;
  const progressColor = availRatio === 0 ? "bg-red-500" : availRatio <= 0.3 ? "bg-amber-500" : "bg-green-500";

  const openInMaps = () => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`, "_blank");
  };

  const handleShare = () => {
    const text = `Check out ${station.name} on PlugInPoint — ${station.availableSlots}/${station.totalSlots} slots available at ₹${station.pricePerHour}/hr`;
    if (navigator.share) {
      navigator.share({ title: station.name, text });
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const co2Saved = ((station.totalSlots - station.availableSlots) * 2.5).toFixed(1);

  return (
    <div className="card-hover bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col">

      {/* Card top bar */}
      <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, #3b82f6, #10b981)` }} />

      <div className="p-5 flex flex-col flex-1">

        {/* Header */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">{station.name}</h3>
            <p className="text-gray-500 dark:text-gray-400 text-xs mt-0.5 truncate">📍 {station.address}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => setBookmarked(!bookmarked)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                bookmarked ? "bg-yellow-100 text-yellow-500 dark:bg-yellow-900/30" : "bg-gray-100 dark:bg-gray-700 text-gray-400 hover:text-yellow-500"
              }`}
            >
              {bookmarked ? "★" : "☆"}
            </button>
            <button
              onClick={handleShare}
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-400 hover:text-blue-500 flex items-center justify-center text-sm transition-all"
            >
              {copied ? "✓" : "↗"}
            </button>
          </div>
        </div>

        {/* Rating + distance row */}
        <div className="flex items-center gap-3 mb-3">
          {station.rating && (
            <div className="flex items-center gap-1">
              <span className="text-yellow-400 text-sm">★</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{station.rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">({station.totalReviews || 0})</span>
            </div>
          )}
          {station.distance !== null && station.distance !== undefined && (
            <span className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">
              📍 {station.distance < 1 ? `${(station.distance * 1000).toFixed(0)}m` : `${station.distance.toFixed(1)}km`} away
            </span>
          )}
        </div>

        {/* Availability bar */}
        <div className={`rounded-xl p-3 border mb-3 ${statusBg}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-xs font-bold ${statusColor}`}>{statusLabel}</span>
            <span className={`text-sm font-black ${statusColor}`}>
              {station.availableSlots}/{station.totalSlots} slots
            </span>
          </div>
          <div className="h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
            <div
              className={`h-full ${progressColor} rounded-full transition-all duration-1000`}
              style={{ width: progressWidth }}
            />
          </div>
        </div>

        {/* Price + CO2 */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-2.5 text-center">
            <div className="text-lg font-black text-blue-600">₹{station.pricePerHour}</div>
            <div className="text-xs text-gray-500">per hour</div>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-2.5 text-center">
            <div className="text-lg font-black text-green-600">{co2Saved}kg</div>
            <div className="text-xs text-gray-500">CO₂ saved</div>
          </div>
        </div>

        {/* Plug types */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {station.plugTypes.map((type) => (
            <span key={type} className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
              ⚡ {type}
            </span>
          ))}
        </div>

        {/* Amenities */}
        {station.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {station.amenities.slice(0, 3).map((a) => (
              <span key={a} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                {a === "WiFi" ? "📶" : a === "Cafe" ? "☕" : a === "Restroom" ? "🚻" : a === "Parking" ? "🅿️" : a === "Shopping" ? "🛍️" : "✓"} {a}
              </span>
            ))}
            {station.amenities.length > 3 && (
              <span className="text-xs text-gray-400">+{station.amenities.length - 3} more</span>
            )}
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={onBook}
            disabled={station.availableSlots === 0}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
              station.availableSlots > 0
                ? "bg-gradient-to-r from-blue-600 to-green-600 text-white hover:from-blue-700 hover:to-green-700 hover:scale-105 shadow-lg hover:shadow-blue-500/25"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
            }`}
          >
            {station.availableSlots > 0 ? "⚡ Book Now" : "🔴 Fully Booked"}
          </button>
          <button
            onClick={openInMaps}
            className="px-3 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all text-sm"
          >
            🗺️
          </button>
        </div>
      </div>
    </div>
  );
}
