import React from "react";
import { useApp } from "../../context/AppContext";
import { CreditCard, Check, Crown, Zap, ShieldCheck, Sparkles, Building2 } from "lucide-react";

export const SubscriptionView: React.FC = () => {
  const { currentTenant, customers, upgradePlan } = useApp();

  const customerCount = customers.length;
  const maxLimit = currentTenant.customerLimit;
  const isFree = currentTenant.plan === "FREE";

  const plans = [
    {
      id: "FREE",
      name: "Starter Trial",
      price: "৳0",
      period: "forever",
      description: "Ideal for testing retention with your first 50 diners.",
      customerLimit: 50,
      features: [
        "Up to 50 Customer Profiles (Soft Lock on limit)",
        "Basic POS Purchase Counter",
        "Stamp Card Loyalty Program",
        "Manual SMS Dispatch",
        "1 Branch Location",
        "Standard Analytics",
      ],
      current: currentTenant.plan === "FREE",
    },
    {
      id: "PRO",
      name: "Growth Pro",
      price: "৳2,999",
      period: "per month",
      description: "For busy restaurants scaling repeat customer revenue.",
      customerLimit: 10000,
      highlight: true,
      features: [
        "Unlimited Customer Profiles (10,000+)",
        "Automated SMS & WhatsApp Webhooks",
        "Near-Reward & Birthday Automated Nudges",
        "Multi-Rule Loyalty & Profit Simulator",
        "Gemini AI Offer Generator",
        "Up to 3 Branch Locations",
        "Staff PINs & Immutable Audit Logs",
        "Priority Support",
      ],
      current: currentTenant.plan === "PRO",
    },
    {
      id: "ENTERPRISE",
      name: "Enterprise Multi-Chain",
      price: "৳5,999",
      period: "per month",
      description: "For franchises, cloud kitchens & multi-location food groups.",
      customerLimit: 100000,
      features: [
        "Everything in Pro",
        "Unlimited Branch Locations & Cross-Outlet Loyalty",
        "Dedicated SMS Masking Sender ID",
        "Custom API & POS Integration",
        "Custom Domain & White-labeling",
        "Dedicated Account Manager",
      ],
      current: currentTenant.plan === "ENTERPRISE",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-stone-950">Subscription & Capacity Management</h1>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
            Current Tier: {currentTenant.plan}
          </span>
        </div>
        <p className="text-xs text-stone-500 mt-0.5">
          Transparent pricing designed for restaurants. First 50 customers are completely free.
        </p>
      </div>

      {/* Customer Capacity Meter Card */}
      <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-stone-900">Customer Capacity Usage</h2>
            <p className="text-xs text-stone-500">
              {customerCount} of {maxLimit} customer profiles active in database
            </p>
          </div>

          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              customerCount >= maxLimit
                ? "bg-rose-100 text-rose-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {customerCount >= maxLimit ? "Limit Reached (Soft-Locked)" : "Active & Ready"}
          </span>
        </div>

        <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              customerCount >= maxLimit ? "bg-rose-600" : "bg-amber-500"
            }`}
            style={{ width: `${Math.min(100, (customerCount / maxLimit) * 100)}%` }}
          />
        </div>

        {isFree && customerCount >= maxLimit && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-900 text-xs rounded-xl">
            <strong>Capacity Limit Reached:</strong> You have recorded 50 customers. Existing customer loyalty points and past orders remain fully intact. To add new customer profiles and unlock automatic SMS triggers, upgrade to <strong>Growth Pro</strong>.
          </div>
        )}
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`rounded-3xl p-6 border flex flex-col justify-between relative transition-all ${
              p.highlight
                ? "bg-stone-900 text-white border-amber-500 shadow-xl ring-2 ring-amber-500/20"
                : "bg-white text-stone-900 border-stone-200 shadow-xs"
            }`}
          >
            {p.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-stone-950 font-black text-[10px] uppercase tracking-wider px-3 py-0.5 rounded-full shadow-md">
                Most Popular for Restaurants
              </span>
            )}

            <div>
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">{p.name}</h3>
                {p.current && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      p.highlight ? "bg-amber-400 text-stone-950" : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    Active Plan
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-black font-mono">{p.price}</span>
                <span className={`text-xs ${p.highlight ? "text-stone-400" : "text-stone-500"}`}>
                  /{p.period}
                </span>
              </div>

              <p className={`text-xs mt-2 ${p.highlight ? "text-stone-400" : "text-stone-600"}`}>
                {p.description}
              </p>

              <div className={`mt-6 space-y-2.5 text-xs pt-4 border-t ${p.highlight ? "border-stone-800" : "border-stone-100"}`}>
                {p.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        p.highlight ? "text-amber-400" : "text-emerald-600"
                      }`}
                    />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6">
              {p.current ? (
                <button
                  disabled
                  className={`w-full py-2.5 rounded-xl font-bold text-xs ${
                    p.highlight
                      ? "bg-stone-800 text-stone-400"
                      : "bg-stone-100 text-stone-500"
                  }`}
                >
                  Current Active Plan
                </button>
              ) : (
                <button
                  onClick={() => upgradePlan(p.id as any)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition-all active:scale-95 ${
                    p.highlight
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-stone-950 font-black"
                      : "bg-stone-900 hover:bg-black text-white"
                  }`}
                >
                  Upgrade to {p.name}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
