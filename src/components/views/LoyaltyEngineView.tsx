import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { LoyaltyProgram, LoyaltyRuleType, RewardType } from "../../types";
import {
  Gift,
  Plus,
  Coins,
  Award,
  Sparkles,
  Check,
  X,
  Trash2,
  Sliders,
  TrendingUp,
  Percent,
  Calendar,
  Layers,
} from "lucide-react";

export const LoyaltyEngineView: React.FC = () => {
  const {
    loyaltyPrograms,
    currentTenant,
    addLoyaltyProgram,
    toggleLoyaltyProgram,
    deleteLoyaltyProgram,
  } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Program Form State
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("☕");
  const [type, setType] = useState<LoyaltyRuleType>("PURCHASE_COUNT");
  const [description, setDescription] = useState("");
  const [targetCount, setTargetCount] = useState(10);
  const [targetSpending, setTargetSpending] = useState(5000);
  const [specificItemName, setSpecificItemName] = useState("");
  const [rewardType, setRewardType] = useState<RewardType>("FREE_ITEM");
  const [rewardValueTitle, setRewardValueTitle] = useState("1 Free Item");
  const [freeItemName, setFreeItemName] = useState("");
  const [discountPercent, setDiscountPercent] = useState(10);
  const [flatDiscountAmount, setFlatDiscountAmount] = useState(200);
  const [expiryDays, setExpiryDays] = useState(30);
  const [minPurchaseRequired, setMinPurchaseRequired] = useState(100);

  // Profit Simulator State
  const [simVisits, setSimVisits] = useState(10);
  const [simAvgBill, setSimAvgBill] = useState(280);
  const [simRewardCost, setSimRewardCost] = useState(80);

  const simGrossSpend = simVisits * simAvgBill;
  const simEffectiveDiscount = Math.round((simRewardCost / simGrossSpend) * 100 * 10) / 10;
  const simNetProfit = simGrossSpend - simRewardCost;
  const simMargin = Math.round((simNetProfit / simGrossSpend) * 100 * 10) / 10;

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addLoyaltyProgram({
      name: name.trim(),
      icon,
      type,
      description: description.trim() || `Reward after completing ${type === "PURCHASE_COUNT" ? targetCount + " visits" : currentTenant.currency.symbol + targetSpending + " spend"}`,
      targetCount: type === "PURCHASE_COUNT" || type === "ITEM_SPECIFIC" ? targetCount : undefined,
      targetSpending: type === "SPENDING_BASED" || type === "FRACTIONAL_BILL" ? targetSpending : undefined,
      specificItemName: type === "ITEM_SPECIFIC" ? specificItemName.trim() : undefined,
      rewardType,
      rewardValueTitle: rewardValueTitle.trim() || (rewardType === "FREE_ITEM" ? freeItemName || "Free Gift" : `${discountPercent}% Discount`),
      freeItemName: rewardType === "FREE_ITEM" ? freeItemName.trim() : undefined,
      discountPercent: rewardType === "PERCENT_DISCOUNT" ? discountPercent : undefined,
      flatDiscountAmount: rewardType === "FLAT_DISCOUNT" ? flatDiscountAmount : undefined,
      expiryDays,
      minPurchaseRequired,
      active: true,
    });

    setIsCreateModalOpen(false);
    setName("");
    setDescription("");
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Multi-Rule Loyalty Engine</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
              {loyaltyPrograms.filter((p) => p.active).length} Active Rules
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Configure stamp cards, spend-based cashbacks, item milestones, and test profit margins in real-time.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Loyalty Program</span>
        </button>
      </div>

      {/* Loyalty Programs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loyaltyPrograms.map((prog) => (
          <div
            key={prog.id}
            className={`rounded-2xl p-5 border transition-all flex flex-col justify-between ${
              prog.active
                ? "bg-white border-stone-200 shadow-xs hover:border-amber-400"
                : "bg-stone-50 border-stone-200 opacity-60"
            }`}
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-2 bg-amber-50 rounded-xl">{prog.icon || "🎁"}</span>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
                      {prog.type.replace(/_/g, " ")}
                    </span>
                    <h2 className="font-extrabold text-stone-950 text-base mt-1">{prog.name}</h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleLoyaltyProgram(prog.id)}
                    className={`px-2.5 py-1 rounded-full font-bold text-[10px] transition-colors ${
                      prog.active
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-stone-200 text-stone-600 hover:bg-stone-300"
                    }`}
                  >
                    {prog.active ? "ACTIVE" : "PAUSED"}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete program ${prog.name}?`)) {
                        deleteLoyaltyProgram(prog.id);
                      }
                    }}
                    className="text-stone-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-stone-600 mt-3 leading-relaxed">{prog.description}</p>

              {/* Requirement & Reward Details */}
              <div className="mt-4 p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-stone-500 font-medium">Target Milestone:</span>
                  <span className="font-bold text-stone-900">
                    {prog.type === "PURCHASE_COUNT"
                      ? `${prog.targetCount} purchases / visits`
                      : prog.type === "SPENDING_BASED"
                      ? `${currentTenant.currency.symbol}${prog.targetSpending?.toLocaleString()} spent`
                      : prog.type === "ITEM_SPECIFIC"
                      ? `Buy ${prog.targetCount}× ${prog.specificItemName}`
                      : "Special condition"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 font-medium">Reward Unlocked:</span>
                  <span className="font-bold text-amber-700">{prog.rewardValueTitle}</span>
                </div>
                <div className="flex justify-between text-[11px] text-stone-400 pt-1 border-t border-stone-200">
                  <span>Min Bill: {currentTenant.currency.symbol}{prog.minPurchaseRequired || 0}</span>
                  <span>Validity: {prog.expiryDays ? `${prog.expiryDays} days` : "No expiry"}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
              <span>Automatic counter evaluation</span>
              <span className="text-emerald-600 font-semibold">Instant SMS on unlock ✓</span>
            </div>
          </div>
        ))}
      </div>

      {/* LOYALTY PROGRAM PROFIT & MARGIN SIMULATOR */}
      <div className="bg-gradient-to-br from-stone-900 to-stone-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Loyalty Program Profit & Margin Simulator</h2>
              <p className="text-xs text-stone-400">
                Calculate the exact unit economics, cost of reward, and net profit margin of your loyalty program.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-amber-400 bg-amber-950 border border-amber-800 px-2.5 py-1 rounded-full self-start sm:self-auto">
            LIVE SIMULATION
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between font-bold text-stone-200 mb-1.5">
                <span>Target Purchases / Stamps (e.g. Buy 10)</span>
                <span className="text-amber-400 font-mono text-sm">{simVisits} visits</span>
              </div>
              <input
                type="range"
                min="3"
                max="20"
                value={simVisits}
                onChange={(e) => setSimVisits(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between font-bold text-stone-200 mb-1.5">
                <span>Average Bill per Visit</span>
                <span className="text-amber-400 font-mono text-sm">{currentTenant.currency.symbol}{simAvgBill}</span>
              </div>
              <input
                type="range"
                min="100"
                max="2000"
                step="20"
                value={simAvgBill}
                onChange={(e) => setSimAvgBill(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between font-bold text-stone-200 mb-1.5">
                <span>Cost of Free Reward Item to Restaurant (COGS)</span>
                <span className="text-rose-400 font-mono text-sm">{currentTenant.currency.symbol}{simRewardCost}</span>
              </div>
              <input
                type="range"
                min="20"
                max="500"
                step="10"
                value={simRewardCost}
                onChange={(e) => setSimRewardCost(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="bg-stone-850 rounded-2xl p-5 border border-stone-700 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                Customer Lifetime Spend in 1 Cycle
              </div>
              <div className="text-3xl font-black text-amber-400 mt-1 font-mono">
                {currentTenant.currency.symbol}{simGrossSpend.toLocaleString()}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-stone-700 pt-4 text-center">
              <div>
                <div className="text-[10px] text-stone-400">Effective Discount</div>
                <div className="text-lg font-bold text-emerald-400 font-mono mt-0.5">
                  {simEffectiveDiscount}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-stone-400">Net Profit Margin</div>
                <div className="text-lg font-bold text-white font-mono mt-0.5">
                  {simMargin}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-stone-400">Net Revenue</div>
                <div className="text-lg font-bold text-amber-300 font-mono mt-0.5">
                  {currentTenant.currency.symbol}{simNetProfit.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-stone-400 bg-stone-900 p-2.5 rounded-xl border border-stone-800">
              💡 <strong>Insight:</strong> For every {currentTenant.currency.symbol}{simRewardCost} reward given, the customer spends {currentTenant.currency.symbol}{simGrossSpend}. You maintain a {simMargin}% retention margin.
            </div>
          </div>
        </div>
      </div>

      {/* Create Loyalty Program Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-6 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-sm">Create New Loyalty Program</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProgram} className="space-y-3.5">
              <div className="grid grid-cols-4 gap-2">
                <div className="col-span-3">
                  <label className="block font-bold text-stone-700 mb-1">Program Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VIP Coffee Club"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-medium focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Icon</label>
                  <select
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg border border-stone-300 text-base bg-white"
                  >
                    <option value="☕">☕</option>
                    <option value="🍔">🍔</option>
                    <option value="🍕">🍕</option>
                    <option value="🥤">🥤</option>
                    <option value="🎁">🎁</option>
                    <option value="💰">💰</option>
                    <option value="⭐">⭐</option>
                    <option value="🎂">🎂</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Rule Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as LoyaltyRuleType)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-medium bg-white"
                >
                  <option value="PURCHASE_COUNT">Buy X Visits / Orders &rarr; Get Reward</option>
                  <option value="SPENDING_BASED">Spend ${`{X}`} Total &rarr; Get Discount / Perk</option>
                  <option value="ITEM_SPECIFIC">Buy X Specific Items (e.g. 5 Cappuccinos) &rarr; Get Free Item</option>
                  <option value="BIRTHDAY_REWARD">Birthday Month Special Gift</option>
                  <option value="REFERRAL_REWARD">Friend Referral Perk</option>
                </select>
              </div>

              {type === "PURCHASE_COUNT" && (
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Target Purchases / Stamps</label>
                  <input
                    type="number"
                    min="2"
                    max="50"
                    value={targetCount}
                    onChange={(e) => setTargetCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-bold"
                  />
                </div>
              )}

              {type === "SPENDING_BASED" && (
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Target Cumulative Spending ({currentTenant.currency.symbol})</label>
                  <input
                    type="number"
                    step="100"
                    value={targetSpending}
                    onChange={(e) => setTargetSpending(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-bold"
                  />
                </div>
              )}

              {type === "ITEM_SPECIFIC" && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Specific Item Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Cappuccino"
                      value={specificItemName}
                      onChange={(e) => setSpecificItemName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Target Quantity</label>
                    <input
                      type="number"
                      min="2"
                      value={targetCount}
                      onChange={(e) => setTargetCount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Reward Type</label>
                  <select
                    value={rewardType}
                    onChange={(e) => setRewardType(e.target.value as RewardType)}
                    className="w-full px-2 py-2 rounded-lg border border-stone-300 bg-white font-medium"
                  >
                    <option value="FREE_ITEM">Free Item</option>
                    <option value="PERCENT_DISCOUNT">Percentage Discount (%)</option>
                    <option value="FLAT_DISCOUNT">Flat Amount Discount ({currentTenant.currency.symbol})</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Reward Title</label>
                  <input
                    type="text"
                    placeholder="e.g. 1 Free Burger or 10% OFF"
                    value={rewardValueTitle}
                    onChange={(e) => setRewardValueTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Reward Validity (Days)</label>
                  <input
                    type="number"
                    value={expiryDays}
                    onChange={(e) => setExpiryDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Min Bill Amount ({currentTenant.currency.symbol})</label>
                  <input
                    type="number"
                    value={minPurchaseRequired}
                    onChange={(e) => setMinPurchaseRequired(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
                >
                  Save Loyalty Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
