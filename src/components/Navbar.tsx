import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import {
  Store,
  Users,
  PlusCircle,
  ShieldCheck,
  Building2,
  ChevronDown,
  Sparkles,
  Gift,
  Bell,
  Zap,
  Globe,
  Crown,
  CheckCircle2,
  KeyRound,
  CreditCard,
  Smartphone,
  User,
  LogOut,
} from "lucide-react";

interface NavbarProps {
  onOpenQuickOrder: () => void;
  onOpenAddCustomer: () => void;
  onOpenRegisterModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenQuickOrder,
  onOpenAddCustomer,
  onOpenRegisterModal,
}) => {
  const {
    viewMode,
    setViewMode,
    tenants,
    currentTenant,
    setCurrentTenantId,
    currentBranchId,
    setCurrentBranchId,
    currentStaff,
    authenticatedSession,
    currentCustomer,
    openLoginModal,
    logout,
    customers,
    setShowLimitModal,
  } = useApp();

  const [showTenantDropdown, setShowTenantDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const customerCount = customers.length;
  const maxLimit = currentTenant.customerLimit;
  const isFree = currentTenant.plan === "FREE";
  const limitPercent = Math.min(100, Math.round((customerCount / maxLimit) * 100));

  // Determine active persona label & badge color
  const personaInfo = (() => {
    if (viewMode === "SUPER_ADMIN") {
      return {
        label: "Super Admin",
        roleName: "Platform Governance",
        bg: "bg-purple-900 text-white border-purple-800",
        icon: <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />,
      };
    }
    if (viewMode === "CASHIER_POS") {
      return {
        label: currentStaff.name || "Cashier",
        roleName: "Counter POS Station",
        bg: "bg-blue-600 text-white border-blue-500",
        icon: <CreditCard className="w-3.5 h-3.5 text-blue-200" />,
      };
    }
    if (viewMode === "CUSTOMER_PORTAL") {
      return {
        label: currentCustomer?.name || "Diner",
        roleName: "Loyalty Passbook",
        bg: "bg-emerald-600 text-white border-emerald-500",
        icon: <Smartphone className="w-3.5 h-3.5 text-emerald-200" />,
      };
    }
    if (viewMode === "DASHBOARD") {
      return {
        label: currentTenant.ownerName || "Store Owner",
        roleName: `${currentTenant.name} OS`,
        bg: "bg-[#1A1A1A] text-white border-gray-800",
        icon: <Store className="w-3.5 h-3.5 text-amber-400" />,
      };
    }
    return {
      label: "Guest / Visitor",
      roleName: "Public Portal",
      bg: "bg-gray-100 text-gray-800 border-gray-200",
      icon: <Globe className="w-3.5 h-3.5 text-gray-500" />,
    };
  })();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-3">
          {/* Left: Brand & Tenant Switcher */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setViewMode(viewMode === "LANDING" ? "DASHBOARD" : "LANDING")}
              className="flex items-center gap-2 text-left group cursor-pointer"
              title="Click to toggle SaaS Landing Page"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 bg-white rounded-xs rotate-45"></div>
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-[#1A1A1A] tracking-tight text-base sm:text-lg">LoyalBite</span>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.2 rounded-full bg-blue-50 text-[#2563EB] border border-blue-100">
                    SaaS OS
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-medium -mt-0.5">Retention Operating System</p>
              </div>
            </button>

            {/* Tenant Selector (for Restaurant Management OS) */}
            {viewMode === "DASHBOARD" && (
              <div className="relative">
                <button
                  id="tenant-switcher-btn"
                  onClick={() => setShowTenantDropdown(!showTenantDropdown)}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm font-bold text-[#1A1A1A] hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                  <span className="max-w-[110px] sm:max-w-[180px] truncate font-bold">
                    {currentTenant.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                </button>

                {showTenantDropdown && (
                  <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-3.5 py-1.5 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">
                      Switch Business Tenant
                    </div>
                    {tenants.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setCurrentTenantId(t.id);
                          setCurrentBranchId("ALL");
                          setShowTenantDropdown(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer ${
                          t.id === currentTenant.id ? "bg-blue-50/70 text-blue-900 font-bold" : "text-gray-700"
                        }`}
                      >
                        <div>
                          <div className="font-bold text-[#1A1A1A]">{t.name}</div>
                          <div className="text-[11px] text-gray-400 flex items-center gap-1.5 font-medium">
                            <span>{t.businessType}</span>
                            <span>•</span>
                            <span className="capitalize">{t.plan.toLowerCase()} Plan</span>
                          </div>
                        </div>
                        {t.id === currentTenant.id && (
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                        )}
                      </button>
                    ))}
                    <div className="border-t border-gray-100 my-1 pt-1">
                      <button
                        onClick={() => {
                          setShowTenantDropdown(false);
                          onOpenRegisterModal();
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-[#2563EB] hover:bg-blue-50 font-bold flex items-center gap-2 cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4 text-[#2563EB]" />
                        + Register New Restaurant
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Center/Right: Portal Navigation Modes & Login Hub */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* View Switchers: 5 Interactive Portals */}
            <div className="hidden xl:flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-full border border-gray-200 text-xs font-bold">
              <button
                onClick={() => setViewMode("LANDING")}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                  viewMode === "LANDING" ? "bg-white text-[#1A1A1A] shadow-xs font-black" : "text-gray-500 hover:text-[#1A1A1A]"
                }`}
              >
                Landing
              </button>
              <button
                onClick={() => setViewMode("DASHBOARD")}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                  viewMode === "DASHBOARD" ? "bg-white text-[#1A1A1A] shadow-xs font-black" : "text-gray-500 hover:text-[#1A1A1A]"
                }`}
              >
                Store OS
              </button>
              <button
                onClick={() => setViewMode("CASHIER_POS")}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === "CASHIER_POS" ? "bg-[#2563EB] text-white shadow-xs font-black" : "text-gray-500 hover:text-[#1A1A1A]"
                }`}
              >
                <CreditCard className="w-3 h-3" />
                <span>Cashier POS</span>
              </button>
              <button
                onClick={() => setViewMode("CUSTOMER_PORTAL")}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === "CUSTOMER_PORTAL" ? "bg-emerald-600 text-white shadow-xs font-black" : "text-gray-500 hover:text-[#1A1A1A]"
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>Diner Passbook</span>
              </button>
              <button
                onClick={() => setViewMode("SUPER_ADMIN")}
                className={`px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === "SUPER_ADMIN" ? "bg-purple-900 text-white shadow-xs font-black" : "text-gray-500 hover:text-[#1A1A1A]"
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                <span>Admin</span>
              </button>
            </div>

            {/* Quick Order POS Trigger (Inside Dashboard) */}
            {viewMode === "DASHBOARD" && (
              <button
                id="quick-order-nav-btn"
                onClick={onOpenQuickOrder}
                className="hidden sm:flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all active:scale-95 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-white" />
                <span>+ Purchase</span>
              </button>
            )}

            {/* Universal Sign In / Persona Switcher Button (The Login Hub Trigger) */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className={`flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-2xl border text-xs font-bold transition-all shadow-xs cursor-pointer ${personaInfo.bg}`}
              >
                {personaInfo.icon}
                <div className="text-left hidden md:block">
                  <div className="font-extrabold text-[11px] leading-tight truncate max-w-[120px]">{personaInfo.label}</div>
                  <div className="text-[9px] opacity-80 leading-none truncate max-w-[120px]">{personaInfo.roleName}</div>
                </div>
                <ChevronDown className="w-3 h-3 opacity-70 shrink-0" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-3xl shadow-2xl border border-gray-100 p-2.5 z-50 animate-in fade-in slide-in-from-top-2 text-[#1A1A1A]">
                  <div className="p-3 bg-[#F8FAFC] rounded-2xl border border-gray-200 mb-2">
                    <div className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">
                      Current Active Identity
                    </div>
                    <div className="font-black text-sm text-[#1A1A1A] mt-0.5">{personaInfo.label}</div>
                    <div className="text-xs text-gray-500 font-medium">{personaInfo.roleName}</div>
                  </div>

                  <div className="px-2 py-1 text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">
                    Switch Individual Login Panel:
                  </div>

                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        openLoginModal("OWNER");
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold hover:bg-gray-100 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Store className="w-4 h-4 text-[#2563EB]" />
                        <span>Store Owner Login</span>
                      </div>
                      <span className="text-[10px] text-gray-400">Dashboard</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        openLoginModal("CASHIER");
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold hover:bg-gray-100 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#2563EB]" />
                        <span>Cashier Fast PIN Pad</span>
                      </div>
                      <span className="text-[10px] text-blue-600 font-bold">POS Mode</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        openLoginModal("CUSTOMER");
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold hover:bg-gray-100 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-emerald-600" />
                        <span>Diner Mobile Passbook</span>
                      </div>
                      <span className="text-[10px] text-emerald-700 font-bold">Stamps & QR</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        openLoginModal("SUPER_ADMIN");
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold hover:bg-gray-100 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-purple-800" />
                        <span>Super Admin Governance</span>
                      </div>
                      <span className="text-[10px] text-purple-800 font-bold">Admin</span>
                    </button>
                  </div>

                  <div className="border-t border-gray-100 my-1 pt-1">
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>Log Out of Session</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Direct 1-Click Login Modal Button */}
            <button
              onClick={() => openLoginModal("OWNER")}
              className="px-3 py-1.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-xs font-extrabold text-[#1A1A1A] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Open Universal Login Panel"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="hidden sm:inline">Login Hub</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

