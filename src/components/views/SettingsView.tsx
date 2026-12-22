import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Settings, Save, Check, Building, Phone, Mail, Globe, MessageSquare } from "lucide-react";

export const SettingsView: React.FC = () => {
  const { currentTenant, updateTenantProfile, updateTenantSettings } = useApp();

  const [name, setName] = useState(currentTenant.name);
  const [businessType, setBusinessType] = useState(currentTenant.businessType);
  const [phone, setPhone] = useState(currentTenant.phone);
  const [email, setEmail] = useState(currentTenant.email);
  const [address, setAddress] = useState(currentTenant.address);
  const [currencySymbol, setCurrencySymbol] = useState(currentTenant.currency.symbol);
  const [currencyCode, setCurrencyCode] = useState(currentTenant.currency.code);

  const [smsSenderId, setSmsSenderId] = useState(currentTenant.settings.smsSenderId || "BURGERLAB");
  const [smsGateway, setSmsGateway] = useState(currentTenant.settings.smsGateway || "MIM_SMS");
  const [apiKey, setApiKey] = useState(currentTenant.settings.smsApiKey || "");

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    updateTenantProfile({
      name,
      businessType,
      phone,
      email,
      address,
      currency: {
        code: currencyCode,
        symbol: currencySymbol,
        name: currencyCode === "BDT" ? "Bangladeshi Taka" : "US Dollar",
      },
    });

    updateTenantSettings({
      smsSenderId,
      smsGateway,
      smsApiKey: apiKey,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-stone-950">Store Profile & Settings</h1>
        </div>
        <p className="text-xs text-stone-500 mt-0.5">
          Configure restaurant branding, receipt currency, and SMS gateway credentials.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Restaurant Info Card */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 border-b border-stone-100 pb-2">
            Business Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Restaurant Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 rounded-lg border border-stone-300 font-medium focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Cuisine / Food Category</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
              >
                <option value="Burger Joint">Burger Joint</option>
                <option value="Specialty Cafe & Bakery">Specialty Cafe & Bakery</option>
                <option value="Pizza & Italian">Pizza & Italian</option>
                <option value="Fast Casual & Diner">Fast Casual & Diner</option>
                <option value="Buffet & Fine Dining">Buffet & Fine Dining</option>
                <option value="Juice Bar & Desserts">Juice Bar & Desserts</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Official Contact Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">Official Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2 rounded-lg border border-stone-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Physical Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-2 rounded-lg border border-stone-300"
            />
          </div>
        </div>

        {/* Currency & Locale */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 border-b border-stone-100 pb-2">
            Currency & Register Formatting
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Currency Symbol</label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full p-2 rounded-lg border border-stone-300 font-mono font-bold text-sm"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">Currency Code</label>
              <input
                type="text"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                className="w-full p-2 rounded-lg border border-stone-300 font-mono font-bold text-sm"
              />
            </div>
          </div>
        </div>

        {/* SMS Gateway Integration */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 border-b border-stone-100 pb-2">
            SMS Gateway & Sender Identity
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-stone-700 mb-1">SMS Masking Sender ID</label>
              <input
                type="text"
                value={smsSenderId}
                onChange={(e) => setSmsSenderId(e.target.value)}
                placeholder="e.g. RETAIN"
                className="w-full p-2 rounded-lg border border-stone-300 font-mono uppercase"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">SMS Gateway Provider</label>
              <select
                value={smsGateway}
                onChange={(e) => setSmsGateway(e.target.value)}
                className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
              >
                <option value="MIM_SMS">MiM SMS (Bangladesh Local)</option>
                <option value="ELITBUZZ">Elitbuzz Gateway</option>
                <option value="TWILIO">Twilio Global</option>
                <option value="SIMULATED">Simulated Internal Sandbox</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">API Key / Token</label>
            <input
              type="password"
              placeholder="••••••••••••••••••••••••"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full p-2 rounded-lg border border-stone-300 font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save All Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
