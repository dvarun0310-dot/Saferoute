
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Route, LocationPoint } from '../types';
import { COLORS } from '../constants';

declare const L: any;

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  routes?: Route[];
  selectedRouteId?: string;
  onRouteSelect?: (route: Route) => void;
  onMapClick?: (lat: number, lon: number) => void;
  showUserLocation?: boolean;
  startLocation?: LocationPoint | null;
  destinationLocation?: LocationPoint | null;
  isNavigating?: boolean;
  isNightMode?: boolean;
}

const MapView: React.FC<MapViewProps> = ({
  center: propCenter,
  zoom: propZoom = 15,
  routes = [],
  selectedRouteId,
  onRouteSelect,
  onMapClick,
  showUserLocation = true,
  startLocation,
  destinationLocation,
  isNavigating = false,
  isNightMode = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const layerGroupRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const startMarkerRef = useRef<any>(null);
  const destMarkerRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);
  
  const hasAutoCentered = useRef(false);
  const hasAutoFitRoutes = useRef(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  // Helper to validate coordinates
  const isValidCoord = (coord: any): coord is [number, number] => {
  return (
    Array.isArray(coord) &&
    coord.length === 2 &&
    Number.isFinite(coord[0]) &&
    Number.isFinite(coord[1])
  );
};


  const defaultCenter: [number, number] = [51.5074, -0.1278];
  
  const activeCenter = useMemo(() => {
    if (isValidCoord(propCenter)) return propCenter;
    if (isValidCoord(userLocation)) return userLocation;
    return defaultCenter;
  }, [propCenter, userLocation]);

  const updateTileLayer = useCallback(() => {
    if (!mapRef.current) return;
    if (tileLayerRef.current) mapRef.current.removeLayer(tileLayerRef.current);

    const url = isNightMode
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    tileLayerRef.current = L.tileLayer(url, { 
      maxZoom: 20,
      opacity: isNightMode ? 0.9 : 1
    }).addTo(mapRef.current);
  }, [isNightMode]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false,
      tap: false,
      scrollWheelZoom: !isNavigating,
    }).setView(activeCenter, isNavigating ? 18 : propZoom);

    layerGroupRef.current = L.layerGroup().addTo(mapRef.current);
    updateTileLayer();

    // Map Click Listener
    mapRef.current.on('click', (e: any) => {
      onMapClick?.(e.latlng.lat, e.latlng.lng);
    });

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        if (isValidCoord(coords)) {
          setUserLocation(coords);
          if (!propCenter && !isNavigating && mapRef.current && !hasAutoCentered.current) {
            mapRef.current.flyTo(coords, propZoom, { duration: 1.5 });
            hasAutoCentered.current = true;
          }
        }
      },
      null,
      { enableHighAccuracy: true, timeout: 5000 }
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        if (isValidCoord(coords)) {
          setUserLocation(coords);
          if (isNavigating && mapRef.current) mapRef.current.panTo(coords, { animate: true, duration: 0.8 });
        }
      },
      null,
      { enableHighAccuracy: true, maximumAge: 1000 }
    );

    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        userMarkerRef.current = null;
        startMarkerRef.current = null;
        destMarkerRef.current = null;
        tileLayerRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    updateTileLayer();
  }, [updateTileLayer]);

  // Handle Prop Center Changes
  useEffect(() => {
    if (mapRef.current && isValidCoord(propCenter)) {
      mapRef.current.flyTo(propCenter, propZoom, { duration: 1.5 });
    }
  }, [propCenter, propZoom]);

  // Render Start/Dest Markers
  useEffect(() => {
    if (!mapRef.current) return;

    // Start Marker
    if (startLocation) {
      const startIcon = L.divIcon({
        className: 'start-pin-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-8 h-8 bg-blue-600 rounded-full border-[3px] border-white shadow-2xl flex items-center justify-center text-white">
               <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" /></svg>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      if (startMarkerRef.current) {
        startMarkerRef.current.setLatLng([startLocation.lat, startLocation.lon]);
      } else {
        startMarkerRef.current = L.marker([startLocation.lat, startLocation.lon], { icon: startIcon, zIndexOffset: 2500 }).addTo(mapRef.current);
      }
    } else if (startMarkerRef.current) {
      mapRef.current.removeLayer(startMarkerRef.current);
      startMarkerRef.current = null;
    }

    // Dest Marker
    if (destinationLocation) {
      const destIcon = L.divIcon({
        className: 'dest-pin-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-10 h-10 bg-rose-600 rounded-full border-[3px] border-white shadow-2xl flex items-center justify-center text-white">
               <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" /></svg>
            </div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
      });

      if (destMarkerRef.current) {
        destMarkerRef.current.setLatLng([destinationLocation.lat, destinationLocation.lon]);
      } else {
        destMarkerRef.current = L.marker([destinationLocation.lat, destinationLocation.lon], { icon: destIcon, zIndexOffset: 2600 }).addTo(mapRef.current);
      }
    } else if (destMarkerRef.current) {
      mapRef.current.removeLayer(destMarkerRef.current);
      destMarkerRef.current = null;
    }
  }, [startLocation, destinationLocation]);

  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;
    layerGroupRef.current.clearLayers();

    const activeRoute = routes.find((r) => r.id === selectedRouteId);
    const polylines: any[] = [];

    // Render Inactive Routes (Light and static)
    routes.forEach((route) => {
      if (route.id === selectedRouteId) return;
      const validPath = (route.geometry ?? []).filter(isValidCoord);
      if (validPath.length < 2) return;

      const poly = L.polyline(validPath, {
        color: isNightMode ? '#1e293b' : '#e2e8f0',
        weight: 6,
        opacity: 0.8,
        lineCap: 'round',
        lineJoin: 'round',
        smoothFactor: 2.0,
      }).addTo(layerGroupRef.current);

      polylines.push(poly);

      poly.on('click', (e: any) => {
        L.DomEvent.stopPropagation(e);
        onRouteSelect?.(route);
      });
    });

    // Render Active Route with Premium Glow & Animation
    if (activeRoute) {
      const validActivePath = (activeRoute.geometry ?? []).filter(isValidCoord);
      if (validActivePath.length >= 2) {
        const color = COLORS[activeRoute.safetyLevel as keyof typeof COLORS] || (activeRoute.safetyLevel === 'high-risk' ? COLORS.highRisk : COLORS.safe);

        // 1. Shadow Glow Layer (Broad)
        L.polyline(validActivePath, {
          color,
          weight: 24,
          opacity: 0.1,
          lineCap: 'round',
          lineJoin: 'round',
          smoothFactor: 1.5,
        }).addTo(layerGroupRef.current);

        // 2. Inner Glow Layer (Medium)
        L.polyline(validActivePath, {
          color,
          weight: 14,
          opacity: 0.25,
          lineCap: 'round',
          lineJoin: 'round',
          smoothFactor: 1.5,
        }).addTo(layerGroupRef.current);

        // 3. Main Core Line
        const mainPath = L.polyline(validActivePath, {
          color,
          weight: 8,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round',
          smoothFactor: 1.5,
        }).addTo(layerGroupRef.current);

        // 4. Flow Animation Layer (Semi-transparent dashed white line moving)
        L.polyline(validActivePath, {
          color: '#ffffff',
          weight: 2,
          opacity: 0.6,
          lineCap: 'round',
          lineJoin: 'round',
          className: 'active-route-flow',
          smoothFactor: 1.5,
        }).addTo(layerGroupRef.current);

        mainPath.bringToFront();
        polylines.push(mainPath);

        // Markers
        const startPos = validActivePath[0];
        const endPos = validActivePath[validActivePath.length - 1];

        if (isValidCoord(startPos)) {
          const startIcon = L.divIcon({
            className: 'custom-marker',
            html: `
              <div class="relative flex items-center justify-center">
                <div class="w-5 h-5 bg-white rounded-full border-[4px] border-blue-600 shadow-xl marker-animate-pulse"></div>
              </div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });
          L.marker(startPos, { icon: startIcon, interactive: false, zIndexOffset: 1000 }).addTo(layerGroupRef.current);
        }

        if (isValidCoord(endPos)) {
          const destIcon = L.divIcon({
            className: 'custom-marker',
            html: `
              <div class="relative flex items-center justify-center">
                <div class="w-10 h-10 rounded-full flex items-center justify-center ${isNightMode ? 'glass-panel-dark' : 'glass-panel'}" style="padding: 8px;">
                   <svg class="w-full h-full text-rose-500 drop-shadow-sm" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
                   </svg>
                </div>
              </div>
            `,
            iconSize: [40, 40],
            iconAnchor: [20, 38]
          });
          L.marker(endPos, { icon: destIcon, interactive: false, zIndexOffset: 2000 }).addTo(layerGroupRef.current);
        }
      }
    }

    if (!isNavigating && polylines.length > 0 && !hasAutoFitRoutes.current) {
      const group = L.featureGroup(polylines);
      const bounds = group.getBounds();
      if (bounds.isValid()) {
        mapRef.current.flyToBounds(bounds, {
          padding: [80, 120],
          duration: 1.5,
        });
        hasAutoFitRoutes.current = true;
      }
    }
  }, [routes, selectedRouteId, userLocation, showUserLocation, isNavigating, isNightMode, onRouteSelect]);

  // User Marker
  useEffect(() => {
    if (!mapRef.current || !showUserLocation || !isValidCoord(userLocation)) return;
    
    const icon = L.divIcon({
      className: 'user-pos-marker',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="absolute inset-[-12px] bg-blue-500/20 rounded-full animate-ping" style="animation-duration: 3s;"></div>
          <div class="w-8 h-8 bg-blue-600 rounded-full border-[3px] border-white shadow-2xl relative z-10 flex items-center justify-center">
             <div class="w-2.5 h-2.5 bg-white rounded-full"></div>
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    try {
      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng(userLocation);
      } else {
        userMarkerRef.current = L.marker(userLocation, { icon, zIndexOffset: 3000 }).addTo(mapRef.current);
      }
    } catch (e) {
      console.warn('Failed to update user marker', e);
      userMarkerRef.current = null;
    }
  }, [userLocation, showUserLocation]);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <div ref={mapContainerRef} className="w-full h-full" style={{ zIndex: 0, position: 'absolute' }} />
    </div>
  );
};

export default MapView;
