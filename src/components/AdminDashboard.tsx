import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { BuildingIcon, CalendarIcon, ChartIcon, CheckIcon, ClockIcon, CloseIcon, MapPinIcon, UsersIcon, WalletIcon } from "./Icons";

export function AdminDashboard() {
  const stats = useQuery(api.users.getAdminStats);
  const users = useQuery(api.users.getAllUsers) || [];
  const pendingStations = useQuery(api.stations.getPendingStations) || [];
  const approveStation = useMutation(api.stations.approveStation);

  const handleApproveStation = async (stationId: string, approved: boolean) => {
    try {
      await approveStation({ stationId: stationId as any, approved });
      toast.success(`Station ${approved ? "approved" : "rejected"} successfully`);
    } catch { toast.error("Failed to update station status"); }
  };

  if (!stats) {
    return (
      <div className="min-h-screen py-10 bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="skeleton h-9 w-52 mb-2 rounded-xl" />
          <div className="skeleton h-5 w-72 mb-8 rounded-lg" />
          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
          </div>
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  const statCards = [
    { Icon: UsersIcon,    label: "Total Users",      value: String(stats.totalUsers), color: "text-sky-400", sub: "registered accounts" },
    { Icon: BuildingIcon, label: "Total Stations",   value: `${stats.approvedStations}/${stats.totalStations}`, color: "text-emerald-400", sub: `${stats.pendingStations} pending` },
    { Icon: CalendarIcon, label: "Total Bookings",   value: String(stats.totalBookings), color: "text-violet-400", sub: `${stats.activeBookings} active` },
    { Icon: WalletIcon,   label: "Platform Revenue", value: `₹${((stats as any).platformRevenue || 0).toFixed(0)}`, color: "text-emerald-300", sub: "1.5% of all bookings" },
    { Icon: ChartIcon,    label: "Gross GMV",        value: `₹${((stats as any).totalRevenue || 0).toFixed(0)}`, color: "text-amber-400", sub: "total platform GMV" },
    { Icon: ClockIcon,    label: "Pending Approval", value: String(stats.pendingStations), color: "text-amber-300", sub: "stations to review" },
  ];

  const roleColors: Record<string, string> = {
    admin: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    owner: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    user:  "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  };

  return (
    <div className="min-h-screen py-10 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Admin Dashboard</h1>
          <p className="text-sm text-slate-400">Review station approvals, bookings, and registered accounts</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {statCards.map(({ Icon, label, value, color, sub }) => (
            <div key={label} className="rounded-2xl p-5 bg-slate-900 border border-white/10">
              <Icon className={`w-5 h-5 mb-3 ${color}`} />
              <div className={`text-2xl font-bold number-badge mb-0.5 ${color}`}>{value}</div>
              <div className="font-semibold text-white text-sm mb-0.5">{label}</div>
              <div className="text-xs text-slate-400">{sub}</div>
            </div>
          ))}
        </div>

        {/* Pending Stations */}
        <div className="mb-8">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <span>Stations Pending Approval</span>
            {pendingStations.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-400">
                {pendingStations.length}
              </span>
            )}
          </h2>
          {pendingStations.length > 0 ? (
            <div className="grid gap-4">
              {pendingStations.map((station) => (
                <div key={station._id} className="rounded-2xl p-6 bg-slate-900 border border-amber-500/25">
                  <div className="flex justify-between items-start mb-4 flex-wrap gap-3">
                    <div>
                      <h3 className="font-bold text-white mb-1">{station.name}</h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <MapPinIcon className="w-3.5 h-3.5" />
                        <span>{station.address}</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">Pending</span>
                  </div>
                  <div className="grid md:grid-cols-3 gap-3 mb-5">
                    {[
                      { label: "Total Slots", value: String(station.totalSlots) },
                      { label: "Price/Hour",  value: `₹${station.pricePerHour}` },
                      { label: "Plug Types",  value: station.plugTypes.join(", ") },
                    ].map((r) => (
                      <div key={r.label} className="rounded-xl px-4 py-3 bg-white/[0.03] border border-white/5">
                        <p className="text-[11px] mb-1 text-slate-400">{r.label}</p>
                        <p className="font-semibold text-white text-sm">{r.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApproveStation(station._id, true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
                    >
                      <CheckIcon className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleApproveStation(station._id, false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600/80 hover:bg-rose-600 transition-colors"
                    >
                      <CloseIcon className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl p-10 text-center bg-slate-900 border border-white/10">
              <CheckIcon className="w-8 h-8 text-emerald-400 mx-auto mb-2.5" />
              <h3 className="font-bold text-white mb-1 text-sm">All Clear</h3>
              <p className="text-xs text-slate-400">No stations pending review right now.</p>
            </div>
          )}
        </div>

        {/* Users table */}
        <div>
          <h2 className="text-base font-bold text-white mb-4">Users Overview</h2>
          <div className="rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02]">
                    {["User", "Role", "Email", "Joined"].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const roleCls = roleColors[u.role] || roleColors["user"];
                    return (
                      <tr key={u._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                              {(u.firstName || u.user?.name || u.user?.email || "?")[0].toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-white">
                              {u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.user?.name || u.user?.email || "Anonymous"}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${roleCls}`}>{u.role}</span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-400">{u.user?.email || "N/A"}</td>
                        <td className="px-5 py-3.5 text-sm text-slate-400">{new Date(u._creationTime).toLocaleDateString("en-IN")}</td>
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
