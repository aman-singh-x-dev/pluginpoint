import { useState } from "react";
import { Doc } from "../../convex/_generated/dataModel";
import { BoltIcon, CheckIcon, ExternalLinkIcon, MapPinIcon, ShareIcon, StarIcon } from "./Icons";

interface StationCardProps {
  station: Doc<"stations"> & { distance?: number | null };
  onBook: () => void;
}

export function StationCard({ station, onBook }: StationCardProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);

  const availRatio = station.availableSlots / station.totalSlots;
  const statusColor =
    availRatio === 0 ? "text-rose-600 dark:text-rose-400" :
    availRatio <= 0.3 ? "text-amber-600 dark:text-amber-400" :
    "text-emerald-600 dark:text-emerald-400";
  const statusBg =
    availRatio === 0 ? "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900" :
    availRatio <= 0.3 ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900" :
    "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900";
  const statusLabel = availRatio === 0 ? "Fully Booked" : availRatio <= 0.3 ? "Almost Full" : "Available";

  const progressWidth = `${(station.availableSlots / station.totalSlots) * 100}%`;
  const progressColor = availRatio === 0 ? "bg-rose-500" : availRatio <= 0.3 ? "bg-amber-500" : "bg-emerald-500";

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
    <div className="card-hover bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-3 gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{station.name}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 flex items-center gap-1 truncate">
              <MapPinIcon className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{station.address}</span>
            </p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => setBookmarked(!bookmarked)}
              aria-label="Bookmark station"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors border ${
                bookmarked
                  ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-500"
                  : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500"
              }`}
            >
              <StarIcon className="w-4 h-4" filled={bookmarked} />
            </button>
            <button
              onClick={handleShare}
              aria-label="Share station"
              className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-emerald-500 flex items-center justify-center transition-colors"
            >
              {copied ? <CheckIcon className="w-4 h-4 text-emerald-500" /> : <ShareIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-3 min-h-[20px]">
          {station.rating && (
            <div className="flex items-center gap-1">
              <StarIcon className="w-3.5 h-3.5 text-amber-500" filled />
              <span className="text-sm font-semibold text-slate-900 dark:text-white">{station.rating.toFixed(1)}</span>
              <span className="text-xs text-slate-400">({station.totalReviews || 0})</span>
            </div>
          )}
          {station.distance !== null && station.distance !== undefined && (
            <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-medium">
              {station.distance < 1 ? `${(station.distance * 1000).toFixed(0)} m` : `${station.distance.toFixed(1)} km`} away
            </span>
          )}
        </div>

        <div className={`rounded-xl p-3 border mb-3 ${statusBg}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-xs font-semibold ${statusColor}`}>{statusLabel}</span>
            <span className={`text-xs font-bold number-badge ${statusColor}`}>
              {station.availableSlots}/{station.totalSlots} slots
            </span>
          </div>
          <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${progressColor} rounded-full transition-all duration-500`}
              style={{ width: progressWidth }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-2.5 text-center border border-slate-100 dark:border-slate-800">
            <div className="text-base font-bold text-slate-900 dark:text-white number-badge">₹{station.pricePerHour}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">per hour</div>
          </div>
          <div className="bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl p-2.5 text-center border border-emerald-100 dark:border-emerald-900/40">
            <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 number-badge">{co2Saved} kg</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">CO₂ offset</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {station.plugTypes.map((type) => (
            <span key={type} className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-md font-medium">
              <BoltIcon className="w-3 h-3 text-emerald-500" />
              {type}
            </span>
          ))}
        </div>

        {station.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {station.amenities.slice(0, 3).map((a) => (
              <span key={a} className="px-2 py-0.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded-md">
                {a}
              </span>
            ))}
            {station.amenities.length > 3 && (
              <span className="text-xs text-slate-400 self-center">+{station.amenities.length - 3} more</span>
            )}
          </div>
        )}

        <div className="flex-1" />

        <div className="flex gap-2 mt-auto">
          <button
            onClick={onBook}
            disabled={station.availableSlots === 0}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              station.availableSlots > 0
                ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            }`}
          >
            {station.availableSlots > 0 ? "Book Slot" : "Fully Booked"}
          </button>
          <button
            onClick={openInMaps}
            aria-label="Open in Google Maps"
            title="Directions in Google Maps"
            className="px-3 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ExternalLinkIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
