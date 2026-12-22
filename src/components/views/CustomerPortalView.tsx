import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  Gift,
  Award,
  Sparkles,
  QrCode,
  Calendar,
  Clock,
  ChevronRight,
  TrendingUp,
  Receipt,
  Store,
  Phone,
  LogOut,
  User,
  Coffee,
  CheckCircle2,
  Lock,
  Tag,
  Cake,
  Share2,
  Copy,
  Check,
} from "lucide-react";

export const CustomerPortalView: React.FC = () => {
  const {
    currentCustomer,
    allPlatformCustomers,
    tenants,
    currentTenant,
    setCurrentTenantId,
    orders,
    loyaltyPrograms,
    offers,
    openLoginModal,
    logout,
  } = useApp();

  const [activeRestaurantTab, setActiveRestaurantTab] = useState(currentTenant.id);
  const [selectedRewardQr, setSelectedRewardQr] = useState<any | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // If no customer logged in, show prompt
  if (!currentCustomer) {
    return (
      <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-[#F8FAFC]">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center space-y-4">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
            <Gift className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-[#1A1A1A]">Diner Loyalty Passbook</h2>
          <p className="text-sm text-gray-500 font-medium">
            Please log in with your mobile phone number to view your stamp cards, active rewards, and receipts.
          </p>
          <button
            onClick={() => openLoginModal("CUSTOMER")}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-sm shadow-xl shadow-emerald-500/25 transition-all cursor-pointer"
          >
            Sign In with Phone Number
          </button>
        </div>
      </div>
    );
  }

  const sym = currentTenant.currency.symbol;

  // Multi-restaurant instances for this customer
  const customerTenants = useMemo(() => {
    const matchingCusts = allPlatformCustomers.filter((c) => {
      const cleanPhone = currentCustomer.phone.replace(/[^\d+]/g, "");
      const cClean = c.phone.replace(/[^\d+]/g, "");
      return cClean.includes(cleanPhone) || cleanPhone.includes(cClean);
    });

    const tenantIds = Array.from(new Set(matchingCusts.map((c) => c.tenantId)));
    return tenants.filter((t) => tenantIds.includes(t.id));
  }, [allPlatformCustomers, currentCustomer, tenants]);

  // Current active restaurant for view
  const activeTenant = tenants.find((t) => t.id === activeRestaurantTab) || currentTenant;

  // Active customer object for active restaurant
  const currentTenantCustomer = useMemo(() => {
    return (
      allPlatformCustomers.find(
        (c) =>
          c.tenantId === activeRestaurantTab &&
          c.phone.replace(/[^\d+]/g, "") === currentCustomer.phone.replace(/[^\d+]/g, "")
      ) || currentCustomer
    );
  }, [allPlatformCustomers, activeRestaurantTab, currentCustomer]);

  // Customer orders at this restaurant
  const customerOrders = useMemo(() => {
    return orders
      .filter((o) => o.customerId === currentTenantCustomer.id && o.tenantId === activeRestaurantTab)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, currentTenantCustomer.id, activeRestaurantTab]);

  // Active Programs for active restaurant
  const activePrograms = useMemo(() => {
    return loyaltyPrograms.filter((p) => p.tenantId === activeRestaurantTab && p.active);
  }, [loyaltyPrograms, activeRestaurantTab]);

  // Active rewards
  const activeRewards = useMemo(() => {
    return currentTenantCustomer.rewards?.filter((r) => r.status === "ACTIVE") || [];
  }, [currentTenantCustomer]);

  // Total savings
  const totalSavings = useMemo(() => {
    return customerOrders.reduce((sum, o) => sum + (o.discount || 0), 0);
  }, [customerOrders]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F1F5F9] text-[#1A1A1A] pb-12">
      {/* Top Diner Passbook Header */}
      <div className="bg-[#1A1A1A] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-black text-xl shadow-xl shadow-emerald-500/20">
                {currentTenantCustomer.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">{currentTenantCustomer.name}</h1>
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-amber-400 text-stone-950 shadow-xs">
                    👑 {currentTenantCustomer.tier} VIP
                  </span>
                </div>
                <div className="text-xs text-gray-400 font-medium mt-0.5 flex items-center gap-2">
                  <span className="font-mono">{currentTenantCustomer.phone}</span>
                  <span>•</span>
                  <span>Member since {new Date(currentTenantCustomer.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              <button
                onClick={() => openLoginModal("CUSTOMER")}
                className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-bold text-gray-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span>Switch Passbook</span>
              </button>

              <button
                onClick={logout}
                className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-rose-500/30 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Multi-Restaurant Switcher Pills */}
          {customerTenants.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-800 flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider shrink-0 mr-1">
                Your Loyalty Cards:
              </span>
              {customerTenants.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveRestaurantTab(t.id);
                    setCurrentTenantId(t.id);
                  }}
                  className={`px-4 py-2 rounded-2xl text-xs font-black transition-all shrink-0 flex items-center gap-2 cursor-pointer ${
                    activeRestaurantTab === t.id
                      ? "bg-emerald-500 text-stone-950 shadow-lg shadow-emerald-500/20"
                      : "bg-gray-800/80 hover:bg-gray-800 text-gray-300 border border-gray-700"
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 space-y-6">
        {/* Lifetime Stats Card Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white p-4 rounded-3xl shadow-xs border border-gray-200 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-black">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-extrabold text-gray-400 uppercase">Total Visits</div>
              <div className="text-xl font-black text-[#1A1A1A]">{currentTenantCustomer.totalOrders} Orders</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl shadow-xs border border-gray-200 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-extrabold text-gray-400 uppercase">Total Spent</div>
              <div className="text-xl font-mono font-black text-[#1A1A1A]">{sym}{currentTenantCustomer.totalSpent.toLocaleString()}</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl shadow-xs border border-gray-200 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-extrabold text-gray-400 uppercase">Loyalty Savings</div>
              <div className="text-xl font-mono font-black text-emerald-700">{sym}{totalSavings.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* SECTION 1: DIGITAL STAMP CARDS & PUNCH CARDS */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl shadow-xs border border-gray-200 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 mb-1 border border-emerald-100">
                <Sparkles className="w-3 h-3" />
                Live Digital Stamp Punch Card
              </div>
              <h2 className="text-lg sm:text-xl font-black text-[#1A1A1A] tracking-tight">
                {activeTenant.name} Loyalty Programs
              </h2>
            </div>
            <span className="text-xs font-bold text-gray-400">Auto-tracked at counter</span>
          </div>

          {activePrograms.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-xs">
              No active loyalty programs configured for this restaurant yet.
            </div>
          ) : (
            <div className="space-y-6">
              {activePrograms.map((prog) => {
                const progProgress = currentTenantCustomer.programProgress?.[prog.id];
                const count = progProgress?.currentCount || (currentTenantCustomer.totalOrders % (prog.targetCount || 10));
                const target = prog.targetCount || 10;
                const remaining = Math.max(0, target - count);

                return (
                  <div
                    key={prog.id}
                    className="p-5 bg-gradient-to-br from-[#F8FAFC] to-blue-50/40 rounded-3xl border border-gray-200 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-base text-[#1A1A1A]">{prog.name}</div>
                        <div className="text-xs text-gray-600 font-medium">{prog.rewardTitle}</div>
                      </div>
                      <div className="px-3 py-1 bg-white rounded-xl border border-blue-200 text-xs font-mono font-bold text-[#2563EB] shadow-xs">
                        {count} of {target} Completed
                      </div>
                    </div>

                    {/* Tactile Stamp Slots */}
                    {prog.type === "PURCHASE_COUNT" ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                          {Array.from({ length: target }).map((_, idx) => {
                            const isStamped = idx < count;
                            const isNext = idx === count;
                            return (
                              <div
                                key={idx}
                                className={`aspect-square rounded-2xl flex flex-col items-center justify-center font-black text-xs transition-all ${
                                  isStamped
                                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-100"
                                    : isNext
                                    ? "bg-white border-2 border-dashed border-[#2563EB] text-[#2563EB] animate-pulse"
                                    : "bg-white/80 border border-gray-200 text-gray-300"
                                }`}
                              >
                                {isStamped ? (
                                  <Check className="w-5 h-5 stroke-[3]" />
                                ) : isNext ? (
                                  <span className="text-[10px] font-mono font-bold">NEXT</span>
                                ) : (
                                  <span className="font-mono text-gray-300">{idx + 1}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                          <span>
                            {remaining === 0 ? (
                              <strong className="text-emerald-700">🎉 Stamp card complete! Reward unlocked below!</strong>
                            ) : (
                              <span>
                                Only <strong className="text-[#1A1A1A]">{remaining} more purchase{remaining > 1 ? "s" : ""}</strong> to unlock your {prog.rewardTitle}!
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    ) : (
                      // Spending Progress Bar
                      <div className="space-y-2">
                        <div className="w-full bg-gray-200 h-3.5 rounded-full overflow-hidden p-0.5">
                          <div
                            className="bg-gradient-to-r from-emerald-500 to-[#2563EB] h-full rounded-full transition-all"
                            style={{ width: `${Math.min(100, (count / target) * 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Spent: {sym}{count.toLocaleString()}</span>
                          <span>Target: {sym}{target.toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 2: ACTIVE REWARDS & VOUCHERS WALLET */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl shadow-xs border border-gray-200 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-50 text-amber-700 mb-1 border border-amber-100">
                <Gift className="w-3 h-3" />
                Rewards Wallet
              </div>
              <h2 className="text-lg sm:text-xl font-black text-[#1A1A1A] tracking-tight">
                Your Available Reward Vouchers
              </h2>
            </div>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-black">
              {activeRewards.length} Ready to Redeem
            </span>
          </div>

          {activeRewards.length === 0 ? (
            <div className="text-center py-10 bg-[#F8FAFC] rounded-3xl border border-gray-200 space-y-2">
              <Gift className="w-10 h-10 text-gray-300 mx-auto" />
              <div className="font-extrabold text-sm text-[#1A1A1A]">No Vouchers in Wallet Yet</div>
              <p className="text-xs text-gray-500 max-w-sm mx-auto font-medium">
                Keep purchasing from {activeTenant.name} to fill your stamp punch card and unlock free meals & discounts!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeRewards.map((rew) => (
                <div
                  key={rew.id}
                  className="p-5 bg-gradient-to-br from-emerald-50 to-teal-50/50 rounded-3xl border-2 border-emerald-300 space-y-4 shadow-xs relative overflow-hidden"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-600 text-white shadow-xs">
                        Ready to Use
                      </span>
                      <h3 className="font-black text-base text-emerald-950 mt-1">{rew.title}</h3>
                      <p className="text-xs text-emerald-800 font-medium">
                        Code: <span className="font-mono font-black">{rew.code}</span>
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-2xl bg-white text-emerald-600 flex items-center justify-center font-black shadow-xs">
                      <Gift className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-2xl border border-emerald-200 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase">Cashier Passcode</div>
                      <div className="font-mono font-black text-sm text-[#1A1A1A]">PIN: 8821</div>
                    </div>
                    <button
                      onClick={() => setSelectedRewardQr(rew)}
                      className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-black text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Show QR</span>
                    </button>
                  </div>

                  <div className="text-[11px] text-emerald-800 font-medium flex items-center justify-between">
                    <span>Expires: {rew.expiresAt ? new Date(rew.expiresAt).toLocaleDateString() : "Never"}</span>
                    <span className="text-[10px] font-bold text-emerald-700">Valid at all branches</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 3: ORDER RECEIPT HISTORY */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl shadow-xs border border-gray-200 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-50 text-[#2563EB] mb-1 border border-blue-100">
                <Receipt className="w-3 h-3" />
                Purchase History
              </div>
              <h2 className="text-lg sm:text-xl font-black text-[#1A1A1A] tracking-tight">
                Itemized Receipts & Visits
              </h2>
            </div>
            <span className="text-xs font-bold text-gray-400">{customerOrders.length} Recorded Bills</span>
          </div>

          {customerOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-xs">
              No orders recorded for this diner at {activeTenant.name} yet.
            </div>
          ) : (
            <div className="space-y-3">
              {customerOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl bg-[#F8FAFC] border border-gray-200 hover:border-gray-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs text-[#1A1A1A]">{ord.billNumber}</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-gray-200 text-gray-700">
                        {ord.paymentMethod}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 font-medium mt-1">
                      {new Date(ord.createdAt).toLocaleDateString()} at {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    {ord.items && ord.items.length > 0 && (
                      <div className="text-xs text-gray-700 font-medium mt-1">
                        {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                      </div>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="font-mono font-black text-sm text-[#1A1A1A]">
                      {sym}{ord.finalAmount}
                    </div>
                    {ord.discount > 0 && (
                      <div className="text-[10px] text-emerald-700 font-bold font-mono">
                        Saved -{sym}{ord.discount}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Redemption Modal */}
      {selectedRewardQr && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border border-gray-100 animate-in zoom-in-95">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
              <QrCode className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-black text-lg text-[#1A1A1A]">{selectedRewardQr.title}</h3>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Present this QR code to the cashier at checkout
              </p>
            </div>

            {/* Simulated Scannable Barcode / QR Visual */}
            <div className="p-5 bg-[#F8FAFC] rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center space-y-3">
              <div className="w-40 h-40 bg-white p-3 rounded-xl border border-gray-200 flex flex-col items-center justify-center shadow-inner">
                {/* SVG Simulated QR code grid */}
                <svg className="w-full h-full text-[#1A1A1A]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14 2h2v4h-2v-4zm-4-4h2v2h-2v-2zm4-2h4v2h-4v-2zm-2 4h2v2h-2v-2zm-2 2h2v2h-2v-2z" />
                </svg>
              </div>

              <div className="font-mono font-black text-base tracking-widest text-[#1A1A1A]">
                {selectedRewardQr.code}
              </div>
            </div>

            <button
              onClick={() => setSelectedRewardQr(null)}
              className="w-full py-3 bg-[#1A1A1A] hover:bg-black text-white rounded-xl font-bold text-xs cursor-pointer"
            >
              Done / Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
