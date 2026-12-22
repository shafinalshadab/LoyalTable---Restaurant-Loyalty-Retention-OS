import React from "react";
import { useApp } from "../context/AppContext";
import {
  LayoutDashboard,
  Users,
  Receipt,
  Gift,
  Tag,
  MessageSquare,
  BarChart3,
  FileSpreadsheet,
  Building2,
  ShieldCheck,
  CreditCard,
  Settings,
  Sparkles,
  Zap,
  Crown,
} from "lucide-react";

export const DashboardSidebar: React.FC = () => {
  const { activeNavTab, setActiveNavTab, currentTenant, customers, setShowLimitModal } = useApp();

  const isFree = currentTenant.plan === "FREE";
  const customerCount = customers.length;
  const maxLimit = currentTenant.customerLimit;

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "customers", label: "Customers", icon: Users, badge: `${customerCount}` },
    { id: "orders", label: "Purchases & POS", icon: Receipt },
    { id: "loyalty", label: "Loyalty Engine", icon: Gift, highlight: true },
    { id: "offers", label: "Offers & AI", icon: Tag, aiBadge: true },
    { id: "messaging", label: "Messaging & SMS", icon: MessageSquare },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "reports", label: "Reports & PDF", icon: FileSpreadsheet },
    { id: "branches", label: "Branches", icon: Building2 },
    { id: "staff", label: "Staff & Audit Log", icon: ShieldCheck },
    { id: "subscription", label: "Subscription Plan", icon: CreditCard, freeBadge: isFree },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#1A1A1A] text-gray-300 flex flex-col shrink-0 border-r border-gray-800">
      {/* Restaurant Profile Mini Header */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center font-black text-white text-xs shrink-0 shadow-md shadow-blue-500/20">
            {currentTenant.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <div className="font-extrabold text-white text-xs truncate tracking-tight">{currentTenant.name}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
              <span>{currentTenant.businessType.split(" ")[0]}</span>
              <span>•</span>
              <span className="text-[#2563EB]">{currentTenant.plan}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNavTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveNavTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#2563EB] text-white shadow-lg shadow-blue-600/30"
                  : "text-gray-400 hover:text-white hover:bg-gray-800/80"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-400"}`} />
                <span className="tracking-tight">{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.aiBadge && (
                  <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full flex items-center gap-0.5 ${
                    isActive ? "bg-white/20 text-white" : "bg-blue-950 text-blue-300 border border-blue-800"
                  }`}>
                    <Sparkles className="w-2.5 h-2.5" />
                    AI
                  </span>
                )}
                {item.freeBadge && (
                  <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-gray-800 text-blue-400 border border-blue-900/50"
                  }`}>
                    50 Free
                  </span>
                )}
                {item.badge && (
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                      isActive ? "bg-black/30 text-white" : "bg-gray-800 text-gray-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Subscription Meter Box */}
      <div className="p-3 border-t border-gray-800 bg-black/40">
        <div
          onClick={() => isFree && setShowLimitModal(true)}
          className={`p-3 rounded-2xl border cursor-pointer transition-all ${
            isFree
              ? customerCount >= maxLimit
                ? "bg-rose-950/40 border-rose-800 text-rose-200"
                : "bg-gray-900/80 border-gray-800 text-gray-300 hover:border-blue-500"
              : "bg-blue-950/40 border-blue-800 text-blue-200"
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-extrabold">
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>{currentTenant.plan} Plan</span>
            </span>
            <span className="font-mono text-gray-400 text-[10px] font-bold">
              {customerCount} / {maxLimit}
            </span>
          </div>

          <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mt-2">
            <div
              className={`h-full rounded-full transition-all ${
                customerCount >= maxLimit ? "bg-rose-500" : "bg-[#2563EB]"
              }`}
              style={{ width: `${Math.min(100, (customerCount / maxLimit) * 100)}%` }}
            />
          </div>

          {isFree && (
            <div className="text-[10px] text-blue-400 font-extrabold uppercase tracking-wider mt-2 text-center hover:underline">
              Upgrade Capacity &rarr;
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
