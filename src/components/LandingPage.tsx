import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import {
  Sparkles,
  ArrowRight,
  Gift,
  Zap,
  TrendingUp,
  MessageSquare,
  ShieldCheck,
  Building2,
  Users,
  CheckCircle,
  Coins,
  Store,
  ChevronRight,
  Check,
} from "lucide-react";

interface LandingPageProps {
  onOpenRegister: () => void;
  onOpenQuickOrder: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenRegister,
  onOpenQuickOrder,
}) => {
  const { setViewMode, setCurrentTenantId, tenants, subscriptionPlans, upgradePlan, openLoginModal } = useApp();

  // ROI Calculator state
  const [dailyCustomers, setDailyCustomers] = useState(120);
  const [avgTicket, setAvgTicket] = useState(350);
  const [retentionLift, setRetentionLift] = useState(25); // %

  const monthlyCurrentRevenue = dailyCustomers * avgTicket * 30;
  const projectedExtraRevenue = Math.round(monthlyCurrentRevenue * (retentionLift / 100) * 0.45);

  const businessTypes = [
    { title: "Coffee Shop", icon: "☕", sample: "Buy 9 coffees, get 10th FREE" },
    { title: "Burger Shop", icon: "🍔", sample: "10 visits -> Free Double Smash Burger" },
    { title: "Pizza Shop", icon: "🍕", sample: "Spend ৳5,000 -> 15% VIP Discount" },
    { title: "Juice Bar", icon: "🥤", sample: "8 Smoothies -> Free Detox Bowl" },
    { title: "Fast Casual", icon: "🍗", sample: "Family Combo Perk Pass" },
    { title: "Bakery", icon: "🍰", sample: "Birthday Week Free Cheesecake" },
    { title: "Dessert Shop", icon: "🍨", sample: "Buy 5 Waffles get 1 Free Sundae" },
    { title: "Fine Dining", icon: "🍜", sample: "10% Cashback on Weekend Dining" },
    { title: "Specialty Café", icon: "🥘", sample: "Happy Hour Breakfast Perks" },
    { title: "Cloud Kitchen", icon: "🍱", sample: "Delivery Customer Reward Points" },
    { title: "Bubble Tea", icon: "🧋", sample: "Boba Stamp Card (Buy 10 get 1)" },
    { title: "Catering Co.", icon: "🍽️", sample: "Corporate Order Cashback" },
    { title: "Sandwich Bar", icon: "🥪", sample: "Lunch Pass: Free Side & Drink" },
    { title: "Gelato / Ice", icon: "🍦", sample: "Double Scoop Stamp Loyalty" },
  ];

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A]">
      {/* Top Banner */}
      <div className="bg-[#1A1A1A] text-white py-2.5 px-4 text-center text-xs font-bold flex items-center justify-center gap-2 border-b border-gray-800">
        <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse"></span>
        <span className="text-gray-300">First 50 Customers 100% Free Lifetime Allowance.</span>
        <button
          onClick={onOpenRegister}
          className="text-[#2563EB] hover:text-blue-400 font-extrabold ml-1 cursor-pointer"
        >
          Claim Free Account &rarr;
        </button>
      </div>

      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Bold Typography Headline */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-blue-50 text-[#2563EB] text-xs font-extrabold uppercase tracking-widest rounded-full mb-6 border border-blue-100">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]"></span>
              Retention Platform for Food SaaS
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tighter text-[#1A1A1A] leading-[1.05] mb-6">
              Turn Every <br />Customer <br />
              <span className="text-[#2563EB]">Into a Regular.</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-500 leading-relaxed mb-8 max-w-xl">
              Manage loyalty stamp cards, automated rewards, purchase tracking, customer segmentation,
              and targeted SMS/WhatsApp messages — <strong>all from one blisteringly fast dashboard.</strong>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <button
                onClick={onOpenRegister}
                className="px-8 py-4 bg-[#1A1A1A] hover:bg-black text-white rounded-xl font-extrabold text-base shadow-xl shadow-gray-300/60 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setCurrentTenantId(tenants[0].id);
                  setViewMode("DASHBOARD");
                }}
                className="px-8 py-4 bg-white border border-gray-200 hover:bg-gray-50 text-[#1A1A1A] rounded-xl font-extrabold text-base flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                <span>View Live Demo</span>
              </button>
            </div>

            {/* Individual Role Login Quick-Access Bar */}
            <div className="mt-8 pt-6 border-t border-gray-100 w-full">
              <div className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider mb-3">
                Direct Individual Login Panels:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => openLoginModal("OWNER")}
                  className="p-2.5 rounded-xl bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 text-left transition-all group cursor-pointer"
                >
                  <div className="text-xs font-black text-[#1A1A1A] group-hover:text-[#2563EB]">🏢 Restaurant Owner</div>
                  <div className="text-[10px] text-gray-400">Full Dashboard OS</div>
                </button>

                <button
                  onClick={() => openLoginModal("CASHIER")}
                  className="p-2.5 rounded-xl bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 text-left transition-all group cursor-pointer"
                >
                  <div className="text-xs font-black text-[#1A1A1A] group-hover:text-[#2563EB]">💳 Cashier Station</div>
                  <div className="text-[10px] text-gray-400">Fast PIN POS</div>
                </button>

                <button
                  onClick={() => openLoginModal("CUSTOMER")}
                  className="p-2.5 rounded-xl bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 text-left transition-all group cursor-pointer"
                >
                  <div className="text-xs font-black text-[#1A1A1A] group-hover:text-emerald-700">📱 Diner Passbook</div>
                  <div className="text-[10px] text-gray-400">Stamp Cards & QR</div>
                </button>

                <button
                  onClick={() => openLoginModal("SUPER_ADMIN")}
                  className="p-2.5 rounded-xl bg-gray-50 hover:bg-purple-50 border border-gray-200 hover:border-purple-300 text-left transition-all group cursor-pointer"
                >
                  <div className="text-xs font-black text-[#1A1A1A] group-hover:text-purple-800">👑 Super Admin</div>
                  <div className="text-[10px] text-gray-400">Platform Governance</div>
                </button>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3 text-xs text-gray-400 font-bold">
              <span className="uppercase tracking-wider text-[#1A1A1A]">Trusted by:</span>
              <span className="text-gray-600">☕ Artisan Coffee</span>
              <span className="text-gray-600">🍔 BurgerLab</span>
              <span className="text-gray-600">🍕 SliceHouse</span>
            </div>
          </div>

          {/* Right Column: Hero Visual Dashboard Window */}
          <div className="lg:col-span-6 bg-[#F8FAFC] p-4 sm:p-8 rounded-3xl border border-gray-100 relative shadow-2xl overflow-hidden">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

            <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-100 flex flex-col overflow-hidden relative z-10">
              {/* Mock Header */}
              <div className="h-14 border-b border-gray-100 px-5 flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#2563EB] text-white flex items-center justify-center font-black text-xs">
                    LT
                  </div>
                  <span className="font-extrabold text-xs text-[#1A1A1A]">Daily Live Overview</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    Live Sync
                  </span>
                </div>
              </div>

              {/* Mock Dashboard Content */}
              <div className="p-5 space-y-4">
                {/* 3 Metric Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider mb-1">
                      Total Revenue
                    </p>
                    <p className="text-xl sm:text-2xl font-black font-mono text-[#1A1A1A]">৳42,850</p>
                    <span className="text-[10px] text-emerald-600 font-bold">+12.4% ↑</span>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-gray-100 shadow-xs">
                    <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider mb-1">
                      New Diners
                    </p>
                    <p className="text-xl sm:text-2xl font-black font-mono text-[#1A1A1A]">184</p>
                    <span className="text-[10px] text-[#2563EB] font-bold">Weekly Goal</span>
                  </div>

                  <div className="bg-[#2563EB] p-3.5 rounded-xl text-white shadow-lg shadow-blue-500/20">
                    <p className="text-[10px] text-blue-100 font-extrabold uppercase tracking-wider mb-1">
                      Rewards Ready
                    </p>
                    <p className="text-xl sm:text-2xl font-black font-mono">32</p>
                    <span className="text-[10px] text-blue-100 font-medium">Ready to Redeem</span>
                  </div>
                </div>

                {/* Target: Near Reward List in Hero Mock */}
                <div className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-extrabold text-[#1A1A1A] flex items-center gap-2 uppercase tracking-wide">
                      <span className="w-2 h-2 rounded-full bg-[#2563EB]"></span>
                      Target: Near Reward Customers
                    </h3>
                    <span className="text-[10px] text-[#2563EB] font-bold">3 ready</span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#1A1A1A]">Rahim Chowdhury</span>
                        <span className="text-[10px] text-gray-400 font-medium">9 / 10 Purchases</span>
                      </div>
                      <button
                        onClick={() => {
                          setCurrentTenantId("tenant-coffee");
                          setViewMode("DASHBOARD");
                        }}
                        className="px-3 py-1 bg-[#2563EB] text-white text-[10px] font-bold rounded-md shadow-xs hover:bg-blue-700 cursor-pointer"
                      >
                        Nudge SMS
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#1A1A1A]">Karim Chowdhury</span>
                        <span className="text-[10px] text-gray-400 font-medium">৳4,750 / ৳5,000 Spend</span>
                      </div>
                      <button
                        onClick={() => {
                          setCurrentTenantId("tenant-coffee");
                          setViewMode("DASHBOARD");
                        }}
                        className="px-3 py-1 bg-white border border-gray-200 text-[#1A1A1A] text-[10px] font-bold rounded-md hover:bg-gray-50 cursor-pointer"
                      >
                        Wallet
                      </button>
                    </div>
                  </div>
                </div>

                {/* Smart Suggestion Notification Footer */}
                <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#2563EB] shadow-xs shrink-0 font-black">
                      ⚡
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-blue-950">Automated Smart Trigger</p>
                      <p className="text-[10px] text-blue-700 font-medium">
                        127 diners haven't visited in 30 days. Ready to send "Come Back" offer.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentTenantId("tenant-coffee");
                      setViewMode("DASHBOARD");
                    }}
                    className="px-3 py-1.5 bg-[#2563EB] text-white text-[10px] font-extrabold uppercase rounded-lg shadow-sm hover:bg-blue-700 cursor-pointer shrink-0"
                  >
                    Run Flow
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Business Types Carousel / Grid */}
      <section className="py-16 bg-[#F8FAFC] border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
              Tailored for Every Food & Hospitality Vertical
            </h2>
            <p className="text-sm text-gray-500 mt-2 font-medium">
              From specialty espresso bars to burger joints, cloud kitchens, and multi-branch food chains.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {businessTypes.map((b, i) => (
              <div
                key={i}
                className="bg-white border border-gray-200/80 hover:border-[#2563EB] hover:shadow-md p-4 rounded-2xl transition-all text-center flex flex-col items-center justify-center group cursor-pointer"
                onClick={onOpenRegister}
              >
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                  {b.icon}
                </div>
                <div className="text-xs font-extrabold text-[#1A1A1A] tracking-tight">{b.title}</div>
                <div className="text-[10px] text-gray-400 line-clamp-2 mt-1 leading-tight font-medium">
                  {b.sample}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The 5-Second POS Checkout UX Flow */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-extrabold uppercase tracking-widest border border-blue-100">
              <Zap className="w-3.5 h-3.5 fill-[#2563EB]" />
              The 5-Second Cashier Flow
            </div>
            <h2 className="text-4xl font-extrabold text-[#1A1A1A] tracking-tight leading-tight">
              Speed matters at the counter. No slow signups, no app downloads.
            </h2>
            <p className="text-gray-600 text-base leading-relaxed">
              When a diner orders, cashier types their phone number. In 50 milliseconds, LoyalBite tracks visits, checks reward rules, shows 1-click free item redemptions, and dispatches automated SMS progress updates.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-[#1A1A1A] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#1A1A1A]">Type Customer Phone Number</h4>
                  <p className="text-xs text-gray-500 font-medium">Instantly matches existing profile or auto-registers in 1 click.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-[#1A1A1A] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#1A1A1A]">Enter Bill Amount or Item Tag</h4>
                  <p className="text-xs text-gray-500 font-medium">Quick presets for standard burgers, coffee combos, or custom totals.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-[#2563EB] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#1A1A1A]">Instant Milestone & SMS Delivery</h4>
                  <p className="text-xs text-gray-500 font-medium">🎉 "Rahim unlocked 1 Free Burger!" + Immediate branded message.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setCurrentTenantId("tenant-coffee");
                  setViewMode("DASHBOARD");
                  onOpenQuickOrder();
                }}
                className="px-6 py-3.5 rounded-xl bg-[#1A1A1A] hover:bg-black text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-gray-300/50 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[#2563EB]" />
                <span>Test 5-Second Cashier POS Entry</span>
              </button>
            </div>
          </div>

          {/* Interactive Flow Visual Card */}
          <div className="bg-[#1A1A1A] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-800 space-y-4">
            <div className="flex items-center justify-between text-xs border-b border-gray-800 pb-4">
              <span className="font-mono font-bold text-[#2563EB]">POS QUICK ENTRY #INV-10294</span>
              <span className="bg-emerald-950 text-emerald-400 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider">
                ACTIVE REGISTER
              </span>
            </div>

            <div className="bg-gray-900 p-4 rounded-2xl space-y-1 text-xs border border-gray-800">
              <div className="text-gray-400 text-[10px] font-extrabold uppercase tracking-wider">Diner Match</div>
              <div className="flex items-center justify-between font-extrabold text-white text-sm">
                <span>01712-345678 (Rahim Chowdhury)</span>
                <span className="text-[#2563EB] font-bold text-xs">VIP Tier</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex justify-between py-1 border-b border-gray-800 font-medium">
                <span>Double Gourmet Smash Burger (1×)</span>
                <span className="font-mono font-bold">৳250</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-800 font-medium">
                <span>Cold Brew Tonic (2×)</span>
                <span className="font-mono font-bold">৳300</span>
              </div>
              <div className="flex justify-between py-2 font-black text-white text-base pt-3">
                <span>Final Bill Total</span>
                <span className="text-emerald-400 font-mono">৳550</span>
              </div>
            </div>

            {/* Simulated Post-Order Loyalty Banner */}
            <div className="bg-blue-950/80 border border-blue-600/60 p-4 rounded-2xl text-xs space-y-2">
              <div className="font-extrabold text-blue-300 flex items-center gap-1.5 uppercase tracking-wide">
                <span>🎉 LOYALTY MILESTONE REACHED!</span>
              </div>
              <p className="text-gray-200 text-xs">
                10 / 10 purchases completed. <strong>Reward Unlocked: 1 Free Specialty Burger!</strong>
              </p>
              <div className="text-[11px] text-blue-200 bg-black/40 px-3 py-2 rounded-xl font-mono border border-blue-900">
                SMS Preview: "Hi Rahim! 🎉 You unlocked 1 Free Burger at BurgerLab. Voucher Code: BURGER-FREE-10"
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Retention & ROI Calculator */}
      <section className="py-20 bg-[#F8FAFC] border-y border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-extrabold uppercase tracking-widest border border-blue-100">
              <Coins className="w-3.5 h-3.5 text-[#2563EB]" />
              SaaS Retention & Profit Simulator
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
              See How Much Extra Revenue Repeat Diners Generate
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              Boosting customer retention by just 15–30% elevates restaurant profits by over 50%.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Sliders */}
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-xs font-extrabold text-[#1A1A1A] mb-2">
                    <span className="uppercase tracking-wider">Average Daily Diners</span>
                    <span className="text-[#2563EB] font-mono text-sm font-black">{dailyCustomers} diners / day</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="500"
                    step="10"
                    value={dailyCustomers}
                    onChange={(e) => setDailyCustomers(Number(e.target.value))}
                    className="w-full accent-[#2563EB] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 font-bold mt-1">
                    <span>20</span>
                    <span>250</span>
                    <span>500+</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-extrabold text-[#1A1A1A] mb-2">
                    <span className="uppercase tracking-wider">Average Order / Bill Value</span>
                    <span className="text-[#2563EB] font-mono text-sm font-black">৳{avgTicket}</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="2000"
                    step="50"
                    value={avgTicket}
                    onChange={(e) => setAvgTicket(Number(e.target.value))}
                    className="w-full accent-[#2563EB] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 font-bold mt-1">
                    <span>৳100</span>
                    <span>৳1,000</span>
                    <span>৳2,000</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-extrabold text-[#1A1A1A] mb-2">
                    <span className="uppercase tracking-wider">Target Repeat Visit Boost</span>
                    <span className="text-emerald-600 font-mono text-sm font-black">+{retentionLift}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    step="5"
                    value={retentionLift}
                    onChange={(e) => setRetentionLift(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 font-bold mt-1">
                    <span>+10%</span>
                    <span>+30%</span>
                    <span>+60%</span>
                  </div>
                </div>
              </div>

              {/* Result Card */}
              <div className="bg-[#1A1A1A] text-white rounded-2xl p-6 flex flex-col justify-between shadow-2xl border border-gray-800">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#2563EB]">
                    Projected Extra Monthly Revenue
                  </div>
                  <div className="text-3xl sm:text-4xl font-black font-mono mt-2 tracking-tight text-white">
                    +৳{projectedExtraRevenue.toLocaleString()} <span className="text-sm font-normal text-gray-400">/ mo</span>
                  </div>
                  <p className="text-xs text-gray-300 mt-3 leading-relaxed font-medium">
                    By converting casual 1-time guests into loyal regulars using automatic visit milestones and SMS nudges.
                  </p>
                </div>

                <div className="border-t border-gray-800 pt-4 mt-4 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-300">
                    <span>Estimated Annual Extra Revenue:</span>
                    <span className="font-black font-mono text-emerald-400">+৳{(projectedExtraRevenue * 12).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>LoyalBite Software ROI:</span>
                    <span className="font-extrabold text-[#2563EB]">35x+ Return</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription Pricing Tiers */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-extrabold uppercase tracking-widest border border-blue-100">
            Transparent Pricing
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
            Start 100% Free. Upgrade As Your Diners Grow.
          </h2>
          <p className="text-gray-500 text-sm font-medium">
            First 50 customer profiles are 100% free forever. Upgrade seamlessly as your diner volume grows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {subscriptionPlans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-5 border flex flex-col justify-between transition-all ${
                plan.popular
                  ? "bg-white border-[#2563EB] shadow-2xl ring-2 ring-blue-500/20 scale-102"
                  : "bg-white border-gray-200 shadow-xs hover:border-gray-300"
              }`}
            >
              <div>
                {plan.badge && (
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-100 mb-3">
                    {plan.badge}
                  </span>
                )}
                <h3 className="text-base font-extrabold text-[#1A1A1A]">{plan.name}</h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-black font-mono text-[#1A1A1A]">
                    {plan.priceMonthly === 0 ? "Free" : `$${plan.priceMonthly}`}
                  </span>
                  {plan.priceMonthly > 0 && <span className="text-xs text-gray-400 font-bold">/mo</span>}
                </div>

                <div className="text-xs font-extrabold text-blue-900 bg-blue-50 rounded-xl px-2.5 py-1.5 mt-3 border border-blue-100">
                  Capacity: {plan.customerLimit.toLocaleString()} Profiles
                </div>

                <ul className="mt-4 space-y-2.5 text-xs text-gray-600 font-medium">
                  {plan.features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => {
                    if (plan.id === "FREE") {
                      onOpenRegister();
                    } else {
                      upgradePlan(plan.id);
                      setViewMode("DASHBOARD");
                    }
                  }}
                  className={`w-full py-3 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                    plan.popular
                      ? "bg-[#2563EB] hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25"
                      : "bg-gray-100 hover:bg-gray-200 text-[#1A1A1A]"
                  }`}
                >
                  {plan.id === "FREE" ? "Start Free Trial" : `Select ${plan.name}`}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#1A1A1A] font-extrabold">
            <div className="w-6 h-6 rounded-md bg-[#2563EB] flex items-center justify-center text-white text-xs font-black">
              LT
            </div>
            <span>LoyalBite Retention SaaS</span>
          </div>
          <p className="text-gray-400 font-medium">© 2026 LoyalBite SaaS OS. All rights reserved.</p>
          <div className="flex gap-4">
            <button onClick={() => setViewMode("SUPER_ADMIN")} className="text-gray-500 hover:text-[#1A1A1A] font-bold cursor-pointer">
              Admin Portal
            </button>
            <button onClick={onOpenRegister} className="text-[#2563EB] hover:underline font-bold cursor-pointer">
              Create Account
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

