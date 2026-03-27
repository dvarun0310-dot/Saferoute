
import React, { useState, useEffect, useRef } from 'react';
import { LocationPoint } from '../types';
import { searchLocations, reverseGeocode } from '../services/routingService';
import MapView from '../components/MapView';

interface DestinationSearchScreenProps {
  goBack: () => void;
  setDestination: (d: LocationPoint) => void;
  setStartLocation: (d: LocationPoint | null) => void;
  startLocation: LocationPoint | null;
  destination: LocationPoint | null;
  isNightMode?: boolean;
}

type PickingMode = 'start' | 'destination';

const DestinationSearchScreen: React.FC<DestinationSearchScreenProps> = ({
  goBack,
  setDestination,
  setStartLocation,
  startLocation,
  destination,
  isNightMode = false,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationPoint[]>([]);
  const [recents, setRecents] = useState<LocationPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userPos, setUserPos] = useState<{lat: number, lon: number} | null>(null);
  const [isPickingOnMap, setIsPickingOnMap] = useState(false);
  const [pickingMode, setPickingMode] = useState<PickingMode>('destination');
  const [tempPin, setTempPin] = useState<LocationPoint | null>(null);

  const searchIdRef = useRef(0);

  /* ================= FETCH USER LOCATION FOR BIASING ================= */
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => console.warn("Search biasing unavailable: GPS denied."),
      { timeout: 5000 }
    );
  }, []);

  /* ================= LOAD RECENTS ================= */
  useEffect(() => {
    try {
      const saved = localStorage.getItem('saferoute_recent_destinations');
      if (saved) setRecents(JSON.parse(saved).slice(0, 3));
    } catch (e) {
      console.warn('Could not load recents', e);
    }
  }, []);

  /* ================= SEARCH (SMART DEBOUNCE) ================= */
  useEffect(() => {
    if (query.trim().length <= 1) {
      setResults([]);
      return;
    }

    const currentSearchId = ++searchIdRef.current;

    const timer = setTimeout(async () => {
      try {
        setIsLoading(true);

        const locations = await searchLocations(
          query, 
          userPos?.lat, 
          userPos?.lon
        );

        if (currentSearchId === searchIdRef.current) {
          setResults(locations);
        }
      } catch (err) {
        console.warn('Search failed', err);
      } finally {
        if (currentSearchId === searchIdRef.current) {
          setIsLoading(false);
        }
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, userPos]);

  const handleMapClick = async (lat: number, lon: number) => {
    setIsLoading(true);
    const location = await reverseGeocode(lat, lon);
    if (location) {
      setTempPin(location);
    }
    setIsLoading(false);
  };

  const confirmPin = () => {
    if (!tempPin) return;
    const loc = tempPin;
    
    if (pickingMode === 'start') {
      setStartLocation(loc);
      setIsPickingOnMap(false);
      setTempPin(null);
    } else {
      // For destination, we navigate away. 
      // Resetting local state is good but secondary to navigation.
      setDestination(loc);
    }
  };

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case 'transport': return '🚌';
      case 'shop': return '🛒';
      case 'landmark': return '🏛️';
      case 'area': return '🏘️';
      default: return '📍';
    }
  };

  if (isPickingOnMap) {
    return (
      <div className={`h-full w-full relative flex flex-col ${isNightMode ? 'bg-slate-900' : 'bg-white'}`}>
        <div className="flex-1 relative">
          <MapView 
            onMapClick={handleMapClick}
            center={tempPin ? [tempPin.lat, tempPin.lon] : (userPos ? [userPos.lat, userPos.lon] : undefined)}
            destinationLocation={pickingMode === 'destination' ? tempPin : null}
            startLocation={pickingMode === 'start' ? tempPin : startLocation}
            isNightMode={isNightMode}
          />
          
          {/* Overlay UI */}
          <div className="absolute top-0 inset-x-0 p-4 z-50 flex items-center justify-between pointer-events-none">
            <button 
              onClick={() => setIsPickingOnMap(false)}
              className="p-3 rounded-full bg-white/90 dark:bg-slate-800/90 shadow-xl pointer-events-auto active:scale-90 transition-all"
            >
              ←
            </button>
            <div className="px-6 py-3 rounded-full bg-blue-600 text-white font-black text-xs uppercase tracking-widest shadow-xl">
              Pick {pickingMode}
            </div>
            <div className="w-10" /> {/* Spacer */}
          </div>

          {/* Bottom Confirmation Card */}
          <div className="absolute bottom-8 inset-x-4 z-50">
            <div className={`p-6 rounded-[32px] shadow-2xl border backdrop-blur-md ${isNightMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white/90 border-gray-100'}`}>
              {tempPin ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-1">Selected Location</p>
                    <h3 className={`font-bold truncate ${isNightMode ? 'text-white' : 'text-slate-900'}`}>
                      {(tempPin.name || "").split(',')[0]}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{tempPin.name}</p>
                  </div>
                  <button 
                    onClick={confirmPin}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all"
                  >
                    Confirm {pickingMode === 'start' ? 'Starting Point' : 'Destination'}
                  </button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className={`font-bold ${isNightMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Tap anywhere on the map to place a pin
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`h-full w-full flex flex-col theme-transition ${
        isNightMode ? 'bg-slate-900' : 'bg-white'
      }`}
    >
      {/* ================= HEADER ================= */}
      <div
        className={`p-4 border-b flex flex-col space-y-4 sticky top-0 z-10 theme-transition
        ${
          isNightMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-gray-100'
        }`}
      >
        <div className="flex items-center space-x-3">
          <button
            onClick={goBack}
            className={`p-2 -ml-2 rounded-full transition ${
              isNightMode
                ? 'hover:bg-slate-800 active:bg-slate-700'
                : 'hover:bg-gray-100 active:bg-gray-200'
            }`}
          >
            ←
          </button>

          <div className="flex-1 flex bg-slate-100 dark:bg-slate-800 rounded-2xl p-1">
            <button 
              onClick={() => setPickingMode('destination')}
              className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${pickingMode === 'destination' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}
            >
              Destination
            </button>
            <button 
              onClick={() => setPickingMode('start')}
              className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${pickingMode === 'start' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}
            >
              Start
            </button>
          </div>
        </div>

        {/* Current Selections Summary */}
        {(startLocation || destination) && (
          <div className={`px-4 py-2 flex flex-col space-y-2 ${isNightMode ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
            {startLocation && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 min-w-0">
                  <span className="text-[10px] font-black uppercase text-blue-500">Start:</span>
                  <span className={`text-xs truncate font-medium ${isNightMode ? 'text-slate-300' : 'text-slate-600'}`}>
                    {(startLocation.name || "").split(',')[0]}
                  </span>
                </div>
                <button onClick={() => setStartLocation(null)} className="text-xs text-rose-500 font-bold px-2">Clear</button>
              </div>
            )}
            {destination && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 min-w-0">
                  <span className="text-[10px] font-black uppercase text-rose-500">End:</span>
                  <span className={`text-xs truncate font-medium ${isNightMode ? 'text-slate-300' : 'text-slate-600'}`}>
                    {(destination.name || "").split(',')[0]}
                  </span>
                </div>
                <button onClick={() => setDestination(null as any)} className="text-xs text-rose-500 font-bold px-2">Clear</button>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <input
              autoFocus
              value={query}
              placeholder={pickingMode === 'start' ? "Search starting point..." : "Search destination..."}
              onChange={(e) => setQuery(e.target.value)}
              className={`w-full text-lg font-medium bg-transparent
              focus:outline-none focus:ring-0
              ${
                isNightMode
                  ? 'text-white placeholder-slate-600'
                  : 'text-slate-900 placeholder-gray-400'
              }`}
            />
            {isLoading && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            )}
          </div>
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="flex-1 overflow-y-auto">
        
        {/* Map Picker Option */}
        <button 
          onClick={() => setIsPickingOnMap(true)}
          className={`w-full flex items-center space-x-4 p-6 border-b transition-colors ${isNightMode ? 'border-slate-800 hover:bg-slate-800/50' : 'border-gray-50 hover:bg-slate-50'}`}
        >
          <div className="w-10 h-10 rounded-full bg-blue-600/10 flex items-center justify-center text-blue-600">
            🗺️
          </div>
          <div className="text-left">
            <p className={`font-bold ${isNightMode ? 'text-white' : 'text-slate-900'}`}>Choose on Map</p>
            <p className="text-xs text-slate-500">Place a pin to select exactly where to go</p>
          </div>
        </button>

        {/* Current Location Option (Only for Start) */}
        {pickingMode === 'start' && (
          <button 
            onClick={() => {
              setStartLocation(null);
              // If we have a destination, maybe we should go back to route selection?
              if (destination) goBack();
            }}
            className={`w-full flex items-center space-x-4 p-6 border-b transition-colors ${isNightMode ? 'border-slate-800 hover:bg-slate-800/50' : 'border-gray-50 hover:bg-slate-50'}`}
          >
            <div className="w-10 h-10 rounded-full bg-green-600/10 flex items-center justify-center text-green-600">
              🎯
            </div>
            <div className="text-left">
              <p className={`font-bold ${isNightMode ? 'text-white' : 'text-slate-900'}`}>Use Current Location</p>
              <p className="text-xs text-slate-500">Automatically follow your GPS position</p>
            </div>
            {startLocation === null && <span className="ml-auto text-green-600 font-bold text-xs uppercase">Active</span>}
          </button>
        )}

        {/* ---------- RECENTS ---------- */}
        {query.trim().length <= 1 && recents.length > 0 && (
          <div className="p-6">
            <h3 className="text-xs font-black uppercase tracking-widest mb-4 text-slate-400">
              Recent Destinations
            </h3>

            <div className="space-y-2">
              {recents.map((loc, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (pickingMode === 'start') {
                      setStartLocation(loc);
                      if (destination) goBack();
                    } else {
                      setDestination(loc);
                    }
                  }}
                  className={`w-full flex items-center space-x-4 p-4 rounded-2xl border
                  active:scale-[0.98] transition-transform text-left
                  ${
                    isNightMode
                      ? 'bg-slate-800/50 border-slate-800 text-white'
                      : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="p-2 rounded-xl">🕒</div>

                  <div className="flex-1 min-w-0">
                    <p className="font-bold truncate">
                      {(loc.name || "").split(',')[0]}
                    </p>
                    <p className="text-xs truncate text-slate-400">
                      {(loc.name || "").split(',').slice(1).join(',').trim()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ---------- RESULTS ---------- */}
        <div className="p-6 pt-2">
          {query.trim().length > 1 && (
            <h3 className="text-xs font-black text-blue-500 uppercase tracking-widest mb-4">
              {results.length ? 'Search Results' : 'Searching...'}
            </h3>
          )}

          {results.map((loc, i) => (
            <div
              key={i}
              onClick={() => {
                if (pickingMode === 'start') {
                  setStartLocation(loc);
                  setQuery('');
                  setResults([]);
                  if (destination) goBack();
                } else {
                  setDestination(loc);
                }
              }}
              className={`flex items-center space-x-4 py-4 border-b cursor-pointer
              active:opacity-70 transition-opacity ${
                isNightMode ? 'border-slate-800' : 'border-gray-50'
              }`}
            >
              <div className={`p-3 rounded-2xl text-lg flex items-center justify-center ${
                isNightMode ? 'bg-slate-800' : 'bg-blue-50'
              }`}>
                {getCategoryIcon(loc.category)}
              </div>

              <div className="flex flex-col overflow-hidden flex-1">
                <div className="flex items-center space-x-2">
                  <p className={`font-bold truncate ${isNightMode ? 'text-white' : 'text-slate-900'}`}>
                    {(loc.name || "").split(',')[0]}
                  </p>
                  {loc.rawType && (
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400">
                      {loc.rawType.replace('_', ' ')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 truncate">
                  {loc.name}
                </p>
              </div>
            </div>
          ))}
          
          {query.trim().length > 1 && results.length === 0 && !isLoading && (
            <div className="py-20 text-center">
               <p className="text-4xl mb-4">🔎</p>
               <p className="font-bold text-slate-400">No matching places found.</p>
               <p className="text-xs text-slate-500 mt-1">Try a different search term or street name.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DestinationSearchScreen;
