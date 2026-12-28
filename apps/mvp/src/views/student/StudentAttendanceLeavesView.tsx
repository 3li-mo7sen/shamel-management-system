import React, { useState } from "react";
import { CalendarDays, CheckCircle2, Moon, Plus, X } from "lucide-react";
import { QrCodeVisual } from "../../components/QrCodeVisual";
import { useShamel } from "../../store/ShamelContext";

export const StudentAttendanceLeavesView: React.FC = () => {
  const { currentUser, students, attendanceSession, leavePermits, lang, t, submitLeavePermit } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];
  const myRecord = attendanceSession.records.find((r) => r.studentId === student.id);
  const myPermits = leavePermits.filter((p) => p.studentId === student.id);

  const [tab, setTab] = useState<"qr" | "leaves">("qr");
  const [modalOpen, setModalOpen] = useState(false);
  const [startDate, setStartDate] = useState("2027-01-02");
  const [endDate, setEndDate] = useState("2027-01-04");
  const [reason, setReason] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    submitLeavePermit(student.id, startDate, endDate, reason.trim());
    setReason("");
    setModalOpen(false);
    setTab("leaves");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-[#e5e9f2] rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab("qr")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer ${
              tab === "qr" ? "bg-[#1a234e] text-white" : "text-slate-600"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            {lang === "ar" ? "رمز الليلة" : "Tonight's QR"}
          </button>
          <button
            type="button"
            onClick={() => setTab("leaves")}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer ${
              tab === "leaves" ? "bg-[#1a234e] text-white" : "text-slate-600"
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            {lang === "ar" ? "الإجازات" : "Leaves"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {lang === "ar" ? "طلب إجازة" : "Request Leave"}
        </button>
      </div>

      {tab === "qr" ? (
        <div className="max-w-md mx-auto bg-white rounded-3xl border border-[#e5e9f2] p-6 text-center space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">28 Dec 2026</span>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                attendanceSession.status === "Open"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {attendanceSession.status === "Open"
                ? lang === "ar"
                  ? "مفتوحة الآن"
                  : "Open"
                : lang === "ar"
                ? "مغلقة"
                : "Closed"}
            </span>
          </div>

          {myRecord?.tempQrToken ? (
            <>
              <div className="flex justify-center">
                <QrCodeVisual
                  token={myRecord.tempQrToken}
                  size={200}
                  burned={myRecord.status === "Present_QR" || myRecord.status === "Present_Manual"}
                  cancelled={myRecord.status === "Absent_Unauthorized"}
                  burnedLabel={
                    myRecord.status === "Absent_Unauthorized"
                      ? lang === "ar"
                        ? "غائب"
                        : "ABSENT"
                      : lang === "ar"
                      ? "تم التسجيل"
                      : "CHECKED IN"
                  }
                />
              </div>
              <div className="font-mono text-xs font-bold text-[#1a234e]">{myRecord.tempQrToken}</div>
              <div className="text-xs text-slate-500">
                {myRecord.status === "NotMarked"
                  ? lang === "ar"
                    ? "اعرض الرمز لمشرف المبنى"
                    : "Show to your building supervisor"
                  : myRecord.status === "Absent_Unauthorized"
                  ? lang === "ar"
                    ? "تم تسجيل غياب"
                    : "Marked absent"
                  : lang === "ar"
                  ? "تم تسجيل حضورك"
                  : "You're checked in"}
              </div>
            </>
          ) : (
            <div className="py-10 flex flex-col items-center gap-2 text-sm text-emerald-700 font-semibold">
              <CheckCircle2 className="w-10 h-10" />
              <span>{lang === "ar" ? "في إجازة معتمدة" : "On approved leave"}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {myPermits.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا توجد طلبات إجازة" : "No leave requests yet"}
            </div>
          ) : (
            myPermits.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {p.startDate} → {p.endDate}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{t(p.reason)}</div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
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
            ))
          )}
        </div>
      )}

      {/* Clean Request Leave Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#e5e9f2] max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "طلب إجازة مبيت" : "Request Leave"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {lang === "ar" ? "من" : "From"}
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {lang === "ar" ? "إلى" : "To"}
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {lang === "ar" ? "السبب" : "Reason"}
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={lang === "ar" ? "مثال: سفر عائلي" : "e.g., Family visit"}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer"
              >
                {lang === "ar" ? "إرسال الطلب" : "Submit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
