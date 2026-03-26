import React, { useState } from 'react';

import HomeMapScreen from './screens/HomeMapScreen';
import DestinationSearchScreen from './screens/DestinationSearchScreen';
import RouteSelectionScreen from './screens/RouteSelectionScreen';
import PreWalkOverviewScreen from './screens/PreWalkOverviewScreen';
import WalkingNavigationScreen from './screens/WalkingNavigationScreen';
import AlertsScreen from './screens/AlertsScreen';
import FeedbackScreen from './screens/FeedbackScreen';
import WalkSummaryScreen from './screens/WalkSummaryScreen';
import SettingsScreen from './screens/SettingsScreen';
import AccessibilityScreen from './screens/AccessibilityScreen';
import AboutScreen from './screens/AboutScreen';
import PrivacyScreen from './screens/PrivacyScreen';

import { AppState, ScreenId, Route, SafetyAlert, LocationPoint } from './types';

const App: React.FC = () => {

  /* ================= APP STATE ================= */
  // Fix: Added missing 'user' and 'token' properties to comply with AppState interface definition
  const [state, setState] = useState<AppState>({
    currentScreen: 'home',
    user: null,
    token: null,
    destination: null,
    startLocation: null,
    selectedRoute: null,
    alerts: [],
    isNightMode: false,
    highContrast: false,
    largeText: false,
  });

  const [history, setHistory] = useState<ScreenId[]>([]);

  /* ================= NAVIGATION ================= */
  const navigateTo = (screen: ScreenId, extraState?: Partial<AppState>) => {
    setHistory(prev => [...prev, state.currentScreen]);
    setState(prev => ({ 
      ...prev, 
      ...extraState,
      currentScreen: screen 
    }));
  };

  const goBack = () => {
    setHistory(prev => {
      if (prev.length === 0) {
        setState(s => ({ ...s, currentScreen: 'home' }));
        return [];
      }
      const previous = prev[prev.length - 1];
      setState(s => ({ ...s, currentScreen: previous }));
      return prev.slice(0, -1);
    });
  };

  /* ================= LOCATIONS ================= */
  const setStartLocation = (startLocation: LocationPoint | null) => {
    setState(prev => ({ ...prev, startLocation }));
    // If we already have a destination, and we're on the search screen, 
    // maybe we should navigate to route selection? 
    // For now, let's keep it flexible so the user can edit both.
  };

  const setDestination = (destination: LocationPoint) => {
    try {
      const saved = localStorage.getItem('saferoute_recent_destinations');
      let recents: LocationPoint[] = saved ? JSON.parse(saved) : [];

      recents = recents.filter(r => r.name !== destination.name);
      recents.unshift(destination);

      localStorage.setItem(
        'saferoute_recent_destinations',
        JSON.stringify(recents.slice(0, 10))
      );
    } catch (e) {
      console.warn('Failed to save recent destination', e);
    }

    navigateTo('route-selection', { destination });
  };

  const selectRoute = (route: Route) => {
    setState(prev => ({ ...prev, selectedRoute: route }));
    navigateTo('pre-walk');
  };

  const addAlert = (alert: SafetyAlert) => {
    setState(prev => ({
      ...prev,
      alerts: [alert, ...prev.alerts],
    }));
  };

  /* ================= SCREEN RENDERER ================= */
  const renderScreen = () => {
    switch (state.currentScreen) {
      case 'home':
        return <HomeMapScreen navigateTo={navigateTo} state={state} />;

      case 'search':
        return (
          <DestinationSearchScreen
            goBack={goBack}
            setDestination={setDestination}
            setStartLocation={setStartLocation}
            startLocation={state.startLocation}
            destination={state.destination}
            isNightMode={state.isNightMode}
          />
        );

      case 'route-selection':
        return (
          <RouteSelectionScreen
            state={state}
            goBack={goBack}
            selectRoute={selectRoute}
          />
        );

      case 'pre-walk':
        return (
          <PreWalkOverviewScreen
            state={state}
            goBack={goBack}
            navigateTo={navigateTo}
          />
        );

      case 'walking':
        return (
          <WalkingNavigationScreen
            state={state}
            navigateTo={navigateTo}
            addAlert={addAlert}
          />
        );

      case 'alerts':
        return <AlertsScreen state={state} goBack={goBack} />;

      case 'feedback':
        return (
          <FeedbackScreen
            goBack={goBack}
            isNightMode={state.isNightMode}
          />
        );

      case 'summary':
        return <WalkSummaryScreen navigateTo={navigateTo} isNightMode={state.isNightMode} />;

      case 'settings':
        return (
          <SettingsScreen
            state={state}
            setState={setState}
            navigateTo={navigateTo}
            goBack={goBack}
          />
        );

      case 'accessibility':
        return (
          <AccessibilityScreen
            state={state}
            setState={setState}
            goBack={goBack}
          />
        );

      case 'about':
        return <AboutScreen goBack={goBack} isNightMode={state.isNightMode} />;

      case 'privacy':
        return <PrivacyScreen goBack={goBack} isNightMode={state.isNightMode} />;

      default:
        return <HomeMapScreen navigateTo={navigateTo} state={state} />;
    }
  };

  /* ================= UI ================= */
  return (
    <div
      className={`h-full w-full relative theme-transition ${
        state.isNightMode
          ? 'bg-slate-900 text-white'
          : 'bg-slate-50 text-slate-900'
      }`}
    >
      <div className="h-full w-full flex flex-col">
        {renderScreen()}
      </div>
    </div>
  );
};

export default App;