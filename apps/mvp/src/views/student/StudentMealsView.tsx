import React, { useMemo, useState } from "react";
import { Minus, Plus, QrCode, ShoppingBag } from "lucide-react";
import { QrCodeVisual } from "../../components/QrCodeVisual";
import { getTomorrowDate, useShamel } from "../../store/ShamelContext";

export const StudentMealsView: React.FC = () => {
  const { currentUser, students, menuComponents, mealBookings, lang, t, bookDailyMeal } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId);
  if (!student) return null;

  const tomorrow = getTomorrowDate();
  const booking = mealBookings.find((b) => b.studentId === student.id && b.bookingDate === tomorrow);

  const [tab, setTab] = useState<"pass" | "order">(booking ? "pass" : "order");
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    if (booking) {
      booking.items.forEach((it) => {
        map[it.componentId] = it.quantity;
      });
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
        .map((c) => ({ component: c, quantity: quantities[c.id] ?? 0 })),
    [menuComponents, quantities]
  );

  const totalPoints = selectedItems.reduce((sum, x) => sum + x.quantity * x.component.pointPrice, 0);

  const handleConfirm = () => {
    const res = bookDailyMeal(
      student.id,
      tomorrow,
      selectedItems.map((x) => ({
        componentId: x.component.id,
        quantity: x.quantity,
        unitPointPrice: x.component.pointPrice,
      }))
    );
    if (res.ok) setTab("pass");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-[#e5e9f2] rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab("pass")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer ${
              tab === "pass" ? "bg-[#1a234e] text-white" : "text-slate-600"
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            {lang === "ar" ? "تذكرة QR" : "Meal Pass"}
          </button>
          <button
            type="button"
            onClick={() => setTab("order")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer ${
              tab === "order" ? "bg-[#1a234e] text-white" : "text-slate-600"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {lang === "ar" ? "اختر وجبة الغد" : "Order Tomorrow"}
          </button>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-white border border-[#e5e9f2] text-xs font-bold text-[#1a234e]">
          {student.pointsBalance.toLocaleString()} {lang === "ar" ? "نقطة" : "pts"}
        </div>
      </div>

      {tab === "pass" ? (
        <div className="max-w-md mx-auto bg-white rounded-3xl border border-[#e5e9f2] p-6 text-center space-y-5 shadow-xs">
          {booking ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 font-mono">{booking.bookingDate}</span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    booking.status === "Confirmed"
                      ? "bg-indigo-50 text-[#1a234e]"
                      : booking.status === "Consumed"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {booking.status === "Confirmed"
                    ? lang === "ar"
                      ? "جاهزة للصرف"
                      : "Ready"
                    : booking.status === "Consumed"
                    ? lang === "ar"
                      ? "تم الصرف"
                      : "Served"
                    : lang === "ar"
                    ? "ملغاة"
                    : "Cancelled"}
                </span>
              </div>

              <div className="flex justify-center">
                <QrCodeVisual
                  token={booking.qrToken}
                  size={200}
                  burned={booking.status === "Consumed"}
                  cancelled={booking.status !== "Confirmed" && booking.status !== "Consumed"}
                  burnedLabel={
                    booking.status === "Consumed"
                      ? lang === "ar"
                        ? "تم الصرف"
                        : "SERVED"
                      : lang === "ar"
                      ? "ملغاة"
                      : "CANCELLED"
                  }
                />
              </div>

              <div>
                <div className="font-mono text-xs font-bold text-[#1a234e]">{booking.qrToken}</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {lang === "ar" ? "كود احتياطي:" : "Backup:"}{" "}
                  <span className="font-mono font-bold text-slate-700">{booking.backupCode}</span>
                </div>
              </div>

              <div className="text-start bg-[#f8faff] rounded-2xl p-4 space-y-2">
                {booking.items.map((it) => {
                  const cmp = menuComponents.find((c) => c.id === it.componentId);
                  return (
                    <div key={it.componentId} className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {it.quantity}× {cmp ? t(cmp.name) : it.componentId}
                      </span>
                      <span className="font-bold text-slate-500">{it.quantity * it.unitPointPrice} pts</span>
                    </div>
                  );
                })}
              </div>

              <div className="text-[11px] text-slate-400">
                {lang === "ar"
                  ? "تذكرة شخصية لاستلام واحد فقط · غير قابلة للمشاركة"
                  : "Personal pass · Single pickup · Non-transferable"}
              </div>
            </>
          ) : (
            <div className="py-10 space-y-4">
              <div className="text-sm font-semibold text-slate-500">
                {lang === "ar" ? "لا توجد تذكرة محجوزة لغداً" : "No meal booked for tomorrow"}
              </div>
              <button
                type="button"
                onClick={() => setTab("order")}
                className="px-5 py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer"
              >
                {lang === "ar" ? "احجز الآن" : "Order Meal"}
              </button>
            </div>
          )}
        </div>
      ) : menuComponents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-xs text-slate-400">
          {lang === "ar" ? "لم تقم الإدارة بإضافة قائمة طعام بعد" : "No menu items available yet"}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {menuComponents.map((cmp) => {
              const qty = quantities[cmp.id] ?? 0;
              return (
                <div
                  key={cmp.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    qty > 0 ? "border-2 border-[#1a234e] bg-[#f8faff]" : "border-[#e5e9f2] bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-sm text-slate-900">{t(cmp.name)}</div>
                      <span className="text-sm font-extrabold text-[#1a234e] shrink-0">{cmp.pointPrice} pts</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{t(cmp.portionDesc)}</div>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => adjust(cmp.id, -1)}
                      disabled={qty === 0 || booking?.status === "Consumed"}
                      className="w-8 h-8 rounded-xl border border-[#e5e9f2] bg-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => adjust(cmp.id, 1)}
                      disabled={qty >= 3 || booking?.status === "Consumed"}
                      className="w-8 h-8 rounded-xl bg-[#1a234e] text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="sticky bottom-4 bg-[#1a234e] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
            <div>
              <div className="text-xs text-indigo-200">{tomorrow}</div>
              <div className="text-xl font-extrabold">
                {totalPoints} {lang === "ar" ? "نقطة" : "pts"}
              </div>
            </div>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={totalPoints === 0 || booking?.status === "Consumed"}
              className="px-6 py-2.5 rounded-xl bg-white hover:bg-indigo-50 disabled:opacity-50 text-[#1a234e] text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "تأكيد وإصدار التذكرة" : "Confirm Meal"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
