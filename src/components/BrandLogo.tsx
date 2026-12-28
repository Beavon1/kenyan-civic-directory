import React from "react";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
}

export default function BrandLogo({ className = "", compact = false }: BrandLogoProps) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-2.5 ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
        aria-hidden="true"
      >
        {/* Minimalist non-partisan civic shield */}
        <path
          d="M20 3L6 8.5V19.2C6 27.9 11.9 35.1 20 37.5C28.1 35.1 34 27.9 34 19.2V8.5L20 3Z"
          fill="#1E293B"
          stroke="#B45309"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Subtle inner shield border */}
        <path
          d="M20 6.5L9.2 10.8V19C9.2 25.9 13.7 31.7 20 33.8C26.3 31.7 30.8 25.9 30.8 19V10.8L20 6.5Z"
          fill="#334155"
          fillOpacity="0.45"
        />
        {/* Verification checkmark */}
        <path
          d="M14 20.2L18.2 24.4L26.5 15.5"
          stroke="#F8FAFC"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Brass amber crest accent */}
        <circle cx="20" cy="10.5" r="1.6" fill="#D97706" />
      </svg>

      <span className="min-w-0 leading-tight">
        <span
          className={`block truncate font-serif font-black tracking-tight text-[#1E293B] ${
            compact ? "text-sm sm:text-base" : "text-[15px] sm:text-lg"
          }`}
        >
          Know Your Leader
        </span>
        <span className="block truncate text-[9px] font-bold uppercase tracking-[0.16em] text-[#475569] sm:text-[10px]">
          Kenya 2027 · Mwjue Kiongozi
        </span>
      </span>
    </span>
  );
}
