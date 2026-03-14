interface AboutPageProps {
  setCurrentPage: (page: string) => void;
}

const values = [
  { icon: "⚡", title: "Speed First", desc: "Every second counts for an EV driver. We obsess over making the booking experience as fast as possible — find, book, pay in under 60 seconds." },
  { icon: "🔒", title: "Trust & Transparency", desc: "Only verified stations on our platform. Real reviews from real drivers. Clear pricing with no hidden charges." },
  { icon: "🌱", title: "Green Mission", desc: "Every EV charged on PlugInPoint is one fewer trip to a petrol pump. We track and celebrate every kilogram of CO₂ saved." },
  { icon: "🇮🇳", title: "Built for India", desc: "UPI, Hindi-speaking drivers, Tier-2 city support, Indian EV brands — PlugInPoint is built from the ground up for how India drives." },
];

const milestones = [
  { year: "2024", event: "PlugInPoint founded in Nagpur by Aman Singh" },
  { year: "2024", event: "First 10 stations listed in Maharashtra" },
  { year: "2025", event: "Razorpay payment integration launched" },
  { year: "2025", event: "Expanded to 15+ cities across India" },
  { year: "2025", event: "10,000+ EV drivers joined the platform" },
  { year: "Future", event: "Hardware integration with physical charging units" },
];

export function AboutPage({ setCurrentPage }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      {/* Hero */}
      <section className="relative hero-bg py-24 overflow-hidden">
        <div className="particles-container opacity-20">
          {["⚡","🚗","🔋","🌱","⚡","🔌"].map((p, i) => (
            <div key={i} className="particle" style={{ left:`${i*18}%`, animationDuration:`${12+i*2}s`, animationDelay:`${i*1.2}s`, fontSize:"1.5rem" }}>{p}</div>
          ))}
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-medium mb-6 animate-slide-up">
            📖 Our Story
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 animate-slide-up" style={{ animationDelay: "0.1s", animationFillMode: "both" }}>
            Started in Nagpur.<br />
            <span className="gradient-text">Built for Every EV Driver in India.</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.2s", animationFillMode: "both" }}>
            PlugInPoint was born from a simple frustration — EV drivers in India had no reliable way to find charging stations, check availability, or book a slot in advance. We decided to fix that.
          </p>
        </div>
      </section>

      {/* Founding Story */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-medium mb-5">
                🌟 The Beginning
              </div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-5">
                From a College Project to India's EV Charging Network
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
                <p>
                  In 2024, <strong className="text-gray-900 dark:text-white">Aman Singh</strong>, an MCA student from Nagpur, Maharashtra, noticed a growing problem. EV adoption in India was accelerating, but the charging infrastructure was invisible — stations existed, but drivers couldn't find them, couldn't check availability, and couldn't book in advance.
                </p>
                <p>
                  He set out to build a platform that would do for EV charging what Zomato did for food and MakeMyTrip did for travel — make it accessible, reliable, and instant.
                </p>
                <p>
                  Starting with just a handful of stations in Nagpur, PlugInPoint grew into a nationwide platform connecting thousands of EV drivers with hundreds of verified charging stations across India.
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 rounded-3xl p-8 border border-blue-100 dark:border-blue-800">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
                  👨‍💻
                </div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white">Aman Singh</h3>
                <p className="text-blue-600 dark:text-blue-400 font-semibold text-sm mt-1">Founder & Developer, PlugInPoint</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">MCA Student, Nagpur, Maharashtra</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[
                  { label: "Founded", value: "2024" },
                  { label: "Based in", value: "Nagpur" },
                  { label: "Stack", value: "React + Convex" },
                  { label: "Mission", value: "EV for all" },
                ].map((item) => (
                  <div key={item.label} className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
                    <div className="text-xs text-gray-500 mb-1">{item.label}</div>
                    <div className="font-bold text-gray-900 dark:text-white text-sm">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm font-medium mb-5">
            🎯 Our Mission
          </div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-6">
            Make EV Charging as Easy as Sending a Message
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto">
            We believe range anxiety is a software problem, not a hardware problem. When every driver knows exactly where to charge, how many slots are available, and can book their spot in seconds — EV becomes the obvious choice for everyone in India.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-sm font-medium mb-4">
              💎 Our Values
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">What We Stand For</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <div
                key={v.title}
                className="card-hover p-6 bg-gray-50 dark:bg-gray-700 rounded-2xl border border-gray-100 dark:border-gray-600 animate-slide-up opacity-0"
                style={{ animationDelay: `${i * 0.1}s`, animationFillMode: "forwards" }}
              >
                <div className="text-4xl mb-4">{v.icon}</div>
                <h3 className="font-black text-gray-900 dark:text-white mb-2">{v.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-sm font-medium mb-4">
              📅 Our Journey
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">Milestones</h2>
          </div>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 to-green-500" />
            <div className="space-y-6 pl-12">
              {milestones.map((m, i) => (
                <div
                  key={i}
                  className="relative animate-slide-up opacity-0"
                  style={{ animationDelay: `${i * 0.1}s`, animationFillMode: "forwards" }}
                >
                  <div className="absolute -left-10 w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-green-500 border-2 border-white dark:border-gray-900 shadow-md" />
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">{m.year}</span>
                    <p className="text-gray-800 dark:text-gray-200 font-medium mt-1">{m.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-white mb-4">Be Part of India's EV Story ⚡</h2>
          <p className="text-blue-100 mb-8 text-lg">
            Whether you're a driver looking to charge or an owner looking to earn — PlugInPoint is your platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setCurrentPage("map")}
              className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-bold hover:bg-gray-100 transition-all hover:scale-105 shadow-xl"
            >
              🗺️ Find Charging Stations
            </button>
            <button
              onClick={() => setCurrentPage("pricing")}
              className="px-8 py-4 border-2 border-white text-white rounded-2xl font-bold hover:bg-white/10 transition-all hover:scale-105"
            >
              🏢 List Your Station
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
