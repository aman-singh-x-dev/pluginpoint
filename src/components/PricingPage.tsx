interface PricingPageProps { setCurrentPage: (page: string) => void; }

const darkCard = {
  background: "rgba(13,27,51,0.85)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(29,106,245,0.12)",
  borderRadius: 20,
};

const plans = [
  {
    name: "Free", price: 0, period: "forever",
    gradient: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.10)",
    badge: null,
    features: ["List 1 charging station","Basic booking management","Standard map listing","Community support","Basic analytics"],
    missing: ["Priority listing","Multiple stations","Advanced analytics","Dedicated support"],
    cta: "Get Started Free",
    ctaGradient: "rgba(255,255,255,0.10)",
  },
  {
    name: "Basic", price: 200, period: "month",
    gradient: "linear-gradient(135deg,#1d6af5,#05c46b)", borderColor: "rgba(29,106,245,0.35)",
    badge: "Most Popular", badgeGradient: "linear-gradient(135deg,#1d6af5,#05c46b)",
    trial: "🎉 FREE for first 5 months",
    features: ["5 months completely FREE","List up to 3 stations","Full booking management","Priority map listing ⭐","Real-time slot management","Revenue analytics dashboard","Email support","Featured badge on listings"],
    missing: ["Unlimited stations","Dedicated manager"],
    cta: "Start Free — 5 Months Free",
    ctaGradient: "linear-gradient(135deg,#1d6af5,#05c46b)",
  },
  {
    name: "Pro", price: 500, period: "month",
    gradient: "linear-gradient(135deg,#7c3aed,#1d6af5)", borderColor: "rgba(124,58,237,0.35)",
    badge: "Best Value", badgeGradient: "linear-gradient(135deg,#7c3aed,#1d6af5)",
    features: ["Unlimited stations","Full booking management","Top-priority listing 🏆","Real-time slot management","Advanced revenue analytics","Dedicated account manager","Custom branding on listings","API access","Priority 24/7 support"],
    missing: [],
    cta: "Go Pro",
    ctaGradient: "linear-gradient(135deg,#7c3aed,#1d6af5)",
  },
];

const faqs = [
  { q: "Is there really a free trial for owners?",     a: "Yes! New station owners on the Basic plan get their first 5 months completely free — no credit card needed. After 5 months, it's ₹200/month." },
  { q: "How do I get paid?",                           a: "Payments from bookings are transferred directly to your registered bank account within 3-5 business days after each completed booking." },
  { q: "Can I upgrade or downgrade anytime?",          a: "Yes! You can change your plan at any time. Upgrades are instant and downgrades apply at the end of your billing cycle." },
  { q: "What happens if I cancel?",                    a: "You can cancel anytime. Your listing remains active till the end of the paid period, then moves to the Free plan." },
  { q: "What payment methods are accepted?",           a: "EV drivers can pay with any UPI app (PhonePe, GPay, Paytm), credit/debit card, or net banking — all powered by Razorpay's secure checkout." },
];

export function PricingPage({ setCurrentPage }: PricingPageProps) {
  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg,#040810 0%,#060e1c 50%,#04100c 100%)" }}>

      {/* Hero */}
      <section className="relative hero-bg py-24 overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)", color: "rgba(255,255,255,0.70)", fontFamily: "DM Sans, sans-serif" }}>
            💰 Simple, Transparent Pricing
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4" style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.02em" }}>
            List Your Station,<br />
            <span style={{ background: "linear-gradient(135deg,#4d8ef9,#05c46b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Start Earning</span>
          </h1>
          <p className="text-lg mb-6" style={{ color: "rgba(255,255,255,0.55)", fontFamily: "DM Sans, sans-serif" }}>
            Join hundreds of station owners earning with PlugInPoint
          </p>
          <div className="flex flex-wrap justify-center gap-5 text-sm" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "DM Sans, sans-serif" }}>
            {[["✓","No setup fee","#05c46b"],["🎉","5 months FREE for owners","#f59e0b"],["✓","Cancel anytime","#05c46b"],["✓","Instant activation","#05c46b"]].map(([icon, text, color]) => (
              <span key={String(text)} className="flex items-center gap-2">
                <span style={{ color: String(color) }}>{icon}</span>{text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Earning calculator */}
      <section className="py-14" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-black text-white mb-2" style={{ fontFamily: "Sora, sans-serif" }}>💡 How Much Can You Earn?</h2>
          <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Based on average station usage on our platform</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { stations: "1 station",    monthly: "₹24,000", color: "#4d8ef9" },
              { stations: "3 stations",   monthly: "₹72,000", color: "#05c46b" },
              { stations: "5 stations",   monthly: "₹1,20,000", color: "#f59e0b" },
              { stations: "10+ stations", monthly: "₹2,40,000+", color: "#a78bfa" },
            ].map((item) => (
              <div key={item.stations} className="rounded-2xl p-4 text-center fade-up card-hover" style={{ ...darkCard }}>
                <div className="text-xs mb-1" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{item.stations}</div>
                <div className="text-xl font-black number-badge" style={{ color: item.color, fontFamily: "Sora, sans-serif" }}>{item.monthly}</div>
                <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.30)", fontFamily: "DM Sans, sans-serif" }}>/month</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing cards */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan, i) => (
              <div
                key={plan.name}
                className="relative flex flex-col rounded-2xl overflow-hidden animate-slide-up opacity-0 card-hover"
                style={{
                  animationDelay: `${i * 0.14}s`,
                  animationFillMode: "forwards",
                  background: "rgba(13,27,51,0.90)",
                  backdropFilter: "blur(20px)",
                  border: `1px solid ${plan.borderColor}`,
                  boxShadow: i === 1 ? "0 8px 40px rgba(29,106,245,0.20)" : "none",
                }}
              >
                {/* Top bar */}
                <div className="h-1" style={{ background: plan.gradient }} />

                {plan.badge && (
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold text-white" style={{ background: (plan as any).badgeGradient }}>
                    {plan.badge}
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  {(plan as any).trial && (
                    <div className="mb-4 px-3 py-2 rounded-xl text-center text-sm font-bold" style={{ background: "rgba(5,196,107,0.10)", border: "1px solid rgba(5,196,107,0.20)", color: "#05c46b" }}>
                      {(plan as any).trial}
                    </div>
                  )}
                  <div className="mb-6">
                    <h3 className="text-xl font-black text-white mb-3" style={{ fontFamily: "Sora, sans-serif" }}>{plan.name}</h3>
                    <div className="flex items-end gap-1">
                      <span className="text-4xl font-black text-white" style={{ fontFamily: "Sora, sans-serif" }}>
                        {plan.price === 0 ? "Free" : `₹${plan.price}`}
                      </span>
                      {plan.price > 0 && <span className="mb-1 text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>/{plan.period}</span>}
                    </div>
                    {(plan as any).trial
                      ? <p className="text-xs mt-1 font-semibold" style={{ color: "#05c46b" }}>Free for 5 months, then ₹200/month</p>
                      : plan.price > 0
                      ? <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>Billed monthly after trial</p>
                      : null
                    }
                  </div>
                  <ul className="space-y-2.5 mb-6 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm" style={{ color: "rgba(255,255,255,0.70)", fontFamily: "DM Sans, sans-serif" }}>
                        <span style={{ color: "#05c46b", marginTop: 2, flexShrink: 0 }}>✓</span>{f}
                      </li>
                    ))}
                    {plan.missing.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm line-through" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "DM Sans, sans-serif" }}>
                        <span style={{ marginTop: 2, flexShrink: 0 }}>✗</span>{f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setCurrentPage("profile")}
                    className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all btn-ripple"
                    style={{ background: plan.ctaGradient, fontFamily: "Sora, sans-serif", boxShadow: i === 1 ? "0 4px 18px rgba(29,106,245,0.30)" : "none" }}
                  >
                    {plan.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl font-black text-white text-center mb-10" style={{ fontFamily: "Sora, sans-serif" }}>
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl animate-slide-up opacity-0"
                style={{ ...darkCard, animationDelay: `${i * 0.08}s`, animationFillMode: "forwards" }}
              >
                <h4 className="font-bold text-white mb-2" style={{ fontFamily: "Sora, sans-serif" }}>❓ {faq.q}</h4>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.50)", fontFamily: "DM Sans, sans-serif" }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 relative hero-bg overflow-hidden">
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-white mb-4" style={{ fontFamily: "Sora, sans-serif" }}>Ready to Start Earning? ⚡</h2>
          <p className="mb-8 text-lg" style={{ color: "rgba(255,255,255,0.55)", fontFamily: "DM Sans, sans-serif" }}>Join our growing network of station owners across India</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => setCurrentPage("profile")}
              className="px-8 py-4 rounded-2xl font-bold text-white transition-all btn-ripple"
              style={{ background: "linear-gradient(135deg,#f59e0b,#fb923c)", boxShadow: "0 6px 24px rgba(245,158,11,0.35)", fontFamily: "Sora, sans-serif" }}>
              🚀 List Your Station Today
            </button>
            <button onClick={() => setCurrentPage("map")}
              className="px-8 py-4 rounded-2xl font-bold text-white transition-all"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", fontFamily: "Sora, sans-serif" }}>
              🗺️ Explore the Platform First
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
