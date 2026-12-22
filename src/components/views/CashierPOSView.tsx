import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  CreditCard,
  Phone,
  Search,
  Plus,
  Minus,
  Trash2,
  Gift,
  CheckCircle2,
  Sparkles,
  Zap,
  Lock,
  ArrowRight,
  Clock,
  DollarSign,
  User,
  ShoppingBag,
  RotateCcw,
  Receipt,
  UserCheck,
  Coffee,
  Check,
} from "lucide-react";

interface CartItem {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
}

export const CashierPOSView: React.FC = () => {
  const {
    currentTenant,
    currentStaff,
    currentBranchId,
    customers,
    orders,
    addOrder,
    openLoginModal,
    logout,
  } = useApp();

  // POS State
  const [searchPhone, setSearchPhone] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [billNumber, setBillNumber] = useState(`BIL-${Math.floor(100000 + Math.random() * 900000)}`);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedReward, setAppliedReward] = useState<{ id: string; title: string; discountValue: number } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "BKASH" | "NAGAD" | "OTHER">("CASH");
  const [cashTendered, setCashTendered] = useState<string>("");
  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState("");
  const [showShiftReport, setShowShiftReport] = useState(false);
  const [lastOrderSuccess, setLastOrderSuccess] = useState<any | null>(null);

  // Currency
  const sym = currentTenant.currency.symbol;

  // Preset fast items based on tenant business type
  const fastCatalog = useMemo(() => {
    if (currentTenant.businessType.includes("Coffee") || currentTenant.businessType.includes("Cafe")) {
      return [
        { name: "Espresso Single", category: "Coffee", price: 120 },
        { name: "Cappuccino Double", category: "Coffee", price: 220 },
        { name: "Cafe Latte Large", category: "Coffee", price: 250 },
        { name: "Vanilla Cold Brew", category: "Cold Coffee", price: 280 },
        { name: "Caramel Macchiato", category: "Specialty", price: 320 },
        { name: "Butter Croissant", category: "Bakery", price: 150 },
        { name: "Blueberry Muffin", category: "Bakery", price: 180 },
        { name: "Cheesecake Slice", category: "Desserts", price: 350 },
      ];
    } else if (currentTenant.businessType.includes("Burger") || currentTenant.businessType.includes("Fast")) {
      return [
        { name: "Classic Smash Burger", category: "Burgers", price: 290 },
        { name: "Double Bacon Cheese", category: "Burgers", price: 420 },
        { name: "Crispy Chicken Fillet", category: "Burgers", price: 310 },
        { name: "Truffle Fries Regular", category: "Sides", price: 160 },
        { name: "Cheese Loaded Fries", category: "Sides", price: 220 },
        { name: "Chocolate Shake", category: "Drinks", price: 190 },
        { name: "Chilled Soft Drink", category: "Drinks", price: 60 },
        { name: "Combo Meal Deal", category: "Combos", price: 499 },
      ];
    } else {
      return [
        { name: "Signature Dish", category: "Mains", price: 450 },
        { name: "Chef Special Platter", category: "Mains", price: 750 },
        { name: "House Salad Bowl", category: "Starters", price: 240 },
        { name: "Soup of the Day", category: "Starters", price: 190 },
        { name: "Garlic Bread with Cheese", category: "Sides", price: 160 },
        { name: "Fresh Fruit Mocktail", category: "Beverages", price: 180 },
        { name: "Mineral Water 500ml", category: "Beverages", price: 30 },
        { name: "Special Dessert", category: "Desserts", price: 280 },
      ];
    }
  }, [currentTenant.businessType]);

  // Customer matching
  const matchedCustomers = useMemo(() => {
    if (!searchPhone.trim()) return [];
    const q = searchPhone.toLowerCase();
    return customers.filter(
      (c) => c.phone.includes(q) || c.name.toLowerCase().includes(q)
    );
  }, [searchPhone, customers]);

  const selectedCustomer = useMemo(() => {
    if (!selectedCustomerId) return null;
    return customers.find((c) => c.id === selectedCustomerId) || null;
  }, [customers, selectedCustomerId]);

  // Shift Stats
  const shiftOrders = useMemo(() => {
    return orders.filter((o) => o.tenantId === currentTenant.id);
  }, [orders, currentTenant.id]);

  const shiftTotalRevenue = useMemo(() => {
    return shiftOrders.reduce((sum, o) => sum + o.finalAmount, 0);
  }, [shiftOrders]);

  // Cart calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!appliedReward) return 0;
    return Math.min(appliedReward.discountValue, subtotal);
  }, [appliedReward, subtotal]);

  const finalTotal = Math.max(0, subtotal - discountAmount);

  const changeDue = useMemo(() => {
    const tendered = parseFloat(cashTendered) || 0;
    if (tendered <= finalTotal) return 0;
    return tendered - finalTotal;
  }, [cashTendered, finalTotal]);

  // Cart actions
  const addToCart = (item: { name: string; category: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.name === item.name);
      if (existing) {
        return prev.map((i) => (i.name === item.name ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { id: `item-${Date.now()}-${Math.random()}`, ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (name: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.name === name) {
            const newQ = i.quantity + delta;
            return newQ > 0 ? { ...i, quantity: newQ } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const addCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItemName || !customItemPrice) return;
    const price = parseFloat(customItemPrice);
    if (isNaN(price) || price <= 0) return;
    addToCart({ name: customItemName, category: "Custom", price });
    setCustomItemName("");
    setCustomItemPrice("");
  };

  const handleCheckout = () => {
    if (!selectedCustomer) {
      alert("Please select or enter a customer phone number to attach loyalty!");
      return;
    }
    if (cart.length === 0) {
      alert("Please add at least one item to the order!");
      return;
    }

    const result = addOrder({
      customerId: selectedCustomer.id,
      billNumber: billNumber,
      items: cart.map((i) => ({ name: i.name, category: i.category, price: i.price, quantity: i.quantity })),
      discount: discountAmount,
      paymentMethod,
      appliedRewardId: appliedReward?.id,
      branchId: currentBranchId !== "ALL" ? currentBranchId : undefined,
    });

    setLastOrderSuccess(result);
    // Reset state for next customer
    setCart([]);
    setAppliedReward(null);
    setSearchPhone("");
    setSelectedCustomerId(null);
    setCashTendered("");
    setBillNumber(`BIL-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-65px)] bg-[#F1F5F9] text-[#1A1A1A] overflow-hidden">
      {/* Top POS Header Bar */}
      <header className="bg-[#1A1A1A] text-white px-4 sm:px-6 py-3 flex items-center justify-between border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#2563EB] flex items-center justify-center font-black text-white text-sm shadow-md shadow-blue-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-tight">{currentTenant.name}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-500/20 text-blue-400 border border-blue-500/30">
                Fast POS Terminal
              </span>
            </div>
            <div className="text-[11px] text-gray-400 font-medium flex items-center gap-2">
              <span>Cashier: <strong className="text-white">{currentStaff.name}</strong></span>
              <span>•</span>
              <span>Station: <strong className="text-white">Counter #1</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setShowShiftReport(!showShiftReport)}
            className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-bold text-gray-200 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Shift Summary:</span>
            <span className="text-emerald-400 font-mono font-bold">{sym}{shiftTotalRevenue.toLocaleString()}</span>
          </button>

          <button
            onClick={() => openLoginModal("CASHIER")}
            className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-bold text-gray-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Switch Cashier PIN"
          >
            <User className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Switch Staff</span>
          </button>

          <button
            onClick={logout}
            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5 border border-rose-500/30 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock POS</span>
          </button>
        </div>
      </header>

      {/* Main 2-Column POS Body */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT COLUMN: Customer Loyalty Bar & Fast Catalog */}
        <div className="flex-1 flex flex-col p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Customer Lookup & Realtime Loyalty Status Banner */}
          <div className="bg-white p-4 rounded-3xl shadow-xs border border-gray-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-[#1A1A1A] uppercase tracking-wider flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                Customer Phone Lookup (Instant Loyalty Match)
              </label>
              {selectedCustomer && (
                <button
                  onClick={() => {
                    setSelectedCustomerId(null);
                    setSearchPhone("");
                    setAppliedReward(null);
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear Customer
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                placeholder="Enter customer mobile number (e.g. 01712-345678)..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] rounded-2xl border border-gray-200 text-xs font-mono font-bold text-[#1A1A1A] focus:outline-hidden focus:border-[#2563EB]"
              />
            </div>

            {/* Quick matched customer chips */}
            {matchedCustomers.length > 0 && !selectedCustomer && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                <div className="text-[10px] text-gray-400 font-bold uppercase">Matching Diners:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {matchedCustomers.map((cust) => (
                    <button
                      key={cust.id}
                      onClick={() => {
                        setSelectedCustomerId(cust.id);
                        setSearchPhone(cust.phone);
                      }}
                      className="p-2.5 rounded-xl border border-gray-200 hover:border-[#2563EB] hover:bg-blue-50/50 text-left text-xs transition-all flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <div className="font-extrabold text-[#1A1A1A]">{cust.name}</div>
                        <div className="text-[10px] text-gray-500 font-mono">{cust.phone}</div>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-100 text-amber-800">
                          {cust.tier}
                        </span>
                        <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
                          {cust.rewards?.filter((r) => r.status === "ACTIVE").length || 0} rewards ready
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Active Customer Loyalty Card */}
            {selectedCustomer && (
              <div className="p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50/60 rounded-2xl border border-blue-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center font-black text-xs">
                      {selectedCustomer.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-[#1A1A1A]">{selectedCustomer.name}</div>
                      <div className="text-[11px] text-gray-500 font-mono">{selectedCustomer.phone}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-black uppercase bg-amber-400 text-stone-950 shadow-xs">
                      👑 {selectedCustomer.tier} VIP
                    </span>
                    <span className="text-xs text-gray-600 font-bold">
                      {selectedCustomer.totalOrders} Visits • {sym}{selectedCustomer.totalSpent.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Available Rewards ready to redeem */}
                {selectedCustomer.rewards && selectedCustomer.rewards.filter((r) => r.status === "ACTIVE").length > 0 ? (
                  <div className="pt-2 border-t border-blue-200">
                    <div className="text-[11px] font-extrabold text-emerald-800 mb-1.5 flex items-center gap-1">
                      <Gift className="w-3.5 h-3.5 text-emerald-600" />
                      Unlocked Rewards Available:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCustomer.rewards
                        .filter((r) => r.status === "ACTIVE")
                        .map((rew) => {
                          const isApplied = appliedReward?.id === rew.id;
                          return (
                            <button
                              key={rew.id}
                              onClick={() => {
                                if (isApplied) setAppliedReward(null);
                                else {
                                  // Estimated value
                                  const val = rew.type === "PERCENT_DISCOUNT" ? 100 : 250;
                                  setAppliedReward({ id: rew.id, title: rew.title, discountValue: val });
                                }
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                                isApplied
                                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                                  : "bg-white text-emerald-900 border border-emerald-300 hover:bg-emerald-50"
                              }`}
                            >
                              <Gift className="w-3.5 h-3.5" />
                              <span>{rew.title}</span>
                              <span className="text-[10px] uppercase font-mono font-bold">
                                {isApplied ? "Applied ✓" : "1-Click Redeem"}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-blue-900 font-medium pt-1">
                    🎯 Customer is making progress towards next loyalty reward unlock!
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Menu Item Grid */}
          <div className="bg-white p-4 rounded-3xl shadow-xs border border-gray-200 flex-1 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-[#1A1A1A] uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#2563EB]" />
                Fast Tap Register Menu Items
              </h3>
              <span className="text-[11px] text-gray-400 font-medium">Click item to add</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {fastCatalog.map((item) => (
                <button
                  key={item.name}
                  onClick={() => addToCart(item)}
                  className="p-3 rounded-2xl bg-[#F8FAFC] hover:bg-blue-50/70 border border-gray-200 hover:border-[#2563EB] text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-24 group"
                >
                  <div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase group-hover:text-[#2563EB]">
                      {item.category}
                    </div>
                    <div className="font-extrabold text-xs text-[#1A1A1A] line-clamp-2 mt-0.5 leading-tight">
                      {item.name}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-gray-200/60">
                    <span className="font-mono font-black text-xs text-[#2563EB]">
                      {sym}{item.price}
                    </span>
                    <span className="w-5 h-5 rounded-lg bg-gray-200 group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center text-xs font-black transition-colors">
                      +
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Item Row */}
            <form onSubmit={addCustomItem} className="pt-2 border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={customItemName}
                onChange={(e) => setCustomItemName(e.target.value)}
                placeholder="Custom Dish / Drink name..."
                className="flex-1 px-3 py-2 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-medium focus:outline-hidden focus:border-[#2563EB]"
              />
              <input
                type="number"
                value={customItemPrice}
                onChange={(e) => setCustomItemPrice(e.target.value)}
                placeholder="Price"
                className="w-24 px-3 py-2 bg-[#F8FAFC] rounded-xl border border-gray-200 text-xs font-mono font-bold focus:outline-hidden focus:border-[#2563EB]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-[#1A1A1A] hover:bg-black text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                + Add Custom
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Active Cart, Discounts, and Payment Terminal */}
        <div className="w-full lg:w-96 bg-white border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col p-4 sm:p-5 shadow-lg shrink-0 justify-between">
          <div className="space-y-4">
            {/* Header with Bill Number */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Active Order</span>
                <h2 className="font-mono font-black text-sm text-[#1A1A1A]">{billNumber}</h2>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="text-xs font-bold text-gray-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Cart Item List */}
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-400 space-y-1">
                  <ShoppingBag className="w-8 h-8 mx-auto opacity-30" />
                  <p className="text-xs font-medium">Cart is currently empty.</p>
                  <p className="text-[10px]">Tap menu items on the left to add.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-[#F8FAFC] border border-gray-200 flex items-center justify-between"
                  >
                    <div className="flex-1 pr-2">
                      <div className="font-extrabold text-xs text-[#1A1A1A] truncate">{item.name}</div>
                      <div className="text-[10px] text-gray-500 font-mono">
                        {sym}{item.price} each
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 p-0.5">
                        <button
                          onClick={() => updateQuantity(item.name, -1)}
                          className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold hover:bg-gray-100 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-mono font-black">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.name, 1)}
                          className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold hover:bg-gray-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-mono font-black text-xs text-[#1A1A1A] w-14 text-right">
                        {sym}{item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Reward Applied Notice */}
            {appliedReward && (
              <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs text-emerald-900 font-bold">
                <span className="flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-emerald-600" />
                  <span>{appliedReward.title}</span>
                </span>
                <span className="font-mono text-emerald-700">-{sym}{discountAmount}</span>
              </div>
            )}

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">
                Payment Channel:
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: "CASH", label: "Cash" },
                  { id: "CARD", label: "Card" },
                  { id: "BKASH", label: "bKash" },
                  { id: "NAGAD", label: "Nagad" },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as any)}
                    className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      paymentMethod === pm.id
                        ? "bg-[#1A1A1A] text-white shadow-xs"
                        : "bg-[#F8FAFC] text-gray-600 hover:bg-gray-200 border border-gray-200"
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cash Tendered & Change Calculation */}
            {paymentMethod === "CASH" && (
              <div className="p-3 bg-[#F8FAFC] rounded-2xl border border-gray-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-700">Cash Received:</span>
                  <input
                    type="number"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    placeholder={`${finalTotal}`}
                    className="w-24 px-2.5 py-1 bg-white rounded-lg border border-gray-300 text-right font-mono font-bold text-xs"
                  />
                </div>
                {changeDue > 0 && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-200 text-emerald-700 font-extrabold">
                    <span>Change Due to Customer:</span>
                    <span className="font-mono text-sm">{sym}{changeDue.toFixed(0)}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Totals & Charge Button */}
          <div className="pt-4 border-t border-gray-200 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal:</span>
                <span className="font-mono">{sym}{subtotal}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Loyalty Discount:</span>
                  <span className="font-mono">-{sym}{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-[#1A1A1A] pt-1 border-t border-gray-100">
                <span>Total Amount:</span>
                <span className="font-mono text-lg text-[#2563EB]">{sym}{finalTotal}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className={`w-full py-4 rounded-2xl font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                cart.length > 0
                  ? "bg-[#2563EB] hover:bg-blue-700 text-white shadow-blue-500/30"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <Zap className="w-5 h-5" />
              <span>Charge {sym}{finalTotal} & Send SMS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Success Celebration Modal Toast */}
      {lastOrderSuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] text-white p-4 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-4 animate-in slide-in-from-bottom">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black">
            <Check className="w-6 h-6" />
          </div>
          <div>
            <div className="font-black text-sm text-emerald-400">Order Completed Successfully!</div>
            <div className="text-xs text-gray-300 font-mono">
              Bill #{lastOrderSuccess.order.billNumber} • {sym}{lastOrderSuccess.order.finalAmount}
            </div>
            {lastOrderSuccess.unlockedRewards && lastOrderSuccess.unlockedRewards.length > 0 && (
              <div className="text-xs text-amber-300 font-bold mt-0.5">
                🎉 Reward Unlocked: {lastOrderSuccess.unlockedRewards[0].title}!
              </div>
            )}
          </div>
          <button
            onClick={() => setLastOrderSuccess(null)}
            className="text-gray-400 hover:text-white text-xs font-bold ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
