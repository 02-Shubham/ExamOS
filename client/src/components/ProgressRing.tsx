import React from "react";

interface ProgressRingProps {
  radius: number;
  stroke: number;
  progress: number; // 0 to 100
  className?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  radius,
  stroke,
  progress,
  className = ""
}) => {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90"
      >
        {/* Track */}
        <circle
          stroke="rgba(51, 65, 85, 0.5)" // border
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Indicator */}
        <circle
          stroke="#3b82f6" // Primary blue
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + " " + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {/* Percentage Center Text */}
      <span className="absolute text-sm font-semibold text-white">
        {Math.round(progress)}%
      </span>
    </div>
  );
};
export default ProgressRing;
