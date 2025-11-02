"use client";

import React from "react";
import Link from "next/link";

const navButtons = [
  { label: "HOME", color: "bg-white", text: "text-black", href: "/" },
  { label: "CHART", color: "bg-yellow-300", text: "text-black", href: "/yearchart" },
  { label: "CONTACT", color: "bg-yellow-300", text: "text-black", href: "/contact" },
  { label: "LOGIN", color: "bg-yellow-300", text: "text-black", href: "/login" },
];

interface HeaderProps {
  settings?: {
    siteName?: string
    siteDescription?: string
  } | null
}

export default function Header({ settings }: HeaderProps) {
  const siteName = settings?.siteName || "A7-SATTAKING";
  const siteDescription = settings?.siteDescription || "Official Satta King Results - Get Latest Results and Charts";

  return (
    <header className="w-full bg-black">
      <div className="flex justify-center items-center gap-4 md:gap-14 pt-7 pb-2 overflow-x-auto no-scrollbar">
        {navButtons.map((btn) => (
          <Link key={btn.label} href={btn.href} passHref>
            <button
              className={`
                ${btn.color} ${btn.text}
                font-bold text-base md:text-lg
                rounded-full px-2 md:px-16 py-1 md:py-4
                md:shadow-[2px_2px_0_0_#fff]
                border-2 border-black
                transition
                hover:scale-105
                w-full
                whitespace-nowrap
              `}
            >
              {btn.label}
            </button>
          </Link>
        ))}
      </div>

      {/* Marquee */}
      <div className="flex justify-center px-4 pb-2 overflow-hidden">
        <span className="marquee text-white font-bold text-xs md:text-base text-center leading-snug whitespace-nowrap">
          {siteDescription}
        </span>
      </div>

      {/* Center Highlight */}
      <div className="w-full bg-yellow-300 flex items-center justify-center py-6 md:py-6">
        <span className="blink-fade text-black font-extrabold text-2xl md:text-4xl tracking-wide">
          {siteName}
        </span>
      </div>
    </header>
  );
}
