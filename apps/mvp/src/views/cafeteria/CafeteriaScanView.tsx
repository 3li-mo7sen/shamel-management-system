import React, { useState } from "react";
import { CheckCircle2, QrCode, ShieldAlert } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { DailyMealBooking, StudentProfile } from "../../types/shamel";

export const CafeteriaScanView: React.FC = () => {
  const { mealBookings, students, menuComponents, lang, t, serveMealByCode } = useShamel();

  const confirmed = mealBookings.filter((b) => b.status === "Confirmed");
  const consumed = mealBookings.filter((b) => b.status === "Consumed");
  const cancelled = mealBookings.filter(
    (b) => b.status === "Cancelled_Excused" || b.status === "Cancelled_Violation"
  );

  const [codeInput, setCodeInput] = useState(confirmed[0]?.qrToken ?? "");
  const [result, setResult] = useState<{
    ok: boolean;
    booking?: DailyMealBooking;
    student?: StudentProfile;
    reason?: { en: string; ar: string };
  } | null>(null);

  const handleScan = (code?: string) => {
    const val = code ?? codeInput;
    if (!val.trim()) return;
    setResult(serveMealByCode(val));
  };

  return (
    <div className="space-y-5">
      {/* 3 Compact Counters */}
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

      {/* POS Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Left: Input + Queue */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <QrCode className="w-4 h-4 text-slate-400 absolute top-3 left-3.5" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="QR / Backup code"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm font-mono"
              />
            </div>
            <button
              type="button"
              onClick={() => handleScan()}
              className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "صرف" : "Serve"}
            </button>
          </div>

          <div className="space-y-2">
            {mealBookings.map((bk) => {
              const stu = students.find((s) => s.id === bk.studentId);
              return (
                <button
                  key={bk.id}
                  type="button"
                  onClick={() => {
                    setCodeInput(bk.qrToken);
                    handleScan(bk.qrToken);
                  }}
                  className="w-full text-start p-3.5 rounded-xl border border-[#e5e9f2] hover:border-[#1a234e] bg-[#f8faff] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {stu && (
                      <span
                        className="w-9 h-9 rounded-lg text-xs font-bold text-white flex items-center justify-center shrink-0"
                        style={{ backgroundColor: stu.avatarBg }}
                      >
                        {stu.avatarInitials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {stu ? t(stu.fullName) : bk.studentId}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 truncate">{bk.backupCode}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                      bk.status === "Confirmed"
                        ? "bg-indigo-100 text-[#1a234e]"
                        : bk.status === "Consumed"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {bk.status === "Confirmed"
                      ? lang === "ar"
                        ? "جاهز"
                        : "Ready"
                      : bk.status === "Consumed"
                      ? lang === "ar"
                        ? "مصروف"
                        : "Served"
                      : lang === "ar"
                      ? "ملغى"
                      : "Cancelled"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Scanned Pass Result */}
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
                  <span
                    className="w-12 h-12 rounded-xl text-sm font-extrabold text-white flex items-center justify-center"
                    style={{ backgroundColor: result.student.avatarBg }}
                  >
                    {result.student.avatarInitials}
                  </span>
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
                      <div key={it.componentId} className="flex justify-between font-semibold text-slate-800">
                        <span>
                          {it.quantity}× {cmp ? t(cmp.name) : it.componentId}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400">
              {lang === "ar" ? "اضغط على أي طالب أو امسح الكود" : "Tap any student or scan a QR"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
