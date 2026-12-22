import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { Order } from "../../types";
import {
  Receipt,
  Search,
  Plus,
  Zap,
  Eye,
  Edit,
  X,
  Check,
  Calendar,
  CreditCard,
  User,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

interface Props {
  onOpenQuickOrder: () => void;
  onSelectCustomer: (customerId: string) => void;
}

export const OrdersView: React.FC<Props> = ({ onOpenQuickOrder, onSelectCustomer }) => {
  const { orders, currentTenant, updateOrderBill } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrderReceipt, setSelectedOrderReceipt] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newBillAmount, setNewBillAmount] = useState("");
  const [editReason, setEditReason] = useState("");

  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const q = searchQuery.toLowerCase().trim();
    return orders.filter(
      (o) =>
        o.billNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.staffName.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const handleSaveBillEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    const num = parseFloat(newBillAmount);
    if (isNaN(num) || num < 0) return;
    if (!editReason.trim()) {
      alert("Please provide a reason for editing the bill amount for audit logging.");
      return;
    }

    updateOrderBill(editingOrder.id, num, editReason.trim());
    setEditingOrder(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Purchase Transactions & POS Bills</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
              {orders.length} orders
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Complete transaction history with automatic loyalty tracking and receipt inspection.
          </p>
        </div>

        <button
          onClick={onOpenQuickOrder}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Zap className="w-4 h-4 fill-white" />
          <span>+ Record POS Bill</span>
        </button>
      </div>

      {/* Search toolbar */}
      <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xs flex items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by Bill #, Customer Name, Phone, Staff..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-stone-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 font-semibold border-b border-stone-200">
              <tr>
                <th className="p-3 pl-4">Bill # & Date</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Items Summary</th>
                <th className="p-3">Payment</th>
                <th className="p-3 text-right">Discount</th>
                <th className="p-3 text-right">Final Bill</th>
                <th className="p-3">Loyalty Outcome</th>
                <th className="p-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-stone-400">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-stone-50/70 transition-colors">
                    <td className="p-3 pl-4">
                      <div className="font-mono font-bold text-stone-900">{ord.billNumber}</div>
                      <div className="text-[10px] text-stone-400">
                        {new Date(ord.date).toLocaleDateString()} {new Date(ord.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() => onSelectCustomer(ord.customerId)}
                        className="font-bold text-stone-900 hover:text-amber-700 block text-left"
                      >
                        {ord.customerName}
                      </button>
                      <div className="text-[11px] text-stone-500 font-mono">{ord.customerPhone}</div>
                    </td>

                    <td className="p-3 text-stone-700 max-w-xs truncate">
                      {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </td>

                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 font-semibold text-[10px]">
                        {ord.paymentMethod}
                      </span>
                    </td>

                    <td className="p-3 text-right font-mono text-stone-500">
                      {ord.discount > 0 ? `-${currentTenant.currency.symbol}${ord.discount}` : "-"}
                    </td>

                    <td className="p-3 text-right font-mono font-bold text-stone-900 text-sm">
                      {currentTenant.currency.symbol}{ord.finalBill}
                    </td>

                    <td className="p-3">
                      {ord.unlockedRewards && ord.unlockedRewards.length > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          <span>{ord.unlockedRewards[0]}</span>
                        </span>
                      ) : ord.nearRewardAlert ? (
                        <span className="text-[10px] text-amber-700 font-medium">
                          🎯 {ord.nearRewardAlert.remaining}
                        </span>
                      ) : (
                        <span className="text-[10px] text-stone-400">+1 Visit Stamped</span>
                      )}
                    </td>

                    <td className="p-3 pr-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedOrderReceipt(ord)}
                          className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                          title="View Digital Receipt"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingOrder(ord);
                            setNewBillAmount(ord.finalBill.toString());
                            setEditReason("");
                          }}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
                          title="Edit Bill (Audit Tracked)"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Digital Receipt Modal */}
      {selectedOrderReceipt && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 text-stone-900 font-sans text-xs space-y-3 animate-in fade-in zoom-in-95">
            <div className="text-center border-b border-stone-200 pb-3">
              <h3 className="font-black text-base">{currentTenant.name}</h3>
              <p className="text-[11px] text-stone-500">{currentTenant.address}</p>
              <p className="text-[10px] font-mono text-stone-400 mt-1">Receipt #{selectedOrderReceipt.billNumber}</p>
            </div>

            <div className="space-y-1 text-stone-600 text-[11px]">
              <div className="flex justify-between">
                <span>Customer:</span>
                <span className="font-bold text-stone-900">{selectedOrderReceipt.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>Phone:</span>
                <span className="font-mono">{selectedOrderReceipt.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date(selectedOrderReceipt.date).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Staff Cashier:</span>
                <span>{selectedOrderReceipt.staffName}</span>
              </div>
            </div>

            <div className="border-t border-b border-dashed border-stone-300 py-2 space-y-1">
              {selectedOrderReceipt.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-stone-800">
                  <span>{it.quantity}× {it.name}</span>
                  <span className="font-mono font-medium">{currentTenant.currency.symbol}{it.price * it.quantity}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal:</span>
                <span className="font-mono">{currentTenant.currency.symbol}{selectedOrderReceipt.subtotal}</span>
              </div>
              {selectedOrderReceipt.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Loyalty Discount:</span>
                  <span className="font-mono">-{currentTenant.currency.symbol}{selectedOrderReceipt.discount}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm text-stone-900 pt-1 border-t border-stone-200">
                <span>Total Paid ({selectedOrderReceipt.paymentMethod}):</span>
                <span className="font-mono">{currentTenant.currency.symbol}{selectedOrderReceipt.finalBill}</span>
              </div>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => setSelectedOrderReceipt(null)}
                className="w-full py-2 bg-stone-900 hover:bg-black text-white font-bold rounded-xl text-xs"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Bill Modal with Reason */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4 animate-in fade-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-sm">
                  Edit Bill #{editingOrder.billNumber}
                </h3>
              </div>
              <button onClick={() => setEditingOrder(null)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-stone-500">
              Editing bill amounts will adjust customer lifetime spending metrics and trigger an immutable entry in the audit log.
            </p>

            <form onSubmit={handleSaveBillEdit} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">New Final Bill Amount ({currentTenant.currency.symbol}) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newBillAmount}
                  onChange={(e) => setNewBillAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono font-bold text-sm focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Audit Reason for Edit *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Cashier input typo / Customer refunded side dish"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  className="w-full p-2 rounded-lg border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-3 py-1.5 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
                >
                  Save Bill & Log Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
