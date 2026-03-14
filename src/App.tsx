import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { Toaster } from "sonner";
import { useState } from "react";
import { HomePage } from "./components/HomePage";
import { MapPage } from "./components/MapPage";
import { BookingPage } from "./components/BookingPage";
import { UserDashboard } from "./components/UserDashboard";
import { OwnerDashboard } from "./components/OwnerDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { ProfilePage } from "./components/ProfilePage";
import { Navigation } from "./components/Navigation";
import { ThemeProvider } from "./components/ThemeProvider";
import { PricingPage } from "./components/PricingPage";
import { AboutPage } from "./components/AboutPage";
import { TermsPage } from "./components/TermsPage";
import { PrivacyPage } from "./components/PrivacyPage";
import { Footer } from "./components/Footer";
import { LoadingSpinner } from "./components/LoadingSpinner";
import { Logo } from "./components/Logo";

export default function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#0d1b33",
              border: "1px solid rgba(29,106,245,0.25)",
              borderRadius: "14px",
              fontSize: "14px",
              fontWeight: "600",
              color: "white",
              fontFamily: "DM Sans, sans-serif",
            },
          }}
        />
        <Content />
      </div>
    </ThemeProvider>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userProfile = useQuery(api.users.getUserProfile);
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [pageVisible, setPageVisible] = useState(true);

  const navigateTo = (page: string) => {
    setPageVisible(false);
    setTimeout(() => {
      setCurrentPage(page);
      setPageVisible(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 150);
  };

  if (loggedInUser === undefined) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen gap-4 signin-bg">
        <Logo size="lg" className="animate-bounce-subtle" />
        <LoadingSpinner size="lg" />
        <p className="text-white/40 text-sm font-medium" style={{ fontFamily: "DM Sans, sans-serif" }}>
          Loading PlugInPoint...
        </p>
      </div>
    );
  }

  const noShellPages = ["booking"];

  return (
    <>
      <Authenticated>
        {!noShellPages.includes(currentPage) && (
          <Navigation
            currentPage={currentPage}
            setCurrentPage={navigateTo}
            userRole={userProfile?.role}
          />
        )}
        <main
          className="flex-1 transition-opacity duration-150"
          style={{ opacity: pageVisible ? 1 : 0 }}
        >
          {currentPage === "home"      && <HomePage setCurrentPage={navigateTo} />}
          {currentPage === "map"       && <MapPage setCurrentPage={navigateTo} setSelectedStationId={setSelectedStationId} />}
          {currentPage === "booking"   && selectedStationId && <BookingPage stationId={selectedStationId} setCurrentPage={navigateTo} />}
          {currentPage === "dashboard" && userProfile?.role === "user"  && <UserDashboard setCurrentPage={navigateTo} />}
          {currentPage === "dashboard" && userProfile?.role === "owner" && <OwnerDashboard />}
          {currentPage === "dashboard" && userProfile?.role === "admin" && <AdminDashboard />}
          {currentPage === "profile"   && <ProfilePage />}
          {currentPage === "pricing"   && <PricingPage setCurrentPage={navigateTo} />}
          {currentPage === "about"     && <AboutPage setCurrentPage={navigateTo} />}
          {currentPage === "terms"     && <TermsPage setCurrentPage={navigateTo} />}
          {currentPage === "privacy"   && <PrivacyPage setCurrentPage={navigateTo} />}
        </main>
        {!noShellPages.includes(currentPage) && (
          <Footer setCurrentPage={navigateTo} />
        )}
      </Authenticated>

      <Unauthenticated>
        <div className="min-h-screen signin-bg flex flex-col relative overflow-hidden">

          {/* Floating particles */}
          <div className="particles-container">
            {["⚡","🔋","🚗","⚡","🌱","⚡","🔌","🚙","⚡","🌿","⚡","🔋"].map((p, i) => (
              <div
                key={i}
                className="particle"
                style={{
                  left: `${(i / 12) * 100}%`,
                  fontSize: `${0.9 + (i % 3) * 0.45}rem`,
                  animationDuration: `${12 + (i % 5) * 3}s`,
                  animationDelay: `${i * 0.8}s`,
                  color: i % 3 === 0 ? "#1d6af5" : i % 3 === 1 ? "#05c46b" : "#f59e0b",
                }}
              >
                {p}
              </div>
            ))}
          </div>

          {/* Radial glow accents */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-green-600/08 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <header className="relative z-10 px-6 pt-6 pb-2 flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <Logo size="md" />
              <div>
                <span className="text-xl font-black text-white" style={{ fontFamily: "Sora, sans-serif" }}>
                  PlugInPoint
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="live-dot" />
                  <span className="text-white/40 text-xs" style={{ fontFamily: "DM Sans, sans-serif" }}>
                    Live across India
                  </span>
                </div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="upi-badge">🇮🇳 Made in India</span>
              <span className="upi-badge">🔒 Razorpay Secured</span>
            </div>
          </header>

          {/* Main */}
          <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-md">

              {/* Hero text */}
              <div className="text-center mb-8 animate-slide-up">
                <div className="flex justify-center mb-5">
                  <Logo size="lg" className="animate-bounce-subtle" />
                </div>
                <h1
                  className="text-4xl sm:text-5xl font-black text-white mb-3 leading-tight"
                  style={{ fontFamily: "Sora, sans-serif", letterSpacing: "-0.03em" }}
                >
                  India's Smartest<br />
                  <span className="gradient-text">EV Charging</span>
                </h1>
                <p className="text-white/50 text-base leading-relaxed" style={{ fontFamily: "DM Sans, sans-serif" }}>
                  Find, book & pay for EV charging stations anywhere in India.
                  Real-time slots. UPI payments. Instant confirmation.
                </p>
              </div>

              {/* Sign in card */}
              <div
                className="rounded-3xl p-7 animate-scale-in card-glow"
                style={{
                  background: "rgba(13,27,51,0.80)",
                  backdropFilter: "blur(28px)",
                  WebkitBackdropFilter: "blur(28px)",
                  border: "1px solid rgba(29,106,245,0.20)",
                }}
              >
                <SignInForm />
              </div>

              {/* Social proof */}
              <div className="mt-6 flex items-center justify-center gap-6 text-center">
                {[
                  { val: "10,000+", label: "EV Drivers" },
                  { val: "500+",    label: "Stations" },
                  { val: "15+",     label: "Cities" },
                ].map((s) => (
                  <div key={s.label}>
                    <div
                      className="text-base font-black gradient-text"
                      style={{ fontFamily: "Sora, sans-serif" }}
                    >
                      {s.val}
                    </div>
                    <div className="text-white/35 text-xs" style={{ fontFamily: "DM Sans, sans-serif" }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Legal */}
              <p className="text-center text-white/25 text-xs mt-5" style={{ fontFamily: "DM Sans, sans-serif" }}>
                By continuing you agree to our{" "}
                <span className="text-blue-400/70 cursor-pointer hover:text-blue-400 transition-colors">
                  Terms
                </span>{" "}
                &{" "}
                <span className="text-blue-400/70 cursor-pointer hover:text-blue-400 transition-colors">
                  Privacy Policy
                </span>
              </p>
            </div>
          </main>
        </div>
      </Unauthenticated>
    </>
  );
}
