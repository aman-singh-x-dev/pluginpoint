import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect, useRef, useState } from "react";

interface HomePageProps { setCurrentPage: (page: string) => void; }

// ── Animated counter ─────────────────────────────
function useCounter(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start || target === 0) return;
    let t0: number | null = null;
    const tick = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / duration, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setCount(Math.floor(e * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration, start]);
  return count;
}

// ── Typewriter ────────────────────────────────────
function useTypewriter(texts: string[], speed = 75, pause = 2200) {
  const [display, setDisplay] = useState("");
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"type" | "erase">("type");
  const [charIdx, setCharIdx] = useState(0);
  useEffect(() => {
    const cur = texts[idx];
    if (phase === "type") {
      if (charIdx < cur.length) {
        const t = setTimeout(() => { setDisplay(cur.slice(0, charIdx + 1)); setCharIdx(c => c + 1); }, speed);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setPhase("erase"), pause);
      return () => clearTimeout(t);
    }
    if (phase === "erase") {
      if (charIdx > 0) {
        const t = setTimeout(() => { setDisplay(cur.slice(0, charIdx - 1)); setCharIdx(c => c - 1); }, speed / 2);
        return () => clearTimeout(t);
      }
      setPhase("type");
      setIdx(i => (i + 1) % texts.length);
    }
  }, [charIdx, phase, idx, texts, speed, pause]);
  return display;
}

// ── Particles ─────────────────────────────────────
function Particles() {
  const items = [
    { icon: "⚡", color: "#1d6af5" }, { icon: "🔋", color: "#05c46b" },
    { icon: "🚗", color: "#f59e0b" }, { icon: "⚡", color: "#1d6af5" },
    { icon: "🌱", color: "#05c46b" }, { icon: "⚡", color: "#4d8ef9" },
    { icon: "🔌", color: "#f59e0b" }, { icon: "🚙", color: "#1d6af5" },
    { icon: "⚡", color: "#05c46b" }, { icon: "🌿", color: "#05c46b" },
    { icon: "⚡", color: "#1d6af5" }, { icon: "🔋", color: "#f59e0b" },
  ];
  return (
    <div className="particles-container">
      {items.map((p, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${(i / items.length) * 100}%`,
            fontSize: `${0.85 + (i % 3) * 0.45}rem`,
            animationDuration: `${11 + (i % 5) * 3}s`,
            animationDelay: `${i * 0.85}s`,
            color: p.color,
          }}
        >
          {p.icon}
        </div>
      ))}
    </div>
  );
}

// ── Stat card ─────────────────────────────────────
function StatCard({ value, suffix, label, icon, color, delay }: {
  value: number; suffix?: string; label: string; icon: string; color: string; delay: string;
}) {
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const count = useCounter(value, 2000, started);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="card-hover text-center p-7 rounded-2xl animate-slide-up opacity-0"
      style={{
        animationDelay: delay,
        animationFillMode: "forwards",
        background: "white",
        border: "1px solid #f1f5f9",
        boxShadow: "0 2px 20px rgba(0,0,0,0.06)",
      }}
    >
      <div className="text-4xl mb-3">{icon}</div>
      <div
        className={`text-4xl font-black mb-1.5 number-badge ${color}`}
        style={{ fontFamily: "Sora, sans-serif" }}
      >
        {count.toLocaleString("en-IN")}{suffix}
      </div>
      <div className="text-gray-500 text-sm font-medium" style={{ fontFamily: "DM Sans, sans-serif" }}>{label}</div>
    </div>
  );
}

// ── Feature card ──────────────────────────────────
function FeatureCard({ icon, title, desc, delay, accent }: {
  icon: string; title: string; desc: string; delay: string; accent: string;
}) {
  return (
    <div
      className="card-hover p-6 rounded-2xl animate-slide-up opacity-0"
      style={{
        animationDelay: delay,
        animationFillMode: "forwards",
        background: "white",
        border: "1px solid #f1f5f9",
        boxShadow: "0 2px 16px rgba(0,0,0,0.05)",
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-4"
        style={{ background: accent + "15" }}
      >
        {icon}
      </div>
      <h3
        className="text-base font-bold text-gray-900 mb-2"
        style={{ fontFamily: "Sora, sans-serif" }}
      >
        {title}
      </h3>
      <p className="text-gray-500 text-sm leading-relaxed" style={{ fontFamily: "DM Sans, sans-serif" }}>
        {desc}
      </p>
    </div>
  );
}

// ── Step card ─────────────────────────────────────
function StepCard({ step, icon, title, desc, delay }: {
  step: number; icon: string; title: string; desc: string; delay: string;
}) {
  return (
    <div
      className="flex flex-col items-center text-center animate-slide-up opacity-0"
      style={{ animationDelay: delay, animationFillMode: "forwards" }}
    >
      <div className="relative mb-5">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl"
          style={{
            background: "linear-gradient(135deg, #1d6af5, #05c46b)",
            boxShadow: "0 8px 24px rgba(29,106,245,0.30)",
          }}
        >
          {icon}
        </div>
        <div
          className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white"
          style={{ background: "#f59e0b", boxShadow: "0 2px 8px rgba(245,158,11,0.40)" }}
        >
          {step}
        </div>
      </div>
      <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2" style={{ fontFamily: "Sora, sans-serif" }}>
        {title}
      </h3>
      <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-xs" style={{ fontFamily: "DM Sans, sans-serif" }}>
        {desc}
      </p>
    </div>
  );
}

// ── Testimonial ───────────────────────────────────
function Testimonial({ name, city, vehicle, text, stars, delay }: {
  name: string; city: string; vehicle: string; text: string; stars: number; delay: string;
}) {
  return (
    <div
      className="card-hover rounded-2xl p-6 animate-slide-up opacity-0"
      style={{
        animationDelay: delay,
        animationFillMode: "forwards",
        background: "white",
        border: "1px solid #f1f5f9",
        boxShadow: "0 2px 16px rgba(0,0,0,0.05)",
      }}
    >
      <div className="flex items-center gap-0.5 mb-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} style={{ color: i < stars ? "#f59e0b" : "#e2e8f0", fontSize: 15 }}>★</span>
        ))}
      </div>
      <p className="text-gray-600 text-sm leading-relaxed mb-4 italic" style={{ fontFamily: "DM Sans, sans-serif" }}>
        "{text}"
      </p>
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #1d6af5, #05c46b)" }}
        >
          {name[0]}
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900" style={{ fontFamily: "Sora, sans-serif" }}>{name}</p>
          <p className="text-xs text-gray-400" style={{ fontFamily: "DM Sans, sans-serif" }}>{vehicle} · {city}</p>
        </div>
      </div>
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────
export function HomePage({ setCurrentPage }: HomePageProps) {
  const userProfile = useQuery(api.users.getUserProfile);
  const firstName = userProfile?.firstName || "there";

  const typeText = useTypewriter([
    "Book in 30 seconds.",
    "Pay with any UPI.",
    "Go fully electric.",
    "Save the planet.",
    "Find stations now.",
  ]);

  return (
    <div className="min-h-screen">

      {/* ── HERO ──────────────────────────── */}
      <section className="relative hero-bg min-h-[92vh] flex flex-col justify-center overflow-hidden">
        <Particles />

        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/6 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-30"
          style={{ background: "radial-gradient(circle, rgba(29,106,245,0.4), transparent)" }} />
        <div className="absolute bottom-1/4 right-1/6 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ background: "radial-gradient(circle, rgba(5,196,107,0.4), transparent)" }} />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left */}
            <div className="animate-slide-up">
              {/* Welcome badge */}
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
                style={{
                  background: "rgba(29,106,245,0.12)",
                  border: "1px solid rgba(29,106,245,0.25)",
                  fontFamily: "DM Sans, sans-serif",
                }}
              >
                <span className="live-dot" />
                <span className="text-white/70 text-sm font-medium">Welcome back, {firstName}! ⚡</span>
              </div>

              {/* Headline */}
              <h1
                className="text-5xl md:text-6xl font-black text-white leading-none mb-2"
                style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.03em" }}
              >
                India's
              </h1>
              <h1
                className="text-5xl md:text-6xl font-black leading-none mb-2"
                style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.03em" }}
              >
                <span
                  style={{
                    background: "linear-gradient(135deg, #4d8ef9, #05c46b)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Smartest EV
                </span>
              </h1>
              <h1
                className="text-5xl md:text-6xl font-black text-white leading-none mb-6"
                style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.03em" }}
              >
                Charging Network
              </h1>

              {/* Typewriter */}
              <div className="h-10 mb-6">
                <span
                  className="text-2xl font-bold"
                  style={{ color: "#4d8ef9", fontFamily: "Sora, sans-serif" }}
                >
                  {typeText}
                  <span className="cursor-blink inline-block w-0.5 h-6 ml-1 align-middle" style={{ background: "#4d8ef9" }} />
                </span>
              </div>

              <p
                className="text-white/55 text-lg leading-relaxed mb-8 max-w-lg"
                style={{ fontFamily: "DM Sans, sans-serif" }}
              >
                Find verified EV charging stations near you, book a slot in seconds, and pay with UPI or card — built specifically for India.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4 mb-8">
                <button
                  onClick={() => setCurrentPage("map")}
                  className="btn-ripple px-8 py-4 rounded-2xl font-bold text-lg text-white transition-all"
                  style={{
                    background: "linear-gradient(135deg, #1d6af5, #05c46b)",
                    boxShadow: "0 6px 28px rgba(29,106,245,0.40)",
                    fontFamily: "Sora, sans-serif",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 40px rgba(29,106,245,0.60)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 28px rgba(29,106,245,0.40)"; (e.currentTarget as HTMLElement).style.transform = ""; }}
                >
                  ⚡ Find Stations Near Me
                </button>
                <button
                  onClick={() => setCurrentPage("pricing")}
                  className="btn-ripple px-8 py-4 rounded-2xl font-bold text-lg text-white transition-all"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    fontFamily: "Sora, sans-serif",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.12)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)"; }}
                >
                  🏢 List Your Station
                </button>
              </div>

              {/* India trust row */}
              <div className="flex flex-wrap gap-3">
                {[
                  "🔒 Razorpay Secured",
                  "🇮🇳 UPI Supported",
                  "⚡ Real-time Slots",
                  "↩️ Instant Refunds",
                ].map((b) => (
                  <span key={b} className="upi-badge">{b}</span>
                ))}
              </div>
            </div>

            {/* Right — live status card */}
            <div
              className="hidden lg:block animate-slide-in-right animate-float-card"
              style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}
            >
              <div
                className="rounded-3xl p-8 w-full max-w-sm mx-auto"
                style={{
                  background: "rgba(13,27,51,0.85)",
                  backdropFilter: "blur(28px)",
                  WebkitBackdropFilter: "blur(28px)",
                  border: "1px solid rgba(29,106,245,0.20)",
                  boxShadow: "0 24px 80px rgba(0,0,0,0.50), 0 0 60px rgba(29,106,245,0.10)",
                }}
              >
                <div className="flex items-center gap-2 mb-6">
                  <span className="live-dot" />
                  <h3 className="text-white font-bold text-sm" style={{ fontFamily: "Sora, sans-serif" }}>
                    Live Platform Status
                  </h3>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: "🏢", label: "Active Stations",  value: "500+",    color: "#05c46b" },
                    { icon: "🚗", label: "EV Drivers",       value: "10,000+", color: "#1d6af5" },
                    { icon: "⚡", label: "Bookings Today",   value: "1,240+",  color: "#f59e0b" },
                    { icon: "🌱", label: "CO₂ Saved (kg)",   value: "12,500+", color: "#05c46b" },
                    { icon: "🏙️", label: "Cities Covered",   value: "15+",     color: "#a78bfa" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="flex items-center justify-between px-4 py-3 rounded-xl"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
                    >
                      <span className="text-white/55 text-sm flex items-center gap-2" style={{ fontFamily: "DM Sans, sans-serif" }}>
                        {s.icon} {s.label}
                      </span>
                      <span className="font-black text-sm number-badge" style={{ color: s.color, fontFamily: "Sora, sans-serif" }}>
                        {s.value}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentPage("map")}
                  className="mt-6 w-full py-3 rounded-xl font-bold text-white text-sm transition-all btn-ripple"
                  style={{
                    background: "linear-gradient(135deg, #1d6af5, #05c46b)",
                    boxShadow: "0 4px 16px rgba(29,106,245,0.30)",
                    fontFamily: "Sora, sans-serif",
                  }}
                >
                  Find Stations Now →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-bounce-subtle">
          <span className="text-white/20 text-xs" style={{ fontFamily: "DM Sans, sans-serif" }}>scroll</span>
          <span className="text-white/20 text-xs">↓</span>
        </div>
      </section>

      {/* ── STATS ────────────────────────── */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3" style={{ fontFamily: "Sora, sans-serif" }}>
              The Numbers Speak
            </h2>
            <p className="text-gray-500 text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>
              India's fastest growing EV charging network
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard value={10000} suffix="+" label="EV Drivers"         icon="🚗" color="text-blue-600" delay="0s" />
            <StatCard value={500}   suffix="+" label="Charging Stations"  icon="⚡" color="text-green-600" delay="0.08s" />
            <StatCard value={15}    suffix="+" label="Cities in India"    icon="🏙️" color="text-purple-600" delay="0.16s" />
            <StatCard value={12500} suffix=" kg" label="CO₂ Saved"        icon="🌱" color="text-emerald-600" delay="0.24s" />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────── */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4"
              style={{
                background: "rgba(29,106,245,0.08)",
                color: "#1d6af5",
                border: "1px solid rgba(29,106,245,0.15)",
                fontFamily: "DM Sans, sans-serif",
              }}
            >
              🗺️ Simple Process
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3" style={{ fontFamily: "Sora, sans-serif" }}>
              Charge in 3 Easy Steps
            </h2>
            <p className="text-gray-500 text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>
              From search to charge in under 60 seconds
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-10 relative">
            <div className="hidden md:block absolute top-10 left-1/4 right-1/4 h-0.5"
              style={{ background: "linear-gradient(90deg, #1d6af5, #05c46b)" }} />
            <StepCard step={1} icon="🗺️" title="Find a Station" desc="Search the live map for verified EV stations near you — with real-time slot availability and ratings." delay="0s" />
            <StepCard step={2} icon="📅" title="Book Your Slot" desc="Pick your date, time, and duration. Your slot is reserved instantly — no queue, no waiting." delay="0.12s" />
            <StepCard step={3} icon="⚡" title="Charge & Go"    desc="Pay via UPI, card, or net banking. Show your QR code and start charging. Simple as that." delay="0.24s" />
          </div>
          <div className="text-center mt-12">
            <button
              onClick={() => setCurrentPage("map")}
              className="btn-ripple px-8 py-4 rounded-2xl font-bold text-white text-base transition-all"
              style={{
                background: "linear-gradient(135deg, #1d6af5, #05c46b)",
                boxShadow: "0 6px 24px rgba(29,106,245,0.30)",
                fontFamily: "Sora, sans-serif",
              }}
            >
              🗺️ Start Exploring →
            </button>
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────── */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4"
              style={{
                background: "rgba(5,196,107,0.08)",
                color: "#05c46b",
                border: "1px solid rgba(5,196,107,0.15)",
                fontFamily: "DM Sans, sans-serif",
              }}
            >
              ✨ Why PlugInPoint
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3" style={{ fontFamily: "Sora, sans-serif" }}>
              Built for India's EV Ecosystem
            </h2>
            <p className="text-gray-500 text-sm" style={{ fontFamily: "DM Sans, sans-serif" }}>
              Every feature designed for Indian EV drivers and station owners
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard icon="🗺️" title="Interactive Live Map"    desc="Find all stations near you on a live map with real-time slot availability, ratings, and pricing."  delay="0s"     accent="#1d6af5" />
            <FeatureCard icon="⚡" title="Instant Booking"          desc="Book your charging slot in under 30 seconds. Confirmed instantly — no one else can take it."       delay="0.06s"  accent="#05c46b" />
            <FeatureCard icon="💳" title="UPI & Card Payments"      desc="Pay with PhonePe, GPay, Paytm, any UPI ID, or any credit/debit card. Powered by Razorpay."         delay="0.12s"  accent="#f59e0b" />
            <FeatureCard icon="🔄" title="Easy Refunds"             desc="Changed your plans? Cancel and get your money back automatically — full refund, no questions."      delay="0.18s"  accent="#a78bfa" />
            <FeatureCard icon="⭐" title="Verified Reviews"          desc="Every review is from a real EV driver who actually used the station. Genuine feedback only."       delay="0.24s"  accent="#f59e0b" />
            <FeatureCard icon="📊" title="Usage Analytics"          desc="Track your charging history, spending, and CO₂ savings in your personal dashboard."                delay="0.30s"  accent="#1d6af5" />
            <FeatureCard icon="🌱" title="CO₂ Tracking"             desc="See exactly how much carbon you've saved by driving electric. Share your green impact."            delay="0.36s"  accent="#05c46b" />
            <FeatureCard icon="🏢" title="Station Owner Dashboard"  desc="Manage stations, track revenue, and grow your EV business with our powerful owner portal."        delay="0.42s"  accent="#1d6af5" />
            <FeatureCard icon="🌙" title="Dark Mode"                desc="Comfortable to use day or night. Your preference is saved automatically."                          delay="0.48s"  accent="#a78bfa" />
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────── */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4"
              style={{
                background: "rgba(245,158,11,0.10)",
                color: "#f59e0b",
                border: "1px solid rgba(245,158,11,0.20)",
                fontFamily: "DM Sans, sans-serif",
              }}
            >
              ⭐ Real Reviews
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3" style={{ fontFamily: "Sora, sans-serif" }}>
              Loved by EV Drivers Across India
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            <Testimonial name="Rajesh Sharma"  city="Pune"      vehicle="Tata Nexon EV"  stars={5} text="Finally found a charging app that actually works in India! Real-time availability saved me from a dead battery situation last month. Brilliant platform." delay="0s" />
            <Testimonial name="Priya Mehta"    city="Bangalore" vehicle="MG ZS EV"        stars={5} text="The UPI payment integration is seamless. Takes me 20 seconds to book a slot. I use PlugInPoint every single day for my commute. Highly recommended!" delay="0.08s" />
            <Testimonial name="Arjun Nair"     city="Hyderabad" vehicle="Ather 450X"      stars={5} text="As a station owner, my revenue has doubled since listing on PlugInPoint. The dashboard is incredibly easy to use. Worth every rupee." delay="0.16s" />
            <Testimonial name="Sunita Verma"   city="Delhi"     vehicle="Nexon EV Max"    stars={5} text="The refund process is so smooth! Had to cancel last minute and got my money back within 2 days. Trustworthy platform with excellent support." delay="0.24s" />
            <Testimonial name="Vikram Reddy"   city="Chennai"   vehicle="Kia EV6"         stars={5} text="CO₂ tracking feature is amazing — I've saved 340 kg this year! My friends are jealous when I show them my green stats. Brilliant motivation." delay="0.32s" />
            <Testimonial name="Kavita Joshi"   city="Mumbai"    vehicle="BYD Atto 3"      stars={5} text="The map shows accurate slot availability unlike other apps. Found a station 1.2 km from my office in under 10 seconds. Total game changer!" delay="0.40s" />
          </div>
        </div>
      </section>

      {/* ── OWNER BANNER ─────────────────── */}
      <section className="py-20 relative overflow-hidden hero-bg">
        <Particles />
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.70)",
              fontFamily: "DM Sans, sans-serif",
            }}
          >
            🏢 For Charging Station Owners
          </div>
          <h2
            className="text-4xl font-black text-white mb-4"
            style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.02em" }}
          >
            Turn Your Station Into a<br />
            <span
              style={{
                background: "linear-gradient(135deg, #f59e0b, #fb923c)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              ₹2 Lakh/Month Business
            </span>
          </h2>
          <p className="text-white/55 text-lg mb-6 max-w-2xl mx-auto" style={{ fontFamily: "DM Sans, sans-serif" }}>
            List your EV charging station on PlugInPoint and start earning from thousands of EV drivers in your area. First 5 months absolutely free.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-white/50 mb-8" style={{ fontFamily: "DM Sans, sans-serif" }}>
            <span className="flex items-center gap-2"><span style={{ color: "#05c46b" }}>✓</span> No setup fee</span>
            <span className="flex items-center gap-2"><span style={{ color: "#f59e0b" }}>🎉</span> 5 months FREE trial</span>
            <span className="flex items-center gap-2"><span style={{ color: "#05c46b" }}>✓</span> Instant activation</span>
            <span className="flex items-center gap-2"><span style={{ color: "#05c46b" }}>✓</span> Real-time analytics</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setCurrentPage("pricing")}
              className="btn-ripple px-8 py-4 rounded-2xl font-bold text-white transition-all"
              style={{
                background: "linear-gradient(135deg, #f59e0b, #fb923c)",
                boxShadow: "0 6px 24px rgba(245,158,11,0.40)",
                fontFamily: "Sora, sans-serif",
              }}
            >
              🚀 List Your Station Free →
            </button>
            <button
              onClick={() => setCurrentPage("about")}
              className="btn-ripple px-8 py-4 rounded-2xl font-bold text-white transition-all"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                fontFamily: "Sora, sans-serif",
              }}
            >
              📖 Learn More
            </button>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────── */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2
            className="text-4xl font-black text-gray-900 dark:text-white mb-4"
            style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.02em" }}
          >
            Ready to Go Electric? ⚡
          </h2>
          <p className="text-gray-500 text-lg mb-8" style={{ fontFamily: "DM Sans, sans-serif" }}>
            Join 10,000+ EV drivers who charge smarter every day with PlugInPoint.
          </p>
          <button
            onClick={() => setCurrentPage("map")}
            className="btn-ripple px-10 py-5 rounded-2xl font-black text-xl text-white transition-all"
            style={{
              background: "linear-gradient(135deg, #1d6af5, #05c46b)",
              boxShadow: "0 8px 32px rgba(29,106,245,0.30)",
              fontFamily: "Sora, sans-serif",
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 48px rgba(29,106,245,0.50)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 32px rgba(29,106,245,0.30)"; (e.currentTarget as HTMLElement).style.transform = ""; }}
          >
            ⚡ Find Charging Stations Now
          </button>
        </div>
      </section>

    </div>
  );
}
