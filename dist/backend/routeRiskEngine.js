import pool from "./db.js";
/**
 * Calculates safety score for a route using:
 * 1. User risk reports (PostGIS proximity)
 * 2. Time-aware risk (night penalty)
 * 3. Learned behavioral risk (adaptive learning)
 */
export const calculateRouteRisk = async (geometryWKT) => {
    try {
        const query = `
      SELECT
(
  (
    SELECT COALESCE(SUM(
      weight *
      CASE
        WHEN EXTRACT(HOUR FROM NOW()) >= 19
          OR EXTRACT(HOUR FROM NOW()) < 6
        THEN 1.5
        ELSE 1
      END
    ),0)
    FROM risk_reports
    WHERE ST_DWithin(
      location,
      ST_GeogFromText($1),
      40
    )
  )
  +
  (
    SELECT COALESCE(SUM(learned_risk),0)
    FROM learned_segments
    WHERE ST_DWithin(
      segment,
      ST_GeogFromText($1),
      30
    )
  )
) AS risk;
    `;
        const result = await pool.query(query, [geometryWKT]);
        const risk = Number(result.rows?.[0]?.risk || 0);
        /**
         * Convert risk → safety score
         * Clamp between 20 and 100 to avoid extreme values
         */
        // estimate route length from WKT (rough normalization)
        const pointCount = (geometryWKT.match(/,/g) || []).length + 1;
        // risk density instead of raw risk
        const density = risk / Math.max(pointCount, 20);
        // stronger scaling
        let score = 100 - density * 35;
        // night environmental penalty
        const hour = new Date().getHours();
        if (hour >= 19 || hour < 6) {
            score -= 10;
        }
        // clamp realistic range
        score = Math.max(25, Math.min(95, score));
        score -= Math.random() * 5;
        return {
            success: true,
            score,
            rawRisk: risk
        };
    }
    catch (err) {
        console.error("Risk engine fallback:", err);
        // graceful fallback (system never crashes)
        return {
            success: false,
            score: 75,
            rawRisk: 0
        };
    }
};
