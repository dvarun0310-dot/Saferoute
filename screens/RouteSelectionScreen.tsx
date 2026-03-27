import React, { useState, useEffect } from 'react';
import MapView from '../components/MapView';
import BottomSheet from '../components/BottomSheet';
import { AppState, Route } from '../types';
import { COLORS } from '../constants';
import { api } from '../services/apiClient';
import SafetyScoreCircle from "../components/SafetyScoreCircle";

interface RouteSelectionScreenProps {
  state: AppState;
  goBack: () => void;
  selectRoute: (r: Route) => void;
}

const RouteSelectionScreen: React.FC<RouteSelectionScreenProps> = ({
  state,
  goBack,
  selectRoute,
}) => {
  const { isNightMode } = state;

  const [routes, setRoutes] = useState<Route[]>([]);
  const [activeRoute, setActiveRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchRoutes = async () => {
      if (!state.destination) return;

      try {
        setLoading(true);
        setError(null);

        let start: [number, number];

        if (state.startLocation) {
          start = [state.startLocation.lat, state.startLocation.lon];
        } else {
          const position = await new Promise<GeolocationPosition>((res, rej) =>
            navigator.geolocation.getCurrentPosition(res, rej)
          );
          start = [
            position.coords.latitude,
            position.coords.longitude,
          ];
        }

        const end: [number, number] = [
          state.destination.lat,
          state.destination.lon,
        ];

        const fetchedRoutes = await api.getRoutes(start, end);

        if (!cancelled) {
          setRoutes(fetchedRoutes);
          setActiveRoute(fetchedRoutes[0]);
        }
      } catch (err) {
        if (!cancelled) setError('Error calculating safety routes.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchRoutes();
    return () => {
      cancelled = true;
    };
  }, [state.destination, state.startLocation]);

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center">
        <p className="text-red-500 font-bold mb-4">{error}</p>
        <button
          onClick={goBack}
          className="px-6 py-3 bg-blue-600 text-white rounded-full"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative flex flex-col">

      {/* MAP */}
      <div className="flex-1">
        <MapView
          routes={routes}
          selectedRouteId={activeRoute?.id}
          onRouteSelect={setActiveRoute}
          showUserLocation
          startLocation={state.startLocation}
          destinationLocation={state.destination}
          isNightMode={isNightMode}
        />
      </div>

      {/* BOTTOM PANEL */}
      <BottomSheet
        isOpen={!!activeRoute}
        isNightMode={isNightMode}
        title="Optimized Route"
      >
        {activeRoute && (
          <div className="space-y-6 pt-2">

            {/* ✅ SAFETY SCORE SECTION */}
            <div className="flex items-center space-x-4">

              {/* DYNAMIC SCORE CIRCLE */}
              <div className="scale-90">
                <SafetyScoreCircle
                  score={activeRoute.safetyScore}
                />
              </div>

              <div>
                <p
                  className="text-lg font-black uppercase"
                  style={{
                    color:
                      COLORS[
                        activeRoute.safetyLevel as keyof typeof COLORS
                      ] || COLORS.safe,
                  }}
                >
                  {(activeRoute.safetyLevel || "").replace("-", " ")}
                </p>

                <p className="text-xs text-slate-500 max-w-[220px]">
                  {(activeRoute.safetyReasoning || "").split(".")[0]}.
                </p>
              </div>
            </div>

            {/* DISTANCE / TIME */}
            <div className="flex justify-between text-center">
              <div>
                <p className="text-xs text-gray-400">Distance</p>
                <p className="font-bold">{activeRoute.distance}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Time</p>
                <p className="font-bold">{activeRoute.duration}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Mode</p>
                <p>🚶‍♂️</p>
              </div>
            </div>

            {/* HIGHLIGHTS */}
            <div className="flex flex-wrap gap-2">
              {activeRoute.highlights.slice(0, 3).map((h, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-100"
                >
                  {h}
                </span>
              ))}
            </div>

            {/* CONFIRM BUTTON */}
            <button
              onClick={() => selectRoute(activeRoute)}
              className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-lg"
            >
              Confirm Route
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};

export default RouteSelectionScreen;