import React, { useState } from "react";
import { Check, CheckCircle2, Play, QrCode, X } from "lucide-react";
import { QrCameraScanner } from "../../components/QrCameraScanner";
import { useShamel } from "../../store/ShamelContext";
import type { ReconciliationReport, StudentProfile } from "../../types/shamel";

export const SupervisorAttendanceView: React.FC = () => {
  const {
    currentUser,
    buildings,
    students,
    apartments,
    attendanceSessions,
    lang,
    t,
    openAttendanceSession,
    verifyAttendanceCode,
    markAttendanceManual,
    closeAttendanceSessionAndReconcile,
  } = useShamel();

  const bldId = currentUser?.assignedBuildingId ?? buildings[0]?.id ?? "";
  const activeSession = attendanceSessions.find((s) => s.buildingId === bldId && s.status === "Open");
  const latestSession = activeSession ?? attendanceSessions.find((s) => s.buildingId === bldId);

  const [scanInput, setScanInput] = useState("");
  const [matchedStudent, setMatchedStudent] = useState<StudentProfile | null>(null);
  const [summaryModal, setSummaryModal] = useState<ReconciliationReport | null>(null);

  const handleScan = (code?: string) => {
    const val = code ?? scanInput;
    if (!val.trim() || !bldId) return;
    const res = verifyAttendanceCode(bldId, val);
    if (res.student) setMatchedStudent(res.student);
    if (res.ok) setScanInput("");
  };

  const handleFinish = () => {
    if (!bldId) return;
    const rep = closeAttendanceSessionAndReconcile(bldId);
    if (rep) setSummaryModal(rep);
  };

  const isOpen = Boolean(activeSession);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold ${
            isOpen ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
          }`}
        >
          {isOpen ? (lang === "ar" ? "الجلسة مفتوحة" : "Roll Call Open") : lang === "ar" ? "لا توجد جلسة مفتوحة" : "No Open Session"}
        </span>

        {bldId &&
          (isOpen ? (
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
              onClick={() => openAttendanceSession(bldId)}
              className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              {lang === "ar" ? "بدء التمام الليلي" : "Start Roll Call"}
            </button>
          ))}
      </div>

      {/* Real Camera QR Scanner + Manual Input (Zero Fake Test Chips) */}
      {isOpen && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
          <QrCameraScanner lang={lang} onScan={(code) => handleScan(code)} />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleScan();
            }}
            className="flex flex-wrap gap-2"
          >
            <div className="flex-1 min-w-[200px] relative">
              <QrCode className="w-4 h-4 text-slate-400 absolute top-3 left-3.5" />
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder={lang === "ar" ? "أو أدخل كود QR / الرقم الجامعي" : "Or enter QR token / University ID"}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "تأكيد" : "Verify"}
            </button>
          </form>

          {matchedStudent && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {matchedStudent.photoDataUrl ? (
                  <img
                    src={matchedStudent.photoDataUrl}
                    alt={matchedStudent.fullName.en}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                ) : (
                  <span
                    className="w-12 h-12 rounded-xl text-sm font-bold text-white flex items-center justify-center"
                    style={{ backgroundColor: matchedStudent.avatarBg }}
                  >
                    {matchedStudent.avatarInitials}
                  </span>
                )}
                <div>
                  <div className="text-sm font-bold text-emerald-950">{t(matchedStudent.fullName)}</div>
                  <div className="text-xs text-emerald-700 font-mono">{matchedStudent.universityId}</div>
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

      {/* Resident Roll Call Roster */}
      {latestSession ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {latestSession.records.map((rec) => {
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
                  {stu.photoDataUrl ? (
                    <img src={stu.photoDataUrl} alt={stu.fullName.en} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                  ) : (
                    <span
                      className="w-10 h-10 rounded-xl text-xs font-bold text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: stu.avatarBg }}
                    >
                      {stu.avatarInitials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{t(stu.fullName)}</div>
                    <div className="text-xs text-slate-400">
                      {lang === "ar" ? `شقة ${apt?.apartmentNumber ?? "—"}` : `Apt ${apt?.apartmentNumber ?? "—"}`}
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
                        markAttendanceManual(bldId, stu.id, "Present_Manual");
                        setMatchedStudent(stu);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                        isPresent ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {lang === "ar" ? "حاضر" : "Present"}
                    </button>
                    <button
                      type="button"
                      disabled={!isOpen}
                      onClick={() => markAttendanceManual(bldId, stu.id, "Absent_Unauthorized")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 ${
                        isAbsent ? "bg-red-600 text-white" : "bg-slate-100 text-slate-600"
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
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-xs text-slate-400">
          {lang === "ar" ? "اضغط بدء التمام الليلي لفتح جلسة الحضور" : "Click Start Roll Call to open tonight's session"}
        </div>
      )}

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
                  {lang === "ar" ? "نقاط مُستردة" : "Pts Refunded"}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50">
                <div className="text-2xl font-extrabold text-amber-700">{summaryModal.unexcusedForfeitedPoints}</div>
                <div className="text-xs text-amber-800 mt-0.5">
                  {lang === "ar" ? "نقاط مخصومة" : "Pts Forfeited"}
                </div>
              </div>
            </div>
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
