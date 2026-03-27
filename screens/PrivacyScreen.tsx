import React from 'react';

interface PrivacyScreenProps {
  goBack: () => void;
  isNightMode?: boolean;
}

const PrivacyScreen: React.FC<PrivacyScreenProps> = ({
  goBack,
  isNightMode = false,
}) => {
  const sections = [
    {
      title: "Location usage",
      text:
        "Your location is used only while the app is actively guiding you. It helps assess environmental risk conditions along your route and is never stored for tracking or advertising purposes.",
    },
    {
      title: "Safety feedback",
      text:
        "When you share safety feedback, it is submitted anonymously and combined with other reports to highlight risk-prone areas. No personal identity is attached to any submission.",
    },
    {
      title: "Responsible use of AI",
      text:
        "Artificial intelligence in SafeRoute analyzes patterns related to time, location, and environmental conditions. It does not profile individuals or attempt to identify users.",
    },
    {
      title: "Our commitment",
      text:
        "We believe pedestrian safety should never come at the cost of digital privacy. SafeRoute is built using privacy-by-design principles to ensure trust, transparency, and ethical technology use.",
    },
  ];

  return (
    <div
      className={`h-full w-full flex flex-col overflow-hidden theme-transition
      ${isNightMode ? 'bg-slate-900 text-slate-400' : 'bg-white text-gray-600'}`}
    >
      {/* ================= HEADER ================= */}
      <div
        className={`flex items-center justify-between px-6 py-5 border-b
        ${isNightMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'}`}
      >
        <h1
          className={`text-3xl font-black ${
            isNightMode ? 'text-white' : 'text-gray-800'
          }`}
        >
          Your Privacy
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
      <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8 leading-relaxed">
        {/* Privacy Highlight */}
        <div
          className={`p-6 rounded-3xl border ${
            isNightMode
              ? 'bg-emerald-900/20 border-emerald-900/30'
              : 'bg-emerald-50 border-emerald-100'
          }`}
        >
          <h2
            className={`font-bold text-lg mb-2 ${
              isNightMode ? 'text-emerald-400' : 'text-emerald-700'
            }`}
          >
            You remain anonymous.
          </h2>

          <p
            className={`text-sm ${
              isNightMode
                ? 'text-emerald-400/80'
                : 'text-emerald-800/80'
            }`}
          >
            SafeRoute does not collect personal identifiers such as your
            name, email, or phone number. Safety guidance is generated
            without linking information back to you.
          </p>
        </div>

        {/* Policy Sections */}
        {sections.map((sec, i) => (
          <section key={i}>
            <h3
              className={`font-bold mb-2 ${
                isNightMode ? 'text-white' : 'text-gray-800'
              }`}
            >
              {sec.title}
            </h3>
            <p>{sec.text}</p>
          </section>
        ))}

        {/* Footer */}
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
            Privacy-First Design
          </p>

          <p
            className={`text-xs mt-1 ${
              isNightMode ? 'text-slate-700' : 'text-gray-400'
            }`}
          >
            SafeRoute never sells or shares personal data.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyScreen;
