import React from "react";

const base = import.meta.env.BASE_URL;

export const ShamelBrandBar: React.FC<{ variant?: "dark" | "light"; compact?: boolean }> = ({
  variant = "dark",
  compact = false,
}) => {
  const luxorSrc = variant === "dark" ? `${base}logos/luxor-logo-white.png` : `${base}logos/luxor-logo-navy.png`;
  const shamelSrc = variant === "dark" ? `${base}logos/shamel-logo-white.png` : `${base}logos/shamel-logo-navy.png`;

  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src={luxorSrc}
        alt="Luxor University"
        className={`${compact ? "h-10" : "h-12"} w-auto object-contain shrink-0`}
      />
      <div className={`w-px ${compact ? "h-8" : "h-10"} ${variant === "dark" ? "bg-white/20" : "bg-slate-200"}`} />
      <img
        src={shamelSrc}
        alt="Shamel Management System"
        className={`${compact ? "h-9" : "h-11"} w-auto object-contain shrink-0`}
      />
    </div>
  );
};
