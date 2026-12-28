import React from "react";
import { ArrowRight, Building2, CreditCard, Moon, QrCode, UtensilsCrossed, Wrench } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const StudentOverviewView: React.FC = () => {
  const {
    currentUser,
    students,
    buildings,
    apartments,
    mealBookings,
    attendanceSession,
    invoices,
    lang,
    t,
    setActiveTab,
  } = useShamel();

  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];
  const building = buildings.find((b) => b.id === student.buildingId);
  const apartment = apartments.find((a) => a.id === student.apartmentId);
  const activeMeal = mealBookings.find((b) => b.studentId === student.id && b.bookingDate === "2026-12-29");
  const myAttendance = attendanceSession.records.find((r) => r.studentId === student.id);
  const currentInvoice = invoices.find((i) => i.studentId === student.id && i.billingMonth === "2027-01");
  const flatmates = students.filter((s) => s.apartmentId === student.apartmentId && s.id !== student.id);

  return (
    <div className="space-y-6">
      {/* Clean Greeting */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? `أهلاً، ${student.fullName.ar}` : `Hi, ${student.fullName.en}`}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {building ? t(building.name) : ""} · {lang === "ar" ? `شقة ${apartment?.apartmentNumber}` : `Apt ${apartment?.apartmentNumber}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab("student-meals")}
          className="px-4 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
        >
          <QrCode className="w-4 h-4" />
          {lang === "ar" ? "تذكرة وجبة اليوم" : "My Meal QR"}
        </button>
      </div>

      {/* Live Attendance Callout (Only when active & unmarked) */}
      {attendanceSession.status === "Open" && myAttendance?.status === "NotMarked" && (
        <button
          type="button"
          onClick={() => setActiveTab("student-attendance")}
          className="w-full text-start bg-[#1a234e] hover:bg-[#141c40] text-white rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <span className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Moon className="w-5 h-5 text-emerald-300" />
            </span>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {lang === "ar" ? "التمام الليلي مفتوح الآن" : "Night Roll Call Active"}
              </div>
              <div className="text-base font-bold mt-0.5">
                {lang === "ar" ? "اضغط لإظهار رمز الحضور" : "Tap to show your attendance QR"}
              </div>
            </div>
          </div>
          <ArrowRight className={`w-5 h-5 text-white/70 shrink-0 ${lang === "ar" ? "rotate-180" : ""}`} />
        </button>
      )}

      {/* 3 Clean Hero Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("student-meals")}
          className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-5 transition-all cursor-pointer"
        >
          <div className="text-xs font-medium text-slate-500">{lang === "ar" ? "رصيد النقاط" : "Points Wallet"}</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900">{student.pointsBalance.toLocaleString()}</span>
            <span className="text-xs text-slate-400">{lang === "ar" ? "نقطة" : "pts"}</span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1a234e] rounded-full"
              style={{ width: `${Math.min(100, Math.round((student.pointsBalance / student.monthlyAllowance) * 100))}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("student-housing")}
          className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-5 transition-all cursor-pointer"
        >
          <div className="text-xs font-medium text-slate-500">{lang === "ar" ? "السكن" : "My Apartment"}</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {lang === "ar" ? `شقة ${apartment?.apartmentNumber}` : `Apt ${apartment?.apartmentNumber}`}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {building ? t(building.name) : ""} · {lang === "ar" ? `الدور ${apartment?.floorNumber}` : `Floor ${apartment?.floorNumber}`}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("student-billing")}
          className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{lang === "ar" ? "فاتورة يناير" : "Jan Bill"}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                currentInvoice?.paymentStatus === "Paid"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {currentInvoice?.paymentStatus === "Paid"
                ? lang === "ar"
                  ? "مدفوعة"
                  : "Paid"
                : lang === "ar"
                ? "غير مدفوعة"
                : "Due"}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900">
              {currentInvoice ? currentInvoice.netFee.toLocaleString() : "0"}
            </span>
            <span className="text-xs text-slate-400">{lang === "ar" ? "ج.م" : "EGP"}</span>
          </div>
          {currentInvoice && (
            <div className="mt-1.5 text-xs font-semibold text-emerald-700">
              {lang === "ar"
                ? `وفّرت ${currentInvoice.savedPointsValueY} ج.م بالنقاط`
                : `Saved ${currentInvoice.savedPointsValueY} EGP via points`}
            </div>
          )}
        </button>
      </div>

      {/* Shortcuts + Flatmates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 grid grid-cols-2 gap-3.5">
          {[
            {
              tab: "student-housing",
              icon: Building2,
              label: { en: "Choose Apartment", ar: "اختيار الشقة" },
              sub: { en: "Map & floors", ar: "الخريطة والأدوار" },
            },
            {
              tab: "student-meals",
              icon: UtensilsCrossed,
              label: { en: "Tomorrow's Meal", ar: "وجبة الغد" },
              sub: activeMeal
                ? { en: `${activeMeal.totalPointsCost} pts · Ready`, ar: `${activeMeal.totalPointsCost} نقطة · جاهزة` }
                : { en: "Order now", ar: "احجز الآن" },
            },
            {
              tab: "student-billing",
              icon: CreditCard,
              label: { en: "Pay with Fawry", ar: "الدفع عبر فوري" },
              sub: { en: "Bill & history", ar: "الفاتورة والسجل" },
            },
            {
              tab: "student-maintenance",
              icon: Wrench,
              label: { en: "Report Issue", ar: "طلب صيانة" },
              sub: { en: "Apartment repairs", ar: "أعطال الشقة" },
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => setActiveTab(item.tab)}
                className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-5 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-[#f4f6fb] text-[#1a234e] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <ArrowRight
                    className={`w-4 h-4 text-slate-300 group-hover:text-[#1a234e] ${lang === "ar" ? "rotate-180" : ""}`}
                  />
                </div>
                <div className="mt-4 font-bold text-sm text-slate-900">{t(item.label)}</div>
                <div className="text-xs text-slate-500 mt-0.5">{t(item.sub)}</div>
              </button>
            );
          })}
        </div>

        {/* Clean Flatmates Card */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3.5">
            {lang === "ar" ? `زملاء شقة ${apartment?.apartmentNumber}` : `Apt ${apartment?.apartmentNumber} Residents`}
          </h3>
          <div className="space-y-2.5">
            {[student, ...flatmates].map((res) => (
              <div key={res.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f8faff]">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: res.avatarBg }}
                >
                  {res.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{t(res.fullName)}</div>
                  <div className="text-[11px] text-slate-500 truncate">{t(res.college)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
