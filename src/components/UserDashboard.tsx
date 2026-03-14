import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { useState } from "react";
import { ReviewModal } from "./ReviewModal";
import { Id } from "../../convex/_generated/dataModel";

interface UserDashboardProps { setCurrentPage: (page: string) => void; }

// ── Badge helpers ──────────────────────────────────────────────
function PaymentBadge({ status }: { status?: string }) {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    paid:     { label: "✓ Paid",     bg: "rgba(5,196,107,0.12)",  color: "#05c46b" },
    pending:  { label: "⏳ Pending", bg: "rgba(245,158,11,0.12)", color: "#f59e0b" },
    failed:   { label: "✗ Failed",   bg: "rgba(239,68,68,0.12)",  color: "#ef4444" },
    refunded: { label: "↩ Refunded", bg: "rgba(167,139,250,0.12)",color: "#a78bfa" },
  };
  const s = map[status || ""] || { label: "Demo", bg: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.40)" };
  return (
    <span
      className="px-2.5 py-1 rounded-full text-xs font-bold"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.color}30`, fontFamily: "DM Sans, sans-serif" }}
    >
      {s.label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    active:          { bg: "rgba(29,106,245,0.12)",  color: "#4d8ef9" },
    completed:       { bg: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.45)" },
    cancelled:       { bg: "rgba(239,68,68,0.10)",   color: "#ef4444" },
    pending_payment: { bg: "rgba(245,158,11,0.10)",  color: "#f59e0b" },
  };
  const s = map[status] || { bg: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.40)" };
  return (
    <span
      className="px-2.5 py-1 rounded-full text-xs font-bold capitalize"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.color}30`, fontFamily: "DM Sans, sans-serif" }}
    >
      {status.replace("_", " ")}
    </span>
  );
}

// ── Skeleton row ───────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-2xl p-5" style={{ background: "rgba(13,27,51,0.80)", border: "1px solid rgba(29,106,245,0.10)" }}>
      <div className="skeleton h-5 w-40 mb-3 rounded-lg" />
      <div className="skeleton h-4 w-56 mb-4 rounded-lg" />
      <div className="grid grid-cols-4 gap-3">
        {[1,2,3,4].map(i => <div key={i} className="skeleton h-14 rounded-xl" />)}
      </div>
    </div>
  );
}

// ── Booking card ───────────────────────────────────────────────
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
  padding: "10px 12px",
};

export function UserDashboard({ setCurrentPage }: UserDashboardProps) {
  const bookings     = useQuery(api.bookings.getUserBookings);
  const cancelBooking   = useMutation(api.bookings.cancelBooking);
  const completeBooking = useMutation(api.bookings.completeBooking);
  const initiateRefund  = useAction(api.payments.initiateRefund);
  const createSampleData = useMutation(api.sampleData.createSampleData);

  const [showReviewModal, setShowReviewModal]     = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [isCreatingSampleData, setIsCreatingSampleData] = useState(false);
  const [cancellingId, setCancellingId]           = useState<string | null>(null);

  const safeBookings = bookings || [];
  const activeBookings  = safeBookings.filter((b) => b.status === "active");
  const pendingBookings = safeBookings.filter((b) => b.status === "pending_payment");
  const pastBookings    = safeBookings.filter((b) => b.status === "completed" || b.status === "cancelled");
  const totalSpent = safeBookings.filter((b) => b.paymentStatus === "paid").reduce((s, b) => s + b.totalCost, 0);
  const co2Saved   = safeBookings.filter((b) => b.status === "completed").reduce((s, b) =>
    s + ((b.endTime - b.startTime) / 3_600_000) * 2.5, 0);

  const handleCancel = async (bookingId: Id<"bookings">, isPaid: boolean) => {
    setCancellingId(bookingId);
    try {
      if (isPaid) { await initiateRefund({ bookingId }); toast.success("Cancelled & refund initiated. Back in 5-7 days."); }
      else        { await cancelBooking({ bookingId });  toast.success("Booking cancelled."); }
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

  // ── Loading skeleton ──────────────────────
  if (bookings === undefined) {
    return (
      <div className="min-h-screen py-10" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="skeleton h-9 w-52 mb-2 rounded-xl" />
          <div className="skeleton h-5 w-72 mb-8 rounded-lg" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}
          </div>
          <SkeletonCard />
        </div>
      </div>
    );
  }

  // ── Stats ────────────────────────────────
  const stats = [
    { icon: "⚡", label: "Active Now",     value: String(activeBookings.length),      color: "#4d8ef9" },
    { icon: "📋", label: "Total Bookings", value: String(safeBookings.length),         color: "white" },
    { icon: "💰", label: "Total Spent",    value: `₹${totalSpent.toFixed(0)}`,         color: "#05c46b" },
    { icon: "🌱", label: "CO₂ Saved",      value: `${co2Saved.toFixed(1)}kg`,          color: "#34d399" },
  ];

  return (
    <div className="min-h-screen py-10" style={{ background: "linear-gradient(160deg,#040810 0%,#060e1c 50%,#04100c 100%)" }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>
              My Dashboard
            </h1>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>
              Track your bookings, spending, and green impact
            </p>
          </div>
          {safeBookings.length === 0 && (
            <button
              onClick={handleCreateSampleData}
              disabled={isCreatingSampleData}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#7c3aed,#db2777)", fontFamily: "Sora, sans-serif" }}
            >
              {isCreatingSampleData ? "Creating..." : "+ Sample Data"}
            </button>
          )}
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="fade-up text-center py-5 px-3 rounded-2xl card-hover"
              style={{
                ...cardStyle,
                animationDelay: `${i * 0.07}s`,
              }}
            >
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-black number-badge mb-1" style={{ color: s.color, fontFamily: "Sora, sans-serif" }}>{s.value}</div>
              <div className="text-xs" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setCurrentPage("map")}
            className="p-5 rounded-2xl text-left transition-all card-hover btn-ripple"
            style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)", boxShadow: "0 4px 24px rgba(29,106,245,0.30)" }}
          >
            <div className="text-3xl mb-2">🗺️</div>
            <h3 className="text-base font-bold text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>Find a Station</h3>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.65)", fontFamily: "DM Sans, sans-serif" }}>Browse & book charging stations near you</p>
          </button>
          <button
            onClick={() => setCurrentPage("pricing")}
            className="p-5 rounded-2xl text-left transition-all card-hover"
            style={{ ...cardStyle }}
          >
            <div className="text-3xl mb-2">💼</div>
            <h3 className="text-base font-bold text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>List Your Station</h3>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Earn money by listing your EV charger</p>
          </button>
        </div>

        {/* Pending payment warning */}
        {pendingBookings.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>⏳ Awaiting Payment</h2>
            <div className="space-y-3">
              {pendingBookings.map((b) => (
                <div key={b._id} className="rounded-2xl p-5" style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.20)" }}>
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-2">
                    <div>
                      <h3 className="font-bold text-white text-sm" style={{ fontFamily: "Sora, sans-serif" }}>{b.station?.name}</h3>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.40)" }}>{new Date(b.startTime).toLocaleString("en-IN")}</p>
                    </div>
                    <div className="flex gap-2"><PaymentBadge status={b.paymentStatus} /><StatusBadge status={b.status} /></div>
                  </div>
                  <p className="text-xs mb-3" style={{ color: "#f59e0b" }}>⚠️ Payment not completed. Your slot is NOT reserved. Book again to secure it.</p>
                  <button onClick={() => setCurrentPage("map")} className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "#1d6af5" }}>
                    Book Again
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Bookings */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>⚡ Active Bookings</h2>
          {activeBookings.length > 0 ? (
            <div className="space-y-4">
              {activeBookings.map((b, i) => (
                <div key={b._id} className="rounded-2xl p-5 fade-up card-hover" style={{ ...cardStyle, animationDelay: `${i*0.06}s` }}>
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-4">
                    <div>
                      <h3 className="font-bold text-white" style={{ fontFamily: "Sora, sans-serif" }}>{b.station?.name}</h3>
                      <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>📍 {b.station?.address}</p>
                    </div>
                    <div className="flex gap-2 flex-wrap"><PaymentBadge status={b.paymentStatus} /><StatusBadge status={b.status} /></div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: "Start",    value: new Date(b.startTime).toLocaleString("en-IN") },
                      { label: "End",      value: new Date(b.endTime).toLocaleString("en-IN") },
                      { label: "Duration", value: `${((b.endTime - b.startTime)/3_600_000).toFixed(1)} hrs` },
                      { label: "Amount",   value: `₹${b.totalCost.toFixed(2)}` },
                    ].map((row) => (
                      <div key={row.label} style={miniCellStyle}>
                        <p className="text-xs mb-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{row.label}</p>
                        <p className="text-sm font-semibold text-white" style={{ fontFamily: "DM Sans, sans-serif" }}>{row.value}</p>
                      </div>
                    ))}
                  </div>
                  {b.razorpayPaymentId && (
                    <div className="rounded-xl px-3 py-2 mb-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.30)", fontFamily: "DM Sans, sans-serif" }}>TXN: {b.razorpayPaymentId}</p>
                    </div>
                  )}
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => handleComplete(b._id)} className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "#05c46b" }}>
                      ✓ Mark Complete
                    </button>
                    <button
                      onClick={() => handleCancel(b._id, b.paymentStatus === "paid")}
                      disabled={cancellingId === b._id}
                      className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                      style={{ background: "rgba(239,68,68,0.80)" }}
                    >
                      {cancellingId === b._id ? "Cancelling..." : b.paymentStatus === "paid" ? "↩ Cancel & Refund" : "✗ Cancel"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl p-10 text-center" style={cardStyle}>
              <div className="text-5xl mb-3">📅</div>
              <h3 className="font-bold text-white mb-2" style={{ fontFamily: "Sora, sans-serif" }}>No Active Bookings</h3>
              <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Book a charging station to see it here</p>
              <button onClick={() => setCurrentPage("map")} className="px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all" style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)" }}>
                Find a Station
              </button>
            </div>
          )}
        </div>

        {/* History */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>📋 Charging History</h2>
          {pastBookings.length > 0 ? (
            <div className="space-y-3">
              {pastBookings.map((b, i) => (
                <div key={b._id} className="rounded-2xl p-5 fade-up" style={{ ...cardStyle, animationDelay: `${i*0.05}s` }}>
                  <div className="flex justify-between items-start flex-wrap gap-3 mb-3">
                    <div>
                      <h3 className="font-bold text-white text-sm" style={{ fontFamily: "Sora, sans-serif" }}>{b.station?.name}</h3>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>
                        {new Date(b.startTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-wrap"><PaymentBadge status={b.paymentStatus} /><StatusBadge status={b.status} /></div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-3 text-sm">
                    {[
                      { label: "Duration", value: `${((b.endTime - b.startTime)/3_600_000).toFixed(1)} hrs` },
                      { label: "Amount",   value: `₹${b.totalCost.toFixed(2)}` },
                      { label: "Energy",   value: `${(((b.endTime-b.startTime)/3_600_000)*50).toFixed(0)} kWh` },
                    ].map((r) => (
                      <div key={r.label} style={miniCellStyle}>
                        <p className="text-xs mb-0.5" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</p>
                        <p className="font-semibold text-white text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>{r.value}</p>
                      </div>
                    ))}
                  </div>
                  {b.razorpayPaymentId && <p className="text-xs font-mono mb-2" style={{ color: "rgba(255,255,255,0.25)" }}>TXN: {b.razorpayPaymentId}</p>}
                  {b.refundId && <p className="text-xs font-mono mb-2" style={{ color: "#a78bfa" }}>Refund: {b.refundId}</p>}
                  {b.status === "completed" && (
                    <button
                      onClick={() => { setSelectedStationId(b.stationId); setShowReviewModal(true); }}
                      className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
                      style={{ background: "#1d6af5" }}
                    >
                      ⭐ Write Review
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl p-8 text-center" style={cardStyle}>
              <div className="text-5xl mb-3">📋</div>
              <h3 className="font-bold text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>No History Yet</h3>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Completed sessions will appear here</p>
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
