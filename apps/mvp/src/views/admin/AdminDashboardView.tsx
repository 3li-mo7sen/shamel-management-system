import React from "react";
import { useShamel } from "../../store/ShamelContext";

export const AdminDashboardView: React.FC = () => {
  const { students, buildings, apartments, invoices, mealBookings, menuComponents, attendanceSession, lang, t } =
    useShamel();

  const totalSpots = apartments.reduce((s, a) => s + a.capacity, 0);
  const occupiedSpots = apartments.reduce((s, a) => s + a.occupiedStudentIds.length, 0);
  const totalPaid = invoices.filter((i) => i.paymentStatus === "Paid").reduce((s, i) => s + i.netFee, 0);
  const activeMeals = mealBookings.filter((b) => b.status === "Confirmed" || b.status === "Consumed");
  const present = attendanceSession.records.filter(
    (r) => r.status === "Present_QR" || r.status === "Present_Manual"
  ).length;

  return (
    <div className="space-y-6">
      {/* 4 Clean Executive Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "الطلاب المقيمون" : "Residents"}</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{students.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "الإشغال" : "Occupancy"}</div>
          <div className="text-3xl font-extrabold text-[#1a234e] mt-1">
            {occupiedSpots}/{totalSpots}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "التحصيل (فوري)" : "Revenue (EGP)"}</div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">{totalPaid.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "الحضور الليلي" : "Tonight Present"}</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">
            {present}/{attendanceSession.records.length}
          </div>
        </div>
      </div>

      {/* Building Occupancy Bars + Kitchen Prep */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">{lang === "ar" ? "إشغال المباني" : "Building Occupancy"}</h3>
          {buildings.map((b) => {
            const bApts = apartments.filter((a) => a.buildingId === b.id);
            const cap = bApts.reduce((s, a) => s + a.capacity, 0);
            const occ = bApts.reduce((s, a) => s + a.occupiedStudentIds.length, 0);
            const pct = cap > 0 ? Math.round((occ / cap) * 100) : 0;
            return (
              <div key={b.id} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-800">{t(b.name)}</span>
                  <span className="font-bold text-slate-500">
                    {occ}/{cap}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#1a234e] rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">{lang === "ar" ? "تجهيز المطبخ غداً" : "Tomorrow's Kitchen"}</h3>
          <div className="grid grid-cols-2 gap-3">
            {menuComponents.map((cmp) => {
              const count = activeMeals.reduce(
                (sum, bk) => sum + (bk.items.find((i) => i.componentId === cmp.id)?.quantity ?? 0),
                0
              );
              return (
                <div key={cmp.id} className="p-3.5 rounded-xl bg-[#f8faff] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 truncate">{t(cmp.name)}</span>
                  <span className="text-lg font-extrabold text-[#1a234e]">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
