import React, { useMemo, useState } from "react";
import { CheckCircle2, Minus, Plus, ShieldAlert, Sparkles, UtensilsCrossed } from "lucide-react";
import { QrCodeVisual } from "../../components/QrCodeVisual";
import { useShamel } from "../../store/ShamelContext";

export const StudentMealsView: React.FC = () => {
  const { currentUser, students, menuComponents, mealBookings, ledger, lang, t, bookDailyMeal } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];

  const existingBooking = mealBookings.find(
    (b) => b.studentId === student.id && b.bookingDate === "2026-12-29"
  );

  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    if (existingBooking) {
      existingBooking.items.forEach((it) => {
        map[it.componentId] = it.quantity;
      });
    } else {
      map["cmp-fava"] = 1;
      map["cmp-chicken"] = 1;
      map["cmp-yogurt"] = 1;
    }
    return map;
  });

  const adjust = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(3, (prev[id] ?? 0) + delta)),
    }));
  };

  const selectedItems = useMemo(
    () =>
      menuComponents
        .filter((c) => (quantities[c.id] ?? 0) > 0)
        .map((c) => ({
          component: c,
          quantity: quantities[c.id] ?? 0,
          subtotal: (quantities[c.id] ?? 0) * c.pointPrice,
        })),
    [menuComponents, quantities]
  );

  const totalPoints = selectedItems.reduce((sum, item) => sum + item.subtotal, 0);
  const previousCost = existingBooking?.status === "Confirmed" ? existingBooking.totalPointsCost : 0;
  const projectedBalance = student.pointsBalance - (totalPoints - previousCost);

  const handleConfirm = () => {
    bookDailyMeal(
      student.id,
      selectedItems.map((x) => ({
        componentId: x.component.id,
        quantity: x.quantity,
        unitPointPrice: x.component.pointPrice,
      }))
    );
  };

  const myLedger = ledger.filter((l) => l.studentId === student.id).slice(0, 6);
  const categoryLabels = {
    morning: { en: "Morning Components", ar: "مكونات الصباح" },
    main: { en: "Main Hot Meal", ar: "الوجبة الرئيسية الساخنة" },
    evening: { en: "Evening Components", ar: "مكونات المساء" },
    drink: { en: "Beverages", ar: "المشروبات" },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? "محفظة النقاط وحجز الوجبة اليومية الموحدة" : "Points Wallet & Single Daily Meal Booking"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === "ar"
              ? "اختر جميع مكونات يوم الغد (2026-12-29) في حجز واحد واحصل على رمز QR شخصي يُصرف مرة واحدة (FR-15..FR-16)"
              : "Compose all tomorrow's (2026-12-29) food components into ONE daily booking and receive one encrypted Single-Pickup QR (FR-15..FR-16)"}
          </p>
        </div>
        <div className="bg-white border border-[#e5e9f2] rounded-2xl px-4 py-2 text-xs font-bold text-[#1a234e]">
          {lang === "ar" ? "الرصيد المتاح:" : "Wallet Balance:"} {student.pointsBalance.toLocaleString()}{" "}
          {lang === "ar" ? "نقطة" : "pts"}
        </div>
      </div>

      {/* Main Split: Left Menu Builder, Right Active Single Daily QR */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Menu Component Builder */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-[#1a234e]" />
              {lang === "ar" ? "قائمة مكونات يوم الغد (29 ديسمبر 2026)" : "Tomorrow's Menu Components (29 Dec 2026)"}
            </h2>
            <span className="text-xs text-slate-500">
              {lang === "ar" ? "يُغلق الحجز الساعة 9:00 مساءً" : "Booking closes 9:00 PM tonight"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {menuComponents.map((comp) => {
              const qty = quantities[comp.id] ?? 0;
              return (
                <div
                  key={comp.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    qty > 0 ? "border-2 border-[#1a234e] bg-[#f8faff]" : "border-[#e5e9f2] bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {t(categoryLabels[comp.category])}
                      </span>
                      <span className="text-sm font-extrabold text-[#1a234e]">
                        {comp.pointPrice} {lang === "ar" ? "نقطة" : "pts"}
                      </span>
                    </div>
                    <div className="mt-2 font-bold text-sm text-slate-900">{t(comp.name)}</div>
                    <div className="text-xs text-slate-500 mt-1">{t(comp.portionDesc)}</div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {qty > 0
                        ? `${qty * comp.pointPrice} ${lang === "ar" ? "نقطة" : "pts"}`
                        : lang === "ar"
                        ? "غير محدد"
                        : "Not selected"}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjust(comp.id, -1)}
                        disabled={qty === 0 || existingBooking?.status === "Consumed"}
                        className="w-7 h-7 rounded-lg border border-[#e5e9f2] bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => adjust(comp.id, 1)}
                        disabled={qty >= 3 || existingBooking?.status === "Consumed"}
                        className="w-7 h-7 rounded-lg bg-[#1a234e] hover:bg-[#151e49] disabled:opacity-40 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Booking Summary Strip */}
          <div className="p-4 rounded-2xl bg-[#f4f6fb] border border-[#e5e9f2] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs text-slate-500">
                {lang === "ar" ? "إجمالي الباقة اليومية الموحدة" : "Single Daily Package Total"}
              </div>
              <div className="text-lg font-extrabold text-slate-900">
                {totalPoints} {lang === "ar" ? "نقطة" : "pts"}{" "}
                <span className="text-xs font-medium text-slate-500">
                  ({lang === "ar" ? `الرصيد بعد الحجز: ${projectedBalance} نقطة` : `Balance after: ${projectedBalance} pts`})
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={totalPoints === 0 || existingBooking?.status === "Consumed"}
              className="px-5 py-3 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] disabled:bg-slate-300 text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {existingBooking?.status === "Confirmed"
                ? lang === "ar"
                  ? "تحديث الحجز وتوليد QR جديد"
                  : "Update Booking & Refresh QR"
                : lang === "ar"
                ? "تأكيد الباقة وتوليد رمز QR الموحد"
                : "Confirm Package & Generate Single QR"}
            </button>
          </div>
        </div>

        {/* Single Daily Meal QR Card (Personal, Non-Transferable, Burn-on-Scan) */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {lang === "ar" ? "تذكرة QR اليومية الموحدة" : "Single Daily Meal QR"}
              </h2>
              {existingBooking && (
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    existingBooking.status === "Confirmed"
                      ? "bg-indigo-50 text-[#1a234e]"
                      : existingBooking.status === "Consumed"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {existingBooking.status.replace("_", " ")}
                </span>
              )}
            </div>

            {existingBooking ? (
              <div className="mt-4 flex flex-col items-center text-center">
                <QrCodeVisual
                  token={existingBooking.qrToken}
                  size={176}
                  burned={existingBooking.status === "Consumed"}
                  cancelled={
                    existingBooking.status === "Cancelled_Excused" ||
                    existingBooking.status === "Cancelled_Violation"
                  }
                  burnedLabel={
                    existingBooking.status === "Consumed"
                      ? lang === "ar"
                        ? "تم الصرف · محروق"
                        : "BURNED · SERVED"
                      : lang === "ar"
                      ? "ملغى تلقائياً"
                      : "CANCELLED"
                  }
                />
                <div className="mt-3 font-mono text-xs font-bold text-[#1a234e] bg-[#f4f6fb] px-3 py-1 rounded-lg border border-[#e5e9f2]">
                  {existingBooking.qrToken}
                </div>
                <div className="mt-1.5 text-xs text-slate-500">
                  {lang === "ar" ? "الرمز الاحتياطي للمطعم:" : "Cafeteria Backup Code:"}{" "}
                  <span className="font-mono font-bold text-slate-800">{existingBooking.backupCode}</span>
                </div>

                {/* Booked Components List */}
                <div className="mt-4 w-full text-start bg-[#f8faff] rounded-xl border border-[#e5e9f2] p-3.5 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {lang === "ar" ? "المكونات المشمولة في الاستلام الواحد" : "Included in Single Pickup"}
                  </div>
                  {existingBooking.items.map((it) => {
                    const cmp = menuComponents.find((c) => c.id === it.componentId);
                    return (
                      <div key={it.componentId} className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-medium">
                          {it.quantity}× {cmp ? t(cmp.name) : it.componentId}
                        </span>
                        <span className="font-bold text-slate-900">{it.quantity * it.unitPointPrice} pts</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-8 text-center text-sm text-slate-500">
                {lang === "ar"
                  ? "قم باختيار مكونات الغد وتأكيد الباقة لإصدار رمز QR."
                  : "Select tomorrow's components and confirm to generate your daily QR."}
              </div>
            )}
          </div>

          {/* Anti-Fraud Security Rules (Strictly NO Share With Friend!) */}
          <div className="mt-5 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              {lang === "ar" ? "قواعد الصرف والأمان (FR-16 / FR-18)" : "Redemption & Anti-Fraud Rules (FR-16 / FR-18)"}
            </div>
            <ul className="space-y-1 list-disc list-inside text-amber-900/90">
              <li>
                {lang === "ar"
                  ? "استلام واحد شامل لجميع المكونات ويُحرق الرمز فوراً بعد المسح."
                  : "Single pickup for all daily components; QR burns immediately on scan."}
              </li>
              <li>
                {lang === "ar"
                  ? "شخصي وغير قابل للمشاركة أو التحويل — يطابق موظف المطعم صورتك الشخصية."
                  : "Personal & non-transferable — staff verify your official photo at pickup."}
              </li>
              <li>
                {lang === "ar"
                  ? "النقاط غير المستخدمة تُحوَّل تلقائياً لخصم من فاتورة الشهر القادم (FR-19)."
                  : "Unspent points automatically discount next month's invoice (FR-19)."}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Immutable Wallet Ledger Entries */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {lang === "ar" ? "أحدث حركات سجل المحفظة غير القابل للتعديل" : "Recent Immutable Wallet Ledger Entries"}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500 text-start">
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "التاريخ" : "Timestamp"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الوصف" : "Description"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المرجع" : "Ref"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "التغيير" : "Points"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الرصيد بعد" : "Balance After"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myLedger.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2.5 text-slate-500 font-mono">{entry.createdAt}</td>
                  <td className="py-2.5 font-medium text-slate-800">{t(entry.notes)}</td>
                  <td className="py-2.5 font-mono text-slate-500">{entry.referenceId}</td>
                  <td
                    className={`py-2.5 text-end font-bold ${
                      entry.pointsDelta > 0
                        ? "text-emerald-600"
                        : entry.pointsDelta < 0
                        ? "text-red-600"
                        : "text-amber-700"
                    }`}
                  >
                    {entry.pointsDelta > 0 ? `+${entry.pointsDelta}` : entry.pointsDelta}
                  </td>
                  <td className="py-2.5 text-end font-bold text-slate-900">{entry.balanceAfter.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
