import React from 'react';

export function SmartCampusLogo({ dark = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-navy-900 via-navy-700 to-emerald-600 p-1.5 shadow-sm ring-1 ring-white/15 flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
          <path
            d="M16 4L4 10L16 16L28 10L16 4Z"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 13V21.5C8 24.5 11.5 27 16 27C20.5 27 24 24.5 24 21.5V13"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="19" r="3.5" fill="#34D399" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${
            dark ? 'text-white' : 'text-navy-900'
          }`}
        >
          Smart<span className="text-emerald-600">Campus</span>
        </span>
      </div>
    </div>
  );
}
