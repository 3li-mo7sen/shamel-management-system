import React, { useEffect, useId, useRef, useState } from "react";
import { Camera, CameraOff } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import type { Lang } from "../types/shamel";

interface QrCameraScannerProps {
  lang: Lang;
  onScan: (decodedText: string) => void;
  disabled?: boolean;
}

export const QrCameraScanner: React.FC<QrCameraScannerProps> = ({ lang, onScan, disabled = false }) => {
  const rawId = useId();
  const containerId = `qr-cam-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScannedRef = useRef<string>("");

  const [running, setRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch {
        // ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setRunning(false);
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setErrorMsg("");
    lastScannedRef.current = "";
    try {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      setRunning(true);
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (decodedText && decodedText !== lastScannedRef.current) {
            lastScannedRef.current = decodedText;
            onScan(decodedText);
            setTimeout(() => {
              lastScannedRef.current = "";
            }, 2500);
          }
        },
        () => {
          // ignore per-frame decode misses
        }
      );
    } catch {
      setRunning(false);
      setErrorMsg(
        lang === "ar"
          ? "تعذر تشغيل الكاميرا. امنح الإذن أو أدخل الكود يدوياً."
          : "Camera unavailable. Allow permission or enter code manually."
      );
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => (running ? void stopCamera() : void startCamera())}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            running
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-[#f4f6fb] hover:bg-indigo-50 text-[#1a234e] border border-[#e5e9f2]"
          }`}
        >
          {running ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
          {running
            ? lang === "ar"
              ? "إيقاف الكاميرا"
              : "Stop Camera"
            : lang === "ar"
            ? "فتح كاميرا المسح"
            : "Open QR Camera"}
        </button>
        {errorMsg && <span className="text-xs text-red-600">{errorMsg}</span>}
      </div>

      <div
        id={containerId}
        className={`rounded-2xl overflow-hidden border border-[#e5e9f2] bg-slate-950 ${
          running ? "min-h-[240px]" : "hidden"
        }`}
      />
    </div>
  );
};
