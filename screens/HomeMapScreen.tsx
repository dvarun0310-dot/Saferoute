
import React, { useMemo, useState, useEffect } from 'react';
import MapView from '../components/MapView';
import { ScreenId, AppState } from '../types';

interface HomeMapScreenProps {
  navigateTo: (s: ScreenId) => void;
  state: AppState;
}

const HomeMapScreen: React.FC<HomeMapScreenProps> = ({
  navigateTo,
  state,
}) => {
  const { isNightMode } = state;
  const [mapLoaded, setMapLoaded] = useState(false);
  const [centerKey, setCenterKey] = useState(0); // Used to force a re-center/re-mount of map if needed

  /* ================= CONTEXT DATA ================= */
  const timeContext = useMemo(
    () =>
      isNightMode
        ? 'Night hours · Stay in well-lit areas'
        : 'Daylight hours · Visibility is optimal',
    [isNightMode]
  );

  const safetyStatus = useMemo(
    () => ({
      level: isNightMode ? 'moderate' : 'low',
      message: isNightMode
        ? 'Increased awareness suggested after dark'
        : 'Visibility is good in your current area',
    }),
    [isNightMode]
  );

  const safetyStyles = {
    low: isNightMode
      ? 'bg-green-900/30 border-green-800 text-green-400'
      : 'bg-green-50 border-green-200 text-green-700',
    moderate: isNightMode
      ? 'bg-yellow-900/30 border-yellow-800 text-yellow-400'
      : 'bg-yellow-50 border-yellow-200 text-yellow-700',
    high: isNightMode
      ? 'bg-red-900/30 border-red-800 text-red-400'
      : 'bg-red-50 border-red-200 text-red-700',
  };

  // Quick initial delay to ensure DOM is ready and animations feel deliberate
  useEffect(() => {
    const timer = setTimeout(() => setMapLoaded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleLocateMe = () => {
    // Incrementing centerKey forces MapView to re-evaluate auto-center logic
    // In a more complex app, we'd use a shared context or a ref to call map.flyTo()
    setCenterKey(prev => prev + 1);
  };

  return (
    <div
      className={`h-full w-full relative flex flex-col theme-transition ${
        isNightMode ? 'bg-slate-900' : 'bg-slate-50'
      }`}
    >
      {/* ================= MAP ================= */}
<div className="flex-1 relative min-h-0">
  <MapView
    key={centerKey}
    showUserLocation
    startLocation={state.startLocation}
    destinationLocation={state.destination}
    isNightMode={isNightMode}
  />
</div>


      {/* ================= TOP OVERLAY ================= */}
      <div className={`absolute top-0 inset-x-0 p-4 z-50 pointer-events-none flex flex-col space-y-3 transition-all duration-700 ${mapLoaded ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>

        {/* Search */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            navigateTo('search');
          }}
          className={`pointer-events-auto shadow-xl rounded-[24px] p-4
          flex items-center space-x-4 cursor-pointer border backdrop-blur-md
          active:scale-[0.98] transition-all duration-300
          ${isNightMode
            ? 'bg-slate-800/90 border-slate-700 shadow-slate-950/50'
            : 'bg-white/90 border-white/50 shadow-slate-200/50'}
          `}
        >
          <div className="p-1 rounded-full bg-blue-600/10">
            <svg
              className="w-5 h-5 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <span
            className={`font-semibold text-lg flex-1 truncate ${
              isNightMode ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {state.startLocation ? `From: ${(state.startLocation.name || "").split(',')[0]}` : 'Where to?'}
          </span>

          <div className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${state.startLocation ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}>
            {state.startLocation ? 'Custom Start' : 'Walking'}
          </div>
        </div>

        {/* Safety Banner */}
        <div
          className={`pointer-events-auto rounded-2xl border px-4 py-3 text-sm font-bold shadow-sm transition-all delay-100 duration-500 ${mapLoaded ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
          ${safetyStyles[safetyStatus.level as keyof typeof safetyStyles]}`}
        >
          <div className="flex items-center space-x-3">
             <span className="text-xl">🛡️</span>
             <span>{safetyStatus.message}</span>
          </div>
        </div>
      </div>

      {/* ================= FLOATING ACTIONS ================= */}
      <div className={`absolute right-4 top-1/2 -translate-y-1/2 z-50 flex flex-col space-y-3 transition-all duration-700 delay-400 ${mapLoaded ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}`}>
        <button
          onClick={handleLocateMe}
          className={`p-4 rounded-2xl shadow-xl border backdrop-blur-md transition-all active:scale-90 ${
            isNightMode ? 'bg-slate-800/90 border-slate-700 text-white' : 'bg-white/90 border-gray-100 text-slate-700'
          }`}
          title="Recenter Map"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>
          </svg>
        </button>
      </div>

      {/* ================= BOTTOM NAV ================= */}
      <div className={`absolute bottom-8 inset-x-0 flex justify-center z-50 pointer-events-none transition-all duration-700 delay-300 ${mapLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div
          className={`pointer-events-auto backdrop-blur-xl px-8 py-4
          rounded-full shadow-2xl border flex space-x-12
          ${isNightMode
            ? 'bg-slate-800/80 border-slate-700 shadow-slate-950/40'
            : 'bg-white/80 border-white/50 shadow-slate-200/40'}
          `}
        >
          {/* Alerts */}
          <button
            onClick={() => navigateTo('alerts')}
            className="group flex flex-col items-center active:scale-90 transition-all"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 transition-colors ${isNightMode ? 'bg-slate-700 group-hover:bg-slate-600' : 'bg-slate-50 group-hover:bg-slate-100'}`}>
              <span className="text-lg">🔔</span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-400">
              Alerts
            </span>
          </button>

          {/* Settings */}
          <button
            onClick={() => navigateTo('settings')}
            className="group flex flex-col items-center active:scale-90 transition-all"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 transition-colors ${isNightMode ? 'bg-slate-700 group-hover:bg-slate-600' : 'bg-slate-50 group-hover:bg-slate-100'}`}>
              <span className="text-lg">⚙️</span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-400">
              Settings
            </span>
          </button>
        </div>
      </div>

      {/* Lightweight Loading Shade */}
      {!mapLoaded && (
        <div className="absolute inset-0 z-[60] bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-xs font-black uppercase tracking-widest text-blue-600 animate-pulse">Initializing Map...</p>
        </div>
      )}
    </div>
  );
};

export default HomeMapScreen;
