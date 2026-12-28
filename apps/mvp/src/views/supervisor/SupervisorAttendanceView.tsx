import React, { useState } from "react";
import { Check, CheckCircle2, Play, QrCode, X } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { ReconciliationReport, StudentProfile } from "../../types/shamel";

export const SupervisorAttendanceView: React.FC = () => {
  const {
    students,
    apartments,
    attendanceSession,
    lang,
    t,
    openAttendanceSession,
    verifyAttendanceCode,
    markAttendanceManual,
    closeAttendanceSessionAndReconcile,
  } = useShamel();

  const [scanInput, setScanInput] = useState("SHML-ATT-28DEC-11407");
  const [matchedStudent, setMatchedStudent] = useState<StudentProfile | null>(null);
  const [summaryModal, setSummaryModal] = useState<ReconciliationReport | null>(null);

  const handleScan = (code?: string) => {
    const val = code ?? scanInput;
    if (!val.trim()) return;
    const res = verifyAttendanceCode(val);
    if (res.student) setMatchedStudent(res.student);
  };

  const handleFinish = () => {
    const rep = closeAttendanceSessionAndReconcile();
    setSummaryModal(rep);
  };

  const isOpen = attendanceSession.status === "Open";
  const unmarked = attendanceSession.records.filter((r) => r.status === "NotMarked" && r.tempQrToken);

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              isOpen ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
            }`}
          >
            {isOpen ? (lang === "ar" ? "الجلسة مفتوحة" : "Roll Call Open") : lang === "ar" ? "مغلقة" : "Closed"}
          </span>
        </div>

        {isOpen ? (
          <button
            type="button"
            onClick={handleFinish}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold cursor-pointer"
          >
            {lang === "ar" ? "إنهاء التمام وتحديث المطبخ" : "Finish Roll Call"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openAttendanceSession()}
            className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            {lang === "ar" ? "بدء جلسة جديدة" : "Start New Session"}
          </button>
        )}
      </div>

      {/* Quick QR Scanner Row */}
      {isOpen && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="flex-1 min-w-[200px] relative">
              <QrCode className="w-4 h-4 text-slate-400 absolute top-3 left-3.5" />
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="SHML-ATT-..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm font-mono"
              />
            </div>
            <button
              type="button"
              onClick={() => handleScan()}
              className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "تأكيد QR" : "Scan QR"}
            </button>
          </div>

          {unmarked.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {unmarked.map((rec) => {
                const stu = students.find((s) => s.id === rec.studentId);
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => {
                      setScanInput(rec.tempQrToken!);
                      handleScan(rec.tempQrToken!);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#f4f6fb] hover:bg-indigo-50 text-xs font-semibold text-[#1a234e] cursor-pointer"
                  >
                    {stu ? t(stu.fullName) : ""} · {rec.tempQrToken?.slice(-5)}
                  </button>
                );
              })}
            </div>
          )}

          {matchedStudent && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="w-10 h-10 rounded-xl text-xs font-bold text-white flex items-center justify-center"
                  style={{ backgroundColor: matchedStudent.avatarBg }}
                >
                  {matchedStudent.avatarInitials}
                </span>
                <div>
                  <div className="text-sm font-bold text-emerald-950">{t(matchedStudent.fullName)}</div>
                  <div className="text-xs text-emerald-700">{matchedStudent.universityId}</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                {lang === "ar" ? "حاضر" : "Verified"}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Clean 1-Tap Resident Roll Call Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {attendanceSession.records.map((rec) => {
          const stu = students.find((s) => s.id === rec.studentId);
          const apt = apartments.find((a) => a.id === stu?.apartmentId);
          if (!stu) return null;
          const isPresent = rec.status === "Present_QR" || rec.status === "Present_Manual";
          const isAbsent = rec.status === "Absent_Unauthorized";
          const isExcused = rec.status === "Excused_Leave";

          return (
            <div
              key={rec.id}
              className="bg-white rounded-2xl border border-[#e5e9f2] p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-10 h-10 rounded-xl text-xs font-bold text-white flex items-center justify-center shrink-0"
                  style={{ backgroundColor: stu.avatarBg }}
                >
                  {stu.avatarInitials}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{t(stu.fullName)}</div>
                  <div className="text-xs text-slate-400">
                    {lang === "ar" ? `شقة ${apt?.apartmentNumber}` : `Apt ${apt?.apartmentNumber}`}
                  </div>
                </div>
              </div>

              {isExcused ? (
                <span className="px-3 py-1.5 rounded-xl bg-indigo-50 text-[#1a234e] text-xs font-bold shrink-0">
                  {lang === "ar" ? "إجازة" : "On Leave"}
                </span>
              ) : (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={!isOpen}
                    onClick={() => {
                      markAttendanceManual(stu.id, "Present_Manual");
                      setMatchedStudent(stu);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      isPresent
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {lang === "ar" ? "حاضر" : "Present"}
                  </button>
                  <button
                    type="button"
                    disabled={!isOpen}
                    onClick={() => markAttendanceManual(stu.id, "Absent_Unauthorized")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      isAbsent
                        ? "bg-red-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-700"
                    }`}
                  >
                    {lang === "ar" ? "غائب" : "Absent"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Crisp End-of-Roll-Call Summary Modal */}
      {summaryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#e5e9f2] max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {lang === "ar" ? "تم إغلاق التمام الليلي" : "Roll Call Completed"}
              </h3>
              <button type="button" onClick={() => setSummaryModal(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-emerald-50">
                <div className="text-2xl font-extrabold text-emerald-700">+{summaryModal.excusedRefundedPoints}</div>
                <div className="text-xs text-emerald-800 mt-0.5">
                  {lang === "ar" ? "نقاط مُستردة (إجازة)" : "Pts Refunded (Leave)"}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50">
                <div className="text-2xl font-extrabold text-amber-700">{summaryModal.unexcusedForfeitedPoints}</div>
                <div className="text-xs text-amber-800 mt-0.5">
                  {lang === "ar" ? "نقاط مخصومة (غياب)" : "Pts Forfeited (Absent)"}
                </div>
              </div>
            </div>

            {summaryModal.details.length > 0 && (
              <div className="space-y-2 text-xs">
                {summaryModal.details.map((d, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-[#f8faff]">
                    <span className="font-bold text-slate-900">{t(d.studentName)}</span>
                    <span className={d.outcome === "Excused_Refund" ? "text-emerald-700 font-bold" : "text-red-600 font-bold"}>
                      {d.outcome === "Excused_Refund"
                        ? lang === "ar"
                          ? `رد +${d.points} نقطة`
                          : `Refunded +${d.points} pts`
                        : lang === "ar"
                        ? `إلغاء وجبة (${d.points} نقطة)`
                        : `Meal cancelled (${d.points} pts)`}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSummaryModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "تم" : "Done"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
