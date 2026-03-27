import { GoogleGenAI, Type } from "@google/genai";
/**
 * Retry helper for Gemini API calls.
 */
async function callGeminiWithRetry(fn, maxRetries = 2) {
    let lastError;
    for (let i = 0; i <= maxRetries; i++) {
        try {
            return await fn();
        }
        catch (err) {
            lastError = err;
            const isRateLimit = JSON.stringify(err).includes("429") ||
                JSON.stringify(err).includes("RESOURCE_EXHAUSTED");
            if (isRateLimit && i < maxRetries) {
                const delay = Math.pow(2, i + 1) * 1000 + Math.random() * 1000;
                await new Promise(r => setTimeout(r, delay));
                continue;
            }
            break;
        }
    }
    throw lastError;
}
/**
 * Generate calm pedestrian guidance.
 * AI explains — it NEVER calculates safety.
 */
export const getSafetyGuidance = async (safetyLevel, reasoning, routeName) => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("Gemini API key missing.");
        return fallbackGuidance();
    }
    try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await callGeminiWithRetry(async () => ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `
You are a calm pedestrian safety assistant.

Route: "${routeName}"
Safety level: ${safetyLevel}
Context: ${reasoning}

Provide reassuring walking guidance.

Rules:
- Calm and supportive tone
- No fear language
- No statistics or scores
- Short and practical advice
`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        description: { type: Type.STRING },
                        suggestions: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                        },
                    },
                    required: ["description", "suggestions"],
                },
            },
        }));
        let text = response.text || "";
        text = text.replace(/```json/g, "").replace(/```/g, "").trim();
        let parsed;
        try {
            parsed = JSON.parse(text);
        }
        catch {
            return fallbackGuidance();
        }
        return {
            description: parsed.description,
            suggestions: (parsed.suggestions || []).slice(0, 4),
        };
    }
    catch (error) {
        console.error("Gemini guidance error:", error);
        return fallbackGuidance();
    }
};
const fallbackGuidance = () => ({
    description: "This route appears suitable for walking. Staying aware of surroundings helps maintain a comfortable journey.",
    suggestions: [
        "Stay visible to vehicles and pedestrians",
        "Be attentive near crossings",
        "Remain aware of surroundings",
    ],
});
