import { CheckIcon, CloseIcon } from "./Icons";

interface PricingPageProps { setCurrentPage: (page: string) => void; }

const plans = [
  {
    name: "Free",
    price: 0,
    period: "forever",
    badge: null,
    trial: null,
    features: ["List 1 charging station", "Basic booking management", "Standard map listing", "Community support", "Basic analytics"],
    missing: ["Priority listing", "Multiple stations", "Advanced analytics", "Dedicated support"],
    cta: "Get Started Free",
    featured: false,
  },
  {
    name: "Basic",
    price: 200,
    period: "month",
    badge: "Most Popular",
    trial: "First 5 months free for new owners",
    features: ["5 months completely free", "List up to 3 stations", "Full booking management", "Priority map listing", "Real-time slot management", "Revenue analytics dashboard", "Email support", "Featured listing badge"],
    missing: ["Unlimited stations", "Dedicated manager"],
    cta: "Start 5-Month Free Trial",
    featured: true,
  },
  {
    name: "Pro",
    price: 500,
    period: "month",
    badge: "Scale",
    trial: null,
    features: ["Unlimited stations", "Full booking management", "Top-priority listing", "Real-time slot management", "Advanced revenue analytics", "Dedicated account manager", "Custom listing branding", "API access", "Priority support"],
    missing: [],
    cta: "Choose Pro",
    featured: false,
  },
];

const faqs = [
  { q: "Is there really a free trial for owners?", a: "Yes. New station owners on the Basic plan get their first 5 months free with no credit card required. After 5 months, it is ₹200/month." },
  { q: "How do station payouts work?", a: "Payments from completed bookings are settled to your registered bank account within 3–5 business days, minus the 1.5% platform fee." },
  { q: "Can I upgrade or downgrade anytime?", a: "Yes. Upgrades apply immediately, and downgrades take effect at the end of your current billing cycle." },
  { q: "What happens if I cancel?", a: "Your listing remains active until the end of the paid period and then reverts to the Free plan." },
  { q: "Which payment methods are supported for drivers?", a: "Drivers can pay via UPI (PhonePe, Google Pay, Paytm), debit/credit cards, or netbanking through Razorpay Checkout." },
];

export function PricingPage({ setCurrentPage }: PricingPageProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="hero-bg py-16 sm:py-20 border-b border-white/10">
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3">
            Station Operator Pricing
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
            Simple, transparent plans for station owners
          </h1>
          <p className="text-base sm:text-lg text-slate-400 mb-6 max-w-xl mx-auto">
            List your chargers on the live map, manage slot availability, and collect Razorpay payouts with a flat 1.5% transaction fee.
          </p>
          <div className="flex flex-wrap justify-center gap-5 text-xs text-slate-300">
            {["No setup charges", "5 months free on Basic", "Cancel anytime"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5">
                <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl p-6 border bg-slate-900 ${
                  plan.featured ? "border-emerald-500/60 shadow-lg" : "border-white/10"
                }`}
              >
                {plan.badge && (
                  <span
                    className={`self-start mb-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      plan.featured
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-white/5 text-slate-300 border border-white/10"
                    }`}
                  >
                    {plan.badge}
                  </span>
                )}

                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>

                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold text-white number-badge">
                    {plan.price === 0 ? "Free" : `₹${plan.price}`}
                  </span>
                  {plan.price > 0 && <span className="text-sm text-slate-400">/{plan.period}</span>}
                </div>

                {plan.trial ? (
                  <p className="text-xs font-medium text-emerald-400 mb-5">{plan.trial}</p>
                ) : (
                  <p className="text-xs text-slate-500 mb-5">
                    {plan.price > 0 ? "Billed monthly" : "No card required"}
                  </p>
                )}

                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-300">
                      <CheckIcon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                  {plan.missing.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-600 line-through">
                      <CloseIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setCurrentPage("profile")}
                  className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-colors ${
                    plan.featured
                      ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                      : "bg-white/10 hover:bg-white/15 text-white border border-white/10"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 border-t border-white/10">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div key={faq.q} className="p-5 rounded-2xl bg-slate-900 border border-white/10">
                <h4 className="font-semibold text-white text-sm mb-1.5">{faq.q}</h4>
                <p className="text-sm leading-relaxed text-slate-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
