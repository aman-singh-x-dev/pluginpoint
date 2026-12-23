import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  ArrowRightIcon,
  BoltIcon,
  BuildingIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  CreditCardIcon,
  LeafIcon,
  MapPinIcon,
  RefreshIcon,
  ShieldIcon,
  StarIcon,
} from "./Icons";

interface HomePageProps { setCurrentPage: (page: string) => void; }

export function HomePage({ setCurrentPage }: HomePageProps) {
  const userProfile = useQuery(api.users.getUserProfile);
  const stations = useQuery(api.stations.getNearbyStations, {}) || [];
  const firstName = userProfile?.firstName || null;

  const totalLiveSlots = stations.reduce((sum, s) => sum + s.availableSlots, 0);
  const previewStation = stations[0];

  const capabilities = [
    {
      Icon: MapPinIcon,
      title: "Interactive Live Map",
      desc: "Filter nearby charging stations by distance, hourly rate, and live slot availability.",
    },
    {
      Icon: BoltIcon,
      title: "Instant Slot Locking",
      desc: "Reserve exact charging windows in real time so your connector is waiting when you arrive.",
    },
    {
      Icon: CreditCardIcon,
      title: "UPI, Cards & Netbanking",
      desc: "Server-verified Razorpay checkout supporting PhonePe, GPay, Paytm, cards, and netbanking.",
    },
    {
      Icon: RefreshIcon,
      title: "Automated Refunds",
      desc: "Cancel active bookings cleanly from your dashboard with automated Razorpay refund processing.",
    },
    {
      Icon: StarIcon,
      title: "Driver Reviews",
      desc: "Verified post-session ratings and feedback so drivers can spot reliable chargers fast.",
    },
    {
      Icon: ChartIcon,
      title: "Owner Operations Portal",
      desc: "Manage station capacity, review occupancy, and track net earnings after platform fees.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Hero */}
      <section className="hero-bg border-b border-white/10">
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                <span className="live-dot" />
                <span>
                  {firstName ? `Welcome back, ${firstName}` : "Real-time Convex sync + Razorpay checkout"}
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold text-white leading-[1.1] tracking-tight">
                Find and book EV charging slots without the guesswork.
              </h1>

              <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-xl">
                Check live connector availability across nearby stations, reserve your time slot in seconds, and pay securely with UPI or cards.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => setCurrentPage("map")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
                >
                  <span>Find Charging Stations</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage("pricing")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <BuildingIcon className="w-4 h-4 text-slate-400" />
                  <span>List Your Station</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-slate-400">
                {[
                  { Icon: ShieldIcon, text: "Server-verified Razorpay orders" },
                  { Icon: BoltIcon, text: "Real-time slot updates" },
                  { Icon: RefreshIcon, text: "Automated cancellations & refunds" },
                ].map(({ Icon, text }) => (
                  <span key={text} className="inline-flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{text}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Live Station Card Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-slate-900 border border-white/10 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      Network Overview
                    </div>
                    <div className="text-white font-semibold text-base mt-0.5">
                      {previewStation ? previewStation.name : "Live Station Directory"}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                    <span className="live-dot" />
                    Online
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="rounded-xl bg-white/5 border border-white/5 p-3.5">
                    <div className="text-xs text-slate-400">Listed Stations</div>
                    <div className="text-2xl font-bold text-white mt-1 number-badge">
                      {stations.length > 0 ? stations.length : "—"}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/5 p-3.5">
                    <div className="text-xs text-slate-400">Open Slots Now</div>
                    <div className="text-2xl font-bold text-emerald-400 mt-1 number-badge">
                      {stations.length > 0 ? totalLiveSlots : "—"}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950/70 border border-white/10 p-4 space-y-3 mb-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Connectors supported</span>
                    <span className="text-slate-200 font-medium">CCS · Type 2 · CHAdeMO</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Checkout methods</span>
                    <span className="text-slate-200 font-medium">UPI · Cards · Netbanking</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Platform fee</span>
                    <span className="text-emerald-400 font-medium">1.5% transparent fee</span>
                  </div>
                </div>

                <button
                  onClick={() => setCurrentPage("map")}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Open Live Map</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-16 sm:py-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
              Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              From search to charging in three steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                num: "01",
                Icon: MapPinIcon,
                title: "Locate a station",
                desc: "Browse nearby chargers on the live map, compare hourly pricing, and filter by connector type.",
              },
              {
                num: "02",
                Icon: CalendarIcon,
                title: "Reserve your window",
                desc: "Choose your date and duration. Slot counts update live across every connected client.",
              },
              {
                num: "03",
                Icon: CreditCardIcon,
                title: "Pay and plug in",
                desc: "Complete payment via Razorpay UPI or card, view your booking reference, and track usage.",
              },
            ].map(({ num, Icon, title, desc }) => (
              <div
                key={num}
                className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-400">{num}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
              Capabilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Built for EV drivers and station operators
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {capabilities.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="card-hover p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-emerald-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Station Owner Banner */}
      <section className="py-16 bg-slate-900 border-t border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <LeafIcon className="w-4 h-4" />
              <span>For Station Operators</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Manage your chargers and bookings from one dashboard
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Start on the Free plan or try Basic with 5 months free — no setup charges and instant online visibility.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-300">
              {["Zero setup fee", "Real-time slot control", "Direct settlement tracking"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <button
              onClick={() => setCurrentPage("pricing")}
              className="px-5 py-3 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
            >
              View Owner Plans
            </button>
            <button
              onClick={() => setCurrentPage("about")}
              className="px-5 py-3 rounded-xl font-semibold text-sm text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              About PlugInPoint
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
