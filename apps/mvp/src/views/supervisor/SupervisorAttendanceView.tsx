import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Play, QrCode, ShieldCheck, Zap } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { ReconciliationReport, StudentProfile } from "../../types/shamel";

export const SupervisorAttendanceView: React.FC = () => {
  const {
    students,
    apartments,
    attendanceSession,
    lastReconciliation,
    lang,
    t,
    openAttendanceSession,
    verifyAttendanceCode,
    markAttendanceManual,
    closeAttendanceSessionAndReconcile,
  } = useShamel();

  const [scanInput, setScanInput] = useState("SHML-ATT-28DEC-11407");
  const [verifiedStudent, setVerifiedStudent] = useState<StudentProfile | null>(null);
  const [report, setReport] = useState<ReconciliationReport | null>(lastReconciliation);

  const handleScan = (codeToScan?: string) => {
    const code = codeToScan ?? scanInput;
    if (!code.trim()) return;
    const res = verifyAttendanceCode(code);
    if (res.student) setVerifiedStudent(res.student);
  };

  const handleCloseAndReconcile = () => {
    const rep = closeAttendanceSessionAndReconcile();
    setReport(rep);
  };

  const records = attendanceSession.records;
  const activeTokens = records.filter((r) => r.status === "NotMarked" && r.tempQrToken);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? "الحضور الليلي ومحرك المطابقة التلقائية" : "Nightly QR Attendance & Auto-Reconciliation"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === "ar"
              ? "امسح رموز QR المؤقتة مع المطابقة البصرية للصورة، وعند إغلاق الجلسة يعمل محرك المطابقة التلقائية (FR-22..FR-30)"
              : "Scan temporary QR codes with visual photo check; closing the session runs the Auto-Reconciliation Engine (FR-22..FR-30)"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {attendanceSession.status === "Open" ? (
            <button
              type="button"
              onClick={handleCloseAndReconcile}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              {lang === "ar"
                ? "إغلاق الجلسة وتشغيل المطابقة التلقائية"
                : "Close Session & Run Auto-Reconciliation"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                openAttendanceSession();
                setReport(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              {lang === "ar" ? "فتح جلسة حضور ليلي جديدة" : "Open New Nightly Attendance Session"}
            </button>
          )}
        </div>
      </div>

      {/* Live Auto-Reconciliation Report Banner (FR-27..FR-30) */}
      {report && (
        <div className="bg-emerald-950 text-white rounded-2xl p-6 space-y-4 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Zap className="w-5 h-5 text-emerald-300" />
              <div>
                <h2 className="text-base font-bold">
                  {lang === "ar"
                    ? "تقرير محرك المطابقة التلقائية (FR-27..FR-30) — اكتمل بنجاح"
                    : "Auto-Reconciliation Engine Executed (FR-27..FR-30)"}
                </h2>
                <p className="text-xs text-emerald-200">
                  {lang === "ar"
                    ? `تم تحديث كميات تجهيز مطبخ الغد تلقائياً في ${report.closedAt}`
                    : `Next-day kitchen preparation totals recalculated automatically at ${report.closedAt}`}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-emerald-200">{lang === "ar" ? "وجبات ملغاة (بإجازة)" : "Excused Cancelled"}</div>
              <div className="text-xl font-extrabold mt-0.5">{report.excusedCancelledCount}</div>
              <div className="text-[11px] text-emerald-300">+{report.excusedRefundedPoints} pts refunded</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-amber-200">{lang === "ar" ? "وجبات ملغاة (مخالفة)" : "Unexcused Cancelled"}</div>
              <div className="text-xl font-extrabold mt-0.5">{report.unexcusedCancelledCount}</div>
              <div className="text-[11px] text-amber-300">{report.unexcusedForfeitedPoints} pts forfeited</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-red-200">{lang === "ar" ? "مخالفات غياب مسجلة" : "Violations Logged"}</div>
              <div className="text-xl font-extrabold mt-0.5">{report.violationsLogged}</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-indigo-200">{lang === "ar" ? "حالة تقارير المطبخ" : "Kitchen Prep Sync"}</div>
              <div className="text-sm font-bold text-emerald-300 mt-1.5">
                {lang === "ar" ? "محدّثة لحظياً ✓" : "Synced Live ✓"}
              </div>
            </div>
          </div>

          {report.details.length > 0 && (
            <div className="space-y-1.5 text-xs">
              {report.details.map((d, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center justify-between bg-white/8 rounded-xl px-3.5 py-2 border border-white/10"
                >
                  <span className="font-bold">{t(d.studentName)}</span>
                  <span className={d.outcome === "Excused_Refund" ? "text-emerald-300" : "text-amber-300"}>
                    {d.outcome === "Excused_Refund"
                      ? lang === "ar"
                        ? `إجازة معتمدة → إلغاء ${d.bookingId} ورد +${d.points} نقطة`
                        : `Approved Leave → Cancelled ${d.bookingId} & Refunded +${d.points} pts`
                      : lang === "ar"
                      ? `غياب بدون إذن → إلغاء ${d.bookingId} ومصادرة ${d.points} نقطة`
                      : `Unauthorized Absence → Cancelled ${d.bookingId} & Forfeited ${d.points} pts`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QR Scanner + Visual Verification Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "ماسح رموز الحضور المؤقتة (FR-24)" : "Temporary Attendance QR Scanner (FR-24)"}
          </h2>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              disabled={attendanceSession.status !== "Open"}
              placeholder="SHML-ATT-28DEC-11407"
              className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm font-mono"
            />
            <button
              type="button"
              disabled={attendanceSession.status !== "Open"}
              onClick={() => handleScan()}
              className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] disabled:bg-slate-200 text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "تحقق وحرق QR" : "Verify & Burn QR"}
            </button>
          </div>

          {activeTokens.length > 0 && attendanceSession.status === "Open" && (
            <div>
              <div className="text-[11px] font-semibold text-slate-500 mb-2">
                {lang === "ar"
                  ? "انقر لمحاكاة مسح كاميرا لرمز طالب لم يُسجل بعد:"
                  : "Click to simulate scanning an unmarked resident's live QR:"}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeTokens.map((rec) => {
                  const stu = students.find((s) => s.id === rec.studentId);
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => {
                        setScanInput(rec.tempQrToken!);
                        handleScan(rec.tempQrToken!);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#f4f6fb] hover:bg-indigo-50 border border-[#e5e9f2] hover:border-indigo-300 text-xs font-mono font-semibold text-[#1a234e] cursor-pointer"
                    >
                      {rec.tempQrToken} ({stu ? t(stu.fullName) : ""})
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Visual Identity Verification Card (FR-24 / FR-25) */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            {lang === "ar" ? "بطاقة التحقق البصري" : "Visual Identity Verification"}
          </h2>
          {verifiedStudent ? (
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-base font-extrabold text-white"
                  style={{ backgroundColor: verifiedStudent.avatarBg }}
                >
                  {verifiedStudent.avatarInitials}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900">{t(verifiedStudent.fullName)}</div>
                  <div className="text-xs text-slate-600">{verifiedStudent.universityId}</div>
                  <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {lang === "ar" ? "الصورة مطابقة · QR محروق" : "Photo Matched · QR Burned"}
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-600 pt-2 border-t border-emerald-200">
                {t(verifiedStudent.college)} ·{" "}
                {lang === "ar"
                  ? `شقة ${apartments.find((a) => a.id === verifiedStudent.apartmentId)?.apartmentNumber}`
                  : `Apt ${apartments.find((a) => a.id === verifiedStudent.apartmentId)?.apartmentNumber}`}
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-[#f8faff] border border-dashed border-slate-300 text-center text-xs text-slate-500">
              {lang === "ar"
                ? "امسح رمز طالب لعرض صورته الرسمية وبيانات شقته للتأكد البصري."
                : "Scan a student's temporary QR to display their official photo & apartment for visual verification."}
            </div>
          )}
        </div>
      </div>

      {/* Session Roster & Manual Exception Check-In (FR-25) */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-bold text-slate-900">
            {lang === "ar" ? "سجل الجلسة والتسجيل اليدوي للاستثناءات (FR-25)" : "Session Roster & Manual Fallback Check-In (FR-25)"}
          </h2>
          <span className="text-xs text-amber-700 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            {lang === "ar"
              ? "الطلاب الذين يبقون بدون تسجيل سيُحسبون غياباً بدون إذن عند إغلاق الجلسة"
              : "Unmarked residents become Unauthorized Absent when the session closes"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الطالب" : "Student"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الشقة" : "Apt"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الحالة" : "Status"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "تسجيل يدوي (استثناء)" : "Manual Check-In"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((rec) => {
                const stu = students.find((s) => s.id === rec.studentId);
                const apt = apartments.find((a) => a.id === stu?.apartmentId);
                if (!stu) return null;
                return (
                  <tr key={rec.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-7 h-7 rounded-lg text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                          style={{ backgroundColor: stu.avatarBg }}
                        >
                          {stu.avatarInitials}
                        </span>
                        <div>
                          <div className="font-bold text-slate-900">{t(stu.fullName)}</div>
                          <div className="text-[11px] text-slate-500 font-mono">{stu.universityId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 font-semibold text-slate-700">{apt?.apartmentNumber}</td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                          rec.status === "Present_QR" || rec.status === "Present_Manual"
                            ? "bg-emerald-50 text-emerald-700"
                            : rec.status === "Absent_Unauthorized"
                            ? "bg-red-50 text-red-700"
                            : rec.status === "Excused_Leave"
                            ? "bg-indigo-50 text-[#1a234e]"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {rec.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3 text-end">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          disabled={attendanceSession.status !== "Open"}
                          onClick={() => {
                            markAttendanceManual(stu.id, "Present_Manual");
                            setVerifiedStudent(stu);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-40 font-semibold cursor-pointer"
                        >
                          {lang === "ar" ? "حاضر" : "Present"}
                        </button>
                        <button
                          type="button"
                          disabled={attendanceSession.status !== "Open"}
                          onClick={() => markAttendanceManual(stu.id, "Absent_Unauthorized")}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-700 disabled:opacity-40 font-semibold cursor-pointer"
                        >
                          {lang === "ar" ? "غائب" : "Absent"}
                        </button>
                        <button
                          type="button"
                          disabled={attendanceSession.status !== "Open"}
                          onClick={() => markAttendanceManual(stu.id, "Excused_Leave")}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-[#1a234e] disabled:opacity-40 font-semibold cursor-pointer"
                        >
                          {lang === "ar" ? "بعذر" : "Excused"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
