"use client"

import React from "react"

interface WaitingBadgeProps {
  size?: "sm" | "md"
  label?: string
}

export default function WaitingBadge({ size = "md", label = "WAIT" }: WaitingBadgeProps) {
  const dims = size === "sm" ? "w-10 h-10 text-[9px]" : "w-12 h-12 text-[10px]"

  return (
    <span
      className={`inline-flex items-center justify-center relative ${dims} wait-starburst-cycle select-none`}
      aria-label="Waiting for result"
      title="Result pending"
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full fill-current"
        aria-hidden="true"
      >
        <polygon
          stroke="#111111"
          strokeWidth="2.5"
          strokeLinejoin="round"
          points="50,2 58,20 75,8 73,27 93,24 81,40 98,50 81,60 93,76 73,73 75,92 58,80 50,98 42,80 25,92 27,73 7,76 19,60 2,50 19,40 7,24 27,27 25,8 42,20"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-extrabold text-black tracking-tight">
        {label}
      </span>
    </span>
  )
}
