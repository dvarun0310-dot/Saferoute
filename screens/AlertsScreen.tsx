import React, { useMemo } from 'react';
import { AppState } from '../types';

interface AlertsScreenProps {
  state: AppState;
  goBack: () => void;
}

const AlertsScreen: React.FC<AlertsScreenProps> = ({
  state,
  goBack,
}) => {
  const { isNightMode } = state;

  /* ================= SORT + FORMAT ALERTS ================= */
  const alerts = useMemo(() => {
    return [...state.alerts]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() -
          new Date(a.timestamp).getTime()
      )
      .map((alert) => ({
        ...alert,
        time: new Date(alert.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }));
  }, [state.alerts]);

  return (
    <div
      className={`h-full w-full flex flex-col ${
        isNightMode ? 'bg-slate-900' : 'bg-slate-50'
      }`}
    >
      {/* ===== HEADER ===== */}
      <div
        className={`p-4 flex items-center space-x-4 border-b ${
          isNightMode
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-gray-100'
        }`}
      >
        <button
          onClick={goBack}
          className={`p-2 rounded-full ${
            isNightMode ? 'hover:bg-slate-800' : 'hover:bg-gray-100'
          }`}
        >
          ←
        </button>

        <h1
          className={`text-xl font-bold ${
            isNightMode ? 'text-white' : 'text-gray-800'
          }`}
        >
          Safety Awareness History
        </h1>
      </div>

      {/* ===== DESCRIPTION ===== */}
      <div className="px-4 pt-3">
        <p
          className={`text-sm ${
            isNightMode ? 'text-slate-500' : 'text-gray-500'
          }`}
        >
          Safety guidance you received during walks to help you stay
          aware of potential risks.
        </p>
      </div>

      {/* ===== CONTENT ===== */}
      <div className="flex-1 overflow-y-auto p-4">
        {alerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-70">
            <div className="text-6xl mb-4">🛡️</div>

            <p className="font-medium text-gray-400">
              No safety guidance yet
            </p>

            <p className="text-xs mt-1 text-gray-400 max-w-xs">
              Alerts will appear here when SafeRoute detects
              situations worth your attention.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-5 rounded-3xl border flex items-start space-x-4
                ${
                  isNightMode
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-white border-gray-100'
                }`}
              >
                {/* Icon */}
                <div
                  className={`text-2xl p-3 rounded-2xl ${
                    isNightMode ? 'bg-slate-700' : 'bg-gray-50'
                  }`}
                >
                  {alert.icon || '⚠️'}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <p
                    className={`text-xs font-bold uppercase tracking-widest mb-1
                    ${
                      isNightMode
                        ? 'text-slate-600'
                        : 'text-gray-400'
                    }`}
                  >
                    {alert.time}
                  </p>

                  <p
                    className={`leading-relaxed font-medium ${
                      isNightMode
                        ? 'text-slate-200'
                        : 'text-gray-800'
                    }`}
                  >
                    {alert.message || 'Safety notice'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsScreen;
