import React, { useState, useEffect, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { Customer, Order } from "../types";
import {
  X,
  Zap,
  Search,
  Plus,
  Trash2,
  Gift,
  Check,
  Coins,
  Receipt,
  UserPlus,
  Sparkles,
  CreditCard,
  Banknote,
  Smartphone,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  preselectedCustomerId?: string;
  onOpenAddCustomer?: () => void;
}

interface OrderItemEntry {
  name: string;
  category: string;
  price: number;
  quantity: number;
}

export const QuickOrderModal: React.FC<Props> = ({
  isOpen,
  onClose,
  preselectedCustomerId,
  onOpenAddCustomer,
}) => {
  const {
    customers,
    currentTenant,
    currentBranchId,
    currentStaff,
    loyaltyPrograms,
    addOrder,
    addCustomer,
  } = useApp();

  // Search & Selected Customer
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isInlineAddingCustomer, setIsInlineAddingCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [inlineError, setInlineError] = useState("");

  // Order Details
  const [billNumber, setBillNumber] = useState("");
  const [items, setItems] = useState<OrderItemEntry[]>([]);
  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState("");
  const [customItemCategory, setCustomItemCategory] = useState("General");
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<Order["paymentMethod"]>("CASH");
  const [appliedRewardId, setAppliedRewardId] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState("");

  // Set default initial bill number when opened
  useEffect(() => {
    if (isOpen) {
      const randomBill = `INV-${Math.floor(10000 + Math.random() * 90000)}`;
      setBillNumber(randomBill);
      setDiscount(0);
      setAppliedRewardId(undefined);
      setNotes("");
      setIsInlineAddingCustomer(false);
      setInlineError("");

      if (preselectedCustomerId) {
        const found = customers.find((c) => c.id === preselectedCustomerId);
        if (found) {
          setSelectedCustomer(found);
          setSearchQuery(found.phone);
        }
      } else {
        setSelectedCustomer(null);
        setSearchQuery("");
      }

      // Default with one preset item based on restaurant type
      if (currentTenant.businessType.includes("Coffee")) {
        setItems([{ name: "Latte / Cappuccino", category: "Coffee", price: 240, quantity: 1 }]);
      } else if (currentTenant.businessType.includes("Burger")) {
        setItems([{ name: "Smash Cheeseburger", category: "Burgers", price: 320, quantity: 1 }]);
      } else {
        setItems([{ name: "Special Combo Meal", category: "Main", price: 380, quantity: 1 }]);
      }
    }
  }, [isOpen, preselectedCustomerId, currentTenant]);

  // Filter customers by query
  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return customers.filter(
      (c) =>
        c.phone.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [searchQuery, customers]);

  if (!isOpen) return null;

  // Preset quick items based on tenant business type
  const quickMenuPresets = currentTenant.businessType.includes("Coffee")
    ? [
        { name: "Espresso", category: "Coffee", price: 160 },
        { name: "Americano", category: "Coffee", price: 190 },
        { name: "Cappuccino", category: "Coffee", price: 240 },
        { name: "Vanilla Latte", category: "Coffee", price: 260 },
        { name: "Cold Brew Tonic", category: "Cold", price: 280 },
        { name: "Butter Croissant", category: "Bakery", price: 150 },
        { name: "Chocolate Brownie", category: "Dessert", price: 180 },
      ]
    : currentTenant.businessType.includes("Burger")
    ? [
        { name: "Classic Beef Burger", category: "Burgers", price: 260 },
        { name: "Double Cheese Smash", category: "Burgers", price: 350 },
        { name: "Crispy Chicken Burger", category: "Burgers", price: 280 },
        { name: "Loaded Fries", category: "Sides", price: 180 },
        { name: "Onion Rings", category: "Sides", price: 140 },
        { name: "Milkshake", category: "Drinks", price: 220 },
      ]
    : [
        { name: "Standard Meal", category: "Meals", price: 250 },
        { name: "Premium Platter", category: "Meals", price: 450 },
        { name: "Chef Special Dish", category: "Specials", price: 550 },
        { name: "Appetizer Platter", category: "Starters", price: 320 },
        { name: "Soft Drink / Beverage", category: "Drinks", price: 80 },
        { name: "Special Dessert", category: "Dessert", price: 190 },
      ];

  const handleAddPreset = (preset: { name: string; category: string; price: number }) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.name === preset.name);
      if (existing) {
        return prev.map((i) =>
          i.name === preset.name ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...preset, quantity: 1 }];
    });
  };

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItemName.trim() || !customItemPrice) return;
    const priceNum = parseFloat(customItemPrice);
    if (isNaN(priceNum) || priceNum <= 0) return;

    setItems((prev) => [
      ...prev,
      {
        name: customItemName.trim(),
        category: customItemCategory || "General",
        price: priceNum,
        quantity: 1,
      },
    ]);
    setCustomItemName("");
    setCustomItemPrice("");
  };

  const updateQuantity = (idx: number, delta: number) => {
    setItems((prev) => {
      return prev
        .map((it, i) => (i === idx ? { ...it, quantity: it.quantity + delta } : it))
        .filter((it) => it.quantity > 0);
    });
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  // Subtotal & Final Bill calculation
  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const finalBill = Math.max(0, subtotal - discount);

  // Available rewards for selected customer
  const availableRewards = selectedCustomer?.rewards.filter((r) => !r.isUsed) || [];

  const handleApplyReward = (rewardId: string) => {
    if (appliedRewardId === rewardId) {
      // Toggle off
      setAppliedRewardId(undefined);
      setDiscount(0);
      return;
    }

    const rew = availableRewards.find((r) => r.id === rewardId);
    if (!rew) return;

    setAppliedRewardId(rewardId);

    if (rew.rewardType === "PERCENT_DISCOUNT" && rew.discountPercent) {
      const calcDiscount = Math.round(subtotal * (rew.discountPercent / 100));
      setDiscount(calcDiscount);
    } else if (rew.rewardType === "FLAT_DISCOUNT" && rew.discountAmount) {
      setDiscount(rew.discountAmount);
    } else if (rew.rewardType === "FREE_ITEM") {
      // Find matching item price if exists or default flat 200
      const matchedItem = items.find((i) =>
        rew.freeItemName ? i.name.toLowerCase().includes(rew.freeItemName.toLowerCase()) : true
      );
      setDiscount(matchedItem ? matchedItem.price : Math.min(250, subtotal));
    }
  };

  // Inline Quick Add Customer
  const handleInlineAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError("");
    if (!newCustName.trim() || !newCustPhone.trim()) {
      setInlineError("Customer name and phone number are required.");
      return;
    }

    const res = addCustomer({
      name: newCustName.trim(),
      phone: newCustPhone.trim(),
      email: "",
      customerType: "Walk-in Guest",
      tags: ["Walk-in"],
      branchId: currentBranchId !== "ALL" ? currentBranchId : currentTenant.branches[0]?.id,
    });

    if (res.success && res.customer) {
      setSelectedCustomer(res.customer);
      setSearchQuery(res.customer.phone);
      setIsInlineAddingCustomer(false);
      setNewCustName("");
      setNewCustPhone("");
    } else {
      setInlineError(res.error || "Failed to add customer.");
    }
  };

  // Submit Order & Trigger Loyalty Engine
  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
      alert("Please search and select a customer, or click '+ Quick Add Customer'.");
      return;
    }
    if (items.length === 0) {
      alert("Please add at least one menu item or enter the bill amount.");
      return;
    }
    if (!billNumber.trim()) {
      alert("Bill number is required.");
      return;
    }

    addOrder({
      customerId: selectedCustomer.id,
      billNumber: billNumber.trim(),
      items,
      discount,
      paymentMethod,
      notes,
      appliedRewardId,
      branchId: currentBranchId !== "ALL" ? currentBranchId : undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1A1A1A]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 my-4 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/20">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-[#1A1A1A] tracking-tight">Counter POS Quick Entry</h2>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-100">
                  Instant POS
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                Staff: <span className="font-bold text-[#1A1A1A]">{currentStaff.name}</span> • {currentTenant.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-[#1A1A1A] p-2 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto pr-1 space-y-4 text-xs">
          {/* STEP 1: Search or Select Customer */}
          <div className="bg-[#F8FAFC] border border-gray-200/80 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-extrabold text-[#1A1A1A] flex items-center gap-1.5 text-xs">
                <Search className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>1. Customer Phone or Name *</span>
              </label>
              {!selectedCustomer && !isInlineAddingCustomer && (
                <button
                  type="button"
                  onClick={() => setIsInlineAddingCustomer(true)}
                  className="text-[#2563EB] hover:underline font-extrabold flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>+ Quick Add New Customer</span>
                </button>
              )}
            </div>

            {!selectedCustomer && !isInlineAddingCustomer ? (
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type customer phone (e.g. 01712...) or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-[#2563EB] bg-white font-medium shadow-xs"
                />

                {/* Autocomplete dropdown */}
                {filteredCustomers.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-30 divide-y divide-gray-100">
                    {filteredCustomers.map((cust) => (
                      <button
                        key={cust.id}
                        type="button"
                        onClick={() => {
                          setSelectedCustomer(cust);
                          setSearchQuery(cust.phone);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50/50 flex items-center justify-between text-xs transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-extrabold text-[#1A1A1A]">{cust.name}</div>
                          <div className="text-[11px] text-gray-500 font-medium">
                            {cust.phone} • {cust.totalOrders} visits • Spent {currentTenant.currency.symbol}{cust.totalSpent}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {cust.rewards.filter((r) => !r.isUsed).length > 0 && (
                            <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full">
                              🎁 {cust.rewards.filter((r) => !r.isUsed).length} Ready
                            </span>
                          )}
                          <span className="text-[#2563EB] font-extrabold text-[11px]">Select &rarr;</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : isInlineAddingCustomer ? (
              /* Inline Add Customer Form */
              <form onSubmit={handleInlineAddCustomer} className="p-3.5 bg-white rounded-xl border border-blue-100 space-y-2.5 shadow-xs">
                <div className="font-extrabold text-[#1A1A1A] text-[11px] flex items-center justify-between">
                  <span>Fast Register Walk-in Guest</span>
                  <button
                    type="button"
                    onClick={() => setIsInlineAddingCustomer(false)}
                    className="text-gray-400 hover:text-gray-600 font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                {inlineError && <p className="text-rose-600 text-[10px] font-bold">{inlineError}</p>}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Customer Name (e.g. Rahim)"
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-[#2563EB] font-medium"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone (e.g. 01700-000000)"
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-[#2563EB] font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs shadow-md shadow-blue-500/20 cursor-pointer"
                >
                  Save & Select Customer
                </button>
              </form>
            ) : (
              /* Selected Customer Card with Milestone Preview */
              <div className="bg-white p-3.5 rounded-2xl border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] font-extrabold flex items-center justify-center text-xs shrink-0 border border-blue-100">
                    {selectedCustomer?.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-extrabold text-[#1A1A1A] flex items-center gap-2">
                      <span>{selectedCustomer?.name}</span>
                      <span className="text-[10px] bg-gray-100 text-[#1A1A1A] px-2 py-0.5 rounded-full font-extrabold uppercase">
                        {selectedCustomer?.tier}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-500 font-medium">
                      {selectedCustomer?.phone} • {selectedCustomer?.totalOrders} Visits • Total Spent: {currentTenant.currency.symbol}{selectedCustomer?.totalSpent}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(null);
                      setSearchQuery("");
                      setAppliedRewardId(undefined);
                      setDiscount(0);
                    }}
                    className="text-gray-500 hover:text-[#2563EB] font-extrabold text-[11px] underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              </div>
            )}

            {/* Available Rewards for Selected Customer (1-Click Apply) */}
            {selectedCustomer && availableRewards.length > 0 && (
              <div className="mt-2 p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl space-y-2">
                <div className="text-[11px] font-extrabold text-emerald-950 flex items-center gap-1.5 uppercase tracking-wider">
                  <Gift className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Available Rewards Ready to Redeem:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableRewards.map((rew) => {
                    const isApplied = appliedRewardId === rew.id;
                    return (
                      <button
                        key={rew.id}
                        type="button"
                        onClick={() => handleApplyReward(rew.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                          isApplied
                            ? "bg-emerald-700 text-white shadow-md shadow-emerald-700/20"
                            : "bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100"
                        }`}
                      >
                        {isApplied ? <Check className="w-3 h-3" /> : <Gift className="w-3 h-3 text-emerald-600" />}
                        <span>{rew.rewardTitle}</span>
                        <span className="text-[10px] opacity-80">
                          {isApplied ? "(Applied)" : "[Redeem]"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: Bill Number & Payment Method */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-extrabold text-[#1A1A1A] mb-1 text-[11px] uppercase tracking-wider">Receipt / Bill # *</label>
              <div className="relative">
                <Receipt className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={billNumber}
                  onChange={(e) => setBillNumber(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block font-extrabold text-[#1A1A1A] mb-1 text-[11px] uppercase tracking-wider">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as Order["paymentMethod"])}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="CASH">💵 Cash</option>
                <option value="CARD">💳 Credit/Debit Card</option>
                <option value="BKASH">📱 bKash / MFS</option>
                <option value="NAGAD">📱 Nagad</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-extrabold text-[#1A1A1A] mb-1 text-[11px] uppercase tracking-wider">Manual Discount</label>
              <input
                type="number"
                min="0"
                value={discount || ""}
                onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                placeholder={`${currentTenant.currency.symbol}0`}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          {/* STEP 3: Menu Item Selection / Fast Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-extrabold text-[#1A1A1A] text-xs">2. Select Ordered Items or Presets</label>
              <span className="text-[10px] text-gray-400 font-medium">Click to add to bill</span>
            </div>

            {/* Quick Menu Item Chips */}
            <div className="flex flex-wrap gap-2">
              {quickMenuPresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAddPreset(preset)}
                  className="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-blue-50 hover:text-[#2563EB] border border-gray-200 text-[#1A1A1A] text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3 h-3 text-[#2563EB]" />
                  <span>{preset.name}</span>
                  <span className="font-black font-mono text-[#1A1A1A]">
                    {currentTenant.currency.symbol}{preset.price}
                  </span>
                </button>
              ))}
            </div>

            {/* Custom Line Item Input */}
            <form onSubmit={handleAddCustomItem} className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Custom item (e.g. Special Platter)"
                value={customItemName}
                onChange={(e) => setCustomItemName(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-[#2563EB]"
              />
              <input
                type="number"
                placeholder="Price"
                value={customItemPrice}
                onChange={(e) => setCustomItemPrice(e.target.value)}
                className="w-24 px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#1A1A1A] hover:bg-black text-white font-extrabold rounded-xl text-xs cursor-pointer shadow-xs"
              >
                + Add
              </button>
            </form>

            {/* Items Summary Table */}
            <div className="border border-gray-100 rounded-2xl overflow-hidden mt-2 shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-gray-400 font-extrabold uppercase text-[10px] tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="p-2.5 pl-3.5">Item</th>
                    <th className="p-2.5 text-center">Qty</th>
                    <th className="p-2.5 text-right">Price</th>
                    <th className="p-2.5 text-right">Total</th>
                    <th className="p-2.5 pr-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((it, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="p-2.5 pl-3.5 font-bold text-[#1A1A1A]">{it.name}</td>
                      <td className="p-2.5 text-center">
                        <div className="inline-flex items-center gap-1.5 border border-gray-200 rounded-lg px-2 py-0.5 bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(idx, -1)}
                            className="text-gray-400 hover:text-[#1A1A1A] font-extrabold px-1 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-extrabold font-mono text-[#1A1A1A] min-w-3 text-center">{it.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(idx, 1)}
                            className="text-gray-400 hover:text-[#1A1A1A] font-extrabold px-1 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="p-2.5 text-right font-mono text-gray-500 font-medium">
                        {currentTenant.currency.symbol}{it.price}
                      </td>
                      <td className="p-2.5 text-right font-mono font-black text-[#1A1A1A]">
                        {currentTenant.currency.symbol}{it.price * it.quantity}
                      </td>
                      <td className="p-2.5 pr-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="text-gray-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals & Notes */}
          <div className="bg-[#1A1A1A] text-white rounded-2xl p-4 sm:p-5 space-y-2.5 shadow-md">
            <div className="flex justify-between text-gray-300 text-xs font-medium">
              <span>Items Subtotal:</span>
              <span className="font-mono font-bold">{currentTenant.currency.symbol}{subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-400 text-xs font-extrabold">
                <span>Loyalty / Voucher Discount:</span>
                <span className="font-mono">-{currentTenant.currency.symbol}{discount}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold text-white pt-2.5 border-t border-gray-800">
              <span>Final Bill Amount:</span>
              <span className="text-[#2563EB] font-mono text-xl font-black">{currentTenant.currency.symbol}{finalBill}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-gray-500 hover:bg-gray-100 font-extrabold text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmitOrder}
            className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>Save Purchase & Evaluate Rewards</span>
          </button>
        </div>
      </div>
    </div>
  );
};
