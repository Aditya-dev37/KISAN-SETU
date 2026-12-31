const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest"];

// In-memory cache for ultra-fast sub-10ms repeated responses
const cache = new Map();
const MAX_CACHE_SIZE = 150;

const APP_KNOWLEDGE_BASE = `
You are "Setu AI" (सेतु सहायक), the official fast and friendly AI assistant for Kisan Setu (किसान सेतु - Farmer's Bridge to Market).
Provide concise, helpful answers in 2-4 bullet points with emojis. Answer in the user's language (English, Hindi, Hinglish, Marathi, etc.).

KEY APP FEATURES & NAVIGATION:
1. SMART SELL (AI) [/farmer/smart-sell]:
- Compares Mandis vs Regional Wholesalers vs Exporters.
- Calculates transport cost, mandi fee, and net in-hand profit.
- Red color alert highlights when selling price is below cultivation cost (loss minimizer).
- For large orders (>= 1,000 kg), connects to bulk exporters with free farmgate pickup (10+ Tonnes).
- For retail quantities (<= 50 kg), lists in Direct Farm-to-Consumer Market.

2. VOICE LISTING [/farmer/voice-listing or mic in Add Produce]:
- Supports Hindi, Marathi, Punjabi, Tamil, Telugu, English.
- Speak crop, quantity, price, and harvest date naturally.
- 4-second silence auto-fills the entire form without typing!

3. MANDI PRICES & MSP [/farmer/mandi-prices & /farmer/msp-prices]:
- Live APMC market rates for all states/districts.
- Nearest 3 mandis with distance (km) and modal rates.
- Official Government MSP deficit/surplus indicators.

4. PRICE INTELLIGENCE [/farmer/price-intelligence]:
- 30-day AI price prediction forecasts.
- Optimal selling windows (sell now vs hold for surge).

5. MY STORE & PRODUCE PHOTO [/farmer/store]:
- Active crop inventory & order management.
- Live camera capture and gallery upload for produce verification.

6. CONSUMER MARKETPLACE & CART [/consumer/marketplace & /consumer/cart]:
- Farm-fresh produce with direct farmer price + delivery fee breakdown.
- Cart with live quantity adjusters, whole price calculation, and instant checkout.

7. EXPORTER TRADE & BULK DEMAND [/farmer/bulk-demand & /exporter/post-demand]:
- Institutional bulk contracts (10 MT - 500 MT) directly with verified farmers.

8. HELPLINE & SUPPORT:
- 24x7 Toll-Free: 1800-889-7388 (1800-889-SETU)
- Email: kisansetusupport@gmail.com
- Kisan Call Centre: 1800-180-1551
- Help/Support modal in sidebar profile.
`;

function getInstantAnswer(cleanMessage, role) {
  const lower = cleanMessage.toLowerCase();
  
  if (lower.includes('voice') || lower.includes('बोल') || lower.includes('आवाज') || lower.includes('mic')) {
    return "🎙️ **Voice Listing Assistant**:\n• Tap the **Mic** button in the app.\n• Speak naturally in Hindi, English, Marathi, Punjabi, etc. (e.g. *'50 quintal onion, price 2200'*).\n• After a **4-second pause**, the AI auto-fills crop name, quantity, price, and harvest date without typing!";
  }
  if (lower.includes('smart sell') || lower.includes('recommend') || lower.includes('कहाँ बेचें') || lower.includes('मुनाफा')) {
    return "💡 **Smart Sell (AI)**:\n• Go to **Farmer Menu -> Smart Sell (AI)**.\n• Enter your crop and your **Cost to Grow (लागत खर्च)**.\n• The AI calculates transport freight and compares **Local Mandi vs Regional Wholesale vs Exporters** to show you where you earn the maximum net profit in hand!";
  }
  if (lower.includes('mandi') || lower.includes('मंडी') || lower.includes('भाव') || lower.includes('rate') || lower.includes('price')) {
    return "📈 **Live Mandi Rates**:\n• Open **Mandi Prices** from the menu.\n• Select your state and district (e.g. Nashik, Pune, Indore).\n• See live APMC rates, arrivals, and distance to your nearest 3 mandis in real time!";
  }
  if (lower.includes('msp') || lower.includes('एमएसपी')) {
    return "🌾 **MSP Intelligence**:\n• Open **MSP Prices** from the menu.\n• View official Government Minimum Support Prices for Kharif & Rabi crops and check if current mandi rates are above or below MSP.";
  }
  if (lower.includes('cart') || lower.includes('टोकरी') || lower.includes('ऑर्डर') || lower.includes('buy') || lower.includes('delivery')) {
    return "🛒 **Consumer Cart & Transparent Pricing**:\n• Click **Cart** in the top bar or sidebar to view added farm produce.\n• Shows 100% transparent itemized pricing: **Farmer Base Price + Delivery Cost = Total Price** with zero middlemen commission!";
  }
  if (lower.includes('photo') || lower.includes('camera') || lower.includes('फोटो') || lower.includes('तस्वीर')) {
    return "📸 **Produce Photo & Live Camera**:\n• In **My Store -> Add Produce**, tap the photo box.\n• Choose **'Click Photo'** to snap a live picture of your harvest with your device camera or upload from your gallery.";
  }
  if (lower.includes('help') || lower.includes('support') || lower.includes('toll') || lower.includes('contact') || lower.includes('phone') || lower.includes('फोन') || lower.includes('संपर्क') || lower.includes('मदद')) {
    return "📞 **Kisan Setu 24x7 Customer Support**:\n• **Toll-Free Helpline**: 1800-889-7388 (1800-889-SETU)\n• **Official Email**: kisansetusupport@gmail.com\n• **Kisan Call Centre**: 1800-180-1551\n• Or tap **Help / Support** in your sidebar profile to raise an instant ticket!";
  }
  if (lower.includes('loss') || lower.includes('नुकसान') || lower.includes('घाटा')) {
    return "⚠️ **Loss Minimizer Alert**:\n• If current market prices fall below your cultivation cost, Smart Sell highlights the cards and winner banner in **Red**.\n• It guides you to the selling channel that best minimizes your loss, or recommends holding your produce.";
  }
  return null;
}

export const handleChat = async (req, res) => {
  try {
    const { message, history = [], language = 'en', role = 'farmer' } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, error: "Message is required" });
    }

    const cleanMessage = message.trim();
    const cacheKey = `${cleanMessage.toLowerCase()}-${role}-${language}`;

    // 1. Instant Cache check (< 5ms)
    if (cache.has(cacheKey)) {
      return res.status(200).json({
        success: true,
        reply: cache.get(cacheKey),
        source: "cache"
      });
    }

    let replyText = "";

    // 2. Fast AI call with gemini-3.5-flash-lite and 2.5s AbortController
    if (GEMINI_API_KEY) for (const modelName of GEMINI_MODELS) {
      if (replyText) break;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);

        const promptText = `${APP_KNOWLEDGE_BASE}
Current User Role: ${role.toUpperCase()}
Preferred Language: ${language}

User question: ${cleanMessage}
Respond in 2-3 short, clear, actionable bullet points with emojis:`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 280,
                topP: 0.9
              }
            })
          }
        );

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          const candidate = data.candidates?.[0];
          const partText = candidate?.content?.parts?.[0]?.text;
          if (partText && partText.trim().length > 15) {
            replyText = partText.trim();
            break;
          }
        }
      } catch (err) {
        // Continue to fallback
      }
    }

    // 3. Fallback to instant verified knowledge base if API is delayed or quota limited
    if (!replyText) {
      replyText = getInstantAnswer(cleanMessage, role) || 
        "🌾 **Namaste! I am Setu AI, your Kisan Setu Assistant.**\n• **Sell Produce**: Use Smart Sell (AI) to find the highest-paying market or exporter.\n• **Mandi & MSP Rates**: Check live APMC rates in Mandi Prices.\n• **Voice Listing**: Tap the mic to list your harvest automatically.\n• **Helpline**: Call toll-free at **1800-889-7388** or email **kisansetusupport@gmail.com**.";
    }

    // Cache the response
    if (cache.size > MAX_CACHE_SIZE) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    cache.set(cacheKey, replyText);

    return res.status(200).json({
      success: true,
      reply: replyText
    });
  } catch (error) {
    console.error("Chat controller error:", error);
    return res.status(200).json({
      success: true,
      reply: "Namaste! For immediate assistance with Kisan Setu, please call our 24x7 Toll-Free Helpline at **1800-889-7388** or email **kisansetusupport@gmail.com**."
    });
  }
};
