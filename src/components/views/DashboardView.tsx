import React from "react";
import { useApp } from "../../context/AppContext";
import {
  Users,
  Receipt,
  Gift,
  TrendingUp,
  Zap,
  Sparkles,
  ArrowUpRight,
  Plus,
  Send,
  CheckCircle2,
  Clock,
  Coins,
  ChevronRight,
  Phone,
  MessageSquare,
  Flame,
} from "lucide-react";

interface Props {
  onOpenQuickOrder: () => void;
  onOpenAddCustomer: () => void;
  onSelectCustomer: (customerId: string) => void;
}

export const DashboardView: React.FC<Props> = ({
  onOpenQuickOrder,
  onOpenAddCustomer,
  onSelectCustomer,
}) => {
  const {
    currentTenant,
    customers,
    orders,
    loyaltyPrograms,
    getNearRewardCustomers,
    sendManualMessage,
    setActiveNavTab,
  } = useApp();

  const nearRewardList = getNearRewardCustomers();

  // Metrics
  const todayIso = new Date().toISOString().split("T")[0];
  const todayOrders = orders.filter((o) => o.date.startsWith(todayIso));
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.finalBill, 0);

  const totalSpentAll = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const repeatCustomersCount = customers.filter((c) => c.totalOrders > 1).length;
  const repeatRate = customers.length > 0 ? Math.round((repeatCustomersCount / customers.length) * 100) : 0;

  const totalAvailableRewards = customers.reduce(
    (sum, c) => sum + c.rewards.filter((r) => !r.isUsed).length,
    0
  );

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Banner / Quick Action Bar */}
      <div className="bg-[#1A1A1A] text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-gray-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Welcome back to <span className="text-[#2563EB]">{currentTenant.name}</span>
            </h1>
            <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2.5 py-0.5 rounded-full">
              Retention OS
            </span>
          </div>
          <p className="text-xs text-gray-400 font-medium mt-1">
            Tracking diner loyalty milestones, 1-click reward vouchers, and automated visit nudges in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={onOpenAddCustomer}
            className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-extrabold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-gray-400" />
            <span>+ Add Customer</span>
          </button>

          <button
            onClick={onOpenQuickOrder}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-xs shadow-lg shadow-blue-500/25 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>+ Quick Purchase POS</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px] font-extrabold uppercase tracking-wider">
            <span>Today's Sales</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-[#1A1A1A] mt-2 tracking-tight">
            {currentTenant.currency.symbol}{todayRevenue.toLocaleString()}
          </div>
          <div className="text-[11px] text-gray-500 font-medium mt-1 flex items-center gap-1">
            <span className="font-bold text-[#1A1A1A]">{todayOrders.length} bills</span> recorded today
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px] font-extrabold uppercase tracking-wider">
            <span>Active Diners</span>
            <div className="w-8 h-8 rounded-xl bg-gray-100 text-[#1A1A1A] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-[#1A1A1A] mt-2 tracking-tight">
            {customers.length}
          </div>
          <div className="text-[11px] text-gray-500 font-medium mt-1 flex items-center gap-1">
            <span className="font-bold text-[#1A1A1A]">{customers.filter((c) => c.tier !== "BRONZE").length} VIP</span> profiles
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px] font-extrabold uppercase tracking-wider">
            <span>Repeat Diner Rate</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-emerald-600 mt-2 tracking-tight">
            {repeatRate}%
          </div>
          <div className="text-[11px] text-gray-500 font-medium mt-1">
            {repeatCustomersCount} customers visited 2+ times
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400 text-[10px] font-extrabold uppercase tracking-wider">
            <span>Rewards Ready</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-[#2563EB] mt-2 tracking-tight">
            {totalAvailableRewards}
          </div>
          <div className="text-[11px] text-gray-500 font-medium mt-1">
            In customer digital wallets
          </div>
        </div>
      </div>

      {/* SUPERPOWER RETENTION MODULE: "🎯 Customers Near Reward" */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/20">
              🎯
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-[#1A1A1A] tracking-tight">
                  Customers Near Reward
                </h2>
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#2563EB] px-2 py-0.5 rounded-full border border-blue-100">
                  High-Retention Segment
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                These diners are only 1–2 visits or a small purchase away from unlocking their milestone.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveNavTab("customers")}
            className="text-xs text-[#2563EB] font-extrabold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All ({nearRewardList.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {nearRewardList.length === 0 ? (
          <div className="p-6 bg-[#F8FAFC] rounded-2xl border border-gray-200/60 text-gray-500 text-xs text-center font-medium">
            No customers currently in the near-reward window. As new bills are added, they will appear here automatically!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {nearRewardList.slice(0, 3).map((item, idx) => (
              <div
                key={idx}
                className="bg-[#F8FAFC] p-4 rounded-2xl border border-gray-200/80 hover:border-[#2563EB] hover:bg-white transition-all flex flex-col justify-between space-y-3 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => onSelectCustomer(item.customer.id)}
                      className="font-extrabold text-[#1A1A1A] hover:text-[#2563EB] text-xs text-left cursor-pointer"
                    >
                      {item.customer.name}
                    </button>
                    <span className="text-[11px] font-mono text-gray-400 font-bold">
                      {item.customer.phone}
                    </span>
                  </div>

                  <div className="mt-2.5 p-2.5 bg-white rounded-xl border border-gray-100 space-y-1 shadow-xs">
                    <div className="text-[10px] uppercase font-extrabold tracking-wider text-[#2563EB]">
                      {item.programName}
                    </div>
                    <div className="flex justify-between text-xs font-black font-mono text-[#1A1A1A]">
                      <span>{item.progressText}</span>
                      <span className="text-emerald-600">
                        {item.remainingText}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-500 font-medium">
                      Reward: <span className="font-bold text-[#1A1A1A]">{item.rewardTitle}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      sendManualMessage(
                        item.customer.id,
                        "SMS",
                        `Hi ${item.customer.name}! You are only ${item.remainingText} away from unlocking your ${item.rewardTitle} at ${currentTenant.name}! Visit us today 🎁`,
                        "REWARD_ALMOST_REACHED"
                      );
                      alert(`Nudge SMS sent to ${item.customer.name}!`);
                    }}
                    className="flex-1 py-2 bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-blue-500/20"
                  >
                    <Send className="w-3 h-3" />
                    <span>Send SMS Nudge</span>
                  </button>

                  <button
                    onClick={() => onSelectCustomer(item.customer.id)}
                    className="px-3 py-2 bg-white hover:bg-gray-100 text-[#1A1A1A] font-extrabold rounded-xl text-[11px] border border-gray-200 cursor-pointer shadow-xs"
                  >
                    Wallet
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom 2-Column: Active Loyalty Rules & Recent POS Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Active Loyalty Rules */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-sm font-extrabold text-[#1A1A1A] tracking-tight">Active Loyalty Programs</h2>
            </div>
            <button
              onClick={() => setActiveNavTab("loyalty")}
              className="text-xs text-[#2563EB] font-extrabold hover:underline cursor-pointer"
            >
              Manage Rules &rarr;
            </button>
          </div>

          <div className="space-y-2.5">
            {loyaltyPrograms.map((prog) => (
              <div
                key={prog.id}
                className="p-3.5 rounded-2xl border border-gray-100 bg-[#F8FAFC] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{prog.icon || "🎁"}</span>
                  <div>
                    <div className="font-extrabold text-[#1A1A1A] text-xs">{prog.name}</div>
                    <div className="text-[11px] text-gray-500 font-medium">{prog.description}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[9px] font-extrabold uppercase tracking-wider border border-emerald-100">
                    {prog.active ? "ACTIVE" : "PAUSED"}
                  </span>
                  <div className="text-xs font-black font-mono text-[#1A1A1A] mt-1">
                    {prog.reward}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recent Purchase Orders */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#1A1A1A]" />
              <h2 className="text-sm font-extrabold text-[#1A1A1A] tracking-tight">Recent Counter Purchases</h2>
            </div>
            <button
              onClick={() => setActiveNavTab("orders")}
              className="text-xs text-[#2563EB] font-extrabold hover:underline cursor-pointer"
            >
              All Orders &rarr;
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-xs font-medium">
              No orders recorded yet. Click "+ Quick Purchase POS" to record the first bill.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 text-xs">
              {recentOrders.map((ord) => (
                <div key={ord.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-[#1A1A1A]">{ord.billNumber}</span>
                      <button
                        onClick={() => onSelectCustomer(ord.customerId)}
                        className="text-gray-700 font-bold hover:text-[#2563EB] cursor-pointer"
                      >
                        {ord.customerName}
                      </button>
                    </div>
                    <div className="text-[10px] text-gray-400 font-medium mt-0.5">
                      {new Date(ord.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} • {ord.paymentMethod} • Staff: {ord.staffName}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-black text-sm text-[#1A1A1A]">
                      {currentTenant.currency.symbol}{ord.finalBill}
                    </div>
                    {ord.unlockedRewards && ord.unlockedRewards.length > 0 && (
                      <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider">
                        🎉 Unlocked Reward
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
