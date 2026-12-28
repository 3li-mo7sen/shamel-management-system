import React, { useState } from "react";
import { ChefHat, ClipboardList } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { MealBookingStatus } from "../../types/shamel";

export const CafeteriaRecordsView: React.FC = () => {
  const { mealBookings, students, menuComponents, lang, t } = useShamel();
  const [filter, setFilter] = useState<"ALL" | MealBookingStatus>("ALL");

  const filtered =
    filter === "ALL" ? mealBookings : mealBookings.filter((b) => b.status === filter);

  // Live Kitchen Preparation Aggregation (FR-17 / FR-30 — excludes Cancelled bookings automatically!)
  const activeBookings = mealBookings.filter((b) => b.status === "Confirmed" || b.status === "Consumed");
  const kitchenTotals = menuComponents.map((cmp) => {
    const count = activeBookings.reduce((sum, bk) => {
      const found = bk.items.find((i) => i.componentId === cmp.id);
      return sum + (found?.quantity ?? 0);
    }, 0);
    return { cmp, count };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "سجل الباقات اليومية وكميات تجهيز المطبخ" : "Daily Meal Records & Live Kitchen Preparation"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "صف واحد موحد لكل طالب (استلام واحد) + إجماليات تجهيز المطبخ المتزامنة لحظياً مع المطابقة الليلية (FR-17, FR-30)"
            : "One unified daily pickup row per student + live kitchen preparation totals automatically synced with Auto-Reconciliation (FR-17, FR-30)"}
        </p>
      </div>

      {/* Live Kitchen Prep Aggregation Card (FR-17 / FR-30) */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "تقرير تجهيز المطبخ ليوم 29 ديسمبر 2026 (مباشر)" : "Live Kitchen Preparation Report — 29 Dec 2026"}
          </h2>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            {lang === "ar"
              ? "يستبعد الحجوزات الملغاة تلقائياً لمنع هدر الطعام"
              : "Auto-excludes cancelled bookings to eliminate food waste"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المكون الغذائي" : "Food Component"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "وصف الحصة" : "Portion Spec"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "العدد المطلوب" : "Required Count"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "إجمالي الخامات" : "Total Raw Quantity"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kitchenTotals.map(({ cmp, count }) => (
                <tr key={cmp.id}>
                  <td className="py-3 font-bold text-slate-900">{t(cmp.name)}</td>
                  <td className="py-3 text-slate-600">{t(cmp.portionDesc)}</td>
                  <td className="py-3 text-end font-extrabold text-[#1a234e]">{count}</td>
                  <td className="py-3 text-end font-mono font-semibold text-slate-800">
                    {count * cmp.ingredientQty} {t(cmp.ingredientUnit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unified Single-Pickup Meal Bookings Table */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "سجل تذاكر الوجبة اليومية الموحدة" : "Unified Daily Meal Bookings"}
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["ALL", { en: "All", ar: "الكل" }],
                ["Confirmed", { en: "Confirmed", ar: "مؤكدة" }],
                ["Consumed", { en: "Consumed", ar: "مصروفة" }],
                ["Cancelled_Excused", { en: "Cancelled (Leave)", ar: "ملغاة (إجازة)" }],
                ["Cancelled_Violation", { en: "Cancelled (Absence)", ar: "ملغاة (مخالفة)" }],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                  filter === key ? "bg-[#111827] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الطالب" : "Student"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المكونات (استلام واحد)" : "Daily Package Components"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "النقاط" : "Points"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "وقت الصرف" : "Scanned At"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الحالة" : "Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((bk) => {
                const stu = students.find((s) => s.id === bk.studentId);
                return (
                  <tr key={bk.id}>
                    <td className="py-3">
                      <div className="font-bold text-slate-900">{stu ? t(stu.fullName) : bk.studentId}</div>
                      <div className="font-mono text-[10px] text-slate-500">{bk.qrToken}</div>
                    </td>
                    <td className="py-3 text-slate-700">
                      {bk.items
                        .map((i) => {
                          const c = menuComponents.find((x) => x.id === i.componentId);
                          return `${i.quantity}× ${c ? t(c.name) : i.componentId}`;
                        })
                        .join(" · ")}
                    </td>
                    <td className="py-3 text-end font-bold text-slate-900">{bk.totalPointsCost}</td>
                    <td className="py-3 font-mono text-slate-500">{bk.scannedAt ?? "—"}</td>
                    <td className="py-3 text-end">
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                          bk.status === "Confirmed"
                            ? "bg-indigo-50 text-[#1a234e]"
                            : bk.status === "Consumed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {bk.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
