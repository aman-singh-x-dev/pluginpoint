import { SignOutButton } from "../SignOutButton";
import { Logo } from "./Logo";
import { useState, useEffect } from "react";
import {
  BoltIcon,
  MapIcon,
  ChartIcon,
  WalletIcon,
  InfoIcon,
  UserIcon,
  SunIcon,
  MoonIcon,
  MenuIcon,
  CloseIcon,
} from "./Icons";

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
    { id: "home",      label: "Home",          Icon: BoltIcon },
    { id: "map",       label: "Find Stations", Icon: MapIcon },
    { id: "dashboard", label: "Dashboard",     Icon: ChartIcon },
    { id: "pricing",   label: "Pricing",       Icon: WalletIcon },
    { id: "about",     label: "About",         Icon: InfoIcon },
  ];

  const roleConfig: Record<string, { label: string; badgeClass: string; dotClass: string }> = {
    user:  { label: "EV Driver",     badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", dotClass: "bg-emerald-400" },
    owner: { label: "Station Owner", badgeClass: "bg-sky-500/10 text-sky-400 border-sky-500/20",             dotClass: "bg-sky-400" },
    admin: { label: "Admin",         badgeClass: "bg-rose-500/10 text-rose-400 border-rose-500/20",          dotClass: "bg-rose-400" },
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 border-b backdrop-blur-xl ${
        scrolled
          ? "bg-slate-950/92 border-white/10 shadow-sm"
          : "bg-slate-950/80 border-white/5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <button
            onClick={() => setCurrentPage("home")}
            className="flex items-center gap-2.5 group"
          >
            <Logo size="md" />
            <div className="hidden sm:block text-left">
              <div className="text-white font-bold text-base leading-none tracking-tight">
                PlugInPoint
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="live-dot" style={{ width: 6, height: 6 }} />
                <span className="text-slate-400 text-[11px]">EV Charging</span>
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ id, label, Icon }) => {
              const active = currentPage === id;
              return (
                <button
                  key={id}
                  onClick={() => setCurrentPage(id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-600 text-white"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {userRole && roleConfig[userRole] && (
              <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${roleConfig[userRole].badgeClass}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${roleConfig[userRole].dotClass}`} />
                <span>{roleConfig[userRole].label}</span>
              </div>
            )}

            <button
              onClick={() => setCurrentPage("profile")}
              aria-label="Profile"
              title="Profile"
              className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
                currentPage === "profile"
                  ? "bg-emerald-600 border-emerald-500 text-white"
                  : "bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
              }`}
            >
              <UserIcon className="w-4 h-4" />
            </button>

            <button
              onClick={toggleDark}
              aria-label="Toggle theme"
              title="Toggle theme"
              className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              {isDark ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            </button>

            <SignOutButton />

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 transition-colors"
            >
              {mobileOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="md:hidden pb-4 pt-3 border-t border-white/10 animate-slide-up">
            <div className="grid grid-cols-3 gap-2">
              {navItems.map(({ id, label, Icon }) => {
                const active = currentPage === id;
                return (
                  <button
                    key={id}
                    onClick={() => { setCurrentPage(id); setMobileOpen(false); }}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium border transition-colors ${
                      active
                        ? "bg-emerald-600 border-emerald-500 text-white"
                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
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
