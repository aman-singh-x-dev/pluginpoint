import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { StationCard } from "./StationCard";
import { MapComponent } from "./MapComponent";
import { toast } from "sonner";
import { CloseIcon, GridIcon, ListIcon, MapIcon, SearchIcon, SlidersIcon } from "./Icons";

interface MapPageProps {
  setCurrentPage: (page: string) => void;
  setSelectedStationId: (id: string) => void;
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function MapPage({ setCurrentPage, setSelectedStationId }: MapPageProps) {
  const stations = useQuery(api.stations.getNearbyStations, {}) || [];
  const createSampleData = useMutation(api.sampleData.createSampleData);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterPlugType, setFilterPlugType] = useState("all");
  const [filterAvailability, setFilterAvailability] = useState("all");
  const [filterMaxPrice, setFilterMaxPrice] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isCreatingSampleData, setIsCreatingSampleData] = useState(false);
  const [viewMode, setViewMode] = useState<"map" | "list" | "both">("both");

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  const stationsWithDistance = stations.map((s) => ({
    ...s,
    distance: userLocation
      ? haversineDistance(userLocation.lat, userLocation.lng, s.latitude, s.longitude)
      : null,
  }));

  const filtered = stationsWithDistance
    .filter((s) => {
      const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchPlug = filterPlugType === "all" || s.plugTypes.includes(filterPlugType);
      const matchAvail = filterAvailability === "all" ||
        (filterAvailability === "available" && s.availableSlots > 0) ||
        (filterAvailability === "full" && s.availableSlots === 0);
      const matchPrice = filterMaxPrice === "all" ||
        (filterMaxPrice === "low" && s.pricePerHour <= 10) ||
        (filterMaxPrice === "mid" && s.pricePerHour <= 20) ||
        (filterMaxPrice === "high" && s.pricePerHour > 20);
      return matchSearch && matchPlug && matchAvail && matchPrice;
    })
    .sort((a, b) => {
      if (sortBy === "distance" && a.distance !== null && b.distance !== null) return a.distance - b.distance;
      if (sortBy === "price") return a.pricePerHour - b.pricePerHour;
      if (sortBy === "availability") return b.availableSlots - a.availableSlots;
      return (b.rating || 0) - (a.rating || 0);
    });

  const handleBookStation = (stationId: string) => {
    setSelectedStationId(stationId);
    setCurrentPage("booking");
  };

  const handleCreateSampleData = async () => {
    setIsCreatingSampleData(true);
    try {
      const result = await createSampleData({});
      toast.success(result.message);
    } catch {
      toast.error("Failed to create sample data");
    } finally {
      setIsCreatingSampleData(false);
    }
  };

  const activeFiltersCount = [
    filterPlugType !== "all",
    filterAvailability !== "all",
    filterMaxPrice !== "all",
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="flex-1 relative">
              <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by station name or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-9 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-medium text-sm transition-colors ${
                  showFilters || activeFiltersCount > 0
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                <SlidersIcon className="w-4 h-4" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 bg-white text-emerald-700 rounded-full text-xs font-bold flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="rating">Sort: Best Rated</option>
                {userLocation && <option value="distance">Sort: Nearest</option>}
                <option value="price">Sort: Cheapest</option>
                <option value="availability">Sort: Most Available</option>
              </select>

              <div className="flex rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden">
                {([
                  { mode: "both", Icon: GridIcon, label: "Split view" },
                  { mode: "map", Icon: MapIcon, label: "Map view" },
                  { mode: "list", Icon: ListIcon, label: "List view" },
                ] as const).map(({ mode, Icon, label }) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    title={label}
                    aria-label={label}
                    className={`px-3 py-2 text-sm transition-colors ${
                      viewMode === mode
                        ? "bg-emerald-600 text-white"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>

              {stations.length === 0 && (
                <button
                  onClick={handleCreateSampleData}
                  disabled={isCreatingSampleData}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors"
                >
                  {isCreatingSampleData ? "Creating..." : "+ Add Sample Data"}
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap gap-3 items-end">
                <div>
                  <label className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">Plug Type</label>
                  <select
                    value={filterPlugType}
                    onChange={(e) => setFilterPlugType(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">All Plug Types</option>
                    <option value="Type 1">Type 1</option>
                    <option value="Type 2">Type 2</option>
                    <option value="CCS">CCS</option>
                    <option value="CHAdeMO">CHAdeMO</option>
                    <option value="Tesla">Tesla</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">Availability</label>
                  <select
                    value={filterAvailability}
                    onChange={(e) => setFilterAvailability(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">Any Availability</option>
                    <option value="available">Available Now</option>
                    <option value="full">Fully Booked</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">Price Range</label>
                  <select
                    value={filterMaxPrice}
                    onChange={(e) => setFilterMaxPrice(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">Any Price</option>
                    <option value="low">Budget (≤ ₹10/hr)</option>
                    <option value="mid">Mid (≤ ₹20/hr)</option>
                    <option value="high">Premium (₹20+/hr)</option>
                  </select>
                </div>

                {activeFiltersCount > 0 && (
                  <button
                    onClick={() => {
                      setFilterPlugType("all");
                      setFilterAvailability("all");
                      setFilterMaxPrice("all");
                    }}
                    className="px-3 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors font-medium"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            <span className="font-semibold text-slate-900 dark:text-white">{filtered.length}</span> station{filtered.length !== 1 ? "s" : ""} found
            {userLocation && " near you"}
          </p>
          {userLocation && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-medium">
              <span className="live-dot" />
              Location active
            </span>
          )}
        </div>

        {(viewMode === "map" || viewMode === "both") && (
          <div className="mb-6">
            {filtered.length > 0 || stations.length > 0 ? (
              <MapComponent
                stations={filtered.length > 0 ? filtered : stations}
                onStationSelect={(s) => handleBookStation(s._id)}
                userLocation={userLocation}
              />
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl h-80 flex items-center justify-center border border-slate-200 dark:border-slate-800">
                <div className="text-center px-4">
                  <MapIcon className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <p className="text-slate-700 dark:text-slate-200 font-semibold text-sm">No stations to display</p>
                  <p className="text-xs text-slate-500 mt-1">Add sample data to preview stations on the map</p>
                </div>
              </div>
            )}
          </div>
        )}

        {(viewMode === "list" || viewMode === "both") && (
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {viewMode === "both" ? "All Stations" : "Station List"}
            </h2>
            {filtered.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((station) => (
                  <StationCard
                    key={station._id}
                    station={station}
                    onBook={() => handleBookStation(station._id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-14 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                <SearchIcon className="w-9 h-9 text-slate-400 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No stations found</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                  {stations.length === 0
                    ? "Get started by adding sample charging stations."
                    : "Try adjusting your filters or search term."}
                </p>
                {stations.length === 0 && (
                  <button
                    onClick={handleCreateSampleData}
                    disabled={isCreatingSampleData}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition-colors"
                  >
                    {isCreatingSampleData ? "Creating..." : "Add Sample Stations"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
