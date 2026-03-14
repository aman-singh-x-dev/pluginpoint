import { SignOutButton } from "../SignOutButton";
import { Logo } from "./Logo";
import { useState, useEffect } from "react";

interface NavigationProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  userRole?: string;
}

export function Navigation({ currentPage, setCurrentPage, userRole }: NavigationProps) {
  const [isDark, setIsDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const dark = saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const navItems = [
    { id: "home",      label: "Home",          icon: "⚡" },
    { id: "map",       label: "Find Stations", icon: "🗺️" },
    { id: "dashboard", label: "Dashboard",     icon: "📊" },
    { id: "pricing",   label: "Pricing",       icon: "💰" },
    { id: "about",     label: "About",         icon: "ℹ️" },
  ];

  const roleConfig: Record<string, { label: string; bg: string; dot: string }> = {
    user:  { label: "EV Driver",      bg: "rgba(5,196,107,0.12)",  dot: "#05c46b" },
    owner: { label: "Station Owner",  bg: "rgba(29,106,245,0.12)", dot: "#1d6af5" },
    admin: { label: "Administrator",  bg: "rgba(239,68,68,0.12)",  dot: "#ef4444" },
  };

  return (
    <header
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? "rgba(4,8,16,0.88)"
          : "rgba(4,8,16,0.70)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderBottom: scrolled
          ? "1px solid rgba(29,106,245,0.18)"
          : "1px solid rgba(255,255,255,0.06)",
        boxShadow: scrolled ? "0 4px 32px rgba(0,0,0,0.40)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <button
            onClick={() => setCurrentPage("home")}
            className="flex items-center gap-2.5 group"
            style={{ transition: "opacity 0.2s" }}
          >
            <Logo size="md" className="group-hover:scale-105 transition-transform duration-200" />
            <div className="hidden sm:block">
              <div
                className="text-white font-black text-base leading-none"
                style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.02em" }}
              >
                PlugInPoint
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="live-dot" style={{ width: 6, height: 6 }} />
                <span className="text-white/35 text-xs" style={{ fontFamily: "DM Sans, sans-serif" }}>
                  Live
                </span>
              </div>
            </div>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className="relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={{
                    fontFamily: "DM Sans, sans-serif",
                    color: active ? "white" : "rgba(255,255,255,0.55)",
                    background: active
                      ? "linear-gradient(135deg, #1d6af5, #05c46b)"
                      : "transparent",
                    boxShadow: active ? "0 4px 14px rgba(29,106,245,0.30)" : "none",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.85)";
                      (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.55)";
                      (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                    }
                  }}
                >
                  <span className="mr-1.5">{item.icon}</span>
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Role badge */}
            {userRole && roleConfig[userRole] && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{
                  background: roleConfig[userRole].bg,
                  border: `1px solid ${roleConfig[userRole].dot}30`,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full pulse-dot"
                  style={{ background: roleConfig[userRole].dot }}
                />
                <span
                  className="text-xs font-semibold"
                  style={{
                    color: roleConfig[userRole].dot,
                    fontFamily: "DM Sans, sans-serif",
                  }}
                >
                  {roleConfig[userRole].label}
                </span>
              </div>
            )}

            {/* Profile */}
            <button
              onClick={() => setCurrentPage("profile")}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-base transition-all"
              style={{
                background: currentPage === "profile"
                  ? "linear-gradient(135deg, #1d6af5, #05c46b)"
                  : "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.09)",
                color: "white",
              }}
              title="Profile"
            >
              👤
            </button>

            {/* Dark mode */}
            <button
              onClick={toggleDark}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-base transition-all"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.09)",
                color: "white",
              }}
              title="Toggle theme"
            >
              {isDark ? "☀️" : "🌙"}
            </button>

            <SignOutButton />

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold transition-all"
              style={{
                background: mobileOpen
                  ? "rgba(29,106,245,0.25)"
                  : "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav
            className="md:hidden pb-4 pt-3 animate-slide-up"
            style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
          >
            <div className="grid grid-cols-3 gap-2">
              {navItems.map((item) => {
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setCurrentPage(item.id); setMobileOpen(false); }}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl text-xs font-semibold transition-all"
                    style={{
                      fontFamily: "DM Sans, sans-serif",
                      background: active
                        ? "linear-gradient(135deg, #1d6af5, #05c46b)"
                        : "rgba(255,255,255,0.05)",
                      color: active ? "white" : "rgba(255,255,255,0.50)",
                      border: active ? "none" : "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <span className="text-xl">{item.icon}</span>
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
