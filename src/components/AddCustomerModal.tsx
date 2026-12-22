import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { UserPlus, X, Check, Phone, Mail, Tag, Calendar, AlertCircle } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCustomerAdded?: (customerId: string) => void;
}

export const AddCustomerModal: React.FC<Props> = ({ isOpen, onClose, onCustomerAdded }) => {
  const { addCustomer, currentTenant, currentBranchId } = useApp();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [customerType, setCustomerType] = useState("Regular Diner");
  const [selectedTags, setSelectedTags] = useState<string[]>(["Regular"]);
  const [customTagInput, setCustomTagInput] = useState("");
  const [birthday, setBirthday] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && customTagInput.trim()) {
      e.preventDefault();
      if (!selectedTags.includes(customTagInput.trim())) {
        setSelectedTags([...selectedTags, customTagInput.trim()]);
      }
      setCustomTagInput("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim() || !phone.trim()) {
      setErrorMessage("Customer name and phone number are required.");
      return;
    }

    const res = addCustomer({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      customerType,
      tags: selectedTags,
      birthday: birthday || undefined,
      notes: notes.trim() || undefined,
      branchId: currentBranchId !== "ALL" ? currentBranchId : currentTenant.branches[0]?.id,
    });

    if (res.success && res.customer) {
      if (onCustomerAdded) onCustomerAdded(res.customer.id);
      onClose();
    } else {
      setErrorMessage(res.error || "Failed to add customer.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold text-sm">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">Add New Customer</h2>
              <p className="text-xs text-stone-500">Record customer profile for loyalty tracking</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1.5 rounded-lg hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl mb-4 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-stone-700 mb-1">Customer Full Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Rahim Chowdhury"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Phone Number (Primary Key) *</label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                required
                placeholder="e.g. 01712-345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="customer@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Customer Type</label>
              <select
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-white"
              >
                <option value="Regular Diner">Regular Diner</option>
                <option value="VIP Diner">VIP Diner</option>
                <option value="Office Crowd">Office Crowd</option>
                <option value="Student">Student</option>
                <option value="Family">Family</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Customer Tags</label>
            <div className="flex flex-wrap gap-1.5 mb-1.5">
              {["VIP", "Regular", "Office Crowd", "Weekend Diner", "Big Spender", "Coffee Lover"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleToggleTag(tag)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all ${
                    selectedTags.includes(tag)
                      ? "bg-amber-600 text-white font-bold"
                      : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                  }`}
                >
                  {selectedTags.includes(tag) ? `✓ ${tag}` : `+ ${tag}`}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Press Enter to add custom tag..."
              value={customTagInput}
              onChange={(e) => setCustomTagInput(e.target.value)}
              onKeyDown={handleAddCustomTag}
              className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-stone-700 mb-1">Birthday (For Perks)</label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">Staff Notes</label>
              <input
                type="text"
                placeholder="e.g. Prefers oat milk"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
              />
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
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold shadow-xs flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save Customer</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
