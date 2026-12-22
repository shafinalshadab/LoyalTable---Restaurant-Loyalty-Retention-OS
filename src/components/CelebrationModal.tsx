import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import {
  Sparkles,
  Gift,
  CheckCircle,
  MessageSquare,
  Copy,
  Check,
  Zap,
  X,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

interface Props {
  onOpenCustomerProfile?: (customerId: string) => void;
}

export const CelebrationModal: React.FC<Props> = ({ onOpenCustomerProfile }) => {
  const { celebrationData, setCelebrationData, currentTenant, sendManualMessage } = useApp();
  const [copied, setCopied] = useState(false);
  const [isSendingSMS, setIsSendingSMS] = useState(false);
  const [sentSMSNotice, setSentSMSNotice] = useState(false);

  if (!celebrationData) return null;

  const { order, unlockedRewards, nearRewardAlert, generatedMessage } = celebrationData;
  const hasUnlockedReward = unlockedRewards && unlockedRewards.length > 0;

  const handleCopySMS = () => {
    if (generatedMessage) {
      navigator.clipboard.writeText(generatedMessage.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDispatchSMS = () => {
    if (generatedMessage) {
      setIsSendingSMS(true);
      setTimeout(() => {
        sendManualMessage(order.customerId, "SMS", generatedMessage.content, generatedMessage.trigger);
        setIsSendingSMS(false);
        setSentSMSNotice(true);
      }, 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1A1A1A]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 text-[#1A1A1A] relative">
        {/* Close Button */}
        <button
          onClick={() => setCelebrationData(null)}
          className="absolute top-4 right-4 text-gray-400 hover:text-[#1A1A1A] p-2 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Celebration Icon / Animation */}
        <div className="text-center pt-2">
          {hasUnlockedReward ? (
            <div className="w-16 h-16 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30 animate-bounce">
              <Gift className="w-8 h-8" />
            </div>
          ) : nearRewardAlert ? (
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto border border-blue-100 shadow-md">
              <span className="text-3xl">🎯</span>
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-100">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
          )}

          <h2 className="text-xl font-extrabold text-[#1A1A1A] mt-4 tracking-tight">
            {hasUnlockedReward
              ? "🎉 Reward Milestone Unlocked!"
              : nearRewardAlert
              ? "🎯 Almost to Next Reward!"
              : "Purchase Successfully Recorded!"}
          </h2>

          <p className="text-xs text-gray-500 font-medium mt-1">
            Bill <span className="font-mono font-bold text-[#1A1A1A]">{order.billNumber}</span> • {order.customerName} ({order.customerPhone})
          </p>
        </div>

        {/* Highlight Milestone Content */}
        <div className="mt-5 space-y-3">
          {hasUnlockedReward ? (
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-center space-y-1.5 shadow-xs">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#2563EB]">
                Reward Ready to Redeem
              </div>
              <div className="text-lg font-black text-[#1A1A1A]">
                {unlockedRewards[0].rewardTitle}
              </div>
              <p className="text-xs text-gray-600 font-medium">
                Added to customer's wallet. Valid for {unlockedRewards[0].expiresAt ? "30 days" : "next visit"}.
              </p>
            </div>
          ) : nearRewardAlert ? (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-gray-200 space-y-1 text-center shadow-xs">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                {nearRewardAlert.programName}
              </div>
              <div className="text-sm font-black text-[#1A1A1A]">
                {nearRewardAlert.remaining}
              </div>
              <p className="text-[11px] text-gray-500 font-medium">
                Mention this to {order.customerName} before they leave!
              </p>
            </div>
          ) : (
            <div className="p-3.5 bg-[#F8FAFC] rounded-2xl border border-gray-100 text-xs flex justify-between">
              <span className="text-gray-500 font-medium">Order Amount:</span>
              <span className="font-mono font-black text-[#1A1A1A]">{currentTenant.currency.symbol}{order.finalBill}</span>
            </div>
          )}

          {/* Automated Message Preview (SMS / WhatsApp) */}
          {generatedMessage && (
            <div className="bg-[#1A1A1A] text-white rounded-2xl p-4 space-y-2.5 text-xs shadow-md">
              <div className="flex items-center justify-between text-gray-400 text-[11px]">
                <div className="flex items-center gap-1.5 font-extrabold text-[#2563EB]">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Automated SMS Dispatch</span>
                </div>
                <span className="bg-gray-800 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold">
                  {sentSMSNotice ? "DELIVERED ✓" : "READY"}
                </span>
              </div>

              <p className="text-gray-200 text-[11px] font-mono leading-relaxed bg-gray-900 p-3 rounded-xl border border-gray-800">
                "{generatedMessage.content}"
              </p>

              <div className="flex items-center justify-between pt-1 gap-2">
                <button
                  type="button"
                  onClick={handleCopySMS}
                  className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Copied!" : "Copy Text"}</span>
                </button>

                <button
                  type="button"
                  disabled={sentSMSNotice || isSendingSMS}
                  onClick={handleDispatchSMS}
                  className={`px-4 py-1.5 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                    sentSMSNotice
                      ? "bg-emerald-800 text-emerald-100 cursor-default"
                      : "bg-[#2563EB] hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
                  }`}
                >
                  {isSendingSMS ? (
                    <span>Sending...</span>
                  ) : sentSMSNotice ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Sent via Gateway</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3 h-3" />
                      <span>Dispatch SMS Now</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-gray-100">
          {onOpenCustomerProfile && (
            <button
              onClick={() => {
                const custId = order.customerId;
                setCelebrationData(null);
                onOpenCustomerProfile(custId);
              }}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-[#1A1A1A] text-xs font-extrabold transition-colors cursor-pointer"
            >
              View Full Profile
            </button>
          )}
          <button
            onClick={() => setCelebrationData(null)}
            className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            Done (Ready for Next Order)
          </button>
        </div>
      </div>
    </div>
  );
};
