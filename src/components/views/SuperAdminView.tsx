import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { ShieldCheck, Building2, Users, DollarSign, ArrowRight, Lock, Unlock, Zap, CheckCircle2 } from "lucide-react";

export const SuperAdminView: React.FC = () => {
  const { allTenants, currentTenantId, switchTenant, setIsSuperAdminMode } = useApp();

  const totalTenants = allTenants.length;
  const proTenants = allTenants.filter((t) => t.plan === "PRO" || t.plan === "ENTERPRISE").length;
  const estimatedMRR = allTenants.reduce((sum, t) => {
    if (t.plan === "PRO") return sum + 2999;
    if (t.plan === "ENTERPRISE") return sum + 5999;
    return sum;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Super Admin Banner */}
      <div className="bg-stone-900 text-white p-6 rounded-3xl border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">SaaS Super Admin Control Center</h1>
            <p className="text-xs text-stone-400">
              Platform-wide tenant overview, subscription statuses, and multi-tenant switcher.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsSuperAdminMode(false)}
          className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs"
        >
          Exit Super Admin
        </button>
      </div>

      {/* SaaS Platform KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="text-xs text-stone-500 font-semibold">Total Onboarded Restaurants</div>
          <div className="text-2xl font-black text-stone-900 mt-1">{totalTenants}</div>
          <div className="text-[11px] text-stone-500 mt-1">Multi-tenant instances</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="text-xs text-stone-500 font-semibold">Paid Subscriptions (Pro / Enterprise)</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{proTenants}</div>
          <div className="text-[11px] text-stone-500 mt-1">
            {Math.round((proTenants / totalTenants) * 100)}% Conversion from Free 50 Trial
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="text-xs text-stone-500 font-semibold">Monthly Recurring Revenue (MRR)</div>
          <div className="text-2xl font-black text-amber-700 mt-1">৳{estimatedMRR.toLocaleString()}</div>
          <div className="text-[11px] text-stone-500 mt-1">Annual Run Rate: ৳{(estimatedMRR * 12).toLocaleString()}</div>
        </div>
      </div>

      {/* Tenants Table */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-stone-900">Tenant Restaurant Directory</h2>

        <div className="border border-stone-200 rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-stone-50 text-stone-500 font-semibold border-b border-stone-200">
              <tr>
                <th className="p-3">Restaurant Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Plan Tier</th>
                <th className="p-3">Customer Limit</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {allTenants.map((t) => {
                const isCurrent = t.id === currentTenantId;

                return (
                  <tr key={t.id} className="hover:bg-stone-50">
                    <td className="p-3 font-bold text-stone-900">
                      {t.name}
                      {isCurrent && (
                        <span className="ml-2 text-[9px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-semibold">
                          Active Dashboard
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-stone-600">{t.businessType}</td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          t.plan === "ENTERPRISE"
                            ? "bg-purple-100 text-purple-800"
                            : t.plan === "PRO"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {t.plan}
                      </span>
                    </td>
                    <td className="p-3 font-mono">{t.customerLimit.toLocaleString()} cap</td>
                    <td className="p-3">
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        HEALTHY
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          switchTenant(t.id);
                          setIsSuperAdminMode(false);
                        }}
                        className="px-3 py-1 bg-stone-900 hover:bg-black text-white font-bold rounded-lg text-xs"
                      >
                        Login as Restaurant &rarr;
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
