import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { useState } from "react";
import { ReviewModal } from "./ReviewModal";
import { Id } from "../../convex/_generated/dataModel";
import {
  BoltIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  LeafIcon,
  ListIcon,
  MapIcon,
  MapPinIcon,
  RefreshIcon,
  StarIcon,
  WalletIcon,
} from "./Icons";

interface UserDashboardProps { setCurrentPage: (page: string) => void; }

function PaymentBadge({ status }: { status?: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    paid:     { label: "Paid",     cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" },
    pending:  { label: "Pending",  cls: "bg-amber-500/10 text-amber-400 border-amber-500/25" },
    failed:   { label: "Failed",   cls: "bg-rose-500/10 text-rose-400 border-rose-500/25" },
    refunded: { label: "Refunded", cls: "bg-violet-500/10 text-violet-400 border-violet-500/25" },
  };
  const s = map[status || ""] || { label: "Demo", cls: "bg-white/5 text-slate-400 border-white/10" };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${s.cls}`}>
      {s.label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active:          "bg-sky-500/10 text-sky-400 border-sky-500/25",
    completed:       "bg-white/5 text-slate-400 border-white/10",
    cancelled:       "bg-rose-500/10 text-rose-400 border-rose-500/25",
    pending_payment: "bg-amber-500/10 text-amber-400 border-amber-500/25",
  };
  const cls = map[status] || "bg-white/5 text-slate-400 border-white/10";
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${cls}`}>
      {status.replace("_", " ")}
    </span>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl p-5 bg-slate-900 border border-white/10">
      <div className="skeleton h-5 w-40 mb-3 rounded-lg" />
      <div className="skeleton h-4 w-56 mb-4 rounded-lg" />
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
      </div>
    </div>
  );
}

export function UserDashboard({ setCurrentPage }: UserDashboardProps) {
  const bookings = useQuery(api.bookings.getUserBookings);
  const cancelBooking = useMutation(api.bookings.cancelBooking);
  const completeBooking = useMutation(api.bookings.completeBooking);
  const initiateRefund = useAction(api.payments.initiateRefund);
  const createSampleData = useMutation(api.sampleData.createSampleData);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [isCreatingSampleData, setIsCreatingSampleData] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const safeBookings = bookings || [];
  const activeBookings = safeBookings.filter((b) => b.status === "active");
  const pendingBookings = safeBookings.filter((b) => b.status === "pending_payment");
  const pastBookings = safeBookings.filter((b) => b.status === "completed" || b.status === "cancelled");
  const totalSpent = safeBookings.filter((b) => b.paymentStatus === "paid").reduce((s, b) => s + b.totalCost, 0);
  const co2Saved = safeBookings.filter((b) => b.status === "completed").reduce((s, b) =>
    s + ((b.endTime - b.startTime) / 3_600_000) * 2.5, 0);

  const handleCancel = async (bookingId: Id<"bookings">, isPaid: boolean) => {
    setCancellingId(bookingId);
    try {
      if (isPaid) { await initiateRefund({ bookingId }); toast.success("Cancelled & refund initiated. Back in 5-7 days."); }
      else { await cancelBooking({ bookingId }); toast.success("Booking cancelled."); }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel");
    } finally { setCancellingId(null); }
  };

  const handleComplete = async (bookingId: Id<"bookings">) => {
    try { await completeBooking({ bookingId }); toast.success("Session marked complete!"); }
    catch { toast.error("Failed to complete booking"); }
  };

  const handleCreateSampleData = async () => {
    setIsCreatingSampleData(true);
    try { const r = await createSampleData({}); toast.success(r.message); }
    catch { toast.error("Failed to create sample data"); }
    finally { setIsCreatingSampleData(false); }
  };

  if (bookings === undefined) {
    return (
      <div className="min-h-screen py-10 bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="skeleton h-9 w-52 mb-2 rounded-xl" />
          <div className="skeleton h-5 w-72 mb-8 rounded-lg" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
          </div>
          <SkeletonCard />
        </div>
      </div>
    );
  }

  const stats = [
    { Icon: BoltIcon,   label: "Active Now",     value: String(activeBookings.length), color: "text-sky-400" },
    { Icon: ListIcon,   label: "Total Bookings", value: String(safeBookings.length),  color: "text-white" },
    { Icon: WalletIcon, label: "Total Spent",    value: `₹${totalSpent.toFixed(0)}`,  color: "text-emerald-400" },
    { Icon: LeafIcon,   label: "CO₂ Offset",     value: `${co2Saved.toFixed(1)} kg`,  color: "text-emerald-300" },
  ];

  return (
    <div className="min-h-screen py-10 bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">My Dashboard</h1>
            <p className="text-sm text-slate-400">Track your bookings, spending, and charging history</p>
          </div>
          {safeBookings.length === 0 && (
            <button
              onClick={handleCreateSampleData}
              disabled={isCreatingSampleData}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors disabled:opacity-50"
            >
              {isCreatingSampleData ? "Creating..." : "+ Sample Data"}
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map(({ Icon, label, value, color }) => (
            <div key={label} className="p-5 rounded-2xl bg-slate-900 border border-white/10">
              <Icon className={`w-5 h-5 mb-3 ${color}`} />
              <div className={`text-2xl font-bold number-badge mb-0.5 ${color}`}>{value}</div>
              <div className="text-xs text-slate-400">{label}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setCurrentPage("map")}
            className="p-5 rounded-2xl text-left bg-emerald-600 hover:bg-emerald-500 transition-colors"
          >
            <MapIcon className="w-6 h-6 text-white mb-2.5" />
            <h3 className="text-base font-bold text-white mb-1">Find a Station</h3>
            <p className="text-sm text-emerald-100">Browse live charging stations and reserve a slot</p>
          </button>
          <button
            onClick={() => setCurrentPage("pricing")}
            className="p-5 rounded-2xl text-left bg-slate-900 hover:bg-slate-800/80 border border-white/10 transition-colors"
          >
            <BuildingIcon className="w-6 h-6 text-emerald-400 mb-2.5" />
            <h3 className="text-base font-bold text-white mb-1">List Your Station</h3>
            <p className="text-sm text-slate-400">Manage chargers and receive Razorpay payouts</p>
          </button>
        </div>

        {/* Pending payment */}
        {pendingBookings.length > 0 && (
          <div className="mb-8">
            <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-amber-400" />
              <span>Awaiting Payment</span>
            </h2>
            <div className="space-y-3">
              {pendingBookings.map((b) => (
                <div key={b._id} className="rounded-2xl p-5 bg-amber-950/20 border border-amber-500/25">
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-2">
                    <div>
                      <h3 className="font-semibold text-white text-sm">{b.station?.name}</h3>
                      <p className="text-xs text-slate-400">{new Date(b.startTime).toLocaleString("en-IN")}</p>
                    </div>
                    <div className="flex gap-2"><PaymentBadge status={b.paymentStatus} /><StatusBadge status={b.status} /></div>
                  </div>
                  <p className="text-xs mb-3 text-amber-400">Payment not completed. Your slot is not reserved yet.</p>
                  <button onClick={() => setCurrentPage("map")} className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors">
                    Book Again
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Bookings */}
        <div className="mb-8">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <BoltIcon className="w-4 h-4 text-emerald-400" />
            <span>Active Bookings</span>
          </h2>
          {activeBookings.length > 0 ? (
            <div className="space-y-4">
              {activeBookings.map((b) => (
                <div key={b._id} className="rounded-2xl p-5 bg-slate-900 border border-white/10">
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-4">
                    <div>
                      <h3 className="font-bold text-white">{b.station?.name}</h3>
                      <p className="text-xs mt-1 text-slate-400 flex items-center gap-1">
                        <MapPinIcon className="w-3.5 h-3.5" />
                        <span>{b.station?.address}</span>
                      </p>
                    </div>
                    <div className="flex gap-2 flex-wrap"><PaymentBadge status={b.paymentStatus} /><StatusBadge status={b.status} /></div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: "Start",    value: new Date(b.startTime).toLocaleString("en-IN") },
                      { label: "End",      value: new Date(b.endTime).toLocaleString("en-IN") },
                      { label: "Duration", value: `${((b.endTime - b.startTime) / 3_600_000).toFixed(1)} hrs` },
                      { label: "Amount",   value: `₹${b.totalCost.toFixed(2)}` },
                    ].map((row) => (
                      <div key={row.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                        <p className="text-[11px] mb-1 text-slate-400">{row.label}</p>
                        <p className="text-xs font-semibold text-white">{row.value}</p>
                      </div>
                    ))}
                  </div>
                  {b.razorpayPaymentId && (
                    <div className="rounded-xl px-3 py-2 mb-4 bg-white/[0.02] border border-white/5">
                      <p className="text-xs font-mono text-slate-400">TXN: {b.razorpayPaymentId}</p>
                    </div>
                  )}
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => handleComplete(b._id)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors">
                      <CheckIcon className="w-3.5 h-3.5" />
                      <span>Mark Complete</span>
                    </button>
                    <button
                      onClick={() => handleCancel(b._id, b.paymentStatus === "paid")}
                      disabled={cancellingId === b._id}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600/80 hover:bg-rose-600 transition-colors disabled:opacity-50"
                    >
                      {b.paymentStatus === "paid" ? <RefreshIcon className="w-3.5 h-3.5" /> : <CloseIcon className="w-3.5 h-3.5" />}
                      <span>{cancellingId === b._id ? "Cancelling..." : b.paymentStatus === "paid" ? "Cancel & Refund" : "Cancel"}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl p-10 text-center bg-slate-900 border border-white/10">
              <CalendarIcon className="w-9 h-9 text-slate-500 mx-auto mb-3" />
              <h3 className="font-bold text-white mb-1 text-sm">No Active Bookings</h3>
              <p className="text-xs mb-4 text-slate-400">Book a charging station to see it here</p>
              <button onClick={() => setCurrentPage("map")} className="px-4 py-2 rounded-xl font-semibold text-xs text-white bg-emerald-600 hover:bg-emerald-500 transition-colors">
                Find a Station
              </button>
            </div>
          )}
        </div>

        {/* History */}
        <div>
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <ListIcon className="w-4 h-4 text-slate-400" />
            <span>Charging History</span>
          </h2>
          {pastBookings.length > 0 ? (
            <div className="space-y-3">
              {pastBookings.map((b) => (
                <div key={b._id} className="rounded-2xl p-5 bg-slate-900 border border-white/10">
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-3">
                    <div>
                      <h3 className="font-semibold text-white text-sm">{b.station?.name}</h3>
                      <p className="text-xs text-slate-400">
                        {new Date(b.startTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-wrap"><PaymentBadge status={b.paymentStatus} /><StatusBadge status={b.status} /></div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {[
                      { label: "Duration", value: `${((b.endTime - b.startTime) / 3_600_000).toFixed(1)} hrs` },
                      { label: "Amount",   value: `₹${b.totalCost.toFixed(2)}` },
                      { label: "Energy",   value: `${(((b.endTime - b.startTime) / 3_600_000) * 50).toFixed(0)} kWh` },
                    ].map((r) => (
                      <div key={r.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-2.5">
                        <p className="text-[11px] mb-0.5 text-slate-400">{r.label}</p>
                        <p className="font-semibold text-white text-xs">{r.value}</p>
                      </div>
                    ))}
                  </div>
                  {b.razorpayPaymentId && <p className="text-xs font-mono mb-2 text-slate-500">TXN: {b.razorpayPaymentId}</p>}
                  {b.refundId && <p className="text-xs font-mono mb-2 text-violet-400">Refund: {b.refundId}</p>}
                  {b.status === "completed" && (
                    <button
                      onClick={() => { setSelectedStationId(b.stationId); setShowReviewModal(true); }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                    >
                      <StarIcon className="w-3.5 h-3.5 text-amber-400" filled />
                      <span>Write Review</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl p-8 text-center bg-slate-900 border border-white/10">
              <ListIcon className="w-8 h-8 text-slate-500 mx-auto mb-2.5" />
              <h3 className="font-semibold text-white mb-1 text-sm">No History Yet</h3>
              <p className="text-xs text-slate-400">Completed sessions will appear here</p>
            </div>
          )}
        </div>

        {showReviewModal && selectedStationId && (
          <ReviewModal stationId={selectedStationId} onClose={() => { setShowReviewModal(false); setSelectedStationId(null); }} />
        )}
      </div>
    </div>
  );
}
