"use client";

import React from "react";

interface PetalSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  color: string;
  variant: "leaf" | "petal";
}

const PETALS: PetalSpec[] = [
  { left: "6%", size: 15, duration: "13s", delay: "0s", sway: "42px", color: "#B8C7A8", variant: "leaf" },
  { left: "15%", size: 12, duration: "16s", delay: "2.5s", sway: "-35px", color: "#E6DDD0", variant: "petal" },
  { left: "24%", size: 14, duration: "14s", delay: "5s", sway: "54px", color: "#9EAE8C", variant: "leaf" },
  { left: "34%", size: 11, duration: "17s", delay: "1.2s", sway: "-48px", color: "#DFD3C3", variant: "petal" },
  { left: "46%", size: 15, duration: "12.5s", delay: "3.8s", sway: "38px", color: "#C4D0B6", variant: "leaf" },
  { left: "58%", size: 13, duration: "15.5s", delay: "6.5s", sway: "-42px", color: "#E8DFD3", variant: "petal" },
  { left: "69%", size: 14, duration: "13.5s", delay: "2s", sway: "48px", color: "#A4B594", variant: "leaf" },
  { left: "78%", size: 12, duration: "16.5s", delay: "4.6s", sway: "-50px", color: "#DDD0BE", variant: "petal" },
  { left: "88%", size: 15, duration: "14.5s", delay: "0.8s", sway: "-30px", color: "#B7C5A7", variant: "leaf" },
  { left: "94%", size: 11, duration: "18s", delay: "7.2s", sway: "-44px", color: "#EAE1D5", variant: "petal" },
];

export function FallingPetals({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {PETALS.map((p, idx) => (
        <div
          key={idx}
          className="falling-petal"
          style={
            {
              left: p.left,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--sway-x": p.sway,
            } as React.CSSProperties
          }
        >
          {p.variant === "leaf" ? (
            <svg
              width={p.size}
              height={p.size * 1.4}
              viewBox="0 0 16 22"
              fill="none"
            >
              <path
                d="M8 1C12.5 5 14 11.5 8 21C2 11.5 3.5 5 8 1Z"
                fill={p.color}
                fillOpacity="0.65"
              />
            </svg>
          ) : (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M8 1.5C11.5 2.5 14 6.5 12.5 10.5C11 14 6 15 3.5 12C1 9 4.5 0.5 8 1.5Z"
                fill={p.color}
                fillOpacity="0.72"
              />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
