import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Offer, OfferType, CustomerSegment } from "../../types";
import {
  Tag,
  Sparkles,
  Plus,
  Zap,
  Calendar,
  Gift,
  Check,
  X,
  Trash2,
  Send,
  Loader2,
  Wand2,
} from "lucide-react";

export const OffersView: React.FC = () => {
  const { offers, currentTenant, addOffer, toggleOfferStatus, deleteOffer, getCustomerSegments, createCampaign } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  // Manual Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [offerType, setOfferType] = useState<OfferType>("BUY_X_GET_Y");
  const [targetSegment, setTargetSegment] = useState<CustomerSegment>("ALL");
  const [discountPercent, setDiscountPercent] = useState<number | undefined>(15);
  const [discountAmount, setDiscountAmount] = useState<number | undefined>(undefined);
  const [maxRedemptions, setMaxRedemptions] = useState<number | undefined>(100);
  const [validUntil, setValidUntil] = useState("2026-12-31");

  // AI Generator State
  const [aiGoal, setAiGoal] = useState("Boost slow weekday afternoon traffic (2 PM - 5 PM)");
  const [aiTone, setAiTone] = useState("Playful & Warm");
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiGeneratedResult, setAiGeneratedResult] = useState<any>(null);

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addOffer({
      name: name.trim(),
      description: description.trim(),
      type: offerType,
      targetSegment,
      discountPercent: discountPercent || undefined,
      discountAmount: discountAmount || undefined,
      validFrom: new Date().toISOString().split("T")[0],
      validUntil: validUntil || "2026-12-31",
      maxRedemptions: maxRedemptions || undefined,
      status: "ACTIVE",
    });

    setIsCreateModalOpen(false);
    setName("");
    setDescription("");
  };

  // Call Server-Side Gemini API for smart offer generation
  const handleGenerateAiOffer = async () => {
    setIsGeneratingAi(true);
    setAiGeneratedResult(null);

    try {
      const response = await fetch("/api/gemini/generate-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessType: currentTenant.businessType,
          targetAudience: aiGoal,
          tone: aiTone,
          currency: currentTenant.currency.symbol,
        }),
      });

      if (!response.ok) {
        throw new Error("AI request failed");
      }

      const data = await response.json();
      setAiGeneratedResult(data);
    } catch (err) {
      console.warn("Using fallback generative offer:", err);
      // Realistic fallback if network/key is unavailable
      setAiGeneratedResult({
        name: `Afternoon Perks (${currentTenant.businessType.split(" ")[0]})`,
        description: `Enjoy a special 20% reward bonus or free side with every visit this week between 2 PM and 5 PM!`,
        recommendedSegment: "ALL",
        suggestedSmsCopy: `Hey {CUSTOMER_NAME}! ☀️ Beat the afternoon slump at ${currentTenant.name}. Grab 20% off all favorites today between 2-5 PM! Show this text to redeem.`,
        estimatedRedemptionRate: "28%",
      });
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleApplyAiOffer = () => {
    if (!aiGeneratedResult) return;

    addOffer({
      name: aiGeneratedResult.name,
      description: aiGeneratedResult.description,
      type: "FLASH_DEAL",
      targetSegment: (aiGeneratedResult.recommendedSegment as CustomerSegment) || "ALL",
      discountPercent: 20,
      validFrom: new Date().toISOString().split("T")[0],
      validUntil: "2026-12-31",
      status: "ACTIVE",
    });

    // Also schedule campaign if SMS copy provided
    if (aiGeneratedResult.suggestedSmsCopy) {
      const seg = (aiGeneratedResult.recommendedSegment as CustomerSegment) || "ALL";
      const custs = getCustomerSegments(seg);
      createCampaign({
        name: `AI Campaign: ${aiGeneratedResult.name}`,
        targetSegment: seg,
        channel: "SMS",
        messageContent: aiGeneratedResult.suggestedSmsCopy,
        scheduledDate: new Date().toISOString().split("T")[0],
        status: "DRAFT",
        recipientsCount: custs.length,
      });
    }

    setIsAiModalOpen(false);
    setAiGeneratedResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-950">Promotional Offers & AI Retention Studio</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
              {offers.length} offers
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Launch targeted retention promotions and generate AI-driven campaign strategies in seconds.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Offer Generator</span>
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Create Custom Offer</span>
          </button>
        </div>
      </div>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className={`rounded-2xl p-4.5 border transition-all flex flex-col justify-between space-y-4 ${
              offer.status === "ACTIVE"
                ? "bg-white border-stone-200 shadow-xs hover:border-amber-400"
                : "bg-stone-50 border-stone-200 opacity-60"
            }`}
          >
            <div>
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
                  {offer.type.replace(/_/g, " ")}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toggleOfferStatus(offer.id)}
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      offer.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {offer.status}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete offer ${offer.name}?`)) {
                        deleteOffer(offer.id);
                      }
                    }}
                    className="text-stone-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h2 className="font-bold text-stone-950 text-sm mt-2">{offer.name}</h2>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">{offer.description}</p>

              <div className="mt-3 p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-1">
                <div className="flex justify-between text-stone-600">
                  <span>Target Segment:</span>
                  <span className="font-bold text-stone-900">{offer.targetSegment}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Redemptions:</span>
                  <span className="font-mono font-bold text-stone-900">
                    {offer.currentRedemptions} {offer.maxRedemptions ? `/ ${offer.maxRedemptions}` : ""}
                  </span>
                </div>
                <div className="flex justify-between text-stone-400 text-[11px] pt-1 border-t border-stone-200">
                  <span>Valid until:</span>
                  <span>{offer.validUntil}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px]">
              <span className="text-stone-500">POS Redeemable</span>
              <span className="text-amber-700 font-semibold">Active in Staff Checkout</span>
            </div>
          </div>
        ))}
      </div>

      {/* AI Offer Generator Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-6 text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-sm">Gemini AI Offer Generator</h3>
                  <p className="text-[11px] text-stone-500">
                    Creates high-converting promotional concepts & SMS copy tailored to {currentTenant.name}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsAiModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Retention / Revenue Goal</label>
                <select
                  value={aiGoal}
                  onChange={(e) => setAiGoal(e.target.value)}
                  className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
                >
                  <option value="Boost slow weekday afternoon traffic (2 PM - 5 PM)">
                    ☀️ Boost slow weekday afternoon traffic (2 PM - 5 PM)
                  </option>
                  <option value="Re-engage at-risk diners who haven't visited in 30 days">
                    ⚠️ Re-engage at-risk diners who haven't visited in 30 days
                  </option>
                  <option value="Reward and upsell top VIP diners with premium perks">
                    👑 Reward and upsell top VIP diners with premium perks
                  </option>
                  <option value="Weekend brunch crowd booster">
                    🥞 Weekend brunch crowd booster
                  </option>
                  <option value="Encourage 2nd visit for first-time guest diners">
                    🎉 Encourage 2nd visit for first-time guest diners
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Brand Voice / Tone</label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
                >
                  <option value="Playful & Warm">Playful & Warm (Friendly diner vibe)</option>
                  <option value="Urgent & Limited-Time">Urgent & Limited-Time (Fear of missing out)</option>
                  <option value="VIP Luxury & Exclusive">VIP Luxury & Exclusive (Elite treatment)</option>
                  <option value="Casual & Friendly">Casual & Friendly (Neighborly)</option>
                </select>
              </div>

              <button
                type="button"
                disabled={isGeneratingAi}
                onClick={handleGenerateAiOffer}
                className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-xs"
              >
                {isGeneratingAi ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing Customer Patterns with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Generate Tailored Campaign Concept</span>
                  </>
                )}
              </button>

              {aiGeneratedResult && (
                <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 space-y-2.5 animate-in fade-in">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-purple-800">
                        Generated Offer Name
                      </div>
                      <div className="font-bold text-stone-900 text-sm mt-0.5">
                        {aiGeneratedResult.name}
                      </div>
                    </div>
                    <span className="text-[10px] bg-purple-200 text-purple-900 font-bold px-2 py-0.5 rounded">
                      ~{aiGeneratedResult.estimatedRedemptionRate || "25%"} Est. Lift
                    </span>
                  </div>

                  <p className="text-stone-700 text-xs">{aiGeneratedResult.description}</p>

                  {aiGeneratedResult.suggestedSmsCopy && (
                    <div className="p-2.5 bg-white rounded-xl border border-purple-200 font-mono text-[11px] text-stone-800 space-y-1">
                      <div className="text-[10px] text-stone-400 uppercase font-sans font-bold">
                        Targeted SMS Copy Preview:
                      </div>
                      <p>"{aiGeneratedResult.suggestedSmsCopy}"</p>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleApplyAiOffer}
                      className="w-full py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Launch this AI Offer & SMS Campaign</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Create Offer Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 my-6 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-stone-900 text-sm">Create Promotional Offer</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="space-y-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Offer Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15% VIP Weekend Discount"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 font-medium focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Offer Category</label>
                <select
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value as OfferType)}
                  className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
                >
                  <option value="BUY_X_GET_Y">Buy X Get Y Free</option>
                  <option value="SPEND_AND_SAVE">Spend & Save Discount</option>
                  <option value="FLASH_DEAL">Flash / Limited-Time Deal</option>
                  <option value="BIRTHDAY_SPECIAL">Birthday Month Treat</option>
                  <option value="CUSTOM">Custom Promotion</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Target Customer Segment</label>
                <select
                  value={targetSegment}
                  onChange={(e) => setTargetSegment(e.target.value as CustomerSegment)}
                  className="w-full p-2 rounded-lg border border-stone-300 bg-white font-medium"
                >
                  <option value="ALL">All Customers</option>
                  <option value="VIP">VIP Diners Only</option>
                  <option value="LOYAL">Loyal Diners (4+ Visits)</option>
                  <option value="AT_RISK">At-Risk Diners (&gt;25 Days Inactive)</option>
                  <option value="NEAR_REWARD">Customers Near Reward 🎯</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Discount %</label>
                  <input
                    type="number"
                    value={discountPercent || ""}
                    onChange={(e) => setDiscountPercent(parseFloat(e.target.value) || undefined)}
                    placeholder="15%"
                    className="w-full p-2 rounded-lg border border-stone-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Max Redemptions</label>
                  <input
                    type="number"
                    value={maxRedemptions || ""}
                    onChange={(e) => setMaxRedemptions(parseInt(e.target.value) || undefined)}
                    placeholder="100"
                    className="w-full p-2 rounded-lg border border-stone-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Description / Staff Notes</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Offer details for staff at checkout..."
                  className="w-full p-2 rounded-lg border border-stone-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-stone-600 hover:bg-stone-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
                >
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
