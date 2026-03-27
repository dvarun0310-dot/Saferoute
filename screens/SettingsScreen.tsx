import React from 'react';
import { AppState, ScreenId } from '../types';

interface SettingsScreenProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  navigateTo: (s: ScreenId) => void;
  goBack: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({
  state,
  setState,
  navigateTo,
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
          Preferences
        </h1>
      </div>

      {/* ================= DESCRIPTION ================= */}
      <div className="px-5 pt-3">
        <p
          className={`text-sm ${
            isNightMode ? 'text-slate-500' : 'text-gray-500'
          }`}
        >
          Adjust how SafeRoute supports your comfort, visibility,
          and privacy while walking.
        </p>
      </div>

      {/* ================= SETTINGS CARD ================= */}
      <div className="flex-1 overflow-y-auto p-5">
        <div
          className={`rounded-3xl border overflow-hidden shadow-sm
          ${isNightMode
            ? 'bg-slate-800 border-slate-700'
            : 'bg-white border-gray-100'
          }`}
        >
          {/* -------- Night Mode -------- */}
          <div
            className={`p-5 flex items-center justify-between border-b
            ${isNightMode ? 'border-slate-700' : 'border-gray-50'}`}
          >
            <div className="flex items-center space-x-4">
              <div
                className={`p-2 rounded-xl ${
                  isNightMode
                    ? 'bg-blue-500/10 text-blue-400'
                    : 'bg-blue-50 text-blue-500'
                }`}
              >
                🌙
              </div>

              <div>
                <p
                  className={`font-semibold ${
                    isNightMode ? 'text-white' : 'text-gray-800'
                  }`}
                >
                  Night mode
                </p>
                <p
                  className={`text-xs ${
                    isNightMode ? 'text-slate-500' : 'text-gray-500'
                  }`}
                >
                  Improves visibility in low-light conditions
                </p>
              </div>
            </div>

            {/* Toggle */}
            <button
              onClick={() =>
                setState((p) => ({
                  ...p,
                  isNightMode: !p.isNightMode,
                }))
              }
              className={`w-12 h-6 rounded-full relative transition-colors
                ${isNightMode ? 'bg-blue-600' : 'bg-gray-300'}`}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300
                ${isNightMode ? 'left-7' : 'left-1'}`}
              />
            </button>
          </div>

          {/* -------- Accessibility -------- */}
          <SettingRow
            icon="♿"
            label="Accessibility options"
            isNightMode={isNightMode}
            onClick={() => navigateTo('accessibility')}
          />

          {/* -------- Privacy -------- */}
          <SettingRow
            icon="🔒"
            label="Privacy & data use"
            isNightMode={isNightMode}
            onClick={() => navigateTo('privacy')}
          />

          {/* -------- About -------- */}
          <SettingRow
            icon="ℹ️"
            label="About SafeRoute"
            isNightMode={isNightMode}
            onClick={() => navigateTo('about')}
            isLast
          />
        </div>
      </div>
    </div>
  );
};

/* ================= REUSABLE ROW ================= */

const SettingRow = ({
  icon,
  label,
  onClick,
  isNightMode,
  isLast,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  isNightMode: boolean;
  isLast?: boolean;
}) => (
  <button
    onClick={onClick}
    className={`w-full p-5 flex items-center justify-between transition-colors
    ${!isLast && (isNightMode ? 'border-b border-slate-700' : 'border-b border-gray-50')}
    ${isNightMode ? 'active:bg-slate-700' : 'active:bg-gray-50'}`}
  >
    <div className="flex items-center space-x-4">
      <div
        className={`p-2 rounded-xl ${
          isNightMode ? 'bg-slate-700 text-slate-400' : 'bg-gray-50 text-gray-500'
        }`}
      >
        {icon}
      </div>

      <span
        className={`font-semibold ${
          isNightMode ? 'text-white' : 'text-gray-800'
        }`}
      >
        {label}
      </span>
    </div>

    <svg
      className={`w-5 h-5 ${
        isNightMode ? 'text-slate-600' : 'text-gray-300'
      }`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 5l7 7-7 7" />
    </svg>
  </button>
);

export default SettingsScreen;
