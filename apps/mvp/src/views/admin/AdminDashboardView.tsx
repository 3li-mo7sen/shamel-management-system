import React from "react";
import { ChefHat, Sparkles, Users } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const AdminDashboardView: React.FC = () => {
  const {
    students,
    applicants,
    buildings,
    apartments,
    invoices,
    tickets,
    mealBookings,
    menuComponents,
    attendanceSession,
    violations,
    lang,
    t,
    setActiveTab,
  } = useShamel();

  const totalSpots = apartments.reduce((s, a) => s + a.capacity, 0);
  const occupiedSpots = apartments.reduce((s, a) => s + a.occupiedStudentIds.length, 0);
  const availableSpots = totalSpots - occupiedSpots;
  const totalPaid = invoices
    .filter((i) => i.paymentStatus === "Paid")
    .reduce((s, i) => s + i.netFee, 0);
  const totalDiscounts = invoices.reduce((s, i) => s + i.savedPointsValueY, 0);

  const activeMeals = mealBookings.filter((b) => b.status === "Confirmed" || b.status === "Consumed");
  const dispensedMeals = mealBookings.filter((b) => b.status === "Consumed").length;
  const cancelledMeals = mealBookings.filter(
    (b) => b.status === "Cancelled_Excused" || b.status === "Cancelled_Violation"
  ).length;

  const present = attendanceSession.records.filter(
    (r) => r.status === "Present_QR" || r.status === "Present_Manual"
  ).length;
  const absent = attendanceSession.records.filter((r) => r.status === "Absent_Unauthorized").length;
  const excused = attendanceSession.records.filter((r) => r.status === "Excused_Leave").length;

  const kitchenSummary = menuComponents.map((cmp) => ({
    cmp,
    count: activeMeals.reduce((sum, bk) => sum + (bk.items.find((i) => i.componentId === cmp.id)?.quantity ?? 0), 0),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? "لوحة الإدارة العامة للمدن الجامعية" : "Admin Executive Dashboard"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === "ar"
              ? "مؤشرات السكن (مبنى ← شقة)، تجهيز المطبخ، الحضور الليلي، والتحصيل المالي عبر فوري (FR-17, FR-26, FR-33)"
              : "Unified oversight across 2-level housing, kitchen production, nightly attendance & Fawry revenue (FR-17, FR-26, FR-33)"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("admin-admission")}
            className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {lang === "ar" ? "تنسيق القبول (الزهراء)" : "Al-Zahraa Admission"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("admin-management")}
            className="px-4 py-2 rounded-xl bg-white border border-[#e5e9f2] text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            {lang === "ar" ? "إدارة النظام" : "Manage System"}
          </button>
        </div>
      </div>

      {/* Housing & Financial KPIs (Matching Mariam's page-6.png Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: { en: "Residents & Applicants", ar: "الطلاب والمتقدمون" }, value: students.length + applicants.length },
          { label: { en: "Buildings", ar: "المباني" }, value: buildings.length },
          { label: { en: "Apartments", ar: "الشقق" }, value: apartments.length },
          { label: { en: "Available Spots", ar: "الأماكن الشاغرة" }, value: availableSpots },
          { label: { en: "Occupied Spots", ar: "الأماكن المشغولة" }, value: occupiedSpots },
          { label: { en: "Open Tickets", ar: "بلاغات الصيانة" }, value: tickets.filter((x) => x.status !== "Resolved").length },
        ].map((k, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#e5e9f2] p-4">
            <div className="text-[11px] font-medium text-slate-500">{t(k.label)}</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Financial & Cafeteria Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "إجمالي التحصيل عبر فوري" : "Collected via Fawry (EGP)"}</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{totalPaid.toLocaleString()} EGP</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {lang === "ar"
              ? `خصومات النقاط الموفرة (Y): ${totalDiscounts.toLocaleString()} ج.م`
              : `Saved Points Discounts (Y): ${totalDiscounts.toLocaleString()} EGP`}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "باقات الوجبات اليومية" : "Daily Meal Packages"}</div>
          <div className="text-2xl font-extrabold text-[#1a234e] mt-1">{activeMeals.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {lang === "ar"
              ? `مصروفة: ${dispensedMeals} · ملغاة بالمطابقة: ${cancelledMeals}`
              : `Dispensed: ${dispensedMeals} · Reconciled Cancelled: ${cancelledMeals}`}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "الحضور الليلي (مبنى الكرنك)" : "Tonight's Attendance"}</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {present} / {attendanceSession.records.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {lang === "ar" ? `بعذر: ${excused} · غياب بدون إذن: ${absent}` : `Excused: ${excused} · Unauthorized: ${absent}`}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "مخالفات الغياب الليلي" : "Absence Violations Logged"}</div>
          <div className="text-2xl font-extrabold text-red-600 mt-1">{violations.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {lang === "ar" ? "مسجلة تلقائياً في سجل السلوك" : "Auto-recorded by Reconciliation Engine"}
          </div>
        </div>
      </div>

      {/* Live Kitchen Prep Report for Admin (FR-17 / FR-30) */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <ChefHat className="w-4 h-4 text-[#1a234e]" />
          {lang === "ar" ? "إحصائيات تجهيز المطبخ المعتمدة لليوم التالي (FR-17)" : "Approved Next-Day Kitchen Production Summary (FR-17)"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {kitchenSummary.map(({ cmp, count }) => (
            <div key={cmp.id} className="p-4 rounded-xl bg-[#f8faff] border border-[#e5e9f2] flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-slate-900">{t(cmp.name)}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {count * cmp.ingredientQty} {t(cmp.ingredientUnit)}
                </div>
              </div>
              <div className="text-xl font-extrabold text-[#1a234e]">{count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
