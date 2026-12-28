import React, { useState } from "react";
import { ChefHat, ClipboardList } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const CafeteriaRecordsView: React.FC = () => {
  const { mealBookings, students, menuComponents, lang, t } = useShamel();
  const [tab, setTab] = useState<"kitchen" | "orders">("kitchen");

  const activeBookings = mealBookings.filter((b) => b.status === "Confirmed" || b.status === "Consumed");
  const kitchenTotals = menuComponents.map((cmp) => ({
    cmp,
    count: activeBookings.reduce((sum, bk) => sum + (bk.items.find((i) => i.componentId === cmp.id)?.quantity ?? 0), 0),
  }));

  return (
    <div className="space-y-5">
      <div className="inline-flex bg-white border border-[#e5e9f2] rounded-xl p-1">
        <button
          type="button"
          onClick={() => setTab("kitchen")}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            tab === "kitchen" ? "bg-[#1a234e] text-white" : "text-slate-600"
          }`}
        >
          <ChefHat className="w-3.5 h-3.5" />
          {lang === "ar" ? "كميات المطبخ" : "Kitchen Prep"}
        </button>
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            tab === "orders" ? "bg-[#1a234e] text-white" : "text-slate-600"
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          {lang === "ar" ? "سجل الطلبات" : "Orders"}
        </button>
      </div>

      {tab === "kitchen" ? (
        kitchenTotals.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-xs text-slate-400">
            {lang === "ar" ? "لا توجد أصناف مضافة في قائمة الطعام" : "No menu items configured yet"}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {kitchenTotals.map(({ cmp, count }) => (
              <div key={cmp.id} className="bg-white rounded-2xl border border-[#e5e9f2] p-5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-900">{t(cmp.name)}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {count * cmp.ingredientQty} {t(cmp.ingredientUnit)}
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-[#1a234e]">{count}</div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {mealBookings.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا توجد طلبات وجبات بعد" : "No meal bookings yet"}
            </div>
          ) : (
            mealBookings.map((bk) => {
              const stu = students.find((s) => s.id === bk.studentId);
              return (
                <div key={bk.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{stu ? t(stu.fullName) : bk.studentId}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {bk.bookingDate} ·{" "}
                      {bk.items
                        .map((i) => {
                          const c = menuComponents.find((x) => x.id === i.componentId);
                          return `${i.quantity}× ${c ? t(c.name) : i.componentId}`;
                        })
                        .join(" · ")}
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      bk.status === "Confirmed"
                        ? "bg-indigo-50 text-[#1a234e]"
                        : bk.status === "Consumed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {bk.status === "Confirmed"
                      ? lang === "ar"
                        ? "محجوز"
                        : "Confirmed"
                      : bk.status === "Consumed"
                      ? lang === "ar"
                        ? "تم الصرف"
                        : "Served"
                      : lang === "ar"
                      ? "ملغى"
                      : "Cancelled"}
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
