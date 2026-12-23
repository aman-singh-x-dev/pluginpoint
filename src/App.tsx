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
import { CheckIcon, ShieldIcon } from "./components/Icons";

export default function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#0f172a",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              fontSize: "14px",
              fontWeight: "500",
              color: "#f8fafc",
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
    }, 120);
  };

  if (loggedInUser === undefined) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen gap-4 signin-bg">
        <Logo size="lg" />
        <LoadingSpinner size="lg" label="Loading PlugInPoint..." />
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
        <div className="min-h-screen signin-bg flex flex-col">
          <header className="px-6 py-5 flex justify-between items-center max-w-6xl w-full mx-auto">
            <div className="flex items-center gap-3">
              <Logo size="md" />
              <div>
                <span className="text-lg font-bold text-white tracking-tight">PlugInPoint</span>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="live-dot" />
                  <span>EV Charging Network</span>
                </div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 border border-white/10 bg-white/5 px-3 py-1.5 rounded-full">
              <ShieldIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>Razorpay UPI & Card Checkout</span>
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-4xl grid md:grid-cols-2 gap-10 items-center">
              <div className="text-left space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                  <span className="live-dot" />
                  Real-time slot availability
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight tracking-tight">
                  Reserve EV charging slots without waiting in line.
                </h1>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                  Find nearby stations by connector type, reserve exact time windows, and pay via UPI or card with automated refunds on cancellation.
                </p>
                <ul className="space-y-2.5 text-sm text-slate-300 pt-1">
                  {[
                    "Live station map with Type 2, CCS, and CHAdeMO filters",
                    "Instant booking confirmation and transparent hourly rates",
                    "Dedicated portals for Drivers and Station Owners",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckIcon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl p-6 sm:p-7 bg-slate-900/90 border border-white/10 shadow-2xl">
                <SignInForm />
              </div>
            </div>
          </main>
        </div>
      </Unauthenticated>
    </>
  );
}
