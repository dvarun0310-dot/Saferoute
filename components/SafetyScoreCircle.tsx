import React from "react";

interface Props {
  score: number;
}

const SafetyScoreCircle: React.FC<Props> = ({ score }) => {
  const radius = 42;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 0.5;

  const circumference = normalizedRadius * 2 * Math.PI;

  // convert score → stroke offset
  const strokeDashoffset =
    circumference - (score / 100) * circumference;

  // dynamic color
  const color =
    score > 75
      ? "#22c55e" // green
      : score > 50
      ? "#f59e0b" // amber
      : "#ef4444"; // red

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg height={radius * 2} width={radius * 2}>
        {/* Background circle */}
        <circle
          stroke="#e5e7eb"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />

        {/* Progress circle */}
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference + " " + circumference}
          style={{
            strokeDashoffset,
            transition: "stroke-dashoffset 0.6s ease",
          }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          transform={`rotate(-90 ${radius} ${radius})`}
        />
      </svg>

      {/* Score text */}
      <div className="absolute text-center">
        <p className="text-xl font-bold">{score}</p>
        <p className="text-[10px] text-gray-400">SCORE</p>
      </div>
    </div>
  );
};

export default SafetyScoreCircle;