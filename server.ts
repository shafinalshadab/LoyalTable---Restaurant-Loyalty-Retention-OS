import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper for lazy Gemini initialization
  function getGeminiClient(): GoogleGenAI | null {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // Health endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Offer Generator endpoint
  app.post("/api/gemini/generate-offer", async (req, res) => {
    try {
      const { prompt, businessType, businessName, currency } = req.body;
      const ai = getGeminiClient();

      if (ai) {
        const systemPrompt = `You are a world-class restaurant loyalty & marketing expert for "${businessName || "Restaurant"}" (${businessType || "food business"}, currency: ${currency || "৳"}).
Generate an attractive, high-converting loyalty offer based on the owner's request: "${prompt}".
Respond ONLY with a JSON object in this exact format:
{
  "name": "Offer Name (e.g. Happy Hour Caffeine Boost, Buy 10 Burgers Get 1 Free, Spend ৳3,000 Get 10% OFF)",
  "type": "PURCHASE_COUNT | SPENDING_BASED | ITEM_SPECIFIC | CATEGORY_BASED | TIME_BASED | FIRST_PURCHASE | REFERRAL",
  "headline": "Punchy customer headline",
  "description": "Clear 1-2 sentence description of offer rules and eligibility",
  "reward": "1 Free Burger | 10% Discount | ৳200 OFF | Free Beverage",
  "targetCriteria": "e.g., Spend ৳3,000+ or Buy 5 items or 1st Order",
  "messageCopy": "Hi {CUSTOMER_NAME}! 🎉 Special offer from {BUSINESS_NAME}: ... Spend {REMAINING_AMOUNT} to unlock {REWARD}!"
}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.7-flash",
          contents: prompt,
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
          },
        });

        const text = response.text || "{}";
        const parsed = JSON.parse(text);
        return res.json({ success: true, offer: parsed });
      }

      // Intelligent heuristic fallback if API key is not configured
      const cur = currency || "৳";
      const fallbackOffer = {
        name: `Special Reward: ${prompt || "Spend More, Save More"}`,
        type: prompt?.toLowerCase().includes("buy") ? "PURCHASE_COUNT" : "SPENDING_BASED",
        headline: "Unlock Exclusive Rewards Today!",
        description: `Qualify on purchases at ${businessName || "our store"}. Get rewarded automatically on your bill.`,
        reward: prompt?.toLowerCase().includes("free") ? "1 Complimentary Item" : "10% Instant Discount",
        targetCriteria: `Spend ${cur}3,000 or complete qualifying visits`,
        messageCopy: `Hi {CUSTOMER_NAME}! 🎉 Special reward at {BUSINESS_NAME}: You are only {REMAINING_AMOUNT} away from {REWARD}! Valid until {EXPIRY_DATE}.`,
      };

      return res.json({ success: true, offer: fallbackOffer, isFallback: true });
    } catch (err: any) {
      console.error("AI Offer Generator error:", err);
      return res.status(500).json({
        success: false,
        error: err.message || "Failed to generate offer",
      });
    }
  });

  // AI Campaign & Customer Insights Suggestion
  app.post("/api/gemini/suggest-campaign", async (req, res) => {
    try {
      const { segmentName, customerCount, businessType, businessName, currency } = req.body;
      const ai = getGeminiClient();
      const cur = currency || "৳";

      if (ai) {
        const systemPrompt = `You are a food business customer retention specialist.
Analyze this segment: ${customerCount} customers categorized as "${segmentName}" at ${businessName} (${businessType}).
Create a high-impact re-engagement retention campaign.
Respond ONLY with JSON:
{
  "campaignName": "e.g. VIP Appreciation Weekend, Win-Back Inactive Diners, Near-Reward Nudge",
  "channel": "SMS",
  "suggestedDiscount": "10% OFF | ৳150 Voucher | Free Treat",
  "estimatedRoi": "High",
  "projectedRevenue": "${cur}25,000+",
  "message": "Hi {CUSTOMER_NAME}! We miss you at {BUSINESS_NAME}... Come back this week and get {REWARD} on your order!",
  "recommendedTiming": "Friday at 4:30 PM",
  "strategicInsight": "A 1-2 sentence retention explanation of why this timing and offer works for this segment."
}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.7-flash",
          contents: `Generate smart campaign for segment: ${segmentName} (${customerCount} customers)`,
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
          },
        });

        const parsed = JSON.parse(response.text || "{}");
        return res.json({ success: true, campaign: parsed });
      }

      // Heuristic fallback
      return res.json({
        success: true,
        campaign: {
          campaignName: `${segmentName} Retention Booster`,
          channel: "SMS",
          suggestedDiscount: segmentName === "At Risk" ? "15% OFF" : segmentName === "Near Reward" ? "Free Item with Next Order" : "10% OFF",
          estimatedRoi: "4.8x Expected Return",
          projectedRevenue: `${cur}18,500`,
          message: `Hi {CUSTOMER_NAME} 👋 We miss you at {BUSINESS_NAME}! Visit us this week to enjoy {REWARD}. Valid for 48 hours!`,
          recommendedTiming: "Friday at 5:00 PM before peak weekend dining",
          strategicInsight: `Targeting "${segmentName}" customers with personalized SMS notifications increases repeat visit rate by 34% within 7 days.`,
        },
        isFallback: true,
      });
    } catch (err: any) {
      console.error("AI Campaign Suggestion error:", err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RetainBite / LoyalTable Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
