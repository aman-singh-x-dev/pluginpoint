import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { AddStationModal } from "./AddStationModal";
import { BoltIcon, BuildingIcon, ChartIcon, ClockIcon, EditIcon, MapPinIcon, StarIcon, WalletIcon } from "./Icons";

export function OwnerDashboard() {
  const stations = useQuery(api.stations.getOwnerStations) || [];
  const revenue = useQuery(api.payments.getOwnerRevenue);
  const updateStation = useMutation(api.stations.updateStation);
  const createSampleData = useMutation(api.sampleData.createSampleData);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStation, setEditingStation] = useState<string | null>(null);
  const [editSlots, setEditSlots] = useState<number>(0);
  const [isCreatingSampleData, setIsCreatingSampleData] = useState(false);

  const approvedStations = stations.filter((s) => s.isApproved);
  const pendingStations = stations.filter((s) => !s.isApproved);
  const totalSlots = approvedStations.reduce((s, st) => s + st.totalSlots, 0);
  const occupiedSlots = approvedStations.reduce((s, st) => s + (st.totalSlots - st.availableSlots), 0);
  const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;

  const handleUpdateSlots = async (stationId: string) => {
    try { await updateStation({ stationId: stationId as any, totalSlots: editSlots }); toast.success("Station updated!"); setEditingStation(null); }
    catch { toast.error("Failed to update station"); }
  };

  const handleCreateSampleData = async () => {
    setIsCreatingSampleData(true);
    try { const r = await createSampleData({}); toast.success(r.message); }
    catch { toast.error("Failed to create sample data"); }
    finally { setIsCreatingSampleData(false); }
  };

  if (revenue === undefined && stations.length === 0) {
    return (
      <div className="min-h-screen py-10 bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="skeleton h-9 w-52 mb-2 rounded-xl" />
          <div className="skeleton h-5 w-72 mb-8 rounded-lg" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
          </div>
          <div className="skeleton h-56 rounded-2xl" />
        </div>
      </div>
    );
  }

  const stats = [
    { Icon: BuildingIcon, label: "Total Stations", value: String(stations.length), sub: `${approvedStations.length} active`, color: "text-sky-400" },
    { Icon: BoltIcon,     label: "Total Slots",    value: String(totalSlots), sub: `${occupancyRate.toFixed(0)}% occupied`, color: "text-emerald-400" },
    { Icon: WalletIcon,   label: "Net Earnings",   value: `₹${(revenue?.netRevenue || 0).toFixed(0)}`, sub: "after 1.5% platform fee", color: "text-emerald-300" },
    { Icon: ChartIcon,    label: "Total Bookings", value: String(revenue?.totalBookings || 0), sub: "paid bookings", color: "text-slate-200" },
  ];

  return (
    <div className="min-h-screen py-10 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Owner Dashboard</h1>
            <p className="text-sm text-slate-400">Manage your stations, capacity, and settled revenue</p>
          </div>
          <div className="flex gap-3">
            {stations.length === 0 && (
              <button
                onClick={handleCreateSampleData}
                disabled={isCreatingSampleData}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors disabled:opacity-50"
              >
                {isCreatingSampleData ? "Creating..." : "+ Sample Data"}
              </button>
            )}
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
            >
              + Add Station
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map(({ Icon, label, value, sub, color }) => (
            <div key={label} className="rounded-2xl p-5 bg-slate-900 border border-white/10">
              <Icon className={`w-5 h-5 mb-3 ${color}`} />
              <div className={`text-2xl font-bold number-badge mb-0.5 ${color}`}>{value}</div>
              <div className="text-xs font-medium text-white mb-0.5">{label}</div>
              <div className="text-[11px] text-slate-400">{sub}</div>
            </div>
          ))}
        </div>

        {/* Revenue breakdown */}
        {(revenue?.totalRevenue || 0) > 0 && (
          <div className="rounded-2xl p-6 mb-8 bg-slate-900 border border-white/10">
            <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <WalletIcon className="w-4 h-4 text-emerald-400" />
              <span>Revenue Breakdown</span>
            </h2>
            <div className="grid grid-cols-3 gap-4 mb-5">
              {[
                { label: "Gross Revenue",       value: `₹${revenue?.totalRevenue.toFixed(2)}`,  cls: "text-white" },
                { label: "Platform Fee (1.5%)", value: `- ₹${revenue?.platformFee.toFixed(2)}`, cls: "text-rose-400" },
                { label: "Your Net Earnings",   value: `₹${revenue?.netRevenue.toFixed(2)}`,    cls: "text-emerald-400" },
              ].map((r) => (
                <div key={r.label} className="text-center rounded-xl p-4 bg-white/[0.03] border border-white/5">
                  <p className={`text-lg font-bold number-badge ${r.cls}`}>{r.value}</p>
                  <p className="text-xs mt-1 text-slate-400">{r.label}</p>
                </div>
              ))}
            </div>
            {(revenue?.recentPayments?.length || 0) > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Recent Transactions</h3>
                <div className="space-y-2">
                  {revenue?.recentPayments.map((p) => (
                    <div key={p._id} className="flex items-center justify-between text-sm py-2.5 px-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                      <div>
                        <p className="font-medium text-white">{p.stationName}</p>
                        <p className="text-xs font-mono text-slate-500">{p.razorpayPaymentId || p.bookingId}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-400">+₹{(p.totalCost * 0.985).toFixed(2)}</p>
                        <p className="text-xs text-slate-400">{p.paidAt ? new Date(p.paidAt).toLocaleDateString("en-IN") : "-"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active Stations */}
        <div className="mb-8">
          <h2 className="text-base font-bold text-white mb-4">
            Active Stations ({approvedStations.length})
          </h2>
          {approvedStations.length > 0 ? (
            <div className="grid gap-4">
              {approvedStations.map((station) => {
                const utilization = ((station.totalSlots - station.availableSlots) / station.totalSlots) * 100;
                return (
                  <div key={station._id} className="rounded-2xl p-6 bg-slate-900 border border-white/10">
                    <div className="flex justify-between items-start mb-4 flex-wrap gap-3">
                      <div>
                        <h3 className="font-bold text-white mb-1">{station.name}</h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          <MapPinIcon className="w-3.5 h-3.5" />
                          <span>{station.address}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                        {station.rating && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <StarIcon className="w-3 h-3" filled />
                            {station.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      {[
                        { label: "Slots",       value: `${station.availableSlots}/${station.totalSlots} free` },
                        { label: "Price",       value: `₹${station.pricePerHour}/hr` },
                        { label: "Utilization", value: `${utilization.toFixed(0)}%` },
                        { label: "Reviews",     value: String(station.totalReviews || 0) },
                      ].map((row) => (
                        <div key={row.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                          <p className="text-[11px] mb-0.5 text-slate-400">{row.label}</p>
                          <p className="font-semibold text-white text-sm">{row.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mb-4">
                      <div className="h-1.5 rounded-full overflow-hidden bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            utilization > 70 ? "bg-rose-500" : utilization > 40 ? "bg-amber-500" : "bg-emerald-500"
                          }`}
                          style={{ width: `${utilization}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center">
                      <button
                        onClick={() => { setEditingStation(station._id); setEditSlots(station.totalSlots); }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                        <span>Edit Slots</span>
                      </button>
                      {station.plugTypes.map((t) => (
                        <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white/5 text-slate-300 border border-white/10">
                          <BoltIcon className="w-3 h-3 text-emerald-400" />
                          {t}
                        </span>
                      ))}
                    </div>

                    {editingStation === station._id && (
                      <div className="mt-4 p-4 rounded-xl flex items-center gap-3 flex-wrap bg-white/[0.03] border border-white/10">
                        <label className="text-xs font-semibold text-white">Total Slots:</label>
                        <input
                          type="number" min={1} value={editSlots}
                          onChange={(e) => setEditSlots(parseInt(e.target.value))}
                          className="px-3 py-1.5 rounded-lg w-24 outline-none text-white text-sm bg-white/5 border border-white/15"
                        />
                        <button onClick={() => handleUpdateSlots(station._id)} className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors">Save</button>
                        <button onClick={() => setEditingStation(null)} className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-white/10 hover:bg-white/15 transition-colors">Cancel</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl p-10 text-center bg-slate-900 border border-white/10">
              <BuildingIcon className="w-9 h-9 text-slate-500 mx-auto mb-3" />
              <h3 className="font-bold text-white mb-1 text-sm">No Active Stations</h3>
              <p className="text-xs mb-4 text-slate-400">Add your first charging station to start accepting bookings</p>
              <button onClick={() => setShowAddModal(true)} className="px-4 py-2 rounded-xl font-semibold text-xs text-white bg-emerald-600 hover:bg-emerald-500 transition-colors">Add Station</button>
            </div>
          )}
        </div>

        {/* Pending */}
        {pendingStations.length > 0 && (
          <div>
            <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-amber-400" />
              <span>Pending Approval ({pendingStations.length})</span>
            </h2>
            <div className="grid gap-4">
              {pendingStations.map((station) => (
                <div key={station._id} className="rounded-2xl p-5 bg-slate-900 border border-amber-500/25">
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-2">
                    <div>
                      <h3 className="font-bold text-white text-sm">{station.name}</h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPinIcon className="w-3.5 h-3.5" />
                        <span>{station.address}</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">Under Review</span>
                  </div>
                  <p className="text-xs text-slate-400">Your station is under review by the admin team and will go live once approved.</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {showAddModal && <AddStationModal onClose={() => setShowAddModal(false)} />}
      </div>
    </div>
  );
}
