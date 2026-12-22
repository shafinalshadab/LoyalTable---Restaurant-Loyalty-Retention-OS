import React from "react";
import { useApp } from "../context/AppContext";
import { Crown, ShieldCheck, X, Check, ArrowRight, Zap } from "lucide-react";
import { PlanType } from "../types";

export const CustomerLimitReachedModal: React.FC = () => {
  const { showLimitModal, setShowLimitModal, currentTenant, subscriptionPlans, upgradePlan } = useApp();

  if (!showLimitModal) return null;

  const paidPlans = subscriptionPlans.filter((p) => p.id !== "FREE");

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-6 text-stone-900">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
              <Crown className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-black text-stone-950">
                Customer Limit Reached ({currentTenant.customerLimit} Free Profiles)
              </h2>
              <p className="text-xs text-stone-500">
                All existing customer records, points & loyalty rules remain 100% safe and intact.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLimitModal(false)}
            className="text-stone-400 hover:text-stone-700 p-1.5 rounded-full hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 mb-6 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950 leading-relaxed">
            <strong>Non-Destructive Subscription Lock:</strong> Under our fair-use policy, your existing customer data is never deleted. To continue adding new walk-in guests or importing large customer lists, upgrade to one of our affordable monthly plans.
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {paidPlans.slice(0, 3).map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-4 border flex flex-col justify-between transition-all ${
                plan.popular
                  ? "bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20"
                  : "bg-stone-50 border-stone-200"
              }`}
            >
              <div>
                {plan.popular && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 mb-2 inline-block">
                    Most Popular
                  </span>
                )}
                <h3 className="font-bold text-sm text-stone-900">{plan.name}</h3>
                <div className="mt-2 text-xl font-black text-stone-950">
                  ${plan.priceMonthly} <span className="text-xs font-normal text-stone-500">/mo</span>
                </div>
                <div className="text-[11px] font-bold text-amber-800 mt-1">
                  Up to {plan.customerLimit.toLocaleString()} Customers
                </div>

                <ul className="mt-3 space-y-1.5 text-[11px] text-stone-600">
                  {plan.features.slice(0, 3).map((f, i) => (
                    <li key={i} className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => upgradePlan(plan.id as PlanType)}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${
                    plan.popular
                      ? "bg-gradient-to-r from-amber-600 to-orange-500 text-white hover:from-amber-700 hover:to-orange-600 shadow-sm"
                      : "bg-stone-800 text-white hover:bg-stone-900"
                  }`}
                >
                  Upgrade to {plan.name}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
          <button
            type="button"
            onClick={() => setShowLimitModal(false)}
            className="px-4 py-2 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
