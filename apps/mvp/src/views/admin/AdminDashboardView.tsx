import React from "react";
import { ArrowRight, Building2, Sparkles, Users, UtensilsCrossed } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const AdminDashboardView: React.FC = () => {
  const {
    students,
    buildings,
    apartments,
    invoices,
    mealBookings,
    menuComponents,
    attendanceSessions,
    applicants,
    lang,
    t,
    setActiveTab,
  } = useShamel();

  const totalSpots = apartments.reduce((s, a) => s + a.capacity, 0);
  const occupiedSpots = apartments.reduce((s, a) => s + a.occupiedStudentIds.length, 0);
  const totalPaid = invoices.filter((i) => i.paymentStatus === "Paid").reduce((s, i) => s + i.netFee, 0);
  const activeMeals = mealBookings.filter((b) => b.status === "Confirmed" || b.status === "Consumed");
  const openSessions = attendanceSessions.filter((s) => s.status === "Open").length;
  const pendingApps = applicants.filter((a) => a.status === "Pending").length;

  const isEmptySetup = buildings.length === 0 && students.length === 0 && menuComponents.length === 0;

  return (
    <div className="space-y-6">
      {/* 4 Clean Executive Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "الطلاب" : "Students"}</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{students.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "الإشغال" : "Occupancy"}</div>
          <div className="text-3xl font-extrabold text-[#1a234e] mt-1">
            {occupiedSpots}/{totalSpots}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "التحصيل (ج.م)" : "Revenue (EGP)"}</div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">{totalPaid.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "طلبات معلقة" : "Pending Apps"}</div>
          <div className="text-3xl font-extrabold text-amber-600 mt-1">{pendingApps}</div>
        </div>
      </div>

      {/* Clean First-Time Setup Cards when starting from zero */}
      {isEmptySetup ? (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {lang === "ar" ? "ابدأ تهيئة النظام" : "System Setup"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === "ar"
                ? "أضف المباني والشقق، ثم أنشئ حسابات الموظفين والطلاب وقائمة الطعام."
                : "Add your buildings and apartments, create staff & student accounts, and set up the daily menu."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                tab: "admin-buildings",
                icon: Building2,
                title: { en: "1. Add Buildings", ar: "1. إضافة المباني والشقق" },
              },
              {
                tab: "admin-management",
                icon: Users,
                title: { en: "2. Add Staff & Students", ar: "2. إضافة الموظفين والطلاب" },
              },
              {
                tab: "admin-management",
                icon: UtensilsCrossed,
                title: { en: "3. Set Daily Menu", ar: "3. إعداد قائمة الوجبات" },
              },
              {
                tab: "admin-admission",
                icon: Sparkles,
                title: { en: "4. Review Applications", ar: "4. مراجعة طلبات القبول" },
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTab(item.tab)}
                  className="text-start p-4 rounded-2xl border border-[#e5e9f2] hover:border-[#1a234e] bg-[#f8faff] transition-all flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-white border border-[#e5e9f2] text-[#1a234e] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold text-slate-900">{t(item.title)}</span>
                  </div>
                  <ArrowRight className={`w-4 h-4 text-slate-400 shrink-0 ${lang === "ar" ? "rotate-180" : ""}`} />
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Building Occupancy */}
          <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {lang === "ar" ? "إشغال المباني" : "Building Occupancy"}
              </h3>
              {openSessions > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  {openSessions} {lang === "ar" ? "جلسة تمام مفتوحة" : "live roll call"}
                </span>
              )}
            </div>
            {buildings.length === 0 ? (
              <div className="text-xs text-slate-400 py-6 text-center">
                {lang === "ar" ? "لا توجد مباني مضافة بعد" : "No buildings yet"}
              </div>
            ) : (
              buildings.map((b) => {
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
              })
            )}
          </div>

          {/* Kitchen Prep */}
          <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              {lang === "ar" ? "تجهيز المطبخ" : "Kitchen Production"}
            </h3>
            {menuComponents.length === 0 ? (
              <div className="text-xs text-slate-400 py-6 text-center">
                {lang === "ar" ? "لا توجد أصناف طعام مضافة بعد" : "No menu items yet"}
              </div>
            ) : (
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
            )}
          </div>
        </div>
      )}
    </div>
  );
};
