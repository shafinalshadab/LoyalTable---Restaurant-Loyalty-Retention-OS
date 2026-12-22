import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { LoginRole } from "../types";
import {
  Store,
  CreditCard,
  Smartphone,
  ShieldCheck,
  X,
  ArrowRight,
  Sparkles,
  Lock,
  Mail,
  Phone,
  KeyRound,
  Building2,
  CheckCircle2,
  Zap,
  Gift,
  Crown,
  Coffee,
  Check,
} from "lucide-react";

export const LoginModal: React.FC = () => {
  const {
    isLoginModalOpen,
    closeLoginModal,
    loginModalTab,
    tenants,
    currentTenant,
    staffList,
    allPlatformCustomers,
    loginAsOwner,
    loginAsCashier,
    loginAsCustomer,
    loginAsSuperAdmin,
    viewMode,
  } = useApp();

  const [activeTab, setActiveTab] = useState<LoginRole>("OWNER");

  // Owner form state
  const [ownerTenantId, setOwnerTenantId] = useState(currentTenant?.id || "tenant-coffee");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPin, setOwnerPin] = useState("");

  // Cashier form state
  const [cashierTenantId, setCashierTenantId] = useState(currentTenant?.id || "tenant-coffee");
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [cashierPin, setCashierPin] = useState("");

  // Customer form state
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerOtp, setCustomerOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  // Super Admin form state
  const [adminEmail, setAdminEmail] = useState("admin@loyalbite.io");
  const [adminPassword, setAdminPassword] = useState("9999");

  // Error feedback
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  useEffect(() => {
    if (loginModalTab) {
      setActiveTab(loginModalTab);
    }
  }, [loginModalTab]);

  useEffect(() => {
    if (ownerTenantId) {
      const t = tenants.find((item) => item.id === ownerTenantId);
      if (t) {
        setOwnerEmail(t.email);
        setOwnerPin("1234");
      }
    }
  }, [ownerTenantId, tenants]);

  useEffect(() => {
    const tenantStaff = staffList.filter((s) => s.tenantId === cashierTenantId && s.active);
    if (tenantStaff.length > 0) {
      const defaultCashier = tenantStaff.find((s) => s.role === "CASHIER") || tenantStaff[0];
      setSelectedStaffId(defaultCashier.id);
      setCashierPin(defaultCashier.pinCode || "1122");
    }
  }, [cashierTenantId, staffList]);

  if (!isLoginModalOpen) return null;

  const handleOwnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const success = loginAsOwner(ownerTenantId, ownerEmail, ownerPin);
    if (success) {
      setSuccessNotice("Logged in to Restaurant Owner OS!");
    } else {
      setErrorMessage("Invalid credentials or inactive tenant.");
    }
  };

  const handleCashierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const success = loginAsCashier(cashierTenantId, selectedStaffId, cashierPin);
    if (success) {
      setSuccessNotice("Counter POS Station Unlocked!");
    } else {
      setErrorMessage("Invalid cashier PIN or staff selection.");
    }
  };

  const handleSendOtp = () => {
    if (!customerPhone.trim()) {
      setErrorMessage("Please enter a valid mobile phone number.");
      return;
    }
    setErrorMessage(null);
    setIsOtpSent(true);
    setOtpTimer(30);
    // simulated auto-fill for frictionless UX
    setTimeout(() => {
      setCustomerOtp("584920");
    }, 400);
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone.trim()) {
      setErrorMessage("Please enter your phone number.");
      return;
    }
    const success = loginAsCustomer(customerPhone);
    if (success) {
      setSuccessNotice("Welcome to Diner Loyalty Passbook!");
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (adminPassword !== "9999" && adminPassword !== "admin") {
      setErrorMessage("Invalid master key. (Demo master key: 9999)");
      return;
    }
    loginAsSuperAdmin(adminPassword);
  };

  const currentCashierStaffList = staffList.filter((s) => s.tenantId === cashierTenantId && s.active);

  return (
    <div className="fixed inset-0 z-50 bg-[#1A1A1A]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 text-[#1A1A1A] relative my-6">
        {/* Close Button */}
        <button
          onClick={closeLoginModal}
          className="absolute top-5 right-5 text-gray-400 hover:text-[#1A1A1A] p-2 rounded-2xl hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-[#2563EB] text-[11px] font-extrabold uppercase tracking-widest rounded-full mb-3 border border-blue-100">
            <Sparkles className="w-3.5 h-3.5" />
            Universal Authentication Hub
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A]">
            Select Your Login Portal
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            Choose your role to access your personalized workspace and tools.
          </p>
        </div>

        {/* 4 Dedicated Login Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F8FAFC] p-1.5 rounded-2xl border border-gray-200 mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab("OWNER");
              setErrorMessage(null);
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
              activeTab === "OWNER"
                ? "bg-[#1A1A1A] text-white shadow-md"
                : "text-gray-600 hover:text-[#1A1A1A] hover:bg-white/60"
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Store Owner</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("CASHIER");
              setErrorMessage(null);
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
              activeTab === "CASHIER"
                ? "bg-[#2563EB] text-white shadow-md shadow-blue-500/25"
                : "text-gray-600 hover:text-[#1A1A1A] hover:bg-white/60"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Cashier POS</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("CUSTOMER");
              setErrorMessage(null);
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
              activeTab === "CUSTOMER"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/25"
                : "text-gray-600 hover:text-[#1A1A1A] hover:bg-white/60"
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Diner Portal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("SUPER_ADMIN");
              setErrorMessage(null);
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
              activeTab === "SUPER_ADMIN"
                ? "bg-purple-900 text-white shadow-md shadow-purple-900/25"
                : "text-gray-600 hover:text-[#1A1A1A] hover:bg-white/60"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Platform Admin</span>
          </button>
        </div>

        {/* Error / Feedback Banner */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl flex items-center gap-2 animate-shake">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* PANEL 1: RESTAURANT OWNER LOGIN */}
        {activeTab === "OWNER" && (
          <form onSubmit={handleOwnerSubmit} className="space-y-4">
            <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-100 flex items-start gap-2.5">
              <Store className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div className="text-xs text-blue-950">
                <span className="font-bold">Restaurant Management OS:</span> Full control over loyalty rules, automated SMS campaigns, staff roles, analytics, and billing.
              </div>
            </div>

            {/* Quick Demo Selectors */}
            <div>
              <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                Quick 1-Click Demo Profiles:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {tenants.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setOwnerTenantId(t.id);
                      setOwnerEmail(t.email);
                      setOwnerPin("1234");
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      ownerTenantId === t.id
                        ? "bg-blue-50 border-[#2563EB] ring-2 ring-blue-500/20 text-[#1A1A1A]"
                        : "bg-white border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    <div className="font-black truncate">{t.name}</div>
                    <div className="text-[10px] text-gray-500 font-medium truncate">{t.ownerName}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#1A1A1A] mb-1">
                Select Restaurant Tenant
              </label>
              <select
                value={ownerTenantId}
                onChange={(e) => setOwnerTenantId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-bold text-[#1A1A1A] focus:outline-hidden focus:border-[#2563EB]"
              >
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.businessType}) — {t.ownerName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Owner Email / Username
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    required
                    placeholder="owner@restaurant.com"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-medium text-[#1A1A1A] focus:outline-hidden focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Security PIN / Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    value={ownerPin}
                    onChange={(e) => setOwnerPin(e.target.value)}
                    placeholder="••••"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#1A1A1A] hover:bg-black text-white rounded-2xl font-extrabold text-sm shadow-xl shadow-gray-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 mt-2"
            >
              <span>Sign In as Store Owner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* PANEL 2: CASHIER & POS STAFF FAST PIN LOGIN */}
        {activeTab === "CASHIER" && (
          <form onSubmit={handleCashierSubmit} className="space-y-4">
            <div className="p-3 bg-blue-50/70 rounded-2xl border border-blue-100 flex items-start gap-2.5">
              <Zap className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div className="text-xs text-blue-950">
                <span className="font-bold">Fast POS Counter Terminal:</span> Streamlined fast-checkout mode for cashiers and counter crew. Fast bill entry, instant 1-click reward vouchers, and customer lookups.
              </div>
            </div>

            {/* Select Restaurant */}
            <div>
              <label className="block text-xs font-extrabold text-[#1A1A1A] mb-1">
                Store Location
              </label>
              <select
                value={cashierTenantId}
                onChange={(e) => setCashierTenantId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-bold text-[#1A1A1A] focus:outline-hidden focus:border-[#2563EB]"
              >
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.branches.length} Branch{t.branches.length > 1 ? "es" : ""})
                  </option>
                ))}
              </select>
            </div>

            {/* Staff Card Selector */}
            <div>
              <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                Select Active Staff Member on Shift:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {currentCashierStaffList.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setSelectedStaffId(st.id);
                      setCashierPin(st.pinCode || "1122");
                    }}
                    className={`p-3 rounded-2xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                      selectedStaffId === st.id
                        ? "bg-blue-50 border-[#2563EB] ring-2 ring-blue-500/20 text-[#1A1A1A]"
                        : "bg-white border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    <div>
                      <div className="font-black text-[#1A1A1A]">{st.name}</div>
                      <div className="text-[10px] text-gray-500 font-medium">
                        PIN: <span className="font-mono font-bold">{st.pinCode || "1122"}</span> • {st.role}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-gray-100 text-gray-700">
                      {st.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* PIN Entry with Tactile NumPad */}
            <div>
              <label className="block text-xs font-extrabold text-[#1A1A1A] mb-1 text-center">
                Staff 4-Digit Security PIN
              </label>
              <div className="flex justify-center mb-3">
                <input
                  type="password"
                  maxLength={4}
                  value={cashierPin}
                  onChange={(e) => setCashierPin(e.target.value)}
                  placeholder="••••"
                  className="w-36 text-center py-2.5 px-4 bg-[#F8FAFC] rounded-2xl border-2 border-[#2563EB] text-xl font-mono font-black tracking-widest text-[#1A1A1A] focus:outline-hidden"
                />
              </div>

              {/* Mini NumPad for Touch Screen Register */}
              <div className="grid grid-cols-3 gap-1.5 max-w-[200px] mx-auto">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "✓"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      if (k === "C") setCashierPin("");
                      else if (k === "✓") {
                        handleCashierSubmit({ preventDefault: () => {} } as any);
                      } else if (cashierPin.length < 4) {
                        setCashierPin((prev) => prev + k);
                      }
                    }}
                    className={`py-2 rounded-xl text-xs font-black font-mono transition-all active:scale-90 cursor-pointer ${
                      k === "✓"
                        ? "bg-[#2563EB] text-white"
                        : k === "C"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-gray-100 hover:bg-gray-200 text-[#1A1A1A]"
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-2xl font-extrabold text-sm shadow-xl shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 mt-2"
            >
              <span>Unlock POS Terminal Register</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* PANEL 3: CUSTOMER / DINER LOYALTY PASSBOOK LOGIN */}
        {activeTab === "CUSTOMER" && (
          <form onSubmit={handleCustomerSubmit} className="space-y-4">
            <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-100 flex items-start gap-2.5">
              <Gift className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-950">
                <span className="font-bold">Diner Loyalty Passbook:</span> Check your digital stamp punch cards, view unlocked reward vouchers with scannable QR codes, and review your order receipt history.
              </div>
            </div>

            {/* Quick 1-Click Diner Profiles */}
            <div>
              <label className="block text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-1.5">
                Quick Demo Customer Profiles:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { name: "Rahim Chowdhury", phone: "01712-345678", badge: "Gold (9/10 Stamps)" },
                  { name: "Sumaiya Akhter", phone: "01911-223344", badge: "1 Reward Ready 🎁" },
                  { name: "Nusrat Jahan", phone: "01755-112233", badge: "New (Birthday Soon)" },
                ].map((c) => (
                  <button
                    key={c.phone}
                    type="button"
                    onClick={() => {
                      setCustomerPhone(c.phone);
                      setIsOtpSent(true);
                      setCustomerOtp("584920");
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      customerPhone === c.phone
                        ? "bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20 text-[#1A1A1A]"
                        : "bg-white border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    <div className="font-black truncate">{c.name}</div>
                    <div className="text-[10px] text-emerald-700 font-bold font-mono">{c.badge}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{c.phone}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Your Mobile Phone Number
              </label>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    placeholder="01712-345678 or +880..."
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden focus:border-emerald-600"
                  />
                </div>
                {!isOtpSent && (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0"
                  >
                    Get SMS OTP
                  </button>
                )}
              </div>
            </div>

            {isOtpSent && (
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 animate-in fade-in">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#1A1A1A]">Enter 6-Digit SMS OTP Code:</span>
                  <span className="text-[10px] text-emerald-700 font-bold">Auto-filled for Demo ✓</span>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={customerOtp}
                  onChange={(e) => setCustomerOtp(e.target.value)}
                  placeholder="584920"
                  className="w-full text-center py-2 bg-white rounded-xl border border-gray-300 text-sm font-mono font-black tracking-widest text-[#1A1A1A]"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-extrabold text-sm shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 mt-2"
            >
              <span>View My Loyalty Passbook</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* PANEL 4: SUPER ADMIN MASTER PLATFORM LOGIN */}
        {activeTab === "SUPER_ADMIN" && (
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div className="p-3 bg-purple-50/70 rounded-2xl border border-purple-100 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
              <div className="text-xs text-purple-950">
                <span className="font-bold">Platform Governance:</span> Super administrator access to monitor all multi-tenant restaurants, MRR revenue metrics, customer limit overrides, suspensions, and system audit trails.
              </div>
            </div>

            <div className="p-3 bg-gray-900 text-white rounded-2xl text-xs space-y-1 font-mono">
              <div className="text-purple-400 font-bold">Demo Master Administrator Credentials:</div>
              <div>Email: <span className="text-white">admin@loyalbite.io</span></div>
              <div>Master PIN: <span className="text-emerald-400 font-bold">9999</span></div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Admin Master Email
              </label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-medium text-[#1A1A1A] focus:outline-hidden focus:border-purple-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Master Security Key / PIN
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="9999"
                required
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden focus:border-purple-800"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-purple-900 hover:bg-purple-950 text-white rounded-2xl font-extrabold text-sm shadow-xl shadow-purple-900/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 mt-2"
            >
              <span>Access Platform Governance Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
