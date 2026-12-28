import React from "react";
import { ArrowRight, Building2, CreditCard, Moon, QrCode, UtensilsCrossed, Wrench } from "lucide-react";
import { getTomorrowDate, useShamel } from "../../store/ShamelContext";

export const StudentOverviewView: React.FC = () => {
  const {
    currentUser,
    students,
    buildings,
    apartments,
    mealBookings,
    attendanceSessions,
    invoices,
    lang,
    t,
    setActiveTab,
  } = useShamel();

  const student = students.find((s) => s.id === currentUser?.studentId);
  if (!student) return null;

  const building = buildings.find((b) => b.id === student.buildingId);
  const apartment = apartments.find((a) => a.id === student.apartmentId);
  const tomorrow = getTomorrowDate();
  const activeMeal = mealBookings.find((b) => b.studentId === student.id && b.bookingDate === tomorrow);
  const openSession = student.buildingId
    ? attendanceSessions.find((s) => s.buildingId === student.buildingId && s.status === "Open")
    : undefined;
  const myAttendance = openSession?.records.find((r) => r.studentId === student.id);
  const unpaidInvoice = invoices.find((i) => i.studentId === student.id && i.paymentStatus === "Unpaid");
  const latestInvoice = unpaidInvoice ?? invoices.find((i) => i.studentId === student.id);
  const flatmates = student.apartmentId
    ? students.filter((s) => s.apartmentId === student.apartmentId && s.id !== student.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? `أهلاً، ${student.fullName.ar}` : `Hi, ${student.fullName.en}`}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {building && apartment
              ? `${t(building.name)} · ${lang === "ar" ? `شقة ${apartment.apartmentNumber}` : `Apt ${apartment.apartmentNumber}`}`
              : lang === "ar"
              ? "لم يتم اختيار شقة بعد"
              : "No apartment selected yet"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab(apartment ? "student-meals" : "student-housing")}
          className="px-4 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
        >
          {apartment ? <QrCode className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
          {apartment
            ? lang === "ar"
              ? "تذكرة وجبة الغد"
              : "My Meal QR"
            : lang === "ar"
            ? "اختر شقتك الآن"
            : "Choose Apartment"}
        </button>
      </div>

      {!apartment && (
        <button
          type="button"
          onClick={() => setActiveTab("student-housing")}
          className="w-full text-start bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div>
            <div className="text-sm font-bold text-[#1a234e]">
              {lang === "ar" ? "تم قبولك في المدينة الجامعية" : "You've been accepted!"}
            </div>
            <div className="text-xs text-indigo-700 mt-0.5">
              {lang === "ar" ? "اضغط هنا لاختيار المبنى والشقة المناسبة لك" : "Tap here to select your building and apartment"}
            </div>
          </div>
          <ArrowRight className={`w-5 h-5 text-[#1a234e] shrink-0 ${lang === "ar" ? "rotate-180" : ""}`} />
        </button>
      )}

      {openSession && myAttendance?.status === "NotMarked" && (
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

      {/* 3 Hero Stat Cards */}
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
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("student-housing")}
          className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-5 transition-all cursor-pointer"
        >
          <div className="text-xs font-medium text-slate-500">{lang === "ar" ? "السكن" : "My Apartment"}</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {apartment ? (lang === "ar" ? `شقة ${apartment.apartmentNumber}` : `Apt ${apartment.apartmentNumber}`) : "—"}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {building ? t(building.name) : lang === "ar" ? "غير محدد" : "Not selected"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("student-billing")}
          className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{lang === "ar" ? "أحدث فاتورة" : "Latest Bill"}</span>
            {latestInvoice && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  latestInvoice.paymentStatus === "Paid"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {latestInvoice.paymentStatus}
              </span>
            )}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900">
              {latestInvoice ? latestInvoice.netFee.toLocaleString() : "0"}
            </span>
            <span className="text-xs text-slate-400">EGP</span>
          </div>
        </button>
      </div>

      {/* Shortcuts + Flatmates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 grid grid-cols-2 gap-3.5">
          {[
            { tab: "student-housing", icon: Building2, label: { en: "Choose Apartment", ar: "اختيار الشقة" } },
            {
              tab: "student-meals",
              icon: UtensilsCrossed,
              label: activeMeal
                ? { en: `Meal Ready (${activeMeal.totalPointsCost} pts)`, ar: `الوجبة جاهزة (${activeMeal.totalPointsCost} نقطة)` }
                : { en: "Order Tomorrow's Meal", ar: "حجز وجبة الغد" },
            },
            { tab: "student-billing", icon: CreditCard, label: { en: "Payments & Clearance", ar: "المدفوعات والإخلاء" } },
            { tab: "student-maintenance", icon: Wrench, label: { en: "Report Issue", ar: "طلب صيانة" } },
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
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3.5">
            {apartment
              ? lang === "ar"
                ? `زملاء شقة ${apartment.apartmentNumber}`
                : `Apt ${apartment.apartmentNumber} Residents`
              : lang === "ar"
              ? "سكان الشقة"
              : "Apartment Residents"}
          </h3>
          {apartment ? (
            <div className="space-y-2.5">
              {[student, ...flatmates].map((res) => (
                <div key={res.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f8faff]">
                  {res.photoDataUrl ? (
                    <img src={res.photoDataUrl} alt={res.fullName.en} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                  ) : (
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: res.avatarBg }}
                    >
                      {res.avatarInitials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{t(res.fullName)}</div>
                    <div className="text-[11px] text-slate-500 truncate">{t(res.college)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-400 py-6 text-center">
              {lang === "ar" ? "اختر شقة لعرض زملائك" : "Select an apartment first"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
