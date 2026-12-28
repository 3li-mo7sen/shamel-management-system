import React from "react";

export const LuxorLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
        {/* Stylized Luxor University Pharaonic Crest */}
        <svg viewBox="0 0 40 40" className="w-7 h-7 text-white" fill="none">
          <path
            d="M20 5C14.5 5 11 9 11 14.5V22.5C11 26.5 14.5 29 20 31.5C25.5 29 29 26.5 29 22.5V14.5C29 9 25.5 5 20 5Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M13 14.5H27M14 18.5H26M15.5 22.5H24.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="20" cy="10.2" r="2.1" fill="currentColor" />
          <path d="M10 34.5H30" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-white font-bold text-lg tracking-tight">shamel</div>
          <div className="text-[10px] text-slate-300 tracking-wide uppercase">Luxor University</div>
        </div>
      )}
    </div>
  );
};
