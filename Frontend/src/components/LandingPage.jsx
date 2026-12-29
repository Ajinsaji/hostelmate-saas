import { ArrowRight, CheckCircle2, Home, BedDouble, Wallet, Users, ShieldCheck, Building2, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRef } from "react";

function LandingPage() {
  const navigate = useNavigate();
  const clickTimestampsRef = useRef([]);

  const handleSecretAdminAccess = () => {
    const now = Date.now();
    clickTimestampsRef.current = [
      ...clickTimestampsRef.current.filter((timestamp) => now - timestamp < 2000),
      now,
    ];

    if (clickTimestampsRef.current.length >= 6) {
      clickTimestampsRef.current = [];
      setTimeout(() => {
        window.history.pushState({}, "", "/admin/login");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, 50);
    }
  };

  const handleEnterDashboard = () => {
    const adminToken = localStorage.getItem("adminToken");
    const ownerToken = localStorage.getItem("ownerToken");

    if (adminToken) {
      navigate("/admin");
      return;
    }

    if (ownerToken) {
      const user = (() => {
        try {
          return JSON.parse(
            localStorage.getItem("ownerUser") ||
              localStorage.getItem("user") ||
              "null"
          );
        } catch {
          return null;
        }
      })();
      const role = (user?.role || "").toLowerCase();
      if (role === "warden") {
        navigate("/warden/dashboard");
        return;
      }
      if (role === "cook") {
        navigate("/cook/dashboard");
        return;
      }
      if (role === "accountant") {
        navigate("/accountant/dashboard");
        return;
      }
      navigate("/owner/dashboard");
      return;
    }

    navigate("/login");
  };

  const features = [
    {
      icon: BedDouble,
      title: "Rooms & Bed Tracking",
      description: "Visual floor plans, real-time vacancy counts, bed transfers, and instant allocation.",
    },
    {
      icon: Wallet,
      title: "Rent, Dues & Expenses",
      description: "Automated monthly rent invoices, payment receipts, pending dues tracking, and expense ledgers.",
    },
    {
      icon: Users,
      title: "Resident Onboarding",
      description: "QR-based self-registration, document verification, and one-click admission approvals.",
    },
    {
      icon: ShieldCheck,
      title: "Role-Based Portals",
      description: "Dedicated workspaces for Owners, Wardens, Cooks, and Accountants with strict access control.",
    },
    {
      icon: Building2,
      title: "Multi-Hostel Portfolio",
      description: "Switch between properties seamlessly or manage multiple branches from one account.",
    },
    {
      icon: Sparkles,
      title: "Operational Insights",
      description: "Occupancy trends, collection health, kitchen attendance, and actionable daily alerts.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B1220] text-white flex flex-col relative overflow-x-hidden font-sans">
      {/* Subtle ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#22C55E]/[0.08] blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full bg-[#16A34A]/[0.06] blur-[130px]" />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#202B45] bg-[#0B1220]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#16A34A] flex items-center justify-center shadow-[0_4px_14px_rgba(34,197,94,0.3)]">
              <Home size={18} className="text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Hostel<span className="text-[#22C55E]">Mate</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-widest text-[#94A3B8] border border-[#202B45] rounded-full px-2 py-0.5 bg-[#131C2E]">
                Enterprise OS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate("/request-status")}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:text-white hover:bg-[#131C2E] transition-colors cursor-pointer"
            >
              Track Application
            </button>
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="hidden xs:inline-flex px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#131C2E] border border-[#202B45] hover:border-[#22C55E]/50 transition-colors cursor-pointer"
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-[#0B1220] bg-[#22C55E] hover:bg-[#4ADE80] transition-colors shadow-[0_4px_14px_rgba(34,197,94,0.25)] cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 sm:pt-20 sm:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#131C2E] border border-[#202B45] text-xs font-semibold text-[#4ADE80] mb-6">
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
              <span>Multi-Tenant Hostel & PG Operations Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12] mb-5">
              Run your hostel operations{" "}
              <span className="text-[#22C55E]">with complete clarity</span>
            </h1>

            <p className="text-base sm:text-lg text-[#94A3B8] leading-relaxed mb-8 max-w-2xl mx-auto">
              Manage rooms, bed allocations, resident onboarding, rent collection, expenses, and staff workflows from one unified platform built for mobile and desktop.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={handleEnterDashboard}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#22C55E] to-[#16A34A] hover:from-[#4ADE80] hover:to-[#22C55E] text-[#0B1220] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(34,197,94,0.28)] transition-all cursor-pointer"
              >
                <span>Enter Dashboard</span>
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                onClick={() => navigate("/register")}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#131C2E] hover:bg-[#1A2438] border border-[#202B45] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Register Your Hostel</span>
              </button>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="rounded-2xl border border-[#202B45] bg-[#131C2E]/85 backdrop-blur-md p-6 sm:p-10 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#202B45]">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Everything you need to manage your property
                </h2>
                <p className="text-sm text-[#94A3B8] mt-1.5">
                  Stay on top of occupancy, collections, resident requests, and team coordination.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#22C55E]">
                <CheckCircle2 size={16} />
                <span>Ready for Desktop, Tablet & Mobile</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-[#202B45] bg-[#0F172A]/80 p-5 hover:border-[#22C55E]/40 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/25 flex items-center justify-center text-[#22C55E] mb-4">
                      <Icon size={20} />
                    </div>
                    <h3 className="text-base font-bold text-white mb-1.5">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[#94A3B8] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#202B45] bg-[#0B1220]/90 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <div>
            <span
              onClick={handleSecretAdminAccess}
              className="cursor-default select-none text-white font-semibold"
            >
              BetaMind
            </span>{" "}
            TechSolutions. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/request-status")}
              className="hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0 text-inherit"
            >
              Application Status
            </button>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0 text-inherit"
            >
              Staff & Owner Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
