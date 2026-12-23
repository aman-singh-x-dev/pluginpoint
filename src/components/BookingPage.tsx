import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";
import { useRazorpay } from "../hooks/useRazorpay";
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  LeafIcon,
  MapIcon,
  MapPinIcon,
  RefreshIcon,
  ShieldIcon,
  StarIcon,
} from "./Icons";

interface BookingPageProps { stationId: string; setCurrentPage: (page: string) => void; }
type Step = "details" | "review" | "paying" | "success";

export function BookingPage({ stationId, setCurrentPage }: BookingPageProps) {
  const station = useQuery(api.stations.getStationById, { stationId: stationId as Id<"stations"> });
  const userProfile = useQuery(api.users.getUserProfile);
  const createBooking = useMutation(api.bookings.createBooking);
  const createOrder = useAction(api.payments.createRazorpayOrder);
  const verifyPayment = useAction(api.payments.verifyAndConfirmBooking);
  const { loaded: razorpayLoaded, openCheckout } = useRazorpay();

  const [step, setStep] = useState<Step>("details");
  const [selectedDate, setSelectedDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingId: Id<"bookings">; bookingRef: string; totalCost: number;
    paymentId: string; orderId: string; paidAt: number;
  } | null>(null);

  if (!station) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-400">Loading station details...</p>
        </div>
      </div>
    );
  }

  const getMs = (d: string, t: string) => d && t ? new Date(`${d}T${t}`).getTime() : 0;
  const startMs = getMs(selectedDate, startTime);
  const endMs = getMs(selectedDate, endTime);
  const durationHrs = startMs && endMs && endMs > startMs ? (endMs - startMs) / 3_600_000 : 0;
  const subtotal = parseFloat((durationHrs * station.pricePerHour).toFixed(2));
  const platformFee = parseFloat((subtotal * 0.015).toFixed(2));
  const totalAmount = parseFloat((subtotal + platformFee).toFixed(2));
  const isFormValid = selectedDate && startTime && endTime && durationHrs > 0 && station.availableSlots > 0;
  const todayStr = new Date().toISOString().split("T")[0];

  const handleReview = () => {
    if (!isFormValid) { toast.error("Please fill in all fields"); return; }
    if (new Date(`${selectedDate}T${startTime}`).getTime() < Date.now()) { toast.error("Start time cannot be in the past"); return; }
    setStep("review");
  };

  const handlePay = async () => {
    if (!razorpayLoaded) { toast.error("Payment gateway loading, please wait"); return; }
    setIsProcessing(true); setStep("paying");
    try {
      const { bookingId, bookingRef } = await createBooking({ stationId: stationId as Id<"stations">, startTime: startMs, endTime: endMs });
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
        theme: { color: "#059669" },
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

  if (step === "success" && confirmedBooking) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950">
        <div className="max-w-lg w-full">
          <div className="rounded-2xl overflow-hidden bg-slate-900 border border-emerald-500/30 shadow-2xl">
            <div className="p-7 text-center bg-emerald-600">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 bg-white/15 text-white">
                <CheckIcon className="w-7 h-7" />
              </div>
              <h1 className="text-xl font-bold text-white mb-1">Payment Successful</h1>
              <p className="text-sm text-emerald-100">Your charging slot is confirmed</p>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 p-4 rounded-xl mb-5 bg-white/[0.04] border border-white/10">
                <BoltIcon className="w-6 h-6 text-emerald-400 flex-shrink-0" />
                <div>
                  <p className="font-bold text-white text-sm">{station.name}</p>
                  <p className="text-xs text-slate-400">{station.address}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: "Date",     value: new Date(startMs).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
                  { label: "Duration", value: `${durationHrs.toFixed(1)} hrs` },
                  { label: "Start",    value: new Date(startMs).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) },
                  { label: "End",      value: new Date(endMs).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) },
                ].map((r) => (
                  <div key={r.label} className="rounded-xl p-3 bg-white/[0.03] border border-white/5">
                    <p className="text-[11px] mb-1 text-slate-400">{r.label}</p>
                    <p className="font-semibold text-white text-sm">{r.value}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl overflow-hidden mb-5 border border-white/10">
                <div className="p-4 space-y-2">
                  {[
                    { label: `Charging fee (${durationHrs.toFixed(1)} hrs × ₹${station.pricePerHour})`, value: `₹${subtotal}` },
                    { label: "Platform fee (1.5%)", value: `₹${platformFee}` },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between text-sm">
                      <span className="text-slate-400">{r.label}</span>
                      <span className="font-semibold text-white">{r.value}</span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 flex justify-between items-center bg-emerald-500/10 border-t border-emerald-500/20">
                  <span className="font-bold text-white text-sm">Total Paid</span>
                  <span className="text-xl font-bold text-emerald-400 number-badge">₹{confirmedBooking.totalCost}</span>
                </div>
              </div>
              <div className="rounded-xl p-4 mb-5 space-y-2 bg-white/[0.02] border border-white/5">
                {[
                  { label: "Booking Reference",   value: confirmedBooking.bookingRef, mono: true },
                  { label: "Razorpay Payment ID", value: confirmedBooking.paymentId,  mono: true },
                  { label: "Paid At",             value: new Date(confirmedBooking.paidAt).toLocaleString("en-IN"), mono: false },
                ].map((r) => (
                  <div key={r.label}>
                    <p className="text-[11px] mb-0.5 text-slate-500">{r.label}</p>
                    <p className={`text-xs text-white break-all ${r.mono ? "font-mono" : "font-medium"}`}>{r.value}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setCurrentPage("dashboard")} className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-white text-sm bg-emerald-600 hover:bg-emerald-500 transition-colors">
                  <ChartIcon className="w-4 h-4" />
                  <span>My Dashboard</span>
                </button>
                <button onClick={() => setCurrentPage("map")} className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors">
                  <MapIcon className="w-4 h-4" />
                  <span>Find More</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "paying") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mx-auto mb-5" />
          <h2 className="text-lg font-bold text-white mb-1.5">Opening Payment Gateway</h2>
          <p className="text-sm text-slate-400">Complete the payment in the Razorpay window</p>
          <div className="flex items-center justify-center gap-3 mt-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <ShieldIcon className="w-3.5 h-3.5 text-emerald-400" />
              Secured by Razorpay
            </span>
          </div>
        </div>
      </div>
    );
  }

  const stepIndex = step === "details" ? 0 : step === "review" ? 1 : 2;
  const inputCls = "w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-emerald-500 transition-colors";

  return (
    <div className="min-h-screen py-8 bg-slate-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => step === "review" ? setStep("details") : setCurrentPage("map")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          ← {step === "review" ? "Edit Details" : "Back to Stations"}
        </button>

        {/* Stepper */}
        <div className="flex items-center gap-3 mb-8">
          {["Select Slot", "Review & Pay", "Confirmed"].map((label, i) => (
            <div key={label} className="flex items-center gap-3 flex-1">
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    i <= stepIndex
                      ? "bg-emerald-600 text-white"
                      : "bg-white/5 text-slate-500 border border-white/10"
                  }`}
                >
                  {i < stepIndex ? <CheckIcon className="w-3.5 h-3.5" /> : i + 1}
                </div>
                <span className={`hidden sm:block text-sm font-medium ${i <= stepIndex ? "text-white" : "text-slate-500"}`}>
                  {label}
                </span>
              </div>
              {i < 2 && <div className={`flex-1 h-px ${i < stepIndex ? "bg-emerald-500" : "bg-white/10"}`} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Station info */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-white/10">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-5">Station Details</h2>
            <div className="flex items-start gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <BoltIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white">{station.name}</h3>
                <p className="text-xs mt-1 text-slate-400 flex items-center gap-1">
                  <MapPinIcon className="w-3.5 h-3.5" />
                  <span>{station.address}</span>
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className={`rounded-xl p-3 text-center border ${
                station.availableSlots > 0
                  ? "bg-emerald-500/10 border-emerald-500/20"
                  : "bg-rose-500/10 border-rose-500/20"
              }`}>
                <div className={`text-xl font-bold number-badge ${station.availableSlots > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {station.availableSlots}/{station.totalSlots}
                </div>
                <div className="text-xs mt-0.5 text-slate-400">Available Slots</div>
              </div>
              <div className="rounded-xl p-3 text-center bg-white/5 border border-white/10">
                <div className="text-xl font-bold text-white number-badge">₹{station.pricePerHour}</div>
                <div className="text-xs mt-0.5 text-slate-400">per hour</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {station.plugTypes.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white/5 text-slate-200 border border-white/10">
                  <BoltIcon className="w-3 h-3 text-emerald-400" />
                  {t}
                </span>
              ))}
            </div>
            {station.amenities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {station.amenities.map((a) => (
                  <span key={a} className="px-2.5 py-0.5 rounded-md text-xs bg-white/[0.03] text-slate-400 border border-white/5">
                    {a}
                  </span>
                ))}
              </div>
            )}
            {station.rating && (
              <div className="flex items-center gap-1.5 text-sm">
                <StarIcon className="w-4 h-4 text-amber-400" filled />
                <span className="font-semibold text-white">{station.rating.toFixed(1)}</span>
                <span className="text-xs text-slate-400">({station.totalReviews || 0} reviews)</span>
              </div>
            )}
          </div>

          {/* Form / Review */}
          {step === "details" ? (
            <div className="p-6 rounded-2xl bg-slate-900 border border-white/10">
              <h2 className="text-base font-bold text-white mb-5">Select Your Slot</h2>
              {station.availableSlots === 0 && (
                <div className="mb-4 p-3 rounded-xl text-xs font-medium bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  This station is currently fully booked.
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5 text-slate-400">Date</label>
                  <input type="date" value={selectedDate} min={todayStr} onChange={(e) => setSelectedDate(e.target.value)} className={inputCls} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1.5 text-slate-400">Start Time</label>
                    <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5 text-slate-400">End Time</label>
                    <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={inputCls} />
                  </div>
                </div>
                {durationHrs > 0 && (
                  <div className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
                    <p className="text-xs font-semibold mb-2.5 uppercase tracking-wider text-slate-400">Cost Estimate</p>
                    <div className="space-y-1.5 text-sm">
                      {[
                        { label: `${durationHrs.toFixed(1)} hrs × ₹${station.pricePerHour}/hr`, value: `₹${subtotal}` },
                        { label: "Platform fee (1.5%)", value: `₹${platformFee}` },
                      ].map((r) => (
                        <div key={r.label} className="flex justify-between">
                          <span className="text-slate-400">{r.label}</span>
                          <span className="font-semibold text-white">{r.value}</span>
                        </div>
                      ))}
                      <div className="flex justify-between pt-2 border-t border-white/10">
                        <span className="font-bold text-white">Total</span>
                        <span className="font-bold text-lg text-emerald-400 number-badge">₹{totalAmount}</span>
                      </div>
                    </div>
                    <p className="text-xs mt-2 text-slate-400 flex items-center gap-1.5">
                      <LeafIcon className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Estimated ~{(durationHrs * 2.5).toFixed(1)} kg CO₂ saved vs petrol</span>
                    </p>
                  </div>
                )}
                <button
                  onClick={handleReview}
                  disabled={!isFormValid}
                  className="w-full py-3 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                >
                  <span>Review &amp; Proceed to Pay</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-slate-900 border border-white/10">
              <h2 className="text-base font-bold text-white mb-5">Order Summary</h2>
              <div className="space-y-2.5 mb-5">
                {[
                  { Icon: CalendarIcon, label: "Date",     value: new Date(`${selectedDate}T${startTime}`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) },
                  { Icon: ClockIcon,    label: "Time",     value: `${startTime} – ${endTime}` },
                  { Icon: ClockIcon,    label: "Duration", value: `${durationHrs.toFixed(1)} hours` },
                  { Icon: BoltIcon,     label: "Station",  value: station.name },
                ].map(({ Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <Icon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-400">{label}</p>
                      <p className="font-semibold text-white text-sm">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl overflow-hidden mb-5 border border-white/10">
                <div className="p-4 space-y-2">
                  {[
                    { label: `Charging (${durationHrs.toFixed(1)} hrs × ₹${station.pricePerHour})`, value: `₹${subtotal}` },
                    { label: "Platform fee (1.5%)", value: `₹${platformFee}` },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between text-sm">
                      <span className="text-slate-400">{r.label}</span>
                      <span className="font-semibold text-white">{r.value}</span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 flex justify-between items-center bg-emerald-500/10 border-t border-emerald-500/20">
                  <span className="font-bold text-white text-sm">Total Payable</span>
                  <span className="text-xl font-bold text-emerald-400 number-badge">₹{totalAmount}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-5 text-xs text-slate-400">
                {[
                  { Icon: ShieldIcon, text: "Secured by Razorpay" },
                  { Icon: CreditCardIcon, text: "UPI / Cards / Netbanking" },
                  { Icon: RefreshIcon, text: "Refundable before start" },
                ].map(({ Icon, text }) => (
                  <span key={text} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                    <Icon className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{text}</span>
                  </span>
                ))}
              </div>
              <button
                onClick={handlePay}
                disabled={isProcessing || !razorpayLoaded}
                className="w-full py-3.5 rounded-xl font-semibold text-base text-white bg-emerald-600 hover:bg-emerald-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isProcessing ? "Processing..." : !razorpayLoaded ? "Loading..." : `Pay ₹${totalAmount} via Razorpay`}
              </button>
              <p className="text-center text-xs mt-3 text-slate-500">
                By paying you agree to our terms. Full refund available if cancelled before session starts.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
