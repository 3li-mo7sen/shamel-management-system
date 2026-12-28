import React from "react";
import {
  ArrowRight,
  Building2,
  CreditCard,
  Moon,
  QrCode,
  ShieldCheck,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";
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
    tickets,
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
  const openTickets = tickets.filter((tk) => tk.studentId === student.id && tk.status !== "Resolved").length;

  const flatmates = students.filter((s) => s.apartmentId === student.apartmentId && s.id !== student.id);
  const spent = Math.max(0, student.monthlyAllowance - student.pointsBalance);
  const spentPct = Math.min(100, Math.round((spent / student.monthlyAllowance) * 100));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? `أهلاً، ${student.fullName.ar}` : `Welcome back, ${student.fullName.en}`}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {t(student.college)} · {t(student.academicLevel)} · {student.universityId}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            {lang === "ar" ? "طالب مقيم ومفعّل" : "Active Resident"}
          </span>
        </div>
      </div>

      {/* Live Nightly Attendance Banner (FR-23) */}
      {attendanceSession.status === "Open" && myAttendance?.status === "NotMarked" && (
        <div className="bg-[#1a234e] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center shrink-0">
              <QrCode className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  {lang === "ar" ? "جلسة الحضور الليلي مفتوحة الآن" : "Nightly QR Attendance Session LIVE"}
                </span>
              </div>
              <div className="text-base font-bold mt-0.5">
                {lang === "ar"
                  ? "رمز الحضور المؤقت الخاص بك جاهز لمسح مشرف المبنى"
                  : "Your temporary nightly QR code is active for supervisor inspection"}
              </div>
              <div className="text-xs text-slate-300 font-mono mt-0.5">{myAttendance.tempQrToken}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("student-attendance")}
            className="px-4 py-2.5 rounded-xl bg-white text-[#1a234e] font-bold text-sm hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            {lang === "ar" ? "عرض رمز الحضور QR" : "Show Attendance QR"}
          </button>
        </div>
      )}

      {/* 4 Signature Shamel KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ar" ? "رصيد محفظة النقاط" : "Points Wallet Balance"}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900">{student.pointsBalance.toLocaleString()}</span>
            <span className="text-xs text-slate-500">{lang === "ar" ? "نقطة" : "pts"}</span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#1a234e] rounded-full" style={{ width: `${100 - spentPct}%` }} />
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {lang === "ar"
              ? `الرصيد الشهري: ${student.monthlyAllowance.toLocaleString()} نقطة`
              : `Monthly allowance: ${student.monthlyAllowance.toLocaleString()} pts`}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ar" ? "السكن المخصص (مبنى ← شقة)" : "Assigned Housing (2-Level)"}
          </div>
          <div className="mt-2 text-lg font-extrabold text-slate-900">
            {building ? t(building.name) : "—"}
          </div>
          <div className="text-sm font-semibold text-[#1a234e] mt-0.5">
            {apartment
              ? lang === "ar"
                ? `شقة ${apartment.apartmentNumber} · الدور ${apartment.floorNumber}`
                : `Apartment ${apartment.apartmentNumber} · Floor ${apartment.floorNumber}`
              : lang === "ar"
              ? "غير محدد"
              : "Unassigned"}
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {lang === "ar"
              ? `السكان الحاليون: ${apartment?.occupiedStudentIds.length ?? 0} من ${apartment?.capacity ?? 4} أماكن`
              : `Occupancy: ${apartment?.occupiedStudentIds.length ?? 0} of ${apartment?.capacity ?? 4} spots`}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ar" ? "تذكرة وجبة الغد (QR موحد)" : "Tomorrow's Daily Meal QR"}
          </div>
          <div className="mt-2 text-lg font-extrabold text-slate-900">
            {activeMeal
              ? activeMeal.status === "Confirmed"
                ? lang === "ar"
                  ? "مؤكدة وجاهزة للصرف"
                  : "Confirmed & Ready"
                : activeMeal.status === "Consumed"
                ? lang === "ar"
                  ? "تم الصرف وحرق QR"
                  : "Served & Burned"
                : lang === "ar"
                ? "ملغاة بالمطابقة الليلية"
                : "Cancelled (Reconciled)"
              : lang === "ar"
              ? "لا يوجد حجز"
              : "No Booking Yet"}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {activeMeal
              ? lang === "ar"
                ? `${activeMeal.items.length} مكونات · ${activeMeal.totalPointsCost} نقطة`
                : `${activeMeal.items.length} components · ${activeMeal.totalPointsCost} pts`
              : lang === "ar"
              ? "احجز مكونات الغد قبل 9:00 مساءً"
              : "Book tomorrow's package before 9:00 PM"}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ar" ? "صافي فاتورة يناير (فوري)" : "Jan Net Monthly Fee (Fawry)"}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900">
              {currentInvoice ? currentInvoice.netFee.toLocaleString() : "0"}
            </span>
            <span className="text-xs text-slate-500">{lang === "ar" ? "ج.م" : "EGP"}</span>
          </div>
          <div className="mt-1 text-[11px] text-emerald-700 font-medium">
            {currentInvoice
              ? lang === "ar"
                ? `الأساسي ${currentInvoice.baseFeeX} − خصم النقاط ${currentInvoice.savedPointsValueY}`
                : `Base ${currentInvoice.baseFeeX} − Saved Pts ${currentInvoice.savedPointsValueY}`
              : ""}
          </div>
          <div className="mt-1.5">
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                currentInvoice?.paymentStatus === "Paid"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {currentInvoice?.paymentStatus === "Paid"
                ? lang === "ar"
                  ? "مسددة"
                  : "Paid"
                : lang === "ar"
                ? "بانتظار السداد عبر فوري"
                : "Pending Fawry Payment"}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Action Cards & Apartment Residents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            {lang === "ar" ? "الخدمات السريعة" : "Quick Actions"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                tab: "student-housing",
                icon: Building2,
                title: { en: "Interactive Apartment Selection", ar: "اختيار المبنى والشقة التفاعلي" },
                sub: { en: "Browse buildings, floors & empty apartment spots (FR-09)", ar: "تصفح المباني والشقق والأماكن المتاحة (FR-09)" },
              },
              {
                tab: "student-meals",
                icon: UtensilsCrossed,
                title: { en: "Book Single Daily Meal QR", ar: "حجز باقة الوجبة اليومية الموحدة" },
                sub: { en: "One daily booking · One encrypted pickup QR (FR-15)", ar: "حجز يومي موحد · رمز QR شخصي للاستلام (FR-15)" },
              },
              {
                tab: "student-billing",
                icon: CreditCard,
                title: { en: "Pay Fawry Net Fee & View Ledger", ar: "سداد فوري وسجل محفظة النقاط" },
                sub: { en: "Base Fee (X) − Saved Points (Y) + Immutable Ledger", ar: "المصروفات الأساسية − النقاط الموفرة + السجل المحاسبي" },
              },
              {
                tab: "student-maintenance",
                icon: Wrench,
                title: { en: `Apartment Maintenance (${openTickets})`, ar: `صيانة الشقة والشكاوى (${openTickets})` },
                sub: { en: "Report plumbing, electrical or furniture issues (FR-34)", ar: "الإبلاغ عن أعطال السباكة أو الكهرباء أو الأثاث (FR-34)" },
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => setActiveTab(item.tab)}
                  className="text-start p-4 rounded-xl border border-[#e5e9f2] hover:border-[#1a234e] hover:bg-[#f8faff] transition-all flex items-start justify-between gap-3 group cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#f4f6fb] text-[#1a234e] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{t(item.title)}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{t(item.sub)}</div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 text-slate-400 group-hover:text-[#1a234e] shrink-0 mt-1 ${
                      lang === "ar" ? "rotate-180" : ""
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Apartment Flatmates Summary (strictly College & Academic Level per FR-09) */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              {lang === "ar" ? `سكان شقة ${apartment?.apartmentNumber ?? ""}` : `Apt ${apartment?.apartmentNumber ?? ""} Residents`}
            </h2>
            <span className="text-xs font-semibold text-[#1a234e] bg-indigo-50 px-2.5 py-1 rounded-full">
              {building ? t(building.name) : ""}
            </span>
          </div>
          <div className="space-y-3">
            {[student, ...flatmates].map((res) => (
              <div
                key={res.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]"
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: res.avatarBg }}
                >
                  {res.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {t(res.fullName)}{" "}
                    {res.id === student.id && (
                      <span className="text-[11px] font-semibold text-[#1a234e]">
                        ({lang === "ar" ? "أنت" : "You"})
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {t(res.college)} · {t(res.academicLevel)}
                  </div>
                </div>
              </div>
            ))}
            {apartment && apartment.capacity - apartment.occupiedStudentIds.length > 0 && (
              <div className="p-3 rounded-xl border border-dashed border-slate-300 text-xs text-slate-500 text-center">
                {lang === "ar"
                  ? `متبقي ${apartment.capacity - apartment.occupiedStudentIds.length} أماكن شاغرة في الشقة`
                  : `${apartment.capacity - apartment.occupiedStudentIds.length} empty spot(s) available in this apartment`}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("student-attendance")}
            className="mt-4 w-full py-2 rounded-xl border border-[#e5e9f2] hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Moon className="w-3.5 h-3.5 text-[#1a234e]" />
            {lang === "ar" ? "تقديم تصريح مبيت خارجي (إجازة)" : "Request Overnight Leave Permit"}
          </button>
        </div>
      </div>
    </div>
  );
};
