import { Logo } from "./Logo";
import { MailIcon } from "./Icons";

interface FooterProps { setCurrentPage: (page: string) => void; }

export function Footer({ setCurrentPage }: FooterProps) {
  const year = new Date().getFullYear();

  const links = {
    Platform: [
      { label: "Find Stations", page: "map" },
      { label: "Pricing",       page: "pricing" },
      { label: "About Us",      page: "about" },
      { label: "Dashboard",     page: "dashboard" },
      { label: "My Profile",    page: "profile" },
    ],
    "Legal & Support": [
      { label: "Terms of Service", page: "terms" },
      { label: "Privacy Policy",   page: "privacy" },
    ],
  };

  return (
    <footer className="bg-slate-950 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          <div className="sm:col-span-2">
            <button
              onClick={() => setCurrentPage("home")}
              className="flex items-center gap-3 mb-4 text-left"
            >
              <Logo size="md" />
              <div>
                <span className="text-lg font-bold text-white tracking-tight">PlugInPoint</span>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-400">
                  <span className="live-dot" style={{ width: 6, height: 6 }} />
                  <span>EV Charging Infrastructure</span>
                </div>
              </div>
            </button>

            <p className="text-sm leading-relaxed mb-5 max-w-sm text-slate-400">
              Real-time EV charging discovery, slot reservations, and Razorpay UPI checkout — built in Nagpur, India.
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.instagram.com/pluginpoint.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                <span>@pluginpoint.in</span>
              </a>
              <a
                href="mailto:support@pluginpoint.in"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <MailIcon className="w-3.5 h-3.5" />
                <span>support@pluginpoint.in</span>
              </a>
            </div>
          </div>

          {Object.entries(links).map(([heading, items]) => (
            <div key={heading}>
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-4 text-slate-500">
                {heading}
              </h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item.page}>
                    <button
                      onClick={() => setCurrentPage(item.page)}
                      className="text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© {year} Aman Singh / PlugInPoint. All rights reserved.</p>
          <span>Nagpur, Maharashtra, India</span>
        </div>
      </div>
    </footer>
  );
}
