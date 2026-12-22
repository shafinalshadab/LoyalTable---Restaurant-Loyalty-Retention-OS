import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { MessageTemplate, Campaign, MessageTrigger, CustomerSegment, MessageChannel } from "../../types";
import {
  MessageSquare,
  Smartphone,
  Sparkles,
  Send,
  Plus,
  Check,
  Zap,
  Edit2,
  Calendar,
  Layers,
  Users,
  CheckCircle2,
} from "lucide-react";

export const MessagingView: React.FC = () => {
  const {
    currentTenant,
    updateTenantSettings,
    messageTemplates,
    updateMessageTemplate,
    campaigns,
    createCampaign,
    sendCampaignNow,
    getCustomerSegments,
    allMessages,
  } = useApp();

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(messageTemplates[0]?.id || "");
  const [templateBody, setTemplateBody] = useState(messageTemplates[0]?.body || "");

  // Campaign Creator State
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [targetSegment, setTargetSegment] = useState<CustomerSegment>("NEAR_REWARD");
  const [campaignChannel, setCampaignChannel] = useState<MessageChannel>("SMS");
  const [campaignText, setCampaignText] = useState("");

  const activeTemplate = messageTemplates.find((t) => t.id === selectedTemplateId) || messageTemplates[0];

  const handleSelectTemplate = (tpl: MessageTemplate) => {
    setSelectedTemplateId(tpl.id);
    setTemplateBody(tpl.body);
  };

  const handleSaveTemplate = () => {
    if (!selectedTemplateId) return;
    updateMessageTemplate(selectedTemplateId, templateBody);
    alert("Message template updated successfully!");
  };

  const handleCreateAndSendCampaign = (e: React.FormEvent, sendInstantly: boolean) => {
    e.preventDefault();
    if (!campaignName.trim() || !campaignText.trim()) return;

    const count = getCustomerSegments(targetSegment).length;

    createCampaign({
      name: campaignName.trim(),
      targetSegment,
      channel: campaignChannel,
      messageContent: campaignText.trim(),
      scheduledDate: new Date().toISOString().split("T")[0],
      status: sendInstantly ? "SENT" : "SCHEDULED",
      recipientsCount: count,
    });

    if (sendInstantly) {
      alert(`Campaign dispatched to ${count} customers!`);
    }

    setIsCampaignModalOpen(false);
    setCampaignName("");
    setCampaignText("");
  };

  // Interpolated preview text for phone simulator
  const previewText = (templateBody || "")
    .replace(/\{CUSTOMER_NAME\}/g, "Rahim")
    .replace(/\{BUSINESS_NAME\}/g, currentTenant.name)
    .replace(/\{BILL_AMOUNT\}/g, "550")
    .replace(/\{REWARD_TITLE\}/g, "1 Free Burger")
    .replace(/\{REMAINING_VISITS\}/g, "1")
    .replace(/\{TOTAL_VISITS\}/g, "9")
    .replace(/\{EXPIRY_DATE\}/g, "30 days");

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Automated Messaging & Campaign Dispatcher</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
              SMS • WhatsApp • Email
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Configure automatic milestone triggers, customize retention copy, and blast bulk campaigns.
          </p>
        </div>

        <button
          onClick={() => {
            setCampaignName("Friday Evening Perks Blast");
            setCampaignText(`Hey {CUSTOMER_NAME}! 🌟 Kickstart your weekend at ${currentTenant.name}. Grab 15% off all orders tonight!`);
            setIsCampaignModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Send className="w-3.5 h-3.5" />
          <span>+ Launch Targeted Campaign</span>
        </button>
      </div>

      {/* Automated Triggers Control Strip */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-600" />
          <span>Automatic Retention Triggers (Dispatched Instantly at POS)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between">
            <div>
              <div className="font-bold text-stone-900">Post-Purchase SMS</div>
              <div className="text-[11px] text-stone-500">Bill summary & thank you</div>
            </div>
            <input
              type="checkbox"
              checked={currentTenant.settings.autoSendPurchaseSMS}
              onChange={(e) => updateTenantSettings({ autoSendPurchaseSMS: e.target.checked })}
              className="w-4 h-4 accent-amber-600 cursor-pointer"
            />
          </div>

          <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 flex items-center justify-between">
            <div>
              <div className="font-bold text-amber-950">Reward Unlocked SMS 🎉</div>
              <div className="text-[11px] text-stone-600">Celebration voucher link</div>
            </div>
            <input
              type="checkbox"
              checked={currentTenant.settings.autoSendRewardUnlockedSMS}
              onChange={(e) => updateTenantSettings({ autoSendRewardUnlockedSMS: e.target.checked })}
              className="w-4 h-4 accent-amber-600 cursor-pointer"
            />
          </div>

          <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 flex items-center justify-between">
            <div>
              <div className="font-bold text-amber-950">Almost to Reward 🎯</div>
              <div className="text-[11px] text-stone-600">Nudge: "1 visit away"</div>
            </div>
            <input
              type="checkbox"
              checked={currentTenant.settings.autoSendNearRewardSMS}
              onChange={(e) => updateTenantSettings({ autoSendNearRewardSMS: e.target.checked })}
              className="w-4 h-4 accent-amber-600 cursor-pointer"
            />
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between">
            <div>
              <div className="font-bold text-stone-900">Birthday Month SMS 🎂</div>
              <div className="text-[11px] text-stone-500">Free birthday gift treat</div>
            </div>
            <input
              type="checkbox"
              checked={currentTenant.settings.autoSendBirthdaySMS}
              onChange={(e) => updateTenantSettings({ autoSendBirthdaySMS: e.target.checked })}
              className="w-4 h-4 accent-amber-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 2-Column: Template Manager & Live Interactive Smartphone Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Template Selector & Editor (2 Cols) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900">Message Templates & Dynamic Tags</h2>
            <span className="text-[11px] text-stone-500">Sender ID: {currentTenant.settings.smsSenderId || "RETAIN"}</span>
          </div>

          {/* Template Selection Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {messageTemplates.map((t) => (
              <button
                key={t.id}
                onClick={() => handleSelectTemplate(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedTemplateId === t.id
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>

          {/* Editor */}
          <div className="space-y-2 text-xs">
            <label className="font-bold text-stone-700 block">Template Copy Text:</label>
            <textarea
              rows={4}
              value={templateBody}
              onChange={(e) => setTemplateBody(e.target.value)}
              className="w-full p-3 rounded-xl border border-stone-300 font-mono text-xs focus:ring-2 focus:ring-amber-500 leading-relaxed"
            />

            {/* Supported Dynamic Tags */}
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5 text-[11px]">
              <div className="font-bold text-stone-700">Click to insert dynamic placeholder tag:</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "{CUSTOMER_NAME}",
                  "{BUSINESS_NAME}",
                  "{BILL_AMOUNT}",
                  "{REWARD_TITLE}",
                  "{REMAINING_VISITS}",
                  "{TOTAL_VISITS}",
                  "{EXPIRY_DATE}",
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTemplateBody((prev) => prev + " " + tag)}
                    className="px-2 py-0.5 rounded bg-stone-200 hover:bg-amber-200 text-stone-800 font-mono text-[10px] font-semibold"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveTemplate}
                className="px-4 py-2 bg-stone-900 hover:bg-black text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Template Changes</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Smartphone Simulator Preview */}
        <div className="bg-stone-900 text-white rounded-3xl p-5 shadow-xl border border-stone-800 flex flex-col justify-between max-w-sm mx-auto w-full">
          <div>
            {/* Phone Top Notch */}
            <div className="flex justify-between items-center text-[10px] text-stone-400 pb-3 border-b border-stone-800 font-mono">
              <span>9:41 AM</span>
              <div className="w-16 h-3 bg-stone-800 rounded-full mx-auto" />
              <span>5G 100%</span>
            </div>

            {/* Sender header */}
            <div className="text-center py-3 border-b border-stone-800">
              <div className="w-10 h-10 rounded-full bg-amber-600 text-white font-bold flex items-center justify-center mx-auto text-xs shadow-md">
                {currentTenant.name.substring(0, 2).toUpperCase()}
              </div>
              <div className="font-bold text-xs mt-1.5">{currentTenant.name}</div>
              <div className="text-[10px] text-stone-400">SMS / Text Message</div>
            </div>

            {/* Message Bubble */}
            <div className="py-4 space-y-2">
              <div className="text-center text-[10px] text-stone-500">Today 9:41 AM</div>
              <div className="bg-amber-700/80 text-white p-3.5 rounded-2xl rounded-tl-xs text-xs font-sans leading-relaxed shadow-md">
                {previewText}
              </div>
            </div>
          </div>

          <div className="text-[10px] text-stone-500 text-center pt-3 border-t border-stone-800">
            Preview simulated for 01712-345678 (Rahim)
          </div>
        </div>
      </div>

      {/* Campaigns History & Status */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-stone-900">Broadcast Retention Campaigns</h2>

        <div className="space-y-2 text-xs">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-stone-900">{camp.name}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                      camp.status === "SENT"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {camp.status}
                  </span>
                </div>
                <p className="text-stone-600 mt-1 text-[11px] font-mono">"{camp.messageContent}"</p>
                <div className="text-[10px] text-stone-400 mt-1 flex items-center gap-2">
                  <span>Target: {camp.targetSegment}</span>
                  <span>•</span>
                  <span>{camp.recipientsCount} recipients</span>
                  <span>•</span>
                  <span>Channel: {camp.channel}</span>
                </div>
              </div>

              {camp.status !== "SENT" && (
                <button
                  onClick={() => sendCampaignNow(camp.id)}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs self-start sm:self-auto shrink-0 flex items-center gap-1"
                >
                  <Send className="w-3 h-3" />
                  <span>Dispatch Now</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Create Campaign Modal */}
      {isCampaignModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-6 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-sm">Launch Retention Campaign</h3>
              </div>
              <button onClick={() => setIsCampaignModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                ✕
              </button>
            </div>

            <form onSubmit={(e) => handleCreateAndSendCampaign(e, true)} className="space-y-3.5">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Campaign Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weekend Flash Perks"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-medium focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Target Customer Audience</label>
                <select
                  value={targetSegment}
                  onChange={(e) => setTargetSegment(e.target.value as CustomerSegment)}
                  className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
                >
                  <option value="NEAR_REWARD">🎯 Customers Near Reward ({getCustomerSegments("NEAR_REWARD").length})</option>
                  <option value="VIP">👑 VIP Diners ({getCustomerSegments("VIP").length})</option>
                  <option value="LOYAL">⭐ Loyal Diners ({getCustomerSegments("LOYAL").length})</option>
                  <option value="AT_RISK">⚠️ At-Risk Diners &gt;25 Days ({getCustomerSegments("AT_RISK").length})</option>
                  <option value="ALL">All Customers ({getCustomerSegments("ALL").length})</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">SMS Copy Text *</label>
                <textarea
                  rows={3}
                  required
                  value={campaignText}
                  onChange={(e) => setCampaignText(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-stone-300 text-xs font-mono focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsCampaignModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Campaign Now</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
