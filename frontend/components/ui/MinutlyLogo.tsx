import React from "react";

interface MinutlyLogoProps {
  readonly tone?: "inverse" | "primary";
  readonly size?: "sm" | "md" | "lg";
  readonly className?: string;
}

const SIZE_MAP = {
  sm: { icon: 24, text: "text-[20px]" },
  md: { icon: 27, text: "text-[22px]" },
  lg: { icon: 32, text: "text-[27px]" },
} as const;

export function MinutlyLogo({
  tone = "primary",
  size = "md",
  className = "",
}: MinutlyLogoProps) {
  const dimension = SIZE_MAP[size];
  const textColor = tone === "inverse" ? "text-inverse" : "text-ink-800";

  return (
    <span
      className={`inline-flex items-center gap-2 select-none ${textColor} ${className}`}
    >
      <svg
        width={dimension.icon}
        height={dimension.icon}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient
            id="minutly-bot-logo"
            x1="2"
            y1="2"
            x2="30"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FF9147" />
            <stop offset="0.52" stopColor="#EE5968" />
            <stop offset="1" stopColor="#B26BF5" />
          </linearGradient>
        </defs>
        {/* Mini Minu Bot Badge */}
        <rect
          x="2"
          y="4"
          width="28"
          height="26"
          rx="10"
          fill="url(#minutly-bot-logo)"
        />
        <circle cx="16" cy="2.5" r="2" fill="#FDE68A" />
        <rect x="6" y="10" width="20" height="11" rx="5.5" fill="#1D0E2E" />
        <circle cx="12" cy="15.5" r="1.8" fill="#FDE68A" />
        <circle cx="20" cy="15.5" r="1.8" fill="#FDE68A" />
        <path
          d="M12.5 25H19.5"
          stroke="white"
          strokeOpacity="0.8"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-heading font-medium tracking-[-0.025em] leading-none ${dimension.text}`}
      >
        minutly
      </span>
    </span>
  );
}
