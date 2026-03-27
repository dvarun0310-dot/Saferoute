import React from 'react';
import { ScreenId } from '../types';

interface WalkSummaryScreenProps {
  navigateTo: (s: ScreenId) => void;
  isNightMode?: boolean;
}

const WalkSummaryScreen: React.FC<WalkSummaryScreenProps> = ({ navigateTo, isNightMode }) => {
  return (
    <div className={`h-full w-full flex flex-col items-center justify-center p-8 text-center theme-transition ${
      isNightMode 
        ? 'bg-slate-900 text-white' 
        : 'bg-white text-slate-900'
    }`}>
      {/* Success Icon */}
      <div className={`p-8 rounded-full mb-8 shadow-2xl transition-all duration-500 ${
        isNightMode ? 'bg-slate-800 shadow-slate-950' : 'bg-blue-50 shadow-blue-100'
      }`}>
        <svg
          className="w-16 h-16 text-blue-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>

      {/* Message */}
      <h1 className={`text-4xl font-black mb-4 tracking-tight ${
        isNightMode ? 'text-white' : 'text-slate-900'
      }`}>
        You arrived safely
      </h1>

      <p className={`text-lg mb-10 max-w-sm leading-relaxed ${
        isNightMode ? 'text-slate-400' : 'text-slate-600'
      }`}>
        Choosing safer routes and staying aware helps reduce risks before they
        happen. Thank you for walking thoughtfully.
      </p>

      {/* Action */}
      <div className="w-full max-w-sm">
        <button
          onClick={() => navigateTo('home')}
          className={`w-full py-4 font-bold text-lg rounded-2xl shadow-xl active:scale-95 transition-all duration-200 ${
            isNightMode 
              ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-900/20' 
              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
          }`}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default WalkSummaryScreen;
