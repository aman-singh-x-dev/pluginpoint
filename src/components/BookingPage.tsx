import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";
import { useRazorpay } from "../hooks/useRazorpay";

interface BookingPageProps { stationId: string; setCurrentPage: (page: string) => void; }
type Step = "details" | "review" | "paying" | "success";

const darkCard = {
  background: "rgba(13,27,51,0.90)",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(29,106,245,0.15)",
  borderRadius: 20,
  boxShadow: "0 8px 40px rgba(0,0,0,0.40)",
};
const miniCell = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 12,
  padding: "10px 14px",
};
const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: 12,
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "white",
  outline: "none",
  fontFamily: "DM Sans, sans-serif",
  fontSize: 14,
  transition: "border-color 0.2s, box-shadow 0.2s",
};

export function BookingPage({ stationId, setCurrentPage }: BookingPageProps) {
  const station     = useQuery(api.stations.getStationById, { stationId: stationId as Id<"stations"> });
  const userProfile = useQuery(api.users.getUserProfile);
  const createBooking  = useMutation(api.bookings.createBooking);
  const createOrder    = useAction(api.payments.createRazorpayOrder);
  const verifyPayment  = useAction(api.payments.verifyAndConfirmBooking);
  const { loaded: razorpayLoaded, openCheckout } = useRazorpay();

  const [step,           setStep]           = useState<Step>("details");
  const [selectedDate,   setSelectedDate]   = useState("");
  const [startTime,      setStartTime]      = useState("");
  const [endTime,        setEndTime]        = useState("");
  const [isProcessing,   setIsProcessing]   = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingId: Id<"bookings">; bookingRef: string; totalCost: number;
    paymentId: string; orderId: string; paidAt: number;
  } | null>(null);

  if (!station) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
        <div className="text-center">
          <div className="w-14 h-14 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-5" style={{ borderColor: "#1d6af5", borderTopColor: "transparent" }} />
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Loading station details...</p>
        </div>
      </div>
    );
  }

  // ── Calculations ──
  const getMs = (d: string, t: string) => d && t ? new Date(`${d}T${t}`).getTime() : 0;
  const startMs   = getMs(selectedDate, startTime);
  const endMs     = getMs(selectedDate, endTime);
  const durationHrs  = startMs && endMs && endMs > startMs ? (endMs - startMs) / 3_600_000 : 0;
  const subtotal     = parseFloat((durationHrs * station.pricePerHour).toFixed(2));
  const platformFee  = parseFloat((subtotal * 0.015).toFixed(2));
  const totalAmount  = parseFloat((subtotal + platformFee).toFixed(2));
  const isFormValid  = selectedDate && startTime && endTime && durationHrs > 0 && station.availableSlots > 0;
  const todayStr     = new Date().toISOString().split("T")[0];

  const handleReview = () => {
    if (!isFormValid) { toast.error("Please fill in all fields"); return; }
    if (new Date(`${selectedDate}T${startTime}`).getTime() < Date.now()) { toast.error("Start time cannot be in the past"); return; }
    setStep("review");
  };

  const handlePay = async () => {
    if (!razorpayLoaded) { toast.error("Payment gateway loading, please wait"); return; }
    setIsProcessing(true); setStep("paying");
    try {
      const { bookingId, bookingRef, totalCost } = await createBooking({ stationId: stationId as Id<"stations">, startTime: startMs, endTime: endMs });
      const order = await createOrder({ amount: totalAmount, bookingRef, stationName: station.name });
      openCheckout({
        key: order.keyId, amount: order.amount, currency: order.currency,
        name: "PlugInPoint", description: `Charging slot at ${station.name}`,
        order_id: order.orderId,
        prefill: {
          name: userProfile?.firstName ? `${userProfile.firstName} ${userProfile.lastName || ""}`.trim() : undefined,
          email: userProfile?.user?.email || undefined,
          contact: userProfile?.phone || undefined,
        },
        notes: { station: station.name, bookingRef },
        theme: { color: "#1d6af5" },
        handler: async (response) => {
          try {
            await verifyPayment({ bookingId, razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature });
            setConfirmedBooking({ bookingId, bookingRef, totalCost: totalAmount, paymentId: response.razorpay_payment_id, orderId: response.razorpay_order_id, paidAt: Date.now() });
            setStep("success");
          } catch { toast.error("Payment verification failed. Contact support with payment ID: " + response.razorpay_payment_id); setStep("review"); }
          setIsProcessing(false);
        },
        modal: {
          ondismiss: () => { toast("Payment cancelled. Your slot is not reserved until payment completes."); setStep("review"); setIsProcessing(false); },
        },
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      setStep("review"); setIsProcessing(false);
    }
  };

  // ── SUCCESS ──────────────────────────────────────────────────────
  if (step === "success" && confirmedBooking) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
        <div className="max-w-lg w-full animate-scale-in">
          <div className="rounded-3xl overflow-hidden" style={{ background: "rgba(13,27,51,0.95)", backdropFilter: "blur(24px)", border: "1px solid rgba(5,196,107,0.25)", boxShadow: "0 24px 80px rgba(0,0,0,0.60)" }}>
            {/* Green header */}
            <div className="p-8 text-center" style={{ background: "linear-gradient(135deg,#059650,#05c46b)" }}>
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-subtle" style={{ background: "rgba(255,255,255,0.15)" }}>
                <span className="text-4xl">✅</span>
              </div>
              <h1 className="text-2xl font-black text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>Payment Successful!</h1>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.75)", fontFamily: "DM Sans, sans-serif" }}>Your charging slot is confirmed</p>
            </div>
            {/* Receipt */}
            <div className="p-6">
              {/* Station */}
              <div className="flex items-center gap-3 p-4 rounded-2xl mb-5" style={{ background: "rgba(29,106,245,0.10)", border: "1px solid rgba(29,106,245,0.18)" }}>
                <span className="text-3xl">⚡</span>
                <div>
                  <p className="font-bold text-white" style={{ fontFamily: "Sora, sans-serif" }}>{station.name}</p>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "DM Sans, sans-serif" }}>{station.address}</p>
                </div>
              </div>
              {/* Grid */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: "Date",     value: new Date(startMs).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
                  { label: "Duration", value: `${durationHrs.toFixed(1)} hrs` },
                  { label: "Start",    value: new Date(startMs).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) },
                  { label: "End",      value: new Date(endMs).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) },
                ].map((r) => (
                  <div key={r.label} className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <p className="text-xs mb-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</p>
                    <p className="font-bold text-white text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>{r.value}</p>
                  </div>
                ))}
              </div>
              {/* Bill */}
              <div className="rounded-2xl overflow-hidden mb-5" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="p-4 space-y-2">
                  {[
                    { label: `Charging fee (${durationHrs.toFixed(1)} hrs × ₹${station.pricePerHour})`, value: `₹${subtotal}` },
                    { label: "Platform fee (1.5%)", value: `₹${platformFee}` },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between text-sm">
                      <span style={{ color: "rgba(255,255,255,0.45)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</span>
                      <span className="font-semibold text-white" style={{ fontFamily: "DM Sans, sans-serif" }}>{r.value}</span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 flex justify-between items-center" style={{ background: "rgba(5,196,107,0.10)", borderTop: "1px solid rgba(5,196,107,0.20)" }}>
                  <span className="font-bold text-white" style={{ fontFamily: "Sora, sans-serif" }}>Total Paid</span>
                  <span className="text-2xl font-black" style={{ color: "#05c46b", fontFamily: "Sora, sans-serif" }}>₹{confirmedBooking.totalCost}</span>
                </div>
              </div>
              {/* Transaction IDs */}
              <div className="rounded-2xl p-4 mb-5 space-y-2" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {[
                  { label: "Booking Reference",    value: confirmedBooking.bookingRef,  mono: true },
                  { label: "Razorpay Payment ID",  value: confirmedBooking.paymentId,   mono: true },
                  { label: "Paid At",              value: new Date(confirmedBooking.paidAt).toLocaleString("en-IN"), mono: false },
                ].map((r) => (
                  <div key={r.label}>
                    <p className="text-xs mb-0.5" style={{ color: "rgba(255,255,255,0.30)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</p>
                    <p className={`text-sm text-white break-all ${r.mono ? "font-mono" : "font-medium"}`} style={{ fontFamily: r.mono ? "monospace" : "DM Sans, sans-serif" }}>{r.value}</p>
                  </div>
                ))}
              </div>
              {/* Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setCurrentPage("dashboard")} className="py-3 rounded-xl font-bold text-white text-sm btn-ripple" style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)", fontFamily: "Sora, sans-serif" }}>
                  📊 My Dashboard
                </button>
                <button onClick={() => setCurrentPage("map")} className="py-3 rounded-xl font-bold text-sm transition-all" style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.70)", fontFamily: "Sora, sans-serif" }}>
                  🗺️ Find More
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── PAYING ──────────────────────────────────────────────────────
  if (step === "paying") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-6" style={{ borderColor: "#1d6af5", borderTopColor: "transparent" }} />
          <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "Sora, sans-serif" }}>Opening Payment Gateway...</h2>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Complete the payment in the Razorpay window</p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="upi-badge">🔒 Secured by Razorpay</span>
            <span className="upi-badge">🇮🇳 UPI & Cards</span>
          </div>
        </div>
      </div>
    );
  }

  // ── DETAILS / REVIEW ────────────────────────────────────────────
  const stepIndex = step === "details" ? 0 : step === "review" ? 1 : 2;

  return (
    <div className="min-h-screen py-8" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Back */}
        <button
          onClick={() => step === "review" ? setStep("details") : setCurrentPage("map")}
          className="mb-6 flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: "#4d8ef9", fontFamily: "DM Sans, sans-serif" }}
        >
          ← {step === "review" ? "Edit Details" : "Back to Stations"}
        </button>

        {/* Progress stepper */}
        <div className="flex items-center gap-3 mb-8">
          {["Select Slot", "Review & Pay", "Confirmed"].map((label, i) => (
            <div key={label} className="flex items-center gap-3 flex-1">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{
                    background: i < stepIndex ? "#05c46b" : i === stepIndex ? "linear-gradient(135deg,#1d6af5,#05c46b)" : "rgba(255,255,255,0.07)",
                    color: i <= stepIndex ? "white" : "rgba(255,255,255,0.30)",
                    border: i > stepIndex ? "1px solid rgba(255,255,255,0.10)" : "none",
                    boxShadow: i === stepIndex ? "0 0 12px rgba(29,106,245,0.35)" : "none",
                    fontFamily: "Sora, sans-serif",
                  }}
                >
                  {i < stepIndex ? "✓" : i + 1}
                </div>
                <span
                  className="hidden sm:block text-sm font-semibold"
                  style={{ color: i <= stepIndex ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.30)", fontFamily: "DM Sans, sans-serif" }}
                >
                  {label}
                </span>
              </div>
              {i < 2 && <div className="flex-1 h-px" style={{ background: i < stepIndex ? "#05c46b" : "rgba(255,255,255,0.08)" }} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">

          {/* Left — station info */}
          <div className="p-6 animate-step-enter" style={darkCard}>
            <h2 className="text-base font-bold text-white mb-5" style={{ fontFamily: "Sora, sans-serif" }}>Station Details</h2>
            <div className="flex items-start gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)" }}>⚡</div>
              <div>
                <h3 className="font-bold text-white" style={{ fontFamily: "Sora, sans-serif" }}>{station.name}</h3>
                <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "DM Sans, sans-serif" }}>📍 {station.address}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="rounded-xl p-3 text-center" style={{
                background: station.availableSlots > 0 ? "rgba(5,196,107,0.10)" : "rgba(239,68,68,0.10)",
                border: station.availableSlots > 0 ? "1px solid rgba(5,196,107,0.20)" : "1px solid rgba(239,68,68,0.20)",
              }}>
                <div className="text-xl font-black" style={{ color: station.availableSlots > 0 ? "#05c46b" : "#ef4444", fontFamily: "Sora, sans-serif" }}>
                  {station.availableSlots}/{station.totalSlots}
                </div>
                <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Available Slots</div>
              </div>
              <div className="rounded-xl p-3 text-center" style={{ background: "rgba(29,106,245,0.10)", border: "1px solid rgba(29,106,245,0.20)" }}>
                <div className="text-xl font-black" style={{ color: "#4d8ef9", fontFamily: "Sora, sans-serif" }}>₹{station.pricePerHour}</div>
                <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>per hour</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {station.plugTypes.map((t) => (
                <span key={t} className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: "rgba(29,106,245,0.12)", color: "#4d8ef9", border: "1px solid rgba(29,106,245,0.20)" }}>⚡ {t}</span>
              ))}
            </div>
            {station.amenities.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {station.amenities.map((a) => (
                  <span key={a} className="px-2.5 py-1 rounded-full text-xs" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.50)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    {a === "WiFi" ? "📶" : a === "Cafe" ? "☕" : a === "Restroom" ? "🚻" : a === "Parking" ? "🅿️" : "✓"} {a}
                  </span>
                ))}
              </div>
            )}
            {station.rating && (
              <div className="flex items-center gap-2">
                <span style={{ color: "#f59e0b" }}>{"★".repeat(Math.round(station.rating))}{"☆".repeat(5-Math.round(station.rating))}</span>
                <span className="text-sm font-semibold text-white">{station.rating.toFixed(1)}</span>
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>({station.totalReviews || 0} reviews)</span>
              </div>
            )}
          </div>

          {/* Right — form or review */}
          {step === "details" ? (
            <div className="p-6 animate-step-enter" style={darkCard}>
              <h2 className="text-base font-bold text-white mb-6" style={{ fontFamily: "Sora, sans-serif" }}>Select Your Slot</h2>
              {station.availableSlots === 0 && (
                <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.20)", color: "#ef4444" }}>
                  ⚠️ This station is fully booked right now.
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>📅 Date</label>
                  <input type="date" value={selectedDate} min={todayStr} onChange={(e) => setSelectedDate(e.target.value)} style={inputStyle}
                    onFocus={e => { (e.target as HTMLInputElement).style.borderColor = "#1d6af5"; (e.target as HTMLInputElement).style.boxShadow = "0 0 0 3px rgba(29,106,245,0.20)"; }}
                    onBlur={e => { (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"; (e.target as HTMLInputElement).style.boxShadow = "none"; }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "⏰ Start Time", val: startTime, set: setStartTime },
                    { label: "⏰ End Time",   val: endTime,   set: setEndTime },
                  ].map((f) => (
                    <div key={f.label}>
                      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{f.label}</label>
                      <input type="time" value={f.val} onChange={(e) => f.set(e.target.value)} style={inputStyle}
                        onFocus={e => { (e.target as HTMLInputElement).style.borderColor = "#1d6af5"; (e.target as HTMLInputElement).style.boxShadow = "0 0 0 3px rgba(29,106,245,0.20)"; }}
                        onBlur={e => { (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"; (e.target as HTMLInputElement).style.boxShadow = "none"; }}
                      />
                    </div>
                  ))}
                </div>
                {durationHrs > 0 && (
                  <div className="rounded-xl p-4 animate-fade-in" style={{ background: "rgba(29,106,245,0.08)", border: "1px solid rgba(29,106,245,0.18)" }}>
                    <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>💰 Cost Estimate</p>
                    <div className="space-y-1.5 text-sm">
                      {[
                        { label: `${durationHrs.toFixed(1)} hrs × ₹${station.pricePerHour}/hr`, value: `₹${subtotal}` },
                        { label: "Platform fee (1.5%)", value: `₹${platformFee}` },
                      ].map((r) => (
                        <div key={r.label} className="flex justify-between">
                          <span style={{ color: "rgba(255,255,255,0.45)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</span>
                          <span className="font-semibold text-white" style={{ fontFamily: "DM Sans, sans-serif" }}>{r.value}</span>
                        </div>
                      ))}
                      <div className="flex justify-between pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.10)" }}>
                        <span className="font-bold text-white" style={{ fontFamily: "Sora, sans-serif" }}>Total</span>
                        <span className="font-black text-lg" style={{ color: "#4d8ef9", fontFamily: "Sora, sans-serif" }}>₹{totalAmount}</span>
                      </div>
                    </div>
                    <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.30)", fontFamily: "DM Sans, sans-serif" }}>🌱 You'll save ~{(durationHrs * 2.5).toFixed(1)}kg CO₂ vs petrol</p>
                  </div>
                )}
                <button
                  onClick={handleReview}
                  disabled={!isFormValid}
                  className="w-full py-3.5 rounded-xl font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed btn-ripple"
                  style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)", boxShadow: "0 4px 20px rgba(29,106,245,0.30)", fontFamily: "Sora, sans-serif" }}
                >
                  Review & Proceed to Pay →
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 animate-step-enter" style={darkCard}>
              <h2 className="text-base font-bold text-white mb-6" style={{ fontFamily: "Sora, sans-serif" }}>Order Summary</h2>
              <div className="space-y-3 mb-6">
                {[
                  { icon: "📅", label: "Date",     value: new Date(`${selectedDate}T${startTime}`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) },
                  { icon: "⏰", label: "Time",     value: `${startTime} → ${endTime}` },
                  { icon: "⌛", label: "Duration", value: `${durationHrs.toFixed(1)} hours` },
                  { icon: "⚡", label: "Station",  value: station.name },
                ].map((row) => (
                  <div key={row.label} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <span className="text-lg">{row.icon}</span>
                    <div>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{row.label}</p>
                      <p className="font-semibold text-white text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>{row.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl overflow-hidden mb-5" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="p-4 space-y-2.5">
                  {[
                    { label: `Charging (${durationHrs.toFixed(1)} hrs × ₹${station.pricePerHour})`, value: `₹${subtotal}` },
                    { label: "Platform fee (1.5%)", value: `₹${platformFee}` },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between text-sm">
                      <span style={{ color: "rgba(255,255,255,0.45)", fontFamily: "DM Sans, sans-serif" }}>{r.label}</span>
                      <span className="font-semibold text-white" style={{ fontFamily: "DM Sans, sans-serif" }}>{r.value}</span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 flex justify-between items-center" style={{ background: "rgba(29,106,245,0.10)", borderTop: "1px solid rgba(29,106,245,0.18)" }}>
                  <span className="font-bold text-white" style={{ fontFamily: "Sora, sans-serif" }}>Total Payable</span>
                  <span className="text-2xl font-black" style={{ color: "#4d8ef9", fontFamily: "Sora, sans-serif" }}>₹{totalAmount}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-5">
                {["🔒 Secured by Razorpay", "💳 UPI / Cards / Net Banking", "↩️ Full refund on cancel"].map((badge) => (
                  <span key={badge} className="upi-badge">{badge}</span>
                ))}
              </div>
              <button
                onClick={handlePay}
                disabled={isProcessing || !razorpayLoaded}
                className="w-full py-4 rounded-xl font-black text-lg text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed btn-ripple"
                style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)", boxShadow: "0 6px 28px rgba(29,106,245,0.35)", fontFamily: "Sora, sans-serif" }}
              >
                {isProcessing ? "⟳ Processing..." : !razorpayLoaded ? "⟳ Loading..." : `⚡ Pay ₹${totalAmount} via Razorpay`}
              </button>
              <p className="text-center text-xs mt-3" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "DM Sans, sans-serif" }}>
                By paying you agree to our terms. Refund available if cancelled before session starts.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
