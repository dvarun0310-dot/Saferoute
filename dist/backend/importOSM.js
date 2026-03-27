import fs from "fs";
import pool from "./db.js";
const data = JSON.parse(fs.readFileSync("./hyderabad_safety.geojson", "utf-8"));
async function importData() {
    for (const f of data.features) {
        const [lon, lat] = f.geometry.coordinates;
        let weight = 1;
        if (f.properties.highway === "traffic_signals")
            weight = 1.5;
        if (f.properties.highway === "crossing")
            weight = 1.2;
        if (f.properties.railway === "level_crossing")
            weight = 2.5;
        if (f.properties.lit === "no")
            weight = 1.8;
        await pool.query(`INSERT INTO risk_reports(report_type, weight, location)
       VALUES($1,$2,ST_GeogFromText($3))`, [
            "OSM Safety Data",
            weight,
            `POINT(${lon} ${lat})`
        ]);
    }
    console.log("✅ OSM data imported");
}
importData();
