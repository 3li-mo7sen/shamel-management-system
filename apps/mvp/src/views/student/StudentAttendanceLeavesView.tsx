import React, { useState } from "react";
import { CalendarDays, CheckCircle2, Moon, Send } from "lucide-react";
import { QrCodeVisual } from "../../components/QrCodeVisual";
import { useShamel } from "../../store/ShamelContext";

export const StudentAttendanceLeavesView: React.FC = () => {
  const { currentUser, students, attendanceSession, leavePermits, lang, t, submitLeavePermit } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];
  const myRecord = attendanceSession.records.find((r) => r.studentId === student.id);
  const myPermits = leavePermits.filter((p) => p.studentId === student.id);

  const [startDate, setStartDate] = useState("2027-01-02");
  const [endDate, setEndDate] = useState("2027-01-04");
  const [reason, setReason] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    submitLeavePermit(student.id, startDate, endDate, reason.trim());
    setReason("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "الحضور الليلي وتصاريح المبيت الخارجي" : "Nightly QR Attendance & Overnight Leaves"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "استعرض رمز الحضور المؤقت أثناء جولة المشرف أو قدم تصريح مبيت خارجي لتجنب مصادرة نقاط الوجبات (FR-20, FR-23)"
            : "Present your temporary QR during nightly supervisor rounds or submit an overnight leave permit to protect your meal points (FR-20, FR-23)"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Temporary Nightly Attendance QR Card */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6 flex flex-col items-center text-center justify-between">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Moon className="w-4 h-4 text-[#1a234e]" />
              {lang === "ar" ? "جلسة الحضور الليلي" : "Tonight's Attendance Session"}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                attendanceSession.status === "Open"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {attendanceSession.status === "Open"
                ? lang === "ar"
                  ? "مفتوحة الآن"
                  : "Session Open"
                : lang === "ar"
                ? "مغلقة"
                : "Session Closed"}
            </span>
          </div>

          {myRecord?.tempQrToken ? (
            <>
              <QrCodeVisual
                token={myRecord.tempQrToken}
                size={184}
                burned={myRecord.status === "Present_QR" || myRecord.status === "Present_Manual"}
                cancelled={myRecord.status === "Absent_Unauthorized"}
                burnedLabel={
                  myRecord.status === "Absent_Unauthorized"
                    ? lang === "ar"
                      ? "غائب بدون إذن"
                      : "ABSENT"
                    : lang === "ar"
                    ? "تم تأكيد الحضور"
                    : "VERIFIED · BURNED"
                }
              />
              <div className="mt-3 font-mono text-xs font-bold text-[#1a234e] bg-[#f4f6fb] px-3 py-1 rounded-lg border border-[#e5e9f2]">
                {myRecord.tempQrToken}
              </div>
              <p className="mt-2 text-xs text-slate-500 max-w-sm">
                {myRecord.status === "NotMarked"
                  ? lang === "ar"
                    ? "اعرض هذا الرمز لمشرف مبنى الكرنك أثناء الجولة الليلية. يمكنك تجربة مسحه الآن من بوابة المشرف!"
                    : "Show this temporary QR to the Karnak Building Supervisor. Switch to the Supervisor role to scan & burn it live!"
                  : myRecord.status === "Present_QR" || myRecord.status === "Present_Manual"
                  ? lang === "ar"
                    ? `تم تسجيل حضورك بنجاح في ${myRecord.verifiedAt}`
                    : `Attendance verified at ${myRecord.verifiedAt}`
                  : lang === "ar"
                  ? "تم تسجيل غياب بدون إذن وتطبيق قواعد المطابقة التلقائية."
                  : "Marked absent without leave — Auto-Reconciliation rules applied."}
              </p>
            </>
          ) : (
            <div className="py-12 text-sm text-slate-500 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              <span>
                {lang === "ar"
                  ? "أنت مسجل في إجازة معتمدة — لا يلزم مسح رمز حضور الليلة."
                  : "You are on an approved overnight leave — no nightly QR required tonight."}
              </span>
            </div>
          )}
        </div>

        {/* Submit Overnight Leave Permit (FR-20) */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6">
          <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "تقديم طلب تصريح مبيت خارجي (FR-20)" : "Request Overnight Leave Permit (FR-20)"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {lang === "ar"
              ? "يضمن تصريح الإجازة المعتمد استرداد نقاط وجبات الغد تلقائياً في حال غيابك (FR-28)."
              : "An approved leave guarantees automatic cancellation & full point refund of next-day meals (FR-28)."}
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "ar" ? "من تاريخ" : "Start Date"}
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "ar" ? "إلى تاريخ" : "End Date"}
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {lang === "ar" ? "سبب التصريح" : "Reason for Leave"}
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  lang === "ar"
                    ? "مثال: سفر عائلي إلى قنا خلال عطلة نهاية الأسبوع..."
                    : "e.g., Weekend family visit in Qena..."
                }
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {lang === "ar" ? "إرسال الطلب لمشرف المبنى" : "Submit to Building Supervisor"}
            </button>
          </form>

          {/* My Leave History */}
          <div className="mt-6 pt-4 border-t border-[#e5e9f2]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {lang === "ar" ? "طلبات الإجازة السابقة" : "My Leave Requests"}
            </h3>
            {myPermits.length === 0 ? (
              <div className="text-xs text-slate-400">
                {lang === "ar" ? "لا توجد طلبات مسجلة بعد." : "No leave permits submitted yet."}
              </div>
            ) : (
              <div className="space-y-2">
                {myPermits.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2] text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {p.startDate} → {p.endDate}
                      </div>
                      <div className="text-slate-500 mt-0.5">{t(p.reason)}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        p.status === "Approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : p.status === "Rejected"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
