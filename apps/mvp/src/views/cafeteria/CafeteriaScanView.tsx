import React, { useState } from "react";
import { CheckCircle2, QrCode, ShieldAlert } from "lucide-react";
import { QrCameraScanner } from "../../components/QrCameraScanner";
import { useShamel } from "../../store/ShamelContext";
import type { DailyMealBooking, StudentProfile } from "../../types/shamel";

export const CafeteriaScanView: React.FC = () => {
  const { mealBookings, menuComponents, lang, t, serveMealByCode } = useShamel();

  const confirmed = mealBookings.filter((b) => b.status === "Confirmed");
  const consumed = mealBookings.filter((b) => b.status === "Consumed");
  const cancelled = mealBookings.filter(
    (b) => b.status === "Cancelled_Excused" || b.status === "Cancelled_Violation"
  );

  const [codeInput, setCodeInput] = useState("");
  const [result, setResult] = useState<{
    ok: boolean;
    booking?: DailyMealBooking;
    student?: StudentProfile;
    reason?: { en: string; ar: string };
  } | null>(null);

  const handleScan = (code?: string) => {
    const val = code ?? codeInput;
    if (!val.trim()) return;
    const res = serveMealByCode(val);
    setResult(res);
    if (res.ok) setCodeInput("");
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-4">
          <div className="text-xs text-slate-500">{lang === "ar" ? "متبقي" : "Remaining"}</div>
          <div className="text-2xl font-extrabold text-[#1a234e] mt-1">{confirmed.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-4">
          <div className="text-xs text-slate-500">{lang === "ar" ? "تم الصرف" : "Served"}</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{consumed.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-4">
          <div className="text-xs text-slate-500">{lang === "ar" ? "ملغى" : "Cancelled"}</div>
          <div className="text-2xl font-extrabold text-red-600 mt-1">{cancelled.length}</div>
        </div>
      </div>

      {/* Real POS Camera Scanner + Backup Code Input (Zero Fake Student Shortcut Buttons) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
          <QrCameraScanner lang={lang} onScan={(code) => handleScan(code)} />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleScan();
            }}
            className="flex gap-2"
          >
            <div className="flex-1 relative">
              <QrCode className="w-4 h-4 text-slate-400 absolute top-3 left-3.5" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder={lang === "ar" ? "أدخل رمز QR أو الكود الاحتياطي (6 أرقام)" : "Enter QR code or 6-digit backup code"}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "صرف" : "Serve"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5 flex flex-col justify-center">
          {result ? (
            <div
              className={`p-5 rounded-2xl border space-y-4 ${
                result.ok ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-base">
                {result.ok ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                    <span className="text-emerald-950">{lang === "ar" ? "تم الصرف بنجاح" : "Meal Served"}</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-6 h-6 text-red-700" />
                    <span className="text-red-950">{result.reason ? t(result.reason) : "Rejected"}</span>
                  </>
                )}
              </div>

              {result.student && (
                <div className="flex items-center gap-3 pt-3 border-t border-black/10">
                  {result.student.photoDataUrl ? (
                    <img
                      src={result.student.photoDataUrl}
                      alt={result.student.fullName.en}
                      className="w-14 h-14 rounded-xl object-cover"
                    />
                  ) : (
                    <span
                      className="w-12 h-12 rounded-xl text-sm font-extrabold text-white flex items-center justify-center"
                      style={{ backgroundColor: result.student.avatarBg }}
                    >
                      {result.student.avatarInitials}
                    </span>
                  )}
                  <div>
                    <div className="font-bold text-slate-900">{t(result.student.fullName)}</div>
                    <div className="text-xs text-slate-600 font-mono">{result.student.universityId}</div>
                  </div>
                </div>
              )}

              {result.booking && (
                <div className="space-y-1.5 pt-3 border-t border-black/10 text-xs">
                  {result.booking.items.map((it) => {
                    const cmp = menuComponents.find((c) => c.id === it.componentId);
                    return (
                      <div key={it.componentId} className="font-semibold text-slate-800">
                        {it.quantity}× {cmp ? t(cmp.name) : it.componentId}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400">
              {lang === "ar" ? "امسح تذكرة الطالب بالكاميرا أو أدخل الكود" : "Scan student QR with camera or enter code"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
