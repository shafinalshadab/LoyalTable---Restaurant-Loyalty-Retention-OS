import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Building2, Plus, MapPin, Phone, Check, X, Users, Receipt } from "lucide-react";

export const BranchesView: React.FC = () => {
  const { currentTenant, addBranch, currentBranchId, setCurrentBranchId, customers, orders } = useApp();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addBranch({
      name: name.trim(),
      address: address.trim() || undefined,
      phone: phone.trim() || undefined,
      isMain: false,
    });

    setIsAddOpen(false);
    setName("");
    setAddress("");
    setPhone("");
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Multi-Location Branch Network</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
              {currentTenant.branches.length} locations
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Centralized customer loyalty across multiple physical outlets or franchise branches.
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Branch Location</span>
        </button>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentTenant.branches.map((b) => {
          const isSelected = currentBranchId === b.id;
          const branchOrders = orders.filter((o) => o.branchId === b.id);
          const branchSales = branchOrders.reduce((s, o) => s + o.finalBill, 0);

          return (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                isSelected
                  ? "bg-amber-50/40 border-amber-500 ring-2 ring-amber-500/20 shadow-md"
                  : "bg-white border-stone-200 shadow-xs hover:border-stone-400"
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-stone-900 text-white flex items-center justify-center font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-stone-950 text-sm">{b.name}</h2>
                      {b.isMain && (
                        <span className="text-[9px] uppercase font-bold bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded">
                          Main Headquarters
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 mt-3 text-xs text-stone-600">
                  {b.address && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span>{b.address}</span>
                    </div>
                  )}
                  {b.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span className="font-mono">{b.phone}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-stone-100 text-xs">
                  <div>
                    <div className="text-[10px] text-stone-400">Total Sales</div>
                    <div className="font-bold font-mono text-stone-900">
                      {currentTenant.currency.symbol}{branchSales.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-stone-400">Orders Logged</div>
                    <div className="font-bold font-mono text-stone-900">{branchOrders.length}</div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setCurrentBranchId(isSelected ? "ALL" : b.id)}
                  className={`w-full py-1.5 rounded-xl font-bold text-xs transition-colors ${
                    isSelected
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                  }`}
                >
                  {isSelected ? "✓ Active Branch Filter" : "Filter POS by this Branch"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Branch Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-3.5 animate-in fade-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-sm">Add Branch Location</h3>
              </div>
              <button onClick={() => setIsAddOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Branch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dhanmondi Outlet"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 rounded-lg border border-stone-300 font-medium focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Physical Address</label>
                <input
                  type="text"
                  placeholder="e.g. Road 27, Dhanmondi, Dhaka"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-2 rounded-lg border border-stone-300"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  placeholder="e.g. 01711-998877"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2 rounded-lg border border-stone-300 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
                >
                  Save Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
