import { BoltIcon, BuildingIcon, LeafIcon, MapPinIcon, ShieldIcon } from "./Icons";

interface AboutPageProps {
  setCurrentPage: (page: string) => void;
}

const values = [
  { Icon: BoltIcon, title: "Fast Slot Booking", desc: "Check connector availability and reserve a slot in seconds without calling ahead." },
  { Icon: ShieldIcon, title: "Transparent Pricing", desc: "Clear hourly rates, verified driver reviews, and server-side Razorpay order verification." },
  { Icon: LeafIcon, title: "Cleaner Commutes", desc: "Track every charging session and estimated CO₂ offset directly in your dashboard." },
  { Icon: MapPinIcon, title: "Built for Indian Cities", desc: "Designed around UPI payments, common Indian connector standards, and Tier-2 city growth." },
];

export function AboutPage({ setCurrentPage }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Hero */}
      <section className="hero-bg py-16 sm:py-24 border-b border-white/10">
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3">
            About PlugInPoint
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-5 tracking-tight">
            Started in Nagpur. Built to make EV charging predictable.
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            EV drivers shouldn't have to drive up to a charger only to find it occupied or offline. PlugInPoint brings live availability, slot reservations, and UPI checkout into one place.
          </p>
        </div>
      </section>

      {/* Builder & Architecture */}
      <section className="py-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Origin
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Built as a full-stack EV infrastructure platform
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                PlugInPoint is developed by <strong className="text-slate-900 dark:text-white">Aman Singh</strong>, an MCA student and software developer based in Nagpur, Maharashtra.
              </p>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                The platform pairs a React + Tailwind CSS frontend and Leaflet live map with a real-time Convex backend and Razorpay payment verification—supporting separate workflows for EV drivers, station owners, and platform admins.
              </p>
            </div>

            <div className="rounded-2xl p-6 sm:p-8 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-slate-900 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-xl">
                  AS
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Aman Singh</h3>
                  <p className="text-emerald-600 dark:text-emerald-400 font-medium text-xs mt-0.5">Creator &amp; Full-Stack Developer</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Nagpur, Maharashtra, India</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Frontend", value: "React + Tailwind" },
                  { label: "Backend", value: "Convex Real-Time" },
                  { label: "Payments", value: "Razorpay (UPI/Cards)" },
                  { label: "Maps", value: "Leaflet + OpenStreetMap" },
                ].map((item) => (
                  <div key={item.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-[11px] text-slate-500">{item.label}</div>
                    <div className="font-semibold text-slate-900 dark:text-white text-xs mt-0.5">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
              Design Principles
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">What the platform prioritizes</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-sm">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-slate-900 border-t border-white/10">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Explore the station network</h2>
          <p className="text-slate-400 mb-7 text-sm sm:text-base">
            Find open chargers nearby or test listing a station from the owner portal.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => setCurrentPage("map")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold text-sm transition-colors"
            >
              <MapPinIcon className="w-4 h-4" />
              <span>Find Charging Stations</span>
            </button>
            <button
              onClick={() => setCurrentPage("pricing")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-semibold text-sm transition-colors"
            >
              <BuildingIcon className="w-4 h-4" />
              <span>Owner Plans</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
