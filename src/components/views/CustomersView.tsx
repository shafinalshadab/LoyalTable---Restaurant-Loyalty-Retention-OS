import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Customer, CustomerSegment } from "../../types";
import {
  Users,
  Search,
  Plus,
  FileSpreadsheet,
  Download,
  Filter,
  Phone,
  Gift,
  ArrowUpDown,
  Zap,
  MoreVertical,
  Trash2,
  Send,
  Upload,
  X,
  Check,
  AlertCircle,
} from "lucide-react";

interface Props {
  onOpenAddCustomer: () => void;
  onOpenQuickOrderForCustomer: (customerId: string) => void;
  onSelectCustomer: (customerId: string) => void;
}

export const CustomersView: React.FC<Props> = ({
  onOpenAddCustomer,
  onOpenQuickOrderForCustomer,
  onSelectCustomer,
}) => {
  const {
    customers,
    currentTenant,
    getCustomerSegments,
    deleteCustomer,
    importCustomersCSV,
    sendManualMessage,
    setShowLimitModal,
  } = useApp();

  const [selectedSegment, setSelectedSegment] = useState<CustomerSegment>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"SPENT_DESC" | "ORDERS_DESC" | "RECENT_DESC" | "NAME_ASC">("RECENT_DESC");
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [csvImportResult, setCsvImportResult] = useState<{ imported: number; skipped: number; limitReached: boolean } | null>(null);

  // Segment tabs
  const segmentTabs: Array<{ id: CustomerSegment; label: string; count: number; icon?: string }> = [
    { id: "ALL", label: "All Customers", count: customers.length },
    { id: "VIP", label: "VIP Diners", count: getCustomerSegments("VIP").length, icon: "👑" },
    { id: "LOYAL", label: "Loyal (4+ Visits)", count: getCustomerSegments("LOYAL").length, icon: "⭐" },
    { id: "NEAR_REWARD", label: "Near Reward 🎯", count: getCustomerSegments("NEAR_REWARD").length },
    { id: "REWARD_READY", label: "Reward Ready 🎁", count: getCustomerSegments("REWARD_READY").length },
    { id: "NEW", label: "New (1 Visit)", count: getCustomerSegments("NEW").length },
    { id: "AT_RISK", label: "At Risk (>25d)", count: getCustomerSegments("AT_RISK").length, icon: "⚠️" },
    { id: "INACTIVE", label: "Inactive (>60d)", count: getCustomerSegments("INACTIVE").length },
  ];

  // Filter & Sort
  const filteredList = useMemo(() => {
    let list = getCustomerSegments(selectedSegment);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return list.sort((a, b) => {
      if (sortBy === "SPENT_DESC") return b.totalSpent - a.totalSpent;
      if (sortBy === "ORDERS_DESC") return b.totalOrders - a.totalOrders;
      if (sortBy === "NAME_ASC") return a.name.localeCompare(b.name);
      return new Date(b.lastPurchaseDate || 0).getTime() - new Date(a.lastPurchaseDate || 0).getTime();
    });
  }, [customers, selectedSegment, searchQuery, sortBy, getCustomerSegments]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Phone", "Email", "Tier", "Total Visits", "Total Spent", "Average Bill", "Last Visit", "Tags"];
    const rows = filteredList.map((c) => [
      c.id,
      `"${c.name}"`,
      `"${c.phone}"`,
      `"${c.email || ""}"`,
      c.tier,
      c.totalOrders,
      c.totalSpent,
      c.averageOrderValue,
      c.lastPurchaseDate || "",
      `"${c.tags.join(", ")}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${currentTenant.name.replace(/\s+/g, "_")}_Customers_${selectedSegment}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Import Submit
  const handleProcessCsv = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) return;

    const lines = csvText.trim().split("\n");
    if (lines.length < 2) {
      alert("Please provide at least a header row and 1 customer data row.");
      return;
    }

    const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    const dataRows: Array<Record<string, string>> = [];

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",").map((p) => p.trim().replace(/^"|"$/g, ""));
      if (parts.length < 2) continue;
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = parts[idx] || "";
      });
      dataRows.push(row);
    }

    const result = importCustomersCSV(dataRows);
    setCsvImportResult(result);
    if (!result.limitReached) {
      setTimeout(() => {
        setIsCsvModalOpen(false);
        setCsvText("");
        setCsvImportResult(null);
      }, 1500);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Customer Directory & Segments</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
              {customers.length} total
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Search, segment by loyalty tier, track rewards, and export or import data.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsCsvModalOpen(true)}
            className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold text-xs flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold text-xs flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenAddCustomer}
            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Customer</span>
          </button>
        </div>
      </div>

      {/* Segment Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {segmentTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedSegment(tab.id)}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              selectedSegment === tab.id
                ? "bg-amber-700 text-white shadow-xs"
                : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
            }`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 rounded-full ${
                selectedSegment === tab.id ? "bg-amber-800 text-white" : "bg-stone-100 text-stone-600"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Sort Toolbar */}
      <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by phone, name, email, tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:ring-1 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-stone-500 font-medium">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-lg border border-stone-300 font-semibold bg-white text-stone-800"
          >
            <option value="RECENT_DESC">Last Visit (Recent first)</option>
            <option value="SPENT_DESC">Total Spent (Highest first)</option>
            <option value="ORDERS_DESC">Total Visits (Most first)</option>
            <option value="NAME_ASC">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-stone-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 font-semibold border-b border-stone-200">
              <tr>
                <th className="p-3 pl-4">Customer Name & Phone</th>
                <th className="p-3">Tier & Tags</th>
                <th className="p-3 text-center">Visits</th>
                <th className="p-3 text-right">Total Spent</th>
                <th className="p-3 text-center">Reward Wallet</th>
                <th className="p-3">Last Visit</th>
                <th className="p-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-stone-400">
                    No customers found matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredList.map((c) => {
                  const unredeemedCount = c.rewards.filter((r) => !r.isUsed).length;

                  return (
                    <tr key={c.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="p-3 pl-4">
                        <button
                          onClick={() => onSelectCustomer(c.id)}
                          className="font-bold text-stone-900 hover:text-amber-700 text-left block"
                        >
                          {c.name}
                        </button>
                        <div className="text-[11px] font-mono text-stone-500 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-stone-400" />
                          <span>{c.phone}</span>
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${
                              c.tier === "PLATINUM"
                                ? "bg-purple-100 text-purple-800"
                                : c.tier === "GOLD"
                                ? "bg-amber-100 text-amber-900"
                                : c.tier === "SILVER"
                                ? "bg-slate-200 text-slate-800"
                                : "bg-stone-100 text-stone-700"
                            }`}
                          >
                            {c.tier}
                          </span>
                          {c.tags.slice(0, 2).map((t, i) => (
                            <span
                              key={i}
                              className="text-[9px] px-1.5 py-0.2 rounded bg-stone-100 text-stone-600"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="p-3 text-center font-bold text-stone-900">
                        {c.totalOrders}
                      </td>

                      <td className="p-3 text-right font-mono font-bold text-stone-900">
                        {currentTenant.currency.symbol}{c.totalSpent.toLocaleString()}
                      </td>

                      <td className="p-3 text-center">
                        {unredeemedCount > 0 ? (
                          <button
                            onClick={() => onSelectCustomer(c.id)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] hover:bg-emerald-200"
                          >
                            <Gift className="w-3 h-3 text-emerald-600" />
                            <span>{unredeemedCount} Ready</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-stone-400 font-mono">0</span>
                        )}
                      </td>

                      <td className="p-3 text-stone-600 text-[11px]">
                        {c.lastPurchaseDate || "Never"}
                      </td>

                      <td className="p-3 pr-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenQuickOrderForCustomer(c.id)}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold"
                            title="Add Purchase for Customer"
                          >
                            <Zap className="w-3.5 h-3.5 fill-amber-700" />
                          </button>
                          <button
                            onClick={() => onSelectCustomer(c.id)}
                            className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-[11px]"
                          >
                            Profile
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete customer profile for ${c.name}?`)) {
                                deleteCustomer(c.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete Customer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CSV Import Modal */}
      {isCsvModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-sm">Bulk Import Customers (CSV)</h3>
              </div>
              <button
                onClick={() => {
                  setIsCsvModalOpen(false);
                  setCsvImportResult(null);
                }}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {csvImportResult && (
              <div
                className={`p-3 rounded-xl mb-4 text-xs ${
                  csvImportResult.limitReached
                    ? "bg-amber-50 border border-amber-200 text-amber-900"
                    : "bg-emerald-50 border border-emerald-200 text-emerald-900"
                }`}
              >
                <strong>Import Result:</strong> {csvImportResult.imported} customers added, {csvImportResult.skipped} duplicates skipped.
                {csvImportResult.limitReached && (
                  <div className="mt-1 font-bold text-rose-700">
                    ⚠️ Reached free 50-customer tier limit. Upgrade plan to import remaining records.
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleProcessCsv} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Paste CSV Data (Header: name, phone, email, type, tags)
                </label>
                <textarea
                  rows={6}
                  required
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder={`name,phone,email,type,tags\nRahim,01711223344,rahim@mail.com,Regular,VIP\nKarim,01822334455,karim@mail.com,Walk-in,Office Crowd`}
                  className="w-full p-2.5 rounded-lg border border-stone-300 font-mono text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsCsvModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Process CSV Import</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
