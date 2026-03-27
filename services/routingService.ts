
import { LocationPoint, Route, RouteStep } from "../types";

/**
 * Frontend Route Processing
 * In production, this file primarily acts as a transformer for the backend data.
 * The heavy "assessRouteSafety" logic has been migrated to backend/riskService.ts.
 */

const calculateOverlap = (geom1: [number, number][], geom2: [number, number][]): number => {
  if (!geom1.length || !geom2.length) return 0;
  const precision = 4;
  const set2 = new Set(geom2.map(p => `${p[0].toFixed(precision)},${p[1].toFixed(precision)}`));
  let matches = 0;
  const sampleSize = Math.min(geom1.length, 20);
  for (let i = 0; i < sampleSize; i++) {
    const idx = Math.floor((i / (sampleSize - 1)) * (geom1.length - 1));
    const p = geom1[idx];
    const key = `${p[0].toFixed(precision)},${p[1].toFixed(precision)}`;
    if (set2.has(key)) matches++;
  }
  return matches / sampleSize;
};

export const searchLocations = async (
  query: string,
  userLat?: number,
  userLon?: number
): Promise<LocationPoint[]> => {
  if (!query || query.trim().length < 2) return [];

  try {
    let biasParams = "";
    if (userLat !== undefined && userLon !== undefined) {
      const delta = 0.5; 
      biasParams = `&viewbox=${userLon - delta},${userLat + delta},${userLon + delta},${userLat - delta}`;
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=15&addressdetails=1${biasParams}`;

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SafeRoute-Pedestrian-Nav-App"
      },
    });

    if (!response.ok) throw new Error("Search failed");

    const data = await response.json();

    return data.map((item: any) => {
      let category = "address";
      const type = item.type;
      const cls = item.class;

      if (cls === "highway" || type === "bus_stop" || type === "station" || type === "stop") category = "transport";
      else if (cls === "amenity" || cls === "shop") category = "shop";
      else if (cls === "tourism" || cls === "historic") category = "landmark";
      else if (cls === "boundary") category = "area";

      return {
        lat: Number(item.lat),
        lon: Number(item.lon),
        name: item.display_name,
        category,
        rawType: type
      };
    });
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
};

export const reverseGeocode = async (
  lat: number,
  lon: number
): Promise<LocationPoint | null> => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "SafeRoute-Pedestrian-Nav-App"
      },
    });

    if (!response.ok) throw new Error("Reverse geocoding failed");

    const item = await response.json();
    
    let category = "address";
    const type = item.type;
    const cls = item.class;

    if (cls === "highway" || type === "bus_stop" || type === "station" || type === "stop") category = "transport";
    else if (cls === "amenity" || cls === "shop") category = "shop";
    else if (cls === "tourism" || cls === "historic") category = "landmark";
    else if (cls === "boundary") category = "area";

    return {
      lat: Number(item.lat),
      lon: Number(item.lon),
      name: item.display_name,
      category,
      rawType: type
    };
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return null;
  }
};

/**
 * Client-side Route Simulation
 * Used when backend is unavailable or for local-first testing.
 */
export const getWalkingRoutes = async (
  start: [number, number],
  end: [number, number]
): Promise<Route[]> => {
  try {
    const url = `https://router.project-osrm.org/route/v1/foot/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson&alternatives=3&steps=true&continue_straight=true`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Routing service unavailable");

    const data = await response.json();
    if (data.code !== "Ok" || !data.routes?.length) {
      throw new Error("No walking routes found.");
    }

    const rawRoutes = data.routes.map((r: any) => {
      const geometry: [number, number][] = r.geometry.coordinates
        .map((c: any) => [Number(c[1]), Number(c[0])])
        .filter((p: any) => !isNaN(p[0]) && !isNaN(p[1]));
      return { ...r, geometry };
    });

    const distinctRoutes: any[] = [];
    for (const route of rawRoutes) {
      const isDuplicate = distinctRoutes.some(existing => calculateOverlap(route.geometry, existing.geometry) > 0.8);
      if (!isDuplicate) distinctRoutes.push(route);
    }

    // In a real production app, the "Safety Data" comes from the backend.
    // Here we import the service which now handles the backend-Gemini logic.
    const { assessRouteSafety } = await import('./riskAssessmentService');

    const processedRoutes: Route[] = [];
    
    for (let i = 0; i < distinctRoutes.length; i++) {
      const r = distinctRoutes[i];
      const name = i === 0 ? "Main Path" : (i === 1 ? "Alternate Route" : "Side Path");
      const safetyData = await assessRouteSafety(r.geometry, name);
      const durationMinutes = Math.ceil((r.distance / 1000 / 5) * 60);

// SAFETY-WEIGHTED ROUTING SCORE
const finalScore =
  durationMinutes * 0.7 +           // faster is better
  (100 - safetyData.score) * 0.3;   // safer is better

processedRoutes.push({
  id: `route-${i}-${Date.now()}`,
  name,

  safetyScore: safetyData.score,
  safetyLevel: safetyData.level,
  safetyReasoning: safetyData.reasoning,
  safetyDescription: `Standard guidance for ${name}. Maintain awareness of your environment.`,
  safetyBreakdown: safetyData.safetyBreakdown,

  distance: `${(r.distance / 1000).toFixed(2)} km`,
  duration: `${durationMinutes} mins`,
  distanceMeters: r.distance,
  durationSeconds: (r.distance / 1000 / 5) * 3600,

  geometry: r.geometry,
  finalScore,   // ⭐ NEW FIELD

  steps: r.legs[0].steps.map((s: any) => ({
    instruction: s.maneuver.instruction,
    location: [s.maneuver.location[1], s.maneuver.location[0]],
    distance: s.distance
  })),

  highlights:
    safetyData.level === 'safe'
      ? ["Well Lit", "Main Road", "Safe Area"]
      : ["Busy", "Limited Lighting"]
});

    }

    return processedRoutes.sort(
  (a, b) => a.finalScore - b.finalScore
);

  } catch (error) {
    console.error("Routing error:", error);
    throw new Error("Unable to calculate walking routes.");
  }
};