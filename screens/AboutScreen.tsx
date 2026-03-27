import React from 'react';

interface AboutScreenProps {
  goBack: () => void;
  isNightMode?: boolean;
}

const AboutScreen: React.FC<AboutScreenProps> = ({
  goBack,
  isNightMode = false,
}) => {
  return (
    <div
      className={`h-full w-full flex flex-col overflow-hidden theme-transition
      ${isNightMode ? 'bg-slate-900 text-slate-300' : 'bg-white text-gray-600'}`}
    >
      {/* ================= HEADER ================= */}
      <div
        className={`flex items-center justify-between px-6 py-5 border-b
        ${isNightMode ? 'border-slate-800 bg-slate-900' : 'border-gray-100 bg-white'}`}
      >
        <h1 className="text-3xl font-black text-blue-600 tracking-tight">
          SafeRoute
        </h1>

        <button
          onClick={goBack}
          className={`p-2 rounded-full transition active:scale-95
          ${isNightMode ? 'hover:bg-slate-800' : 'hover:bg-gray-100'}`}
        >
          <svg
            className={`w-6 h-6 ${
              isNightMode ? 'text-slate-400' : 'text-gray-500'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="flex-1 overflow-y-auto px-8 py-8 space-y-7 leading-relaxed">
        <p
          className={`text-xl font-bold ${
            isNightMode ? 'text-white' : 'text-gray-800'
          }`}
        >
          Designed for the human journey.
        </p>

        <p>
          SafeRoute is more than a navigation app. It is a proactive walking
          companion built on the philosophy of prevention, awareness, and peace
          of mind.
        </p>

        <p>
          Traditional navigation systems prioritize speed and efficiency.
          SafeRoute prioritizes personal safety. By analyzing environmental
          signals, time-based risk patterns, and pedestrian infrastructure,
          the app helps users choose routes that feel safer before risks
          turn into accidents.
        </p>

        <p>
          Instead of reacting after incidents occur, SafeRoute focuses on
          <span
            className={`font-semibold ${
              isNightMode ? 'text-white' : 'text-gray-800'
            }`}
          >
            {' '}pre-accident risk awareness
          </span>,
          empowering walkers to make informed decisions while moving
          through the city.
        </p>

        {/* ================= MISSION ================= */}
        <div
          className={`p-6 rounded-3xl border ${
            isNightMode
              ? 'bg-slate-800 border-slate-700'
              : 'bg-slate-50 border-slate-100'
          }`}
        >
          <h3
            className={`font-bold mb-2 ${
              isNightMode ? 'text-white' : 'text-slate-800'
            }`}
          >
            Our Mission
          </h3>
          <p className="text-sm">
            To reduce pedestrian accidents by delivering calm, intuitive,
            and human-centric risk intelligence that supports safer
            walking experiences in everyday environments.
          </p>
        </div>

        {/* ================= ACADEMIC NOTE ================= */}
        <div
          className={`p-6 rounded-3xl border ${
            isNightMode
              ? 'bg-blue-900/20 border-blue-900/30 text-blue-300'
              : 'bg-blue-50 border-blue-100 text-blue-700'
          }`}
        >
          <p className="text-sm italic leading-relaxed">
            This application was developed as an Intelligent Oriented
            Mini Project (IOMP) exploring how artificial intelligence
            can support real-world safety challenges through responsible,
            human-first design.
          </p>
        </div>

        {/* ================= FOOTER ================= */}
        <div
          className={`text-center pt-8 border-t ${
            isNightMode ? 'border-slate-800' : 'border-gray-100'
          }`}
        >
          <p
            className={`text-xs font-bold uppercase tracking-widest ${
              isNightMode ? 'text-slate-600' : 'text-gray-400'
            }`}
          >
            SafeRoute v1.0.0
          </p>

          <p
            className={`text-xs mt-1 ${
              isNightMode ? 'text-slate-700' : 'text-gray-400'
            }`}
          >
            Built with care for pedestrians and the cities they walk through.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutScreen;
