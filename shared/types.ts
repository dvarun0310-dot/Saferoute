
/* ======================================================
   CORE DOMAIN TYPES
====================================================== */

export type SafetyLevel = "safe" | "moderate" | "high-risk";

export interface User {
  id: string;
  email: string;
  name: string;
  preferences: {
    isNightMode: boolean;
    highContrast: boolean;
    largeText: boolean;
  };
}

export interface LocationPoint {
  lat: number;
  lon: number;
  name: string;
  category?: string;
  rawType?: string;
}

export interface RouteStep {
  instruction: string;
  location: [number, number];
  distance: number;
}

export interface FeedbackReport {
  id?: string;
  userId?: string;
  lat: number;
  lon: number;
  type: string;
  timestamp: number;
  weight: number;
  geom?: any; // PostGIS Point object
}

/* ======================================================
   API MODELS
====================================================== */

export interface Route {
  id: string;
  name: string;
  safetyLevel: SafetyLevel;
  safetyScore: number;
  safetyDescription: string;
  safetyReasoning: string;
  safetyBreakdown: {
    safe: number;
    moderate: number;
    high: number;
  };
  distance: string;
  duration: string;
  distanceMeters: number;
  durationSeconds: number;
  geometry: [number, number][];
  steps: RouteStep[];
  highlights: string[];
  groundingLinks?: { title: string; uri: string }[];
}

export interface SafetyAlert {
  id: string;
  type: string;
  message: string;
  timestamp: number;
  icon?: string;
}

/* ======================================================
   APP STATE
====================================================== */

export type ScreenId =
  | "home" | "search" | "route-selection" | "pre-walk" 
  | "walking" | "alerts" | "feedback" | "summary" 
  | "settings" | "accessibility" | "about" | "privacy";

export interface AppState {
  currentScreen: ScreenId;
  user: User | null;
  token: string | null;
  destination: LocationPoint | null;
  startLocation: LocationPoint | null;
  selectedRoute: Route | null;
  alerts: SafetyAlert[];
  isNightMode: boolean;
  highContrast: boolean;
  largeText: boolean;
}
