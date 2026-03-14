import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { AddStationModal } from "./AddStationModal";

const cardStyle = {
  background: "rgba(13,27,51,0.85)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(29,106,245,0.12)",
  borderRadius: 20,
};
const miniCellStyle = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 12,
  padding: "10px 14px",
};

export function OwnerDashboard() {
  const stations        = useQuery(api.stations.getOwnerStations) || [];
  const revenue         = useQuery(api.payments.getOwnerRevenue);
  const updateStation   = useMutation(api.stations.updateStation);
  const createSampleData = useMutation(api.sampleData.createSampleData);

  const [showAddModal,         setShowAddModal]         = useState(false);
  const [editingStation,       setEditingStation]       = useState<string | null>(null);
  const [editSlots,            setEditSlots]            = useState<number>(0);
  const [isCreatingSampleData, setIsCreatingSampleData] = useState(false);

  const approvedStations = stations.filter((s) => s.isApproved);
  const pendingStations  = stations.filter((s) => !s.isApproved);
  const totalSlots    = approvedStations.reduce((s, st) => s + st.totalSlots, 0);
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

  // ── skeleton ──
  if (revenue === undefined && stations.length === 0) {
    return (
      <div className="min-h-screen py-10" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="skeleton h-9 w-52 mb-2 rounded-xl" />
          <div className="skeleton h-5 w-72 mb-8 rounded-lg" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}
          </div>
          <div className="skeleton h-56 rounded-2xl" />
        </div>
      </div>
    );
  }

  const stats = [
    { icon: "🏢", label: "Total Stations", value: String(stations.length),               sub: `${approvedStations.length} active`,          color: "#4d8ef9" },
    { icon: "⚡", label: "Total Slots",    value: String(totalSlots),                     sub: `${occupancyRate.toFixed(0)}% occupied`,       color: "#05c46b" },
    { icon: "💰", label: "Net Earnings",   value: `₹${(revenue?.netRevenue || 0).toFixed(0)}`, sub: "after 1.5% platform fee",              color: "#34d399" },
    { icon: "📦", label: "Total Bookings", value: String(revenue?.totalBookings || 0),   sub: "paid bookings",                               color: "#a78bfa" },
  ];

  return (
    <div className="min-h-screen py-10" style={{ background: "linear-gradient(160deg,#040810 0%,#060e1c 50%,#04100c 100%)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>Owner Dashboard</h1>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Manage your stations and track real earnings</p>
          </div>
          <div className="flex gap-3">
            {stations.length === 0 && (
              <button onClick={handleCreateSampleData} disabled={isCreatingSampleData}
                className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                style={{ background: "linear-gradient(135deg,#7c3aed,#db2777)", fontFamily: "Sora, sans-serif" }}>
                {isCreatingSampleData ? "Creating..." : "+ Sample Data"}
              </button>
            )}
            <button onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all btn-ripple"
              style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)", boxShadow: "0 4px 16px rgba(29,106,245,0.30)", fontFamily: "Sora, sans-serif" }}>
              + Add Station
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <div key={s.label} className="rounded-2xl p-5 fade-up card-hover" style={{ ...cardStyle, animationDelay: `${i*0.07}s` }}>
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-black number-badge mb-0.5" style={{ color: s.color, fontFamily: "Sora, sans-serif" }}>{s.value}</div>
              <div className="text-sm font-semibold text-white mb-0.5" style={{ fontFamily: "DM Sans, sans-serif" }}>{s.label}</div>
              <div className="text-xs" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Revenue breakdown */}
        {(revenue?.totalRevenue || 0) > 0 && (
          <div className="rounded-2xl p-6 mb-8 fade-up" style={{ ...cardStyle, animationDelay: "0.28s" }}>
            <h2 className="text-base font-bold text-white mb-5" style={{ fontFamily: "Sora, sans-serif" }}>💰 Revenue Breakdown</h2>
            <div className="grid grid-cols-3 gap-4 mb-5">
              {[
                { label: "Gross Revenue",       value: `₹${revenue?.totalRevenue.toFixed(2)}`,  color: "white" },
                { label: "Platform Fee (1.5%)", value: `- ₹${revenue?.platformFee.toFixed(2)}`, color: "#ef4444" },
                { label: "Your Net Earnings",   value: `₹${revenue?.netRevenue.toFixed(2)}`,    color: "#05c46b" },
              ].map((r) => (
                <div key={r.label} className="text-center rounded-xl p-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <p className="text-lg font-black" style={{ color: r.color, fontFamily: "Sora, sans-serif" }}>{r.value}</p>
                  <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</p>
                </div>
              ))}
            </div>
            {(revenue?.recentPayments?.length || 0) > 0 && (
              <div>
                <h3 className="text-sm font-bold text-white mb-3" style={{ fontFamily: "Sora, sans-serif" }}>Recent Transactions</h3>
                <div className="space-y-2">
                  {revenue?.recentPayments.map((p) => (
                    <div key={p._id} className="flex items-center justify-between text-sm py-2.5 px-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div>
                        <p className="font-semibold text-white" style={{ fontFamily: "DM Sans, sans-serif" }}>{p.stationName}</p>
                        <p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.30)" }}>{p.razorpayPaymentId || p.bookingId}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold" style={{ color: "#05c46b" }}>+₹{(p.totalCost * 0.985).toFixed(2)}</p>
                        <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{p.paidAt ? new Date(p.paidAt).toLocaleDateString("en-IN") : "-"}</p>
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
          <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>
            Active Stations ({approvedStations.length})
          </h2>
          {approvedStations.length > 0 ? (
            <div className="grid gap-4">
              {approvedStations.map((station, i) => {
                const utilization = ((station.totalSlots - station.availableSlots) / station.totalSlots) * 100;
                return (
                  <div key={station._id} className="rounded-2xl p-6 fade-up card-hover" style={{ ...cardStyle, animationDelay: `${i*0.06}s` }}>
                    <div className="flex justify-between items-start mb-5 flex-wrap gap-3">
                      <div>
                        <h3 className="font-bold text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>{station.name}</h3>
                        <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>📍 {station.address}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "rgba(5,196,107,0.12)", color: "#05c46b", border: "1px solid rgba(5,196,107,0.25)" }}>✓ Active</span>
                        {station.rating && <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "rgba(245,158,11,0.12)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.25)" }}>★ {station.rating.toFixed(1)}</span>}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      {[
                        { label: "Slots",       value: `${station.availableSlots}/${station.totalSlots} free` },
                        { label: "Price",       value: `₹${station.pricePerHour}/hr` },
                        { label: "Utilization", value: `${utilization.toFixed(0)}%` },
                        { label: "Reviews",     value: String(station.totalReviews || 0) },
                      ].map((row) => (
                        <div key={row.label} style={miniCellStyle}>
                          <p className="text-xs mb-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{row.label}</p>
                          <p className="font-bold text-white text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>{row.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Utilization bar */}
                    <div className="mb-4">
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${utilization}%`,
                            background: utilization > 70
                              ? "linear-gradient(90deg,#ef4444,#f97316)"
                              : utilization > 40
                              ? "linear-gradient(90deg,#f59e0b,#fb923c)"
                              : "linear-gradient(90deg,#05c46b,#34d399)",
                            transition: "width 1s ease",
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center">
                      <button
                        onClick={() => { setEditingStation(station._id); setEditSlots(station.totalSlots); }}
                        className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
                        style={{ background: "#1d6af5" }}
                      >
                        ✏️ Edit Slots
                      </button>
                      {station.plugTypes.map((t) => (
                        <span key={t} className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(29,106,245,0.12)", color: "#4d8ef9", border: "1px solid rgba(29,106,245,0.20)" }}>⚡ {t}</span>
                      ))}
                    </div>

                    {editingStation === station._id && (
                      <div className="mt-4 p-4 rounded-xl flex items-center gap-3 flex-wrap" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        <label className="text-sm font-semibold text-white" style={{ fontFamily: "DM Sans, sans-serif" }}>Total Slots:</label>
                        <input
                          type="number" min={1} value={editSlots}
                          onChange={(e) => setEditSlots(parseInt(e.target.value))}
                          className="px-3 py-2 rounded-xl w-24 outline-none text-white"
                          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", fontFamily: "DM Sans, sans-serif" }}
                        />
                        <button onClick={() => handleUpdateSlots(station._id)} className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "#05c46b" }}>Save</button>
                        <button onClick={() => setEditingStation(null)} className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "rgba(255,255,255,0.10)" }}>Cancel</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl p-10 text-center" style={cardStyle}>
              <div className="text-5xl mb-3">🏢</div>
              <h3 className="font-bold text-white mb-2" style={{ fontFamily: "Sora, sans-serif" }}>No Active Stations</h3>
              <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Add your first charging station to start earning</p>
              <button onClick={() => setShowAddModal(true)} className="px-5 py-2.5 rounded-xl font-bold text-sm text-white" style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)" }}>Add Station</button>
            </div>
          )}
        </div>

        {/* Pending */}
        {pendingStations.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>⏳ Pending Approval ({pendingStations.length})</h2>
            <div className="grid gap-4">
              {pendingStations.map((station) => (
                <div key={station._id} className="rounded-2xl p-5" style={{ ...cardStyle, border: "1px solid rgba(245,158,11,0.20)" }}>
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-3">
                    <div>
                      <h3 className="font-bold text-white" style={{ fontFamily: "Sora, sans-serif" }}>{station.name}</h3>
                      <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>📍 {station.address}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: "rgba(245,158,11,0.12)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.25)" }}>⏳ Under Review</span>
                  </div>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>Your station is under review by the admin team. You'll be notified once approved.</p>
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
