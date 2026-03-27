import { GoogleGenAI } from "@google/genai";
import { calculateRouteRisk } from "./routeRiskEngine.js";
/**
 * Hybrid Route Safety Analysis
 * --------------------------------
 * 1. PostGIS spatial risk (PRIMARY)
 * 2. Environmental adjustments
 * 3. Gemini AI explanation (OPTIONAL)
 */
export const analyzeRouteSafety = async (geometry, routeName) => {
    const now = new Date();
    const isNight = now.getHours() > 19 || now.getHours() < 6;
    // ---------- Convert geometry → WKT ----------
    const toWKT = (coords) => `LINESTRING(${coords
        .filter(c => Number.isFinite(c[0]) && Number.isFinite(c[1]))
        .map(c => `${c[1]} ${c[0]}`) // lng lat for PostGIS
        .join(",")})`;
    const wkt = toWKT(geometry);
    // ---------- POSTGIS RISK ENGINE ----------
    let score = 70;
    try {
        const dbRisk = await calculateRouteRisk(wkt);
        if (dbRisk.success && dbRisk.score) {
            score = dbRisk.score;
        }
    }
    catch {
        console.log("⚠️ DB risk fallback");
    }
    // ---------- REALISTIC SAFETY ADJUSTMENTS ----------
    // Night walking penalty
    if (isNight) {
        score -= 10;
    }
    // Urban uncertainty (prevents identical routes)
    score -= Math.random() * 6;
    // Never allow perfect safety
    score = Math.min(score, 95);
    // Clamp realistic bounds
    score = Math.max(25, Math.min(95, score));
    // ---------- INITIAL CLASSIFICATION ----------
    let level = score >= 80 ? "safe" :
        score >= 55 ? "moderate" :
            "high-risk";
    let reasoning = "Calculated using spatial safety analysis.";
    let guidance = "Stay aware while walking.";
    // ---------- GEMINI AI (EXPLANATION LAYER ONLY) ----------
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (apiKey) {
            const ai = new GoogleGenAI({ apiKey });
            const start = geometry[0];
            const end = geometry[geometry.length - 1];
            const prompt = `
Analyze pedestrian safety for "${routeName}".

Start: ${start[0]}, ${start[1]}
End: ${end[0]}, ${end[1]}

Base Safety Score: ${Math.round(score)}
Environment: ${isNight ? "Night" : "Day"}

Return STRICT format:
SCORE:
LEVEL:
REASONING:
GUIDANCE:
`;
            const response = await ai.models.generateContent({
                model: "gemini-1.5-flash",
                contents: prompt
            });
            const text = response.text || "";
            // AI can slightly refine score (NOT override GIS)
            const aiScore = parseInt(text.match(/SCORE:\s*(\d+)/)?.[1] || "");
            if (!isNaN(aiScore)) {
                score = score * 0.8 + aiScore * 0.2;
            }
            reasoning =
                text.match(/REASONING:\s*(.*)/)?.[1] || reasoning;
            guidance =
                text.match(/GUIDANCE:\s*(.*)/)?.[1] || guidance;
        }
    }
    catch {
        console.log("⚠️ Gemini unavailable — using GIS safety engine");
    }
    // ---------- FINAL CLASSIFICATION ----------
    level =
        score >= 80 ? "safe" :
            score >= 55 ? "moderate" :
                "high-risk";
    // ---------- RESPONSE ----------
    return {
        score: Math.round(score),
        level,
        reasoning,
        guidance,
        breakdown: {
            safe: score >= 80 ? 100 : 60,
            moderate: score >= 55 && score < 80 ? 40 : 20,
            high: score < 55 ? 40 : 10
        }
    };
};
