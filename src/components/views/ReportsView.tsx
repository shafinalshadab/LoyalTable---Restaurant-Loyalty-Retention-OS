import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  FileSpreadsheet,
  Download,
  Printer,
  Calendar,
  FileText,
  CheckCircle2,
  TrendingUp,
  Receipt,
  Users,
  Gift,
} from "lucide-react";

export const ReportsView: React.FC = () => {
  const { currentTenant, customers, orders, auditLogs, allMessages } = useApp();

  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [reportType, setReportType] = useState<"DAILY" | "MONTHLY" | "AUDIT">("DAILY");

  // Calculations for current date
  const selectedDayOrders = orders.filter((o) => o.date.startsWith(reportDate));
  const selectedDayRevenue = selectedDayOrders.reduce((sum, o) => sum + o.finalBill, 0);
  const selectedDayDiscounts = selectedDayOrders.reduce((sum, o) => sum + o.discount, 0);
  const selectedDayCustomersAdded = customers.filter((c) => c.createdAt.startsWith(reportDate)).length;

  const handlePrint = () => {
    window.print();
  };

  const handleExportFullCSV = () => {
    const headers = ["Order ID", "Bill Number", "Date", "Customer Name", "Customer Phone", "Payment Method", "Subtotal", "Discount", "Final Bill", "Staff Cashier"];
    const rows = orders.map((o) => [
      o.id,
      `"${o.billNumber}"`,
      `"${o.date}"`,
      `"${o.customerName}"`,
      `"${o.customerPhone}"`,
      `"${o.paymentMethod}"`,
      o.subtotal,
      o.discount,
      o.finalBill,
      `"${o.staffName}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${currentTenant.name.replace(/\s+/g, "_")}_All_Orders_${reportDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Reports & Printable Statements</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
              PDF & CSV Ready
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Generate formal end-of-day register sheets, monthly reconciliation PDFs, and audit trail logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportFullCSV}
            className="px-3.5 py-2 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-800 font-semibold text-xs flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Orders CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-black text-white font-bold text-xs shadow-xs flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Date & Report Type Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-stone-700">Select Date:</span>
          <input
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            className="p-1.5 rounded-lg border border-stone-300 font-mono text-xs bg-white"
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setReportType("DAILY")}
            className={`px-3 py-1.5 rounded-lg font-semibold ${
              reportType === "DAILY" ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-700"
            }`}
          >
            Daily End-of-Day Sheet
          </button>
          <button
            onClick={() => setReportType("MONTHLY")}
            className={`px-3 py-1.5 rounded-lg font-semibold ${
              reportType === "MONTHLY" ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-700"
            }`}
          >
            Monthly Loyalty Audit
          </button>
        </div>
      </div>

      {/* Printable Sheet Card */}
      <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-md max-w-3xl mx-auto space-y-6 text-stone-900 font-sans print:border-none print:shadow-none">
        {/* Header Branding */}
        <div className="border-b-2 border-stone-900 pb-4 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-black tracking-tight">{currentTenant.name}</h2>
            <p className="text-xs text-stone-500">{currentTenant.address} • Phone: {currentTenant.phone}</p>
            <div className="text-[10px] text-amber-700 font-bold uppercase mt-1">
              Customer Retention & Daily Register Report
            </div>
          </div>

          <div className="text-right text-xs">
            <div className="font-bold font-mono">Date: {reportDate}</div>
            <div className="text-stone-400 text-[10px]">Generated: {new Date().toLocaleTimeString()}</div>
          </div>
        </div>

        {/* Daily Summary 3-Box */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200">
            <div className="text-[10px] font-bold uppercase text-stone-500">Gross Day Revenue</div>
            <div className="text-xl font-black text-stone-900 mt-1 font-mono">
              {currentTenant.currency.symbol}{selectedDayRevenue.toLocaleString()}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">{selectedDayOrders.length} transactions</div>
          </div>

          <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200">
            <div className="text-[10px] font-bold uppercase text-stone-500">Loyalty Discounts Given</div>
            <div className="text-xl font-black text-rose-700 mt-1 font-mono">
              {currentTenant.currency.symbol}{selectedDayDiscounts.toLocaleString()}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">Vouchers redeemed</div>
          </div>

          <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200">
            <div className="text-[10px] font-bold uppercase text-stone-500">New Profiles Captured</div>
            <div className="text-xl font-black text-emerald-700 mt-1 font-mono">
              {selectedDayCustomersAdded}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">Added to loyalty database</div>
          </div>
        </div>

        {/* Transactions in Report */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
            Recorded Bills on {reportDate}
          </h3>

          {selectedDayOrders.length === 0 ? (
            <div className="text-center py-6 text-stone-400 text-xs border border-dashed rounded-xl">
              No bills recorded on this date.
            </div>
          ) : (
            <div className="border border-stone-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-stone-100 text-stone-600 font-bold border-b border-stone-200 text-[11px]">
                  <tr>
                    <th className="p-2.5">Bill #</th>
                    <th className="p-2.5">Customer</th>
                    <th className="p-2.5">Method</th>
                    <th className="p-2.5">Staff</th>
                    <th className="p-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {selectedDayOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="p-2.5 font-mono font-bold">{o.billNumber}</td>
                      <td className="p-2.5">{o.customerName}</td>
                      <td className="p-2.5 text-stone-500">{o.paymentMethod}</td>
                      <td className="p-2.5 text-stone-500">{o.staffName}</td>
                      <td className="p-2.5 text-right font-mono font-bold">
                        {currentTenant.currency.symbol}{o.finalBill}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer Signature */}
        <div className="border-t border-stone-200 pt-6 flex justify-between text-xs text-stone-500">
          <div>
            <div className="border-b border-stone-400 w-40 mb-1" />
            <div>Manager Signature</div>
          </div>
          <div className="text-right">
            <div className="border-b border-stone-400 w-40 mb-1" />
            <div>Auditor / Register Close</div>
          </div>
        </div>
      </div>
    </div>
  );
};
