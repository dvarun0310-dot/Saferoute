import pool from "./db.js";
export const learnFromRoute = async (geometryWKT) => {
    await pool.query(`
    INSERT INTO learned_segments (segment, learned_risk)
    SELECT
      ST_Segmentize(ST_GeogFromText($1), 30),
      1
  `, [geometryWKT]);
};
