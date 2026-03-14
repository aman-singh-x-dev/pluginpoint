import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

const cardStyle = {
  background: "rgba(13,27,51,0.85)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(29,106,245,0.12)",
  borderRadius: 20,
};

export function AdminDashboard() {
  const stats          = useQuery(api.users.getAdminStats);
  const users          = useQuery(api.users.getAllUsers) || [];
  const pendingStations = useQuery(api.stations.getPendingStations) || [];
  const approveStation  = useMutation(api.stations.approveStation);
  const handleApproveStation = async (stationId: string, approved: boolean) => {
    try {
      await approveStation({ stationId: stationId as any, approved });
      toast.success(`Station ${approved ? "approved" : "rejected"} successfully`);
    } catch { toast.error("Failed to update station status"); }
  };

  // ── Skeleton ──
  if (!stats) {
    return (
      <div className="min-h-screen py-10" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="skeleton h-9 w-52 mb-2 rounded-xl" />
          <div className="skeleton h-5 w-72 mb-8 rounded-lg" />
          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-32 rounded-2xl" />)}
          </div>
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  const statCards = [
    { icon: "👥", label: "Total Users",       value: String(stats.totalUsers),                                           color: "#4d8ef9",  sub: "registered accounts" },
    { icon: "🏢", label: "Total Stations",    value: `${stats.approvedStations}/${stats.totalStations}`,                 color: "#05c46b",  sub: `${stats.pendingStations} pending` },
    { icon: "📅", label: "Total Bookings",    value: String(stats.totalBookings),                                        color: "#a78bfa",  sub: `${stats.activeBookings} active` },
    { icon: "💰", label: "Platform Revenue",  value: `₹${((stats as any).platformRevenue || 0).toFixed(0)}`,            color: "#34d399",  sub: "1.5% of all bookings" },
    { icon: "📊", label: "Gross GMV",         value: `₹${((stats as any).totalRevenue || 0).toFixed(0)}`,               color: "#fb923c",  sub: "total platform GMV" },
    { icon: "⏳", label: "Pending Approval",  value: String(stats.pendingStations),                                      color: "#f59e0b",  sub: "stations to review" },
  ];

  const roleColors: Record<string, { bg: string; color: string }> = {
    admin: { bg: "rgba(239,68,68,0.12)",  color: "#ef4444" },
    owner: { bg: "rgba(29,106,245,0.12)", color: "#4d8ef9" },
    user:  { bg: "rgba(5,196,107,0.12)",  color: "#05c46b" },
  };

  return (
    <div className="min-h-screen py-10" style={{ background: "linear-gradient(160deg,#040810 0%,#060e1c 50%,#04100c 100%)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>Admin Dashboard</h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Manage users, stations, and platform overview</p>
        </div>

        {/* Stats grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {statCards.map((s, i) => (
            <div key={s.label} className="rounded-2xl p-6 fade-up card-hover" style={{ ...cardStyle, animationDelay: `${i*0.07}s` }}>
              <div className="text-3xl mb-3">{s.icon}</div>
              <div className="text-2xl font-black number-badge mb-1" style={{ color: s.color, fontFamily: "Sora, sans-serif" }}>{s.value}</div>
              <div className="font-semibold text-white text-sm mb-0.5" style={{ fontFamily: "DM Sans, sans-serif" }}>{s.label}</div>
              <div className="text-xs" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Pending Stations */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>
            Stations Pending Approval {pendingStations.length > 0 && <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs" style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b" }}>{pendingStations.length}</span>}
          </h2>
          {pendingStations.length > 0 ? (
            <div className="grid gap-5">
              {pendingStations.map((station) => (
                <div key={station._id} className="rounded-2xl p-6" style={{ ...cardStyle, border: "1px solid rgba(245,158,11,0.20)" }}>
                  <div className="flex justify-between items-start mb-5 flex-wrap gap-3">
                    <div>
                      <h3 className="font-bold text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>{station.name}</h3>
                      <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>📍 {station.address}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: "rgba(245,158,11,0.12)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.25)" }}>⏳ Pending</span>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 mb-5">
                    {[
                      { label: "Total Slots", value: String(station.totalSlots) },
                      { label: "Price/Hour",  value: `₹${station.pricePerHour}` },
                      { label: "Plug Types",  value: station.plugTypes.join(", ") },
                    ].map((r) => (
                      <div key={r.label} className="rounded-xl px-4 py-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                        <p className="text-xs mb-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</p>
                        <p className="font-semibold text-white text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>{r.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApproveStation(station._id, true)}
                      className="px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all btn-ripple"
                      style={{ background: "#05c46b" }}
                    >
                      ✓ Approve
                    </button>
                    <button
                      onClick={() => handleApproveStation(station._id, false)}
                      className="px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                      style={{ background: "rgba(239,68,68,0.80)" }}
                    >
                      ✗ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl p-10 text-center" style={cardStyle}>
              <div className="text-5xl mb-3">✅</div>
              <h3 className="font-bold text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>All Clear</h3>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>No stations pending review right now.</p>
            </div>
          )}
        </div>

        {/* Users table */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>Users Overview</h2>
          <div className="rounded-2xl overflow-hidden" style={cardStyle}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}>
                    {["User", "Role", "Email", "Joined"].map((h) => (
                      <th key={h} className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.30)", fontFamily: "DM Sans, sans-serif", letterSpacing: "0.08em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => {
                    const roleMeta = roleColors[u.role] || roleColors["user"];
                    return (
                      <tr key={u._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                              style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)" }}>
                              {(u.firstName || u.user?.name || u.user?.email || "?")[0].toUpperCase()}
                            </div>
                            <span className="text-sm font-semibold text-white" style={{ fontFamily: "DM Sans, sans-serif" }}>
                              {u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.user?.name || u.user?.email || "Anonymous"}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: roleMeta.bg, color: roleMeta.color, border: `1px solid ${roleMeta.color}30` }}>{u.role}</span>
                        </td>
                        <td className="px-5 py-4 text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{u.user?.email || "N/A"}</td>
                        <td className="px-5 py-4 text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{new Date(u._creationTime).toLocaleDateString("en-IN")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
