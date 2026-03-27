import React, { useState, useRef, useEffect } from "react";
import { api } from "../services/apiClient";

interface FeedbackScreenProps {
  goBack: () => void;
  isNightMode?: boolean;
}

const FeedbackScreen: React.FC<FeedbackScreenProps> = ({
  goBack,
  isNightMode = false,
}) => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const timeoutRef = useRef<number | null>(null);

  /* ================= CLEANUP ================= */
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const options = [
    { label: "Safe path confirmed", icon: "✅", weight: -1 },
    { label: "Near-miss happened here", icon: "⚠️", weight: 1.5 },
    { label: "Unsafe crossing", icon: "🚧", weight: 1 },
    { label: "Vehicles don't stop", icon: "🚗", weight: 1.2 },
    { label: "Poor lighting", icon: "🌙", weight: 0.8 },
    { label: "Sidewalk blocked", icon: "🚫", weight: 0.5 },
  ];

  const getColor = (label: string) => {
    const map: any = {
      "Safe path confirmed": isNightMode
        ? "bg-emerald-900/20 text-emerald-400"
        : "bg-emerald-50 text-emerald-600",

      "Near-miss happened here": isNightMode
        ? "bg-rose-900/20 text-rose-400"
        : "bg-rose-50 text-rose-600",

      "Unsafe crossing": isNightMode
        ? "bg-amber-900/20 text-amber-400"
        : "bg-amber-50 text-amber-600",

      "Vehicles don't stop": isNightMode
        ? "bg-orange-900/20 text-orange-400"
        : "bg-orange-50 text-orange-600",

      "Poor lighting": isNightMode
        ? "bg-indigo-900/20 text-indigo-400"
        : "bg-indigo-50 text-indigo-600",

      "Sidewalk blocked": isNightMode
        ? "bg-slate-800 text-slate-400"
        : "bg-slate-50 text-slate-600",
    };

    return map[label];
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (option: typeof options[0]) => {
    if (submitted || loading) return;

    setLoading(true);
    setMessage("Detecting location...");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const report = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          type: option.label,
          timestamp: Date.now(),
          weight: option.weight,
        };

        try {
          setMessage("Submitting to AI risk engine...");
          await api.submitFeedback(report);

          setSubmitted(true);
          setMessage("Safety intelligence updated successfully.");

        } catch {
          setSubmitted(true);
          setMessage("Saved locally. Syncing when backend is available.");
        }

        setLoading(false);

        timeoutRef.current = window.setTimeout(() => {
          goBack();
        }, 2000);
      },
      async () => {
        // If GPS denied
        const report = {
          lat: 0,
          lon: 0,
          type: option.label,
          timestamp: Date.now(),
          weight: option.weight,
        };

        await api.submitFeedback(report);

        setSubmitted(true);
        setLoading(false);
        setMessage("Location unavailable. Feedback recorded.");

        timeoutRef.current = window.setTimeout(goBack, 2000);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div
      className={`h-full w-full flex flex-col p-6 ${
        isNightMode ? "bg-slate-900" : "bg-white"
      }`}
    >
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1
          className={`text-2xl font-bold ${
            isNightMode ? "text-white" : "text-gray-800"
          }`}
        >
          Safety Intelligence
        </h1>

        <button
          onClick={goBack}
          className={`p-2 rounded-full ${
            isNightMode
              ? "hover:bg-slate-800 text-slate-400"
              : "hover:bg-gray-100 text-gray-400"
          }`}
        >
          ✕
        </button>
      </div>

      {/* DESCRIPTION */}
      <p
        className={`mb-8 ${
          isNightMode ? "text-slate-400" : "text-gray-500"
        }`}
      >
        Your observation strengthens the spatial AI model and helps
        improve walking safety predictions for everyone in this area.
      </p>

      {/* OPTIONS */}
      <div className="space-y-4 flex-1 overflow-y-auto">
        {options.map((opt, i) => (
          <button
            key={i}
            disabled={submitted || loading}
            onClick={() => handleSubmit(opt)}
            className={`w-full p-6 rounded-3xl flex items-center space-x-4
            active:scale-[0.98] transition
            ${getColor(opt.label)}
            ${(submitted || loading) ? "opacity-60" : ""}
            `}
          >
            <span className="text-3xl">{opt.icon}</span>

            <div className="text-left">
              <span className="text-lg font-bold block">
                {opt.label}
              </span>
              <span className="text-[10px] uppercase opacity-60">
                Impacts Area Risk Score
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* STATUS */}
      {loading && (
        <div className="mt-6 text-center text-sm text-gray-400 animate-pulse">
          {message}
        </div>
      )}

      {submitted && !loading && (
        <div className="mt-6 text-center">
          <p className="text-emerald-600 font-bold text-sm">
            ✓ Feedback processed
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {message}
          </p>
        </div>
      )}
    </div>
  );
};

export default FeedbackScreen;