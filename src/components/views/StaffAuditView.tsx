import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { ShieldCheck, Plus, User, Key, Clock, FileText, Check, X, Lock } from "lucide-react";
import { StaffMember, AuditLogAction } from "../../types";

export const StaffAuditView: React.FC = () => {
  const { currentTenant, addStaffMember, auditLogs } = useApp();

  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"OWNER" | "MANAGER" | "CASHIER">("CASHIER");
  const [pin, setPin] = useState("1234");
  const [actionFilter, setActionFilter] = useState<string>("ALL");

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addStaffMember({
      name: name.trim(),
      email: email.trim() || undefined,
      role,
      pin: pin.trim() || "1234",
      active: true,
    });

    setIsAddStaffOpen(false);
    setName("");
    setEmail("");
  };

  const filteredLogs = auditLogs.filter(
    (log) => actionFilter === "ALL" || log.action === actionFilter
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Staff Accounts & Immutable Audit Trail</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
              Role-Based Access Control
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage POS staff PINs and monitor tamper-proof logs for bill edits, reward claims, and refunds.
          </p>
        </div>

        <button
          onClick={() => setIsAddStaffOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Staff Account</span>
        </button>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentTenant.staff.map((s) => (
          <div
            key={s.id}
            className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center font-bold">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-stone-900 text-xs">{s.name}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      s.role === "OWNER"
                        ? "bg-amber-100 text-amber-900"
                        : s.role === "MANAGER"
                        ? "bg-blue-100 text-blue-900"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {s.role}
                  </span>
                  <span className="text-[10px] font-mono text-stone-400">PIN: ****</span>
                </div>
              </div>
            </div>

            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              ACTIVE
            </span>
          </div>
        ))}
      </div>

      {/* Immutable Audit Log Table */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-stone-900">Security & Operational Audit Trail</h2>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-stone-500">Filter Event:</span>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="p-1.5 rounded-lg border border-stone-300 bg-white font-medium text-xs"
            >
              <option value="ALL">All Event Types</option>
              <option value="ORDER_CREATED">Order Created</option>
              <option value="BILL_EDITED">Bill Edited</option>
              <option value="REWARD_REDEEMED">Reward Redeemed</option>
              <option value="CUSTOMER_CREATED">Customer Created</option>
            </select>
          </div>
        </div>

        <div className="border border-stone-200 rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-stone-50 text-stone-500 font-semibold border-b border-stone-200 text-[11px]">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Staff Operator</th>
                <th className="p-3">Action Event</th>
                <th className="p-3">Details & Audit Log Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-mono">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-stone-400 font-sans">
                    No audit records logged yet.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-stone-50">
                    <td className="p-3 text-[11px] text-stone-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-3 font-sans font-bold text-stone-800">
                      {log.staffName}
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold font-sans px-2 py-0.5 rounded-md ${
                          log.action === "BILL_EDITED"
                            ? "bg-rose-100 text-rose-800"
                            : log.action === "REWARD_REDEEMED"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 font-sans text-stone-700 text-xs">{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Staff Modal */}
      {isAddStaffOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-3.5 animate-in fade-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-sm">Add Staff Account</h3>
              </div>
              <button onClick={() => setIsAddStaffOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Staff Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tanvir Ahmed"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 rounded-lg border border-stone-300 font-medium focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Role / Permissions</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
                  >
                    <option value="CASHIER">Cashier (POS only)</option>
                    <option value="MANAGER">Manager (Offers & Reports)</option>
                    <option value="OWNER">Store Admin / Owner</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Quick PIN (4 digits)</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full p-2 rounded-lg border border-stone-300 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddStaffOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
                >
                  Save Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
