import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Customer, AvailableReward } from "../types";
import {
  X,
  Phone,
  Mail,
  Calendar,
  Gift,
  Coins,
  TrendingUp,
  Receipt,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  Plus,
  Zap,
  Edit2,
  Trash2,
  Award,
  Sparkles,
} from "lucide-react";

interface Props {
  customerId: string | null;
  onClose: () => void;
  onOpenQuickOrderForCustomer: (customerId: string) => void;
}

export const CustomerDetailDrawer: React.FC<Props> = ({
  customerId,
  onClose,
  onOpenQuickOrderForCustomer,
}) => {
  const {
    customers,
    orders,
    loyaltyPrograms,
    currentTenant,
    redeemReward,
    sendManualMessage,
    updateCustomer,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"PROGRESS" | "ORDERS" | "MESSAGES">("PROGRESS");
  const [customMsgText, setCustomMsgText] = useState("");
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesText, setNotesText] = useState("");

  if (!customerId) return null;

  const customer = customers.find((c) => c.id === customerId);
  if (!customer) return null;

  const customerOrders = orders.filter((o) => o.customerId === customer.id);
  const availableRewards = customer.rewards.filter((r) => !r.isUsed);
  const usedRewards = customer.rewards.filter((r) => r.isUsed);

  const handleSendSMS = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMsgText.trim()) return;

    setIsSendingMsg(true);
    setTimeout(() => {
      sendManualMessage(customer.id, "SMS", customMsgText.trim());
      setCustomMsgText("");
      setIsSendingMsg(false);
    }, 400);
  };

  const handleSaveNotes = () => {
    updateCustomer(customer.id, { notes: notesText });
    setIsEditingNotes(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Top Header */}
        <div className="p-5 border-b border-stone-200 bg-stone-50/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-600 to-orange-500 text-white font-black text-lg flex items-center justify-center shadow-xs">
              {customer.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-stone-950">{customer.name}</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 uppercase">
                  {customer.tier} Tier
                </span>
                {customer.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-stone-200 text-stone-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3 text-xs text-stone-500 mt-1">
                <span className="flex items-center gap-1 font-mono font-medium text-stone-800">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  {customer.phone}
                </span>
                {customer.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-stone-400" />
                    {customer.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenQuickOrderForCustomer(customer.id);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>+ Add Purchase</span>
            </button>
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-700 p-2 rounded-lg hover:bg-stone-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Lifetime Stats Strip */}
        <div className="grid grid-cols-4 border-b border-stone-200 bg-white p-4 text-center shrink-0">
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Total Visits</div>
            <div className="text-lg font-black text-stone-900 mt-0.5">{customer.totalOrders}</div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Total Spent</div>
            <div className="text-lg font-black text-amber-700 mt-0.5">
              {currentTenant.currency.symbol}{customer.totalSpent.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Average Bill (AOV)</div>
            <div className="text-lg font-bold text-stone-900 mt-0.5">
              {currentTenant.currency.symbol}{customer.averageOrderValue}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Last Visit</div>
            <div className="text-xs font-semibold text-stone-800 mt-1">
              {customer.lastPurchaseDate || "Never"}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-stone-200 bg-stone-50 px-5 gap-4 shrink-0 text-xs font-bold">
          <button
            onClick={() => setActiveTab("PROGRESS")}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === "PROGRESS"
                ? "border-amber-600 text-amber-700 font-bold"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Loyalty & Reward Wallet ({availableRewards.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("ORDERS")}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === "ORDERS"
                ? "border-amber-600 text-amber-700 font-bold"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Purchase History ({customerOrders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("MESSAGES")}
            className={`py-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === "MESSAGES"
                ? "border-amber-600 text-amber-700 font-bold"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Message Log ({customer.messageHistory?.length || 0})</span>
          </button>
        </div>

        {/* Scrollable Tab Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {activeTab === "PROGRESS" && (
            <div className="space-y-6">
              {/* Active Available Rewards Wallet */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-emerald-600" />
                    <span>Unlocked Rewards Wallet</span>
                  </h3>
                  <span className="text-[11px] text-stone-500">
                    {availableRewards.length} reward{availableRewards.length !== 1 ? "s" : ""} available
                  </span>
                </div>

                {availableRewards.length === 0 ? (
                  <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-stone-500 text-center">
                    No unlocked rewards available right now. Keep recording purchases to unlock!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {availableRewards.map((rew) => (
                      <div
                        key={rew.id}
                        className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-3.5 space-y-2 relative overflow-hidden"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                              {rew.programName}
                            </span>
                            <div className="font-extrabold text-stone-900 text-sm mt-0.5">
                              {rew.rewardTitle}
                            </div>
                          </div>
                          <span className="w-6 h-6 rounded-full bg-emerald-200 text-emerald-900 flex items-center justify-center font-bold text-xs">
                            🎁
                          </span>
                        </div>

                        <div className="text-[11px] text-stone-600 flex items-center justify-between">
                          <span>Expires: {rew.expiresAt ? new Date(rew.expiresAt).toLocaleDateString() : "Never"}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => redeemReward(customer.id, rew.id)}
                          className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs transition-colors"
                        >
                          Manual Redeem at Counter
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Loyalty Programs Progress (Visual Stamp Cards & Spend Meters) */}
              <div>
                <h3 className="font-bold text-stone-900 text-sm mb-3 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>Active Loyalty Programs & Stamp Progress</span>
                </h3>

                <div className="space-y-3">
                  {loyaltyPrograms.map((prog) => {
                    const progressVal = customer.programProgress[prog.id] || 0;

                    if (prog.type === "PURCHASE_COUNT" && prog.targetCount) {
                      const currentInCycle = progressVal % prog.targetCount;
                      const remaining = prog.targetCount - currentInCycle;

                      return (
                        <div
                          key={prog.id}
                          className="bg-white border border-stone-200 rounded-xl p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{prog.icon || "☕"}</span>
                              <div>
                                <div className="font-bold text-stone-900">{prog.name}</div>
                                <div className="text-[11px] text-stone-500">
                                  Reward: <span className="font-semibold text-amber-700">{prog.rewardValueTitle}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-black text-amber-700">
                                {currentInCycle} / {prog.targetCount}
                              </span>
                              <div className="text-[10px] text-stone-500">
                                {remaining === 0 ? "Unlocked!" : `${remaining} more purchase${remaining > 1 ? "s" : ""}`}
                              </div>
                            </div>
                          </div>

                          {/* Visual Stamp Card Grid */}
                          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-1">
                            {Array.from({ length: prog.targetCount }).map((_, idx) => {
                              const isStamped = idx < currentInCycle;
                              return (
                                <div
                                  key={idx}
                                  className={`h-9 rounded-lg flex items-center justify-center font-bold text-xs border transition-all ${
                                    isStamped
                                      ? "bg-amber-600 border-amber-700 text-white shadow-xs"
                                      : "bg-stone-50 border-stone-200 text-stone-400"
                                  }`}
                                >
                                  {isStamped ? (
                                    <span>{prog.icon || "✓"}</span>
                                  ) : (
                                    <span className="text-[10px] font-mono">{idx + 1}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }

                    if (prog.type === "SPENDING_BASED" && prog.targetSpending) {
                      const currentSpendInCycle = progressVal % prog.targetSpending;
                      const remSpend = prog.targetSpending - currentSpendInCycle;
                      const percent = Math.min(100, Math.round((currentSpendInCycle / prog.targetSpending) * 100));

                      return (
                        <div
                          key={prog.id}
                          className="bg-white border border-stone-200 rounded-xl p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{prog.icon || "💰"}</span>
                              <div>
                                <div className="font-bold text-stone-900">{prog.name}</div>
                                <div className="text-[11px] text-stone-500">
                                  Reward: <span className="font-semibold text-blue-700">{prog.rewardValueTitle}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-bold text-stone-900">
                                {currentTenant.currency.symbol}{currentSpendInCycle} / {currentTenant.currency.symbol}{prog.targetSpending}
                              </span>
                              <div className="text-[10px] text-stone-500">
                                Spend {currentTenant.currency.symbol}{remSpend} more to unlock
                              </div>
                            </div>
                          </div>

                          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full transition-all"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              </div>

              {/* Redemptions History */}
              {usedRewards.length > 0 && (
                <div>
                  <h4 className="font-bold text-stone-700 text-xs mb-2">Past Redeemed Rewards</h4>
                  <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden bg-stone-50/50">
                    {usedRewards.map((ur) => (
                      <div key={ur.id} className="p-2.5 flex justify-between items-center text-xs">
                        <div>
                          <div className="font-medium text-stone-800 line-through text-stone-500">
                            {ur.rewardTitle}
                          </div>
                          <div className="text-[10px] text-stone-400">
                            Redeemed on {ur.usedAt ? new Date(ur.usedAt).toLocaleDateString() : ""} • Bill #{ur.usedOrderBillNumber}
                          </div>
                        </div>
                        <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded font-semibold">
                          REDEEMED
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "ORDERS" && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-stone-900">All Purchases ({customerOrders.length})</h3>
                <span className="text-stone-500 text-xs">
                  Lifetime Value: {currentTenant.currency.symbol}{customer.totalSpent}
                </span>
              </div>

              {customerOrders.length === 0 ? (
                <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-stone-500 text-center">
                  No orders recorded yet for this customer.
                </div>
              ) : (
                <div className="space-y-2">
                  {customerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3.5 bg-white border border-stone-200 rounded-xl space-y-2 hover:border-amber-300 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-stone-900">{ord.billNumber}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 font-semibold">
                            {ord.paymentMethod}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-stone-900 text-sm">
                          {currentTenant.currency.symbol}{ord.finalBill}
                        </span>
                      </div>

                      {/* Items list */}
                      <div className="text-[11px] text-stone-500 space-y-0.5 border-t border-stone-100 pt-1.5">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>{it.quantity}× {it.name}</span>
                            <span>{currentTenant.currency.symbol}{it.price * it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-stone-400 pt-1 border-t border-stone-100">
                        <span>Staff: {ord.staffName}</span>
                        <span>{new Date(ord.date).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "MESSAGES" && (
            <div className="space-y-4">
              {/* Direct Composer */}
              <form onSubmit={handleSendSMS} className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl space-y-2">
                <div className="font-bold text-stone-900 flex items-center justify-between">
                  <span>Send Direct Retention SMS</span>
                  <span className="text-[10px] text-stone-500">To: {customer.phone}</span>
                </div>
                <textarea
                  rows={2}
                  value={customMsgText}
                  onChange={(e) => setCustomMsgText(e.target.value)}
                  placeholder={`Hi ${customer.name}, we have a special gift waiting for you at ${currentTenant.name}...`}
                  className="w-full p-2.5 rounded-lg border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex justify-between items-center">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCustomMsgText(`Hi ${customer.name}! We miss you at ${currentTenant.name}. Enjoy 15% off your next visit this week!`)}
                      className="text-[10px] px-2 py-0.5 rounded bg-stone-200 hover:bg-stone-300 font-medium"
                    >
                      + We Miss You
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomMsgText(`Hi ${customer.name}! You are only 1 purchase away from unlocking your Free Reward at ${currentTenant.name}!`)}
                      className="text-[10px] px-2 py-0.5 rounded bg-stone-200 hover:bg-stone-300 font-medium"
                    >
                      + Near Reward
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={isSendingMsg || !customMsgText.trim()}
                    className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5"
                  >
                    <Send className="w-3 h-3" />
                    <span>{isSendingMsg ? "Sending..." : "Dispatch SMS"}</span>
                  </button>
                </div>
              </form>

              {/* Message History */}
              <div className="space-y-2">
                <h4 className="font-bold text-stone-900 text-xs">Automated Message History</h4>
                {(!customer.messageHistory || customer.messageHistory.length === 0) ? (
                  <p className="text-stone-500 text-xs text-center py-4 bg-stone-50 rounded-xl">
                    No messages sent to this customer yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customer.messageHistory.map((m) => (
                      <div key={m.id} className="p-3 bg-white border border-stone-200 rounded-xl space-y-1.5">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded">
                            {m.trigger.replace(/_/g, " ")}
                          </span>
                          <span className="text-stone-400">{new Date(m.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-stone-800 text-xs font-mono bg-stone-50 p-2 rounded border border-stone-100">
                          {m.content}
                        </p>
                        <div className="flex justify-between items-center text-[10px] text-stone-400">
                          <span>Channel: {m.channel}</span>
                          <span className="text-emerald-600 font-semibold">✓ {m.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
