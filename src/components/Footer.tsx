import { Logo } from "./Logo";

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
    <footer
      style={{
        background: "linear-gradient(180deg, #070d1a 0%, #040810 100%)",
        borderTop: "1px solid rgba(29,106,245,0.12)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="sm:col-span-2">
            <button
              onClick={() => setCurrentPage("home")}
              className="flex items-center gap-3 mb-4 opacity-90 hover:opacity-100 transition-opacity"
            >
              <Logo size="md" />
              <div>
                <span
                  className="text-xl font-black text-white"
                  style={{ fontFamily: "Sora, sans-serif" }}
                >
                  PlugInPoint
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="live-dot" style={{ width: 6, height: 6 }} />
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>
                    Live across India
                  </span>
                </div>
              </div>
            </button>

            <p
              className="text-sm leading-relaxed mb-5 max-w-sm"
              style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}
            >
              India's smartest EV charging network. Find verified stations, book your slot, pay securely — built for India's EV revolution. Started in Nagpur.
            </p>

            {/* Social + email */}
            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.instagram.com/pluginpoint.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "rgba(255,255,255,0.50)",
                  fontFamily: "DM Sans, sans-serif",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(225,48,108,0.12)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(225,48,108,0.30)";
                  (e.currentTarget as HTMLElement).style.color = "#f472b6";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)";
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.50)";
                }}
              >
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                @pluginpoint.in
              </a>
              <a
                href="mailto:support@pluginpoint.in"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "rgba(255,255,255,0.50)",
                  fontFamily: "DM Sans, sans-serif",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(5,196,107,0.10)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(5,196,107,0.25)";
                  (e.currentTarget as HTMLElement).style.color = "#05c46b";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)";
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.50)";
                }}
              >
                📧 support@pluginpoint.in
              </a>
            </div>
          </div>

          {/* Link groups */}
          {Object.entries(links).map(([heading, items]) => (
            <div key={heading}>
              <h4
                className="text-xs font-bold uppercase tracking-widest mb-5"
                style={{ color: "rgba(255,255,255,0.25)", fontFamily: "DM Sans, sans-serif", letterSpacing: "0.12em" }}
              >
                {heading}
              </h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.page}>
                    <button
                      onClick={() => setCurrentPage(item.page)}
                      className="text-sm transition-colors duration-150"
                      style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.85)"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.40)"; }}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.07)",
            color: "rgba(255,255,255,0.22)",
            fontFamily: "DM Sans, sans-serif",
          }}
        >
          <p>© {year} Aman Singh / PlugInPoint. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>🇮🇳 Made in Nagpur, India</span>
            <span>⚡ Built for EV India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
