import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { BusinessType } from "../types";
import { Store, X, Check, Sparkles, Building2 } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const BUSINESS_TYPE_OPTIONS: BusinessType[] = [
  "☕ Coffee Shop",
  "🍔 Burger Shop",
  "🍕 Pizza Shop",
  "🥤 Juice Bar",
  "🍗 Fast Food",
  "🍰 Bakery",
  "🍨 Dessert Shop",
  "🍜 Restaurant",
  "🥘 Café",
  "🍱 Cloud Kitchen",
  "🧋 Bubble Tea Shop",
  "🍽️ Catering Business",
  "🥪 Sandwich Shop",
  "🍦 Ice Cream Shop",
  "Other",
];

export const RestaurantRegistrationModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { registerRestaurant } = useApp();

  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("☕ Coffee Shop");
  const [address, setAddress] = useState("");
  const [country, setCountry] = useState("Bangladesh");
  const [currencySymbol, setCurrencySymbol] = useState("৳");
  const [currencyCode, setCurrencyCode] = useState("BDT");
  const [timezone, setTimezone] = useState("Asia/Dhaka");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName || !ownerName || !phone) return;

    registerRestaurant({
      name: businessName,
      ownerName,
      phone,
      email: email || `${ownerName.toLowerCase().replace(/\s+/g, "")}@example.com`,
      businessType,
      address: address || "Main Street Outlet",
      country,
      currencySymbol,
      currencyCode,
      timezone,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-8">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold text-sm">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">Register Restaurant / Food Business</h2>
              <p className="text-xs text-stone-500">Free 50-customer allowance included immediately</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1.5 rounded-lg hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Business Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Sultan's Dine or Bean Bar"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Business Category *</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium bg-white"
              >
                {BUSINESS_TYPE_OPTIONS.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Owner / Manager Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Sajjad Ahmed"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Business Phone Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. +880 1711-000000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="owner@business.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Account Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Store Address / Location</label>
            <input
              type="text"
              placeholder="e.g. House 14, Road 7, Dhanmondi, Dhaka"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Currency Symbol</label>
              <input
                type="text"
                placeholder="৳ or $ or £"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Currency Code</label>
              <input
                type="text"
                placeholder="BDT or USD"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium uppercase"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-2 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium bg-white"
              >
                <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
                <option value="Asia/Dubai">Asia/Dubai (GMT+4)</option>
                <option value="Europe/London">Europe/London (GMT+0)</option>
                <option value="America/New_York">America/New_York (EST)</option>
              </select>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-[11px] text-amber-900 leading-tight">
              <strong>Instant Setup:</strong> We will automatically configure a tailored <em>Buy 10 Get 1 Free</em> stamp rule and <em>Spend & Save 10% OFF</em> rule for your {businessType}.
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold shadow-sm flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Create Account & Open Dashboard</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
