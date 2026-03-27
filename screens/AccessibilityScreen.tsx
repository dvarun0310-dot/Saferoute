import React from 'react';
import { AppState } from '../types';

interface AccessibilityScreenProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  goBack: () => void;
}

const AccessibilityScreen: React.FC<AccessibilityScreenProps> = ({
  state,
  setState,
  goBack,
}) => {
  const { isNightMode } = state;

  return (
    <div
      className={`h-full w-full flex flex-col overflow-hidden theme-transition
      ${isNightMode ? 'bg-slate-900' : 'bg-slate-50'}`}
    >
      {/* ================= HEADER ================= */}
      <div
        className={`flex items-center space-x-4 px-5 py-4 border-b
        ${isNightMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'}`}
      >
        <button
          onClick={goBack}
          className={`p-2 rounded-full transition active:scale-95
          ${isNightMode ? 'hover:bg-slate-800' : 'hover:bg-gray-100'}`}
        >
          <svg
            className={`w-6 h-6 ${
              isNightMode ? 'text-slate-400' : 'text-gray-600'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>

        <h1
          className={`text-xl font-bold ${
            isNightMode ? 'text-white' : 'text-gray-800'
          }`}
        >
          Accessibility & Comfort
        </h1>
      </div>

      {/* ================= DESCRIPTION ================= */}
      <div className="px-5 pt-3">
        <p
          className={`text-sm ${
            isNightMode ? 'text-slate-500' : 'text-gray-500'
          }`}
        >
          These options help make walking guidance easier to read and
          follow, especially in outdoor and low-visibility conditions.
        </p>
      </div>

      {/* ================= OPTIONS ================= */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div
          className={`rounded-3xl border shadow-sm p-6 space-y-8
          ${isNightMode
            ? 'bg-slate-800 border-slate-700'
            : 'bg-white border-gray-100'
          }`}
        >
          {/* Larger Text */}
          <ToggleRow
            title="Larger text"
            description="Increase readability while walking."
            enabled={state.largeText}
            onToggle={() =>
              setState((p) => ({ ...p, largeText: !p.largeText }))
            }
            isNightMode={isNightMode}
          />

          {/* High Contrast */}
          <ToggleRow
            title="High contrast"
            description="Improve visibility in bright sunlight or at night."
            enabled={state.highContrast}
            onToggle={() =>
              setState((p) => ({ ...p, highContrast: !p.highContrast }))
            }
            isNightMode={isNightMode}
          />
        </div>

        {/* Philosophy Card */}
        <div
          className={`p-6 rounded-3xl border
          ${isNightMode
            ? 'bg-blue-900/10 border-blue-900/20'
            : 'bg-blue-50 border-blue-100'
          }`}
        >
          <p
            className={`italic text-sm leading-relaxed ${
              isNightMode ? 'text-blue-400' : 'text-blue-700'
            }`}
          >
            “Pedestrian safety should be accessible to everyone.
            These options reduce visual strain and help you stay
            aware while moving.”
          </p>
        </div>
      </div>
    </div>
  );
};

/* ================= REUSABLE TOGGLE ================= */

const ToggleRow = ({
  title,
  description,
  enabled,
  onToggle,
  isNightMode,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
  isNightMode: boolean;
}) => (
  <div className="flex items-center justify-between">
    <div>
      <p
        className={`font-bold ${
          isNightMode ? 'text-white' : 'text-gray-800'
        }`}
      >
        {title}
      </p>

      <p
        className={`text-sm ${
          isNightMode ? 'text-slate-500' : 'text-gray-500'
        }`}
      >
        {description}
      </p>
    </div>

    <button
      onClick={onToggle}
      className={`w-12 h-6 rounded-full relative transition-colors
        ${enabled ? 'bg-blue-600' : 'bg-gray-300'}`}
    >
      <div
        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow
        transition-all duration-300
        ${enabled ? 'left-7' : 'left-1'}`}
      />
    </button>
  </div>
);

export default AccessibilityScreen;
