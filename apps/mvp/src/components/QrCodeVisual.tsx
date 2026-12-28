import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeVisualProps {
  token: string;
  size?: number;
  burned?: boolean;
  cancelled?: boolean;
  burnedLabel?: string;
}

/**
 * Real ISO/IEC 18004 scannable QR code generator.
 * Produces a genuine QR code readable by smartphone cameras and Html5Qrcode scanners.
 */
export const QrCodeVisual: React.FC<QrCodeVisualProps> = ({
  token,
  size = 192,
  burned = false,
  cancelled = false,
  burnedLabel,
}) => {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(token, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#1a234e",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [token, size]);

  const invalid = burned || cancelled;

  return (
    <div
      className="relative inline-flex items-center justify-center p-3 bg-white rounded-2xl border border-[#e5e9f2] shadow-xs"
      style={{ width: size + 24, height: size + 24 }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={token}
          width={size}
          height={size}
          className={`rounded-lg ${invalid ? "opacity-20 grayscale" : ""}`}
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="rounded-lg bg-slate-100 animate-pulse"
        />
      )}

      {invalid && (
        <div className="absolute inset-0 flex items-center justify-center p-3">
          <span
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm border ${
              burned
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {burnedLabel || (burned ? "USED" : "CANCELLED")}
          </span>
        </div>
      )}
    </div>
  );
};
