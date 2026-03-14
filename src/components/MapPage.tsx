import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { StationCard } from "./StationCard";
import { MapComponent } from "./MapComponent";
import { toast } from "sonner";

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

  // Auto get location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {} // silent fail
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">

            {/* Search */}
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                placeholder="Search by station name or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">✕</button>
              )}
            </div>

            {/* Filter toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-sm transition-all ${
                showFilters || activeFiltersCount > 0
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50"
              }`}
            >
              <span>⚙️</span>
              Filters
              {activeFiltersCount > 0 && (
                <span className="w-5 h-5 bg-white text-blue-600 rounded-full text-xs font-bold flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="rating">Sort: Best Rated</option>
              {userLocation && <option value="distance">Sort: Nearest</option>}
              <option value="price">Sort: Cheapest</option>
              <option value="availability">Sort: Most Available</option>
            </select>

            {/* View toggle */}
            <div className="flex rounded-xl border border-gray-300 dark:border-gray-600 overflow-hidden">
              {(["both", "map", "list"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-2.5 text-sm font-medium transition-all ${
                    viewMode === mode
                      ? "bg-blue-600 text-white"
                      : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                  }`}
                >
                  {mode === "both" ? "⊞" : mode === "map" ? "🗺️" : "☰"}
                </button>
              ))}
            </div>

            {stations.length === 0 && (
              <button
                onClick={handleCreateSampleData}
                disabled={isCreatingSampleData}
                className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl text-sm font-bold hover:from-blue-700 hover:to-green-700 disabled:opacity-50 transition-all"
              >
                {isCreatingSampleData ? "⟳ Creating..." : "+ Add Sample Data"}
              </button>
            )}
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 animate-slide-up">
              <div className="flex flex-wrap gap-3 items-center">
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1">Plug Type</label>
                  <select
                    value={filterPlugType}
                    onChange={(e) => setFilterPlugType(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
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
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1">Availability</label>
                  <select
                    value={filterAvailability}
                    onChange={(e) => setFilterAvailability(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Any Availability</option>
                    <option value="available">Available Now</option>
                    <option value="full">Fully Booked</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1">Price Range</label>
                  <select
                    value={filterMaxPrice}
                    onChange={(e) => setFilterMaxPrice(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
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
                    className="mt-4 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors font-medium"
                  >
                    ✕ Clear All
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            <span className="font-bold text-gray-900 dark:text-white">{filtered.length}</span> station{filtered.length !== 1 ? "s" : ""} found
            {userLocation && " near you"}
          </p>
          {userLocation && (
            <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block" />
              Location active
            </span>
          )}
        </div>

        {/* Map */}
        {(viewMode === "map" || viewMode === "both") && (
          <div className="mb-6 animate-fade-in">
            {filtered.length > 0 || stations.length > 0 ? (
              <MapComponent
                stations={filtered.length > 0 ? filtered : stations}
                onStationSelect={(s) => handleBookStation(s._id)}
                userLocation={userLocation}
              />
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg h-96 flex items-center justify-center border border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="text-6xl mb-4 animate-bounce-subtle">🗺️</div>
                  <p className="text-gray-600 dark:text-gray-300 font-medium">No Stations to Display</p>
                  <p className="text-sm text-gray-500 mt-1">Add sample data to see the interactive map</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Station grid */}
        {(viewMode === "list" || viewMode === "both") && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {viewMode === "both" ? "All Stations" : "Station List"}
            </h2>
            {filtered.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((station, i) => (
                  <div
                    key={station._id}
                    className="animate-slide-up opacity-0 stagger-child"
                    style={{ animationDelay: `${i * 0.05}s`, animationFillMode: "forwards" }}
                  >
                    <StationCard
                      station={station}
                      distance={station.distance}
                      onBook={() => handleBookStation(station._id)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 animate-fade-in">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No stations found</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  {stations.length === 0
                    ? "Get started by adding sample charging stations."
                    : "Try adjusting your filters or search term."}
                </p>
                {stations.length === 0 && (
                  <button
                    onClick={handleCreateSampleData}
                    disabled={isCreatingSampleData}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-green-700 transition-all"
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
