import express from "express";
import fetch from "node-fetch";
import { analyzeRouteSafety } from "./riskService.js";
const router = express.Router();
/**
 * POST /api/routes
 * Returns walking routes with safety analysis
 */
router.post("/routes", async (req, res) => {
    try {
        const { start, end } = req.body;
        if (!start || !end) {
            return res.status(400).json({ error: "Missing coordinates" });
        }
        // ===== 1. CALL OSRM =====
        const osrmUrl = `https://router.project-osrm.org/route/v1/foot/` +
            `${start[1]},${start[0]};${end[1]},${end[0]}` +
            `?overview=full&geometries=geojson&alternatives=3&steps=true`;
        const osrmRes = await fetch(osrmUrl);
        const osrmData = await osrmRes.json();
        if (!osrmData.routes?.length) {
            return res.json([]);
        }
        // ===== 2. ANALYZE EACH ROUTE =====
        const analyzedRoutes = [];
        for (let i = 0; i < osrmData.routes.length; i++) {
            const r = osrmData.routes[i];
            const geometry = r.geometry.coordinates.map((c) => [c[1], c[0]] // [lat,lng]
            );
            const safety = await analyzeRouteSafety(geometry, i === 0 ? "Main Path" : "Alternate Route");
            analyzedRoutes.push({
                id: `route-${i}-${Date.now()}`,
                name: i === 0 ? "Main Path" : "Alternate Route",
                safetyScore: safety.score,
                safetyLevel: safety.level,
                safetyReasoning: safety.reasoning,
                safetyDescription: safety.guidance,
                safetyBreakdown: safety.breakdown,
                distance: `${(r.distance / 1000).toFixed(2)} km`,
                duration: `${Math.ceil((r.distance / 1000 / 5) * 60)} mins`,
                distanceMeters: r.distance,
                durationSeconds: r.duration,
                geometry,
                steps: r.legs[0].steps.map((s) => ({
                    instruction: s.maneuver.instruction,
                    location: [
                        s.maneuver.location[1],
                        s.maneuver.location[0],
                    ],
                    distance: s.distance,
                })),
                highlights: safety.level === "safe"
                    ? ["Well Lit", "Main Road", "Safer Area"]
                    : ["Stay Alert", "Low Visibility"],
            });
        }
        res.json(analyzedRoutes);
    }
    catch (err) {
        console.error("Route API error:", err);
        res.status(500).json({ error: "Route processing failed" });
    }
});
export default router;
