"use client";

import React from "react";

export function CornerFoliageTopLeft({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M8 8C48 34 86 78 122 140"
        stroke="#6E7F5E"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M18 18C68 22 118 44 166 78"
        stroke="#7D8F6B"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.45"
      />
      <ellipse
        cx="54"
        cy="36"
        rx="19"
        ry="9"
        transform="rotate(-18 54 36)"
        fill="#A4B494"
        fillOpacity="0.45"
      />
      <ellipse
        cx="94"
        cy="34"
        rx="17"
        ry="8.5"
        transform="rotate(14 94 34)"
        fill="#899B77"
        fillOpacity="0.4"
      />
      <ellipse
        cx="132"
        cy="56"
        rx="16"
        ry="8"
        transform="rotate(28 132 56)"
        fill="#B6C4A6"
        fillOpacity="0.5"
      />
      <ellipse
        cx="38"
        cy="72"
        rx="18"
        ry="9"
        transform="rotate(-55 38 72)"
        fill="#8B9D7A"
        fillOpacity="0.42"
      />
      <ellipse
        cx="72"
        cy="90"
        rx="17"
        ry="8"
        transform="rotate(-24 72 90)"
        fill="#B2C0A2"
        fillOpacity="0.52"
      />
      <ellipse
        cx="104"
        cy="118"
        rx="15"
        ry="7.5"
        transform="rotate(18 104 118)"
        fill="#7E906E"
        fillOpacity="0.38"
      />
      <circle cx="158" cy="74" r="4" fill="#C2B298" fillOpacity="0.55" />
      <circle cx="118" cy="136" r="3.5" fill="#C2B298" fillOpacity="0.5" />
    </svg>
  );
}

export function CornerFoliageTopRight({
  className = "",
}: {
  className?: string;
}) {
  return (
    <CornerFoliageTopLeft className={`-scale-x-100 ${className}`} />
  );
}

export function BotanicalDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 py-2 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#B5A48B]/70" />
      <svg viewBox="0 0 64 24" className="h-5 w-14 text-[#6E7F5E]" fill="none">
        <path
          d="M6 12C18 12 24 12 32 12C40 12 46 12 58 12"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.65"
        />
        <ellipse
          cx="18"
          cy="8"
          rx="6"
          ry="3.2"
          transform="rotate(-22 18 8)"
          fill="#98A887"
          fillOpacity="0.55"
        />
        <ellipse
          cx="22"
          cy="16"
          rx="5.5"
          ry="3"
          transform="rotate(20 22 16)"
          fill="#B3C1A3"
          fillOpacity="0.6"
        />
        <ellipse
          cx="46"
          cy="8"
          rx="6"
          ry="3.2"
          transform="rotate(22 46 8)"
          fill="#98A887"
          fillOpacity="0.55"
        />
        <ellipse
          cx="42"
          cy="16"
          rx="5.5"
          ry="3"
          transform="rotate(-20 42 16)"
          fill="#B3C1A3"
          fillOpacity="0.6"
        />
        <circle cx="32" cy="12" r="2.8" fill="#3B4430" fillOpacity="0.7" />
      </svg>
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#B5A48B]/70" />
    </div>
  );
}
