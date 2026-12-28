import React, { useState } from "react";
import { CheckCircle2, Flame, QrCode, ShieldAlert, UtensilsCrossed } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { DailyMealBooking, StudentProfile } from "../../types/shamel";

export const CafeteriaScanView: React.FC = () => {
  const { mealBookings, students, menuComponents, lang, t, serveMealByCode } = useShamel();

  const confirmed = mealBookings.filter((b) => b.status === "Confirmed");
  const consumed = mealBookings.filter((b) => b.status === "Consumed");
  const cancelled = mealBookings.filter(
    (b) => b.status === "Cancelled_Excused" || b.status === "Cancelled_Violation"
  );

  const [codeInput, setCodeInput] = useState(confirmed[0]?.qrToken ?? "SHML-MEAL-29DEC-8842-A1F9");
  const [lastResult, setLastResult] = useState<{
    ok: boolean;
    booking?: DailyMealBooking;
    student?: StudentProfile;
    reason?: { en: string; ar: string };
  } | null>(null);

  const handleServe = (overrideCode?: string) => {
    const code = overrideCode ?? codeInput;
    if (!code.trim()) return;
    const res = serveMealByCode(code);
    setLastResult(res);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "صرف الوجبات ومسح رمز QR اليومي الموحد" : "Meal Scanning & Single Daily Pickup"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "امسح رمز QR الشخصي للطالب، طابق صورته الرسمية، اصرف جميع المكونات المحجوزة دفعة واحدة، ويُحرق الرمز فوراً (FR-18)"
            : "Scan the student's encrypted daily meal QR, verify their official photo, dispense all booked components in ONE pickup, and burn the QR immediately (FR-18)"}
        </p>
      </div>

      {/* 4 Signature Mariam Cafeteria KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "إجمالي الباقات المطلوبة" : "Active Daily Packages"}</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">{confirmed.length + consumed.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "تم الصرف (محروق)" : "Dispensed (Burned)"}</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1.5">{consumed.length}</div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1a234e] rounded-full"
              style={{
                width: `${
                  confirmed.length + consumed.length > 0
                    ? Math.round((consumed.length / (confirmed.length + consumed.length)) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "متبقي للصرف" : "Remaining to Serve"}</div>
          <div className="text-2xl font-extrabold text-[#1a234e] mt-1.5">{confirmed.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "ملغاة بالمطابقة الليلية" : "Cancelled (Reconciled)"}</div>
          <div className="text-2xl font-extrabold text-red-600 mt-1.5">{cancelled.length}</div>
        </div>
      </div>

      {/* Scanner + Scanned Meal Package Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "ماسح تذكرة الوجبة اليومية (QR أو الرمز الاحتياطي)" : "Daily Meal QR / Backup Code Scanner"}
          </h2>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="SHML-MEAL-29DEC-8842-A1F9"
              className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => handleServe()}
              className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Flame className="w-4 h-4" />
              {lang === "ar" ? "تحقق وصرف وحرق QR" : "Verify, Serve & Burn QR"}
            </button>
          </div>

          {/* Interactive Click-to-Scan Queue */}
          <div className="pt-2">
            <div className="text-xs font-semibold text-slate-500 mb-2">
              {lang === "ar"
                ? "محاكاة مسح تذاكر الطلاب (جرّب مسح تذكرة مرتين لاختبار الحماية من إعادة الاستخدام!):"
                : "Click any student's ticket to simulate scanning (scan twice to test anti-fraud double-spend rejection!):"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {mealBookings.map((bk) => {
                const stu = students.find((s) => s.id === bk.studentId);
                return (
                  <button
                    key={bk.id}
                    type="button"
                    onClick={() => {
                      setCodeInput(bk.qrToken);
                      handleServe(bk.qrToken);
                    }}
                    className="text-start p-3 rounded-xl border border-[#e5e9f2] hover:border-[#1a234e] bg-[#f8faff] transition-all flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">
                        {stu ? t(stu.fullName) : bk.studentId}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 truncate">{bk.qrToken}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        bk.status === "Confirmed"
                          ? "bg-indigo-100 text-[#1a234e]"
                          : bk.status === "Consumed"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {bk.status.replace("_", " ")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Verification & Components Card */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "تفاصيل الصرف والتحقق البصري" : "Dispense Package & Identity Check"}
          </h2>

          {lastResult ? (
            <div
              className={`p-4 rounded-xl border space-y-3 ${
                lastResult.ok ? "bg-emerald-50/70 border-emerald-200" : "bg-red-50/70 border-red-200"
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {lastResult.ok ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span className="text-emerald-900">
                      {lang === "ar" ? "تم الصرف وحرق QR فوراً" : "Served & QR Burned Immediately"}
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-5 h-5 text-red-700 shrink-0" />
                    <span className="text-red-900">
                      {lastResult.reason ? t(lastResult.reason) : "Rejected"}
                    </span>
                  </>
                )}
              </div>

              {lastResult.student && (
                <div className="flex items-center gap-3 pt-2 border-t border-black/10">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-extrabold text-white shrink-0"
                    style={{ backgroundColor: lastResult.student.avatarBg }}
                  >
                    {lastResult.student.avatarInitials}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900">{t(lastResult.student.fullName)}</div>
                    <div className="text-xs text-slate-600">{lastResult.student.universityId}</div>
                  </div>
                </div>
              )}

              {lastResult.booking && (
                <div className="space-y-1.5 pt-2 border-t border-black/10 text-xs">
                  <div className="font-bold text-slate-700">
                    {lang === "ar" ? "المكونات المطلوب تسليمها في الاستلام الواحد:" : "Components to Dispense (Single Pickup):"}
                  </div>
                  {lastResult.booking.items.map((it) => {
                    const cmp = menuComponents.find((c) => c.id === it.componentId);
                    return (
                      <div key={it.componentId} className="flex items-center justify-between text-slate-800">
                        <span>
                          {it.quantity}× {cmp ? t(cmp.name) : it.componentId}
                        </span>
                        <span className="font-bold">{it.quantity * it.unitPointPrice} pts</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-[#f8faff] border border-dashed border-slate-300 text-center text-xs text-slate-500">
              {lang === "ar"
                ? "امسح رمز وجبة يومية لعرض صورة الطالب والمكونات المحددة للصرف الفوري."
                : "Scan a student's daily meal QR to verify their photo and view exact components to dispense."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
