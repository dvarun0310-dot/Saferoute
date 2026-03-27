import React, { useEffect, useState } from "react";
import { AppState, ScreenId } from "../types";
import { COLORS } from "../constants";

interface PreWalkOverviewScreenProps {
  state: AppState;
  goBack: () => void;
  navigateTo: (s: ScreenId) => void;
}

/* =====================================================
   SMART SAFETY BRIEF GENERATOR
   Converts safety score → human AI explanation
===================================================== */
const buildSafetyBrief = (route: any) => {
  const level = route.safetyLevel;
  const score = route.safetyScore;

  let description = "";
  let suggestions: string[] = [];

  if (level === "safe") {
    description = `
This route offers excellent visibility and a calm walking environment. Based on nearby safety indicators and pedestrian activity patterns,
the path is considered comfortable for most walkers.

You can expect predictable crossings, open surroundings, and generally lower incident density along this route.
    `.trim();

    suggestions = [
      "Keep your head up and stay aware of others sharing the path.",
      "Remain visible when approaching crossings or turns.",
      "Maintain a steady pace and avoid distractions while walking."
    ];
  }

  if (level === "moderate") {
    description = `
This route is generally walkable but includes sections that require
additional attention. Some intersections or traffic interaction
areas may need cautious movement.

Staying alert will help ensure a smooth and comfortable journey.
    `.trim();

    suggestions = [
      "Use marked pedestrian crossings whenever possible.",
      "Watch for turning vehicles at intersections.",
      "Reduce phone usage in busy segments."
    ];
  }

  if (level === "high-risk") {
    description = `
This route passes through areas with elevated safety indicators.
Environmental conditions or reported incidents suggest increased
awareness is recommended during your walk.

Choosing visible paths and remaining attentive will improve safety.
    `.trim();

    suggestions = [
      "Prefer well-lit sidewalks and populated paths.",
      "Stay alert near vehicle-heavy zones.",
      "Avoid isolated shortcuts when possible."
    ];
  }

  return { description, suggestions };
};

const PreWalkOverviewScreen: React.FC<PreWalkOverviewScreenProps> = ({
  state,
  goBack,
  navigateTo,
}) => {
  const { isNightMode } = state;

  const [safetyBrief, setSafetyBrief] = useState<{
    description: string;
    suggestions: string[];
  } | null>(null);

  const [loading, setLoading] = useState(true);

  /* ================= BUILD SAFETY BRIEF ================= */
  useEffect(() => {
    if (!state.selectedRoute) return;

    const brief = buildSafetyBrief(state.selectedRoute);

    setSafetyBrief(brief);
    setLoading(false);
  }, [state.selectedRoute]);

  if (!state.selectedRoute) return null;

  const route = state.selectedRoute;

  return (
    <div className={`h-full w-full flex flex-col ${isNightMode ? "bg-slate-900" : "bg-slate-50"}`}>
      
      {/* HEADER */}
      <div className={`p-4 flex items-center space-x-4 ${
        isNightMode ? "bg-slate-900 border-b border-slate-800" : "bg-slate-50"
      }`}>
        <button
          onClick={goBack}
          className={`p-2 rounded-full ${
            isNightMode ? "hover:bg-slate-800" : "hover:bg-gray-100"
          }`}
        >
          ←
        </button>

        <h1 className={`text-xl font-bold ${
          isNightMode ? "text-white" : "text-gray-800"
        }`}>
          Walk Overview
        </h1>
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto px-6 space-y-6 pt-4">

        {/* ROUTE CARD */}
        <div className={`p-6 rounded-3xl border ${
          isNightMode ? "bg-slate-800 border-slate-700" : "bg-white border-gray-100"
        }`}>
          <div className="flex items-center space-x-3 mb-4">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[route.safetyLevel] }}
            />

            <span className={`font-bold text-lg ${
              isNightMode ? "text-white" : "text-gray-800"
            }`}>
              To: {(state.destination?.name || "").split(",")[0]}
            </span>
          </div>

          <div className="flex space-x-6 text-sm mb-6">
            <div>
              <p className="text-[10px] uppercase text-gray-400">Distance</p>
              <p className="font-bold">{route.distance}</p>
            </div>

            <div>
              <p className="text-[10px] uppercase text-gray-400">Est. Time</p>
              <p className="font-bold">{route.duration}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {route.highlights.map((h: string, i: number) => (
              <span key={i} className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600">
                {h}
              </span>
            ))}
          </div>
        </div>

        {/* SAFETY AWARENESS CARD */}
        <div className={`p-6 rounded-3xl text-white ${
          isNightMode ? "bg-indigo-700" : "bg-blue-600"
        }`}>
          <h3 className="text-lg font-bold mb-2">Safety Awareness</h3>

          {loading ? (
            <div className="h-20 flex items-center justify-center">
              <div className="animate-spin h-8 w-8 border-b-2 border-white rounded-full" />
            </div>
          ) : (
            <>
              <p className="text-sm mb-4 whitespace-pre-line">
                {safetyBrief?.description}
              </p>

              <ul className="space-y-2 text-sm">
                {safetyBrief?.suggestions.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* START BUTTON */}
      <div className={`p-6 border-t ${
        isNightMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"
      }`}>
        <button
          onClick={() => navigateTo("walking")}
          className="w-full py-4 bg-blue-600 text-white text-lg font-bold rounded-2xl active:scale-95 transition"
        >
          Start Navigation →
        </button>
      </div>
    </div>
  );
};

export default PreWalkOverviewScreen;