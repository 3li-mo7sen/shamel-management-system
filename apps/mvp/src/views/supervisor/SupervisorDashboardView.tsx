import React from "react";
import { CheckCircle2, Moon, QrCode, XCircle } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const SupervisorDashboardView: React.FC = () => {
  const {
    students,
    apartments,
    attendanceSession,
    leavePermits,
    lang,
    t,
    setActiveTab,
    openAttendanceSession,
    reviewLeavePermit,
  } = useShamel();

  const records = attendanceSession.records;
  const presentCount = records.filter((r) => r.status === "Present_QR" || r.status === "Present_Manual").length;
  const absentCount = records.filter((r) => r.status === "Absent_Unauthorized").length;
  const excusedCount = records.filter((r) => r.status === "Excused_Leave").length;
  const total = Math.max(1, records.length);

  const pendingLeaves = leavePermits.filter((p) => p.status === "Pending");

  const statusBadge = (status: string) => {
    switch (status) {
      case "Present_QR":
      case "Present_Manual":
        return "bg-emerald-50 text-emerald-700";
      case "Absent_Unauthorized":
        return "bg-red-50 text-red-700";
      case "Excused_Leave":
        return "bg-indigo-50 text-[#1a234e]";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? "لوحة مشرف مبنى الكرنك" : "Supervisor Dashboard · Karnak Building"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === "ar"
              ? "المدينة الجامعية · جامعة الأقصر · 28 ديسمبر 2026"
              : "University Housing · Luxor University · 28 December 2026"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (attendanceSession.status !== "Open") openAttendanceSession();
            setActiveTab("sup-attendance");
          }}
          className="px-4 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
        >
          <Moon className="w-4 h-4" />
          {attendanceSession.status === "Open"
            ? lang === "ar"
              ? "متابعة جلسة الحضور الليلي المفتوحة"
              : "Manage Open Nightly Session"
            : lang === "ar"
            ? "+ بدء جلسة حضور ليلي جديدة"
            : "+ Start Night Attendance"}
        </button>
      </div>

      {/* 3 Signature Mariam KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: { en: "Present", ar: "حاضر" }, val: presentCount, color: "bg-[#1a234e]" },
          { label: { en: "Unauthorized Absent", ar: "غائب بدون إذن" }, val: absentCount, color: "bg-red-600" },
          { label: { en: "Excused (Leave)", ar: "بعذر (إجازة معتمدة)" }, val: excusedCount, color: "bg-indigo-500" },
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
            <div className="text-xs font-medium text-slate-500">{t(kpi.label)}</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1.5">{kpi.val}</div>
            <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${kpi.color}`}
                style={{ width: `${Math.round((kpi.val / total) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Students Table + Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            {lang === "ar" ? "طلاب مبنى الكرنك — حالة الليلة" : "Karnak Building Residents — Tonight"}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الاسم" : "Name"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الرقم الجامعي" : "University ID"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الشقة" : "Apt"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الليلة" : "Tonight"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => {
                  const stu = students.find((s) => s.id === rec.studentId);
                  const apt = apartments.find((a) => a.id === stu?.apartmentId);
                  if (!stu) return null;
                  return (
                    <tr key={rec.id}>
                      <td className="py-3 font-semibold text-slate-900">{t(stu.fullName)}</td>
                      <td className="py-3 font-mono text-slate-600">{stu.universityId}</td>
                      <td className="py-3 font-semibold text-slate-800">{apt?.apartmentNumber ?? "—"}</td>
                      <td className="py-3 text-end">
                        <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${statusBadge(rec.status)}`}>
                          {rec.status.replace(/_/g, " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-3 h-fit">
          <h2 className="text-base font-bold text-slate-900">{lang === "ar" ? "وصول سريع" : "Quick Access"}</h2>
          <button
            type="button"
            onClick={() => setActiveTab("sup-attendance")}
            className="w-full py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            {lang === "ar" ? "مسح QR الحضور والمطابقة" : "Scan Attendance QR"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sup-leaves")}
            className="w-full py-2.5 rounded-xl border border-[#e5e9f2] hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            {lang === "ar" ? "جميع طلبات الإجازات" : "Review All Leaves"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sup-inspection")}
            className="w-full py-2.5 rounded-xl border border-[#e5e9f2] hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            {lang === "ar" ? "فحص الشقق وإخلاء الطرف" : "Apartment Inspection & Clearance"}
          </button>
        </div>
      </div>

      {/* Pending Leave Requests */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          {lang === "ar" ? "طلبات الإجازة المعلقة (FR-21)" : "Pending Overnight Leave Requests (FR-21)"}
        </h2>
        {pendingLeaves.length === 0 ? (
          <div className="text-xs text-slate-400">
            {lang === "ar" ? "لا توجد طلبات إجازة معلقة حالياً." : "No pending leave permits."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الطالب" : "Student"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "من" : "From"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "إلى" : "To"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "السبب" : "Reason"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "إجراء" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingLeaves.map((p) => {
                  const stu = students.find((s) => s.id === p.studentId);
                  return (
                    <tr key={p.id}>
                      <td className="py-3 font-semibold text-slate-900">{stu ? t(stu.fullName) : p.studentId}</td>
                      <td className="py-3 font-mono text-slate-600">{p.startDate}</td>
                      <td className="py-3 font-mono text-slate-600">{p.endDate}</td>
                      <td className="py-3 text-slate-700">{t(p.reason)}</td>
                      <td className="py-3 text-end">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => reviewLeavePermit(p.id, "Approved")}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {lang === "ar" ? "قبول" : "Approve"}
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewLeavePermit(p.id, "Rejected")}
                            className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            {lang === "ar" ? "رفض" : "Reject"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
