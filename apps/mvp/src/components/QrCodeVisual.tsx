import React from "react";

interface QrCodeVisualProps {
  token: string;
  size?: number;
  burned?: boolean;
  cancelled?: boolean;
  burnedLabel?: string;
}

/**
 * Deterministic high-contrast SVG QR code visual generator for MVP presentation.
 * Uses a stable hash of the token to render a crisp 21x21 QR matrix with real finder patterns.
 */
export const QrCodeVisual: React.FC<QrCodeVisualProps> = ({
  token,
  size = 188,
  burned = false,
  cancelled = false,
  burnedLabel,
}) => {
  const grid = 21;
  let hash = 2166136261;
  for (let i = 0; i < token.length; i++) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inBox = (br: number, bc: number) => {
      const dr = r - br;
      const dc = c - bc;
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
      return false;
    };
    const tl = inBox(0, 0);
    if (tl !== null) return tl;
    const tr = inBox(0, grid - 7);
    if (tr !== null) return tr;
    const bl = inBox(grid - 7, 0);
    if (bl !== null) return bl;
    return null;
  };

  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const finder = isFinder(r, c);
      if (finder === true) {
        cells.push({ r, c });
      } else if (finder === null) {
        // Quiet separator around finders
        const nearFinder =
          (r === 7 && (c <= 7 || c >= grid - 8)) ||
          (c === 7 && (r <= 7 || r >= grid - 8)) ||
          (r === grid - 8 && c <= 7) ||
          (c === grid - 8 && r <= 7);
        if (nearFinder) continue;

        const seed = ((r * 31 + c * 17) ^ hash) >>> 0;
        if ((seed % 11) < 5 || (r === 6 && c % 2 === 0) || (c === 6 && r % 2 === 0)) {
          cells.push({ r, c });
        }
      }
    }
  }

  const invalid = burned || cancelled;

  return (
    <div
      className="relative inline-flex items-center justify-center p-3.5 bg-white rounded-2xl border border-[#e5e9f2] shadow-xs"
      style={{ width: size + 28, height: size + 28 }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${grid} ${grid}`}
        className={invalid ? "opacity-25 grayscale" : ""}
        aria-label={`QR Code ${token}`}
      >
        <rect width={grid} height={grid} fill="#ffffff" />
        {cells.map(({ r, c }) => (
          <rect
            key={`${r}-${c}`}
            x={c}
            y={r}
            width={1.02}
            height={1.02}
            rx={0.14}
            fill="#1a234e"
          />
        ))}
      </svg>

      {invalid && (
        <div className="absolute inset-0 flex items-center justify-center p-3">
          <span
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm border ${
              burned
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {burnedLabel || (burned ? "BURNED · SERVED" : "CANCELLED")}
          </span>
        </div>
      )}
    </div>
  );
};
