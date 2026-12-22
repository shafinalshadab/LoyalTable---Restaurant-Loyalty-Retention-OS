import React from "react";
import { useApp } from "../../context/AppContext";
import {
  BarChart3,
  TrendingUp,
  Users,
  Repeat,
  Sparkles,
  Calendar,
  Gift,
  Coins,
  Layers,
  Award,
} from "lucide-react";

export const AnalyticsView: React.FC = () => {
  const { currentTenant, customers, orders, loyaltyPrograms } = useApp();

  const totalRevenue = orders.reduce((sum, o) => sum + o.finalBill, 0);
  const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

  const repeatCustomers = customers.filter((c) => c.totalOrders > 1).length;
  const repeatRate = customers.length > 0 ? Math.round((repeatCustomers / customers.length) * 100) : 0;

  const totalRewardsIssued = customers.reduce((sum, c) => sum + c.rewards.length, 0);
  const totalRewardsRedeemed = customers.reduce(
    (sum, c) => sum + c.rewards.filter((r) => r.isUsed).length,
    0
  );
  const redemptionRate = totalRewardsIssued > 0 ? Math.round((totalRewardsRedeemed / totalRewardsIssued) * 100) : 0;

  // Tier counts
  const platinumCount = customers.filter((c) => c.tier === "PLATINUM").length;
  const goldCount = customers.filter((c) => c.tier === "GOLD").length;
  const silverCount = customers.filter((c) => c.tier === "SILVER").length;
  const bronzeCount = customers.filter((c) => c.tier === "BRONZE").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-stone-950">Retention Analytics & Cohort Intelligence</h1>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
            Real-time Metrics
          </span>
        </div>
        <p className="text-xs text-stone-500 mt-0.5">
          Deep dive into repeat visit frequencies, customer lifetime values, and reward redemption economics.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="text-stone-500 text-xs font-medium">Customer Lifetime Value (Avg)</div>
          <div className="text-2xl font-black text-stone-900 mt-1">
            {currentTenant.currency.symbol}
            {customers.length > 0
              ? Math.round(customers.reduce((s, c) => s + c.totalSpent, 0) / customers.length).toLocaleString()
              : 0}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">
            +18% higher with Loyalty
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="text-stone-500 text-xs font-medium">Repeat Diner Rate</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{repeatRate}%</div>
          <div className="text-[11px] text-stone-500 mt-1">{repeatCustomers} diners returned &gt;1 time</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="text-stone-500 text-xs font-medium">Average Order Value</div>
          <div className="text-2xl font-black text-stone-900 mt-1">
            {currentTenant.currency.symbol}{avgOrderValue}
          </div>
          <div className="text-[11px] text-stone-500 mt-1">Across all recorded bills</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="text-stone-500 text-xs font-medium">Reward Redemption Velocity</div>
          <div className="text-2xl font-black text-amber-700 mt-1">{redemptionRate}%</div>
          <div className="text-[11px] text-stone-500 mt-1">
            {totalRewardsRedeemed} of {totalRewardsIssued} rewards claimed
          </div>
        </div>
      </div>

      {/* Cohort Retention Table & Tier Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Cohort Retention (2 Cols) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900">Cohort Retention Performance</h2>
            <span className="text-[11px] text-stone-400">Monthly Diner Cohorts</span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-center">
              <thead className="bg-stone-50 text-stone-500 font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-2.5 text-left">Acquisition Month</th>
                  <th className="p-2.5">Diners</th>
                  <th className="p-2.5">Month 1</th>
                  <th className="p-2.5">Month 2</th>
                  <th className="p-2.5">Month 3</th>
                  <th className="p-2.5">Month 4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                <tr>
                  <td className="p-2.5 text-left font-bold text-stone-800">January 2026</td>
                  <td className="p-2.5 font-mono">42</td>
                  <td className="p-2.5 bg-emerald-100 text-emerald-900 font-bold">100%</td>
                  <td className="p-2.5 bg-emerald-50 text-emerald-800 font-semibold">68%</td>
                  <td className="p-2.5 bg-amber-50 text-amber-800 font-semibold">54%</td>
                  <td className="p-2.5 bg-amber-50 text-amber-800 font-semibold">49%</td>
                </tr>
                <tr>
                  <td className="p-2.5 text-left font-bold text-stone-800">February 2026</td>
                  <td className="p-2.5 font-mono">56</td>
                  <td className="p-2.5 bg-emerald-100 text-emerald-900 font-bold">100%</td>
                  <td className="p-2.5 bg-emerald-50 text-emerald-800 font-semibold">72%</td>
                  <td className="p-2.5 bg-amber-50 text-amber-800 font-semibold">58%</td>
                  <td className="p-2.5 text-stone-300">-</td>
                </tr>
                <tr>
                  <td className="p-2.5 text-left font-bold text-stone-800">March 2026</td>
                  <td className="p-2.5 font-mono">68</td>
                  <td className="p-2.5 bg-emerald-100 text-emerald-900 font-bold">100%</td>
                  <td className="p-2.5 bg-emerald-50 text-emerald-800 font-semibold">76%</td>
                  <td className="p-2.5 text-stone-300">-</td>
                  <td className="p-2.5 text-stone-300">-</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-stone-500">
            Diners in loyalty programs show 2.4× higher Month-2 retention than one-time unregistered guests.
          </p>
        </div>

        {/* Right: Tier Breakdown (1 Col) */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900">VIP Tier Breakdown</h2>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold text-stone-800">
                <span>Platinum VIP (&gt;15 visits)</span>
                <span className="font-mono text-purple-700 font-bold">{platinumCount}</span>
              </div>
              <div className="w-full h-2 bg-stone-100 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-purple-600 rounded-full"
                  style={{ width: `${customers.length ? (platinumCount / customers.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-stone-800">
                <span>Gold Tier (8–14 visits)</span>
                <span className="font-mono text-amber-700 font-bold">{goldCount}</span>
              </div>
              <div className="w-full h-2 bg-stone-100 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${customers.length ? (goldCount / customers.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-stone-800">
                <span>Silver Tier (3–7 visits)</span>
                <span className="font-mono text-slate-700 font-bold">{silverCount}</span>
              </div>
              <div className="w-full h-2 bg-stone-100 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-slate-400 rounded-full"
                  style={{ width: `${customers.length ? (silverCount / customers.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-stone-800">
                <span>Bronze Tier (1–2 visits)</span>
                <span className="font-mono text-stone-600 font-bold">{bronzeCount}</span>
              </div>
              <div className="w-full h-2 bg-stone-100 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full bg-stone-300 rounded-full"
                  style={{ width: `${customers.length ? (bronzeCount / customers.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
