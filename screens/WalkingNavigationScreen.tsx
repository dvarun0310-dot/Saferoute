
import React, { useState, useEffect, useRef, useMemo } from 'react';
import MapView from '../components/MapView';
import { AppState, ScreenId } from '../types';

interface WalkingNavigationScreenProps {
  state: AppState;
  navigateTo: (s: ScreenId) => void;
  addAlert: (a: any) => void;
}

const WalkingNavigationScreen: React.FC<WalkingNavigationScreenProps> = ({
  state,
  navigateTo,
  addAlert
}) => {
  const { isNightMode } = state;
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [remainingDistance, setRemainingDistance] = useState(100); // Initial dummy distance
  const [remainingTime, setRemainingTime] = useState(0);
  const [distToNextStep, setDistToNextStep] = useState(0);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [hasReachedDestination, setHasReachedDestination] = useState(false);

  const watchRef = useRef<number | null>(null);
  const steps = state.selectedRoute?.steps || [];
  const currentStep = steps[currentStepIndex];
  const nextStep = steps[currentStepIndex + 1];

  /* ================= CALCULATIONS ================= */
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const progress = useMemo(() => {
    if (!state.selectedRoute) return 0;
    const total = state.selectedRoute.distanceMeters;
    const traveled = total - remainingDistance;
    return Math.max(0, Math.min(100, (traveled / total) * 100));
  }, [remainingDistance, state.selectedRoute]);

  /* ================= GPS WATCH ================= */
  useEffect(() => {
    if (!state.selectedRoute) return;

    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation([latitude, longitude]);

        // Progress step if within 12 meters
        if (currentStep) {
          const dNext = calculateDistance(
            latitude, longitude,
            currentStep.location[0], currentStep.location[1]
          );
          setDistToNextStep(Math.round(dNext));

          if (dNext < 12 && currentStepIndex < steps.length - 1) {
            setCurrentStepIndex((prev) => prev + 1);
          }

          // Off-track detection (40 meters)
          // If we are far from the current step AND far from the next step, we might be off track
          if (dNext > 40) {
             const dNextStep = nextStep ? calculateDistance(latitude, longitude, nextStep.location[0], nextStep.location[1]) : Infinity;
             if (dNextStep > 40) {
                console.warn("User off-track. Recalculating...");
                // In a real app, we'd trigger a silent background recalculation.
                // Here we'll navigate back to route selection with the current pos as start.
                // We don't do this automatically to avoid infinite loops, but we could.
                // For now, let's just show a "Recalculate" button if off track.
             }
          }
        }

        // Total remaining distance
        const dest =
  state.selectedRoute?.geometry?.[
    state.selectedRoute.geometry.length - 1
  ];
if (!dest) return;
        const distToDest = calculateDistance(latitude, longitude, dest[0], dest[1]);
        setRemainingDistance(Math.round(distToDest));
        setRemainingTime(Math.ceil((distToDest / 1000 / 5) * 60));

        // Auto-arrival detection (15 meters)
        if (distToDest < 15 && !hasReachedDestination) {
          setHasReachedDestination(true);
        }
      },
      null,
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 }
    );

    return () => {
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, [state.selectedRoute]);

  const isOffTrack = distToNextStep > 70;
  const handleRecalculate = async () => {
  if (!userLocation || !state.destination) return;

  navigateTo("loading");

  navigateTo("route-selection", {
    startLocation: {
      lat: userLocation[0],
      lon: userLocation[1],
      name: "Current Location"
    },
    destination: state.destination
  });
};


  const displayDist = remainingDistance >= 1000
    ? (remainingDistance / 1000).toFixed(1) + ' km'
    : remainingDistance + ' m';

  return (
    <div className={`h-full w-full flex flex-col relative transition-colors duration-500 ${isNightMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      
      {/* ---------- INSTRUCTION HEADER ---------- */}
      <div className="absolute top-0 inset-x-0 p-4 z-40 pointer-events-none">
        <div className={`shadow-2xl rounded-[32px] overflow-hidden border theme-transition pointer-events-auto ${
          isNightMode ? 'bg-slate-800/95 border-slate-700' : 'bg-white/95 border-gray-100'
        }`}>
          <div className="p-5 flex items-center space-x-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${
              isNightMode ? 'bg-blue-900/40 text-blue-400' : 'bg-blue-50 text-blue-600'
            }`}>
              {(currentStep?.instruction?.toLowerCase() || '').includes('left') ? '↖' : 
               (currentStep?.instruction?.toLowerCase() || '').includes('right') ? '↗' : '↑'}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">Current Step</span>
              <h2 className={`text-xl font-bold truncate leading-tight ${isNightMode ? 'text-white' : 'text-slate-900'}`}>
                {currentStep?.instruction || 'Continue Ahead'}
              </h2>
            </div>
          </div>
          
          {nextStep && (
            <div className={`px-5 py-3 border-t flex justify-between items-center theme-transition ${
              isNightMode ? 'bg-slate-850 border-slate-700/50' : 'bg-slate-50/50 border-gray-50'
            }`}>
              <span className={`text-xs font-medium truncate pr-4 ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Next: {nextStep.instruction}
              </span>
              <span className="text-xs font-black text-blue-600 whitespace-nowrap">
                {distToNextStep}m
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ---------- MAP VIEW ---------- */}
      <div className="flex-1">
        <MapView
          center={userLocation || state.selectedRoute?.geometry[0]}
          zoom={18}
          routes={state.selectedRoute ? [state.selectedRoute] : []}
          selectedRouteId={state.selectedRoute?.id}
          showUserLocation
          isNavigating
          isNightMode={isNightMode}
        />
      </div>

      {/* ---------- NAVIGATION PANEL ---------- */}
      <div className={`absolute bottom-0 inset-x-0 pb-10 pt-4 px-6 rounded-t-[40px] shadow-[0_-15px_40px_rgba(0,0,0,0.15)] z-40 theme-transition ${
        isNightMode ? 'bg-slate-900/95 border-t border-slate-800' : 'bg-white/95 border-t border-gray-100'
      }`}>
        {/* Progress Bar */}
        <div className={`h-1.5 w-full rounded-full mb-6 overflow-hidden ${isNightMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
          <div 
            className="h-full bg-blue-600 transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-between items-end mb-8">
          <div>
            <span className={`text-[10px] font-black uppercase tracking-tighter ${isNightMode ? 'text-slate-500' : 'text-slate-400'}`}>Arriving in</span>
            <p className={`text-3xl font-black ${isNightMode ? 'text-white' : 'text-slate-900'}`}>
              {remainingTime} <span className="text-lg font-bold text-slate-500">mins</span>
            </p>
          </div>
          <div className="text-right">
            <span className={`text-[10px] font-black uppercase tracking-tighter ${isNightMode ? 'text-slate-500' : 'text-slate-400'}`}>Remaining</span>
            <p className={`text-xl font-black text-blue-600`}>{displayDist}</p>
          </div>
        </div>

        <div className="flex space-x-3">
          {isOffTrack ? (
            <button
              onClick={handleRecalculate}
              className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all flex items-center justify-center space-x-2 pointer-events-auto"
            >
              <span>🔄 Recalculate Route</span>
            </button>
          ) : (
            <button
              onClick={() => navigateTo('feedback')}
              className={`flex-1 py-4 rounded-2xl font-bold active:scale-95 transition-all flex items-center justify-center space-x-2 border pointer-events-auto ${
                isNightMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-gray-100 text-slate-700'
              }`}
            >
              <span>Report Risk</span>
            </button>
          )}

          <button
            onClick={() => setShowEndConfirm(true)}
            className="flex-[1.5] py-4 bg-rose-600 text-white rounded-2xl font-black shadow-lg shadow-rose-900/20 active:scale-95 transition-all pointer-events-auto"
          >
            END TRIP
          </button>
        </div>
      </div>

      {/* ---------- END CONFIRMATION MODAL ---------- */}
      {(showEndConfirm || hasReachedDestination) && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-12 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => !hasReachedDestination && setShowEndConfirm(false)} />
          
          <div className={`relative w-full max-w-sm rounded-[32px] p-8 shadow-2xl border animate-in slide-in-from-bottom-10 duration-500 ${
            isNightMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'
          }`}>
            <div className="flex flex-col items-center text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4 ${
                hasReachedDestination ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'
              }`}>
                {hasReachedDestination ? '📍' : '🚶'}
              </div>
              
              <h3 className={`text-xl font-black mb-2 ${isNightMode ? 'text-white' : 'text-slate-900'}`}>
                {hasReachedDestination ? "You've arrived!" : "End this trip?"}
              </h3>
              
              <p className={`text-sm mb-8 font-medium ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {hasReachedDestination 
                  ? `You are at ${(state.destination?.name || "").split(',')[0]}. How was your walk?`
                  : "Are you sure you want to stop navigation before reaching your destination?"}
              </p>

              <div className="w-full space-y-3">
                <button
                  onClick={() => navigateTo('summary')}
                  className={`w-full py-4 rounded-2xl font-black transition-all active:scale-95 shadow-lg ${
                    hasReachedDestination ? 'bg-blue-600 text-white' : 'bg-rose-600 text-white shadow-rose-900/10'
                  }`}
                >
                  {hasReachedDestination ? "Finish Trip" : "Yes, End Trip"}
                </button>
                
                {!hasReachedDestination && (
                  <button
                    onClick={() => setShowEndConfirm(false)}
                    className={`w-full py-4 rounded-2xl font-bold transition-all active:scale-95 ${
                      isNightMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Keep Walking
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalkingNavigationScreen;
