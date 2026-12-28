import React from "react";
import { CheckCircle2, Moon, XCircle } from "lucide-react";
import { getTodayDate, useShamel } from "../../store/ShamelContext";

export const SupervisorDashboardView: React.FC = () => {
  const {
    currentUser,
    buildings,
    students,
    apartments,
    attendanceSessions,
    leavePermits,
    lang,
    t,
    setActiveTab,
    openAttendanceSession,
    reviewLeavePermit,
  } = useShamel();

  const bldId = currentUser?.assignedBuildingId ?? buildings[0]?.id ?? "";
  const building = buildings.find((b) => b.id === bldId);
  const bldStudents = students.filter((s) => s.buildingId === bldId);
  const activeSession = attendanceSessions.find((s) => s.buildingId === bldId && s.status === "Open");
  const latestSession = activeSession ?? attendanceSessions.find((s) => s.buildingId === bldId);

  const records = latestSession?.records ?? [];
  const present = records.filter((r) => r.status === "Present_QR" || r.status === "Present_Manual").length;
  const absent = records.filter((r) => r.status === "Absent_Unauthorized").length;
  const excused = records.filter((r) => r.status === "Excused_Leave").length;
  const pendingLeaves = leavePermits.filter((p) => p.status === "Pending" && (!bldId || p.buildingId === bldId));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {building ? t(building.name) : lang === "ar" ? "لا يوجد مبنى مخصص" : "No Building Assigned"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-mono">{getTodayDate()}</p>
        </div>

        {bldId && (
          <button
            type="button"
            onClick={() => {
              if (!activeSession) openAttendanceSession(bldId);
              setActiveTab("sup-attendance");
            }}
            className="px-4 py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Moon className="w-4 h-4" />
            {activeSession
              ? lang === "ar"
                ? "متابعة التمام الليلي"
                : "Open Roll Call"
              : lang === "ar"
              ? "بدء التمام الليلي"
              : "Start Roll Call"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: { en: "Present", ar: "حاضر" }, val: present, color: "text-emerald-700" },
          { label: { en: "Absent", ar: "غائب" }, val: absent, color: "text-red-600" },
          { label: { en: "On Leave", ar: "إجازة" }, val: excused, color: "text-[#1a234e]" },
        ].map((k, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
            <div className="text-xs text-slate-500">{t(k.label)}</div>
            <div className={`text-3xl font-extrabold mt-1 ${k.color}`}>{k.val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          <div className="p-4 font-bold text-sm text-slate-900">
            {lang === "ar" ? "سكان المبنى" : "Building Residents"} ({bldStudents.length})
          </div>
          {bldStudents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا يوجد طلاب مسكّنون في هذا المبنى بعد" : "No residents allocated yet"}
            </div>
          ) : (
            bldStudents.map((stu) => {
              const apt = apartments.find((a) => a.id === stu.apartmentId);
              const rec = records.find((r) => r.studentId === stu.id);
              return (
                <div key={stu.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {stu.photoDataUrl ? (
                      <img src={stu.photoDataUrl} alt={stu.fullName.en} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                    ) : (
                      <span
                        className="w-9 h-9 rounded-lg text-xs font-bold text-white flex items-center justify-center shrink-0"
                        style={{ backgroundColor: stu.avatarBg }}
                      >
                        {stu.avatarInitials}
                      </span>
                    )}
                    <div>
                      <div className="text-sm font-bold text-slate-900">{t(stu.fullName)}</div>
                      <div className="text-xs text-slate-400">
                        {lang === "ar" ? `شقة ${apt?.apartmentNumber ?? "—"}` : `Apt ${apt?.apartmentNumber ?? "—"}`}
                      </div>
                    </div>
                  </div>
                  {rec && (
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        rec.status === "Present_QR" || rec.status === "Present_Manual"
                          ? "bg-emerald-50 text-emerald-700"
                          : rec.status === "Absent_Unauthorized"
                          ? "bg-red-50 text-red-700"
                          : rec.status === "Excused_Leave"
                          ? "bg-indigo-50 text-[#1a234e]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {rec.status === "Present_QR" || rec.status === "Present_Manual"
                        ? lang === "ar"
                          ? "حاضر"
                          : "Present"
                        : rec.status === "Absent_Unauthorized"
                        ? lang === "ar"
                          ? "غائب"
                          : "Absent"
                        : rec.status === "Excused_Leave"
                        ? lang === "ar"
                          ? "إجازة"
                          : "On Leave"
                        : lang === "ar"
                        ? "لم يُسجّل"
                        : "Pending"}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-3 h-fit">
          <h3 className="text-sm font-bold text-slate-900">
            {lang === "ar" ? "طلبات إجازة معلقة" : "Pending Leaves"}
          </h3>
          {pendingLeaves.length === 0 ? (
            <div className="text-xs text-slate-400 py-4 text-center">
              {lang === "ar" ? "لا توجد طلبات معلقة" : "No pending requests"}
            </div>
          ) : (
            pendingLeaves.map((p) => {
              const stu = students.find((s) => s.id === p.studentId);
              return (
                <div key={p.id} className="p-3.5 rounded-xl bg-[#f8faff] border border-[#e5e9f2] space-y-2.5">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{stu ? t(stu.fullName) : ""}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {p.startDate} → {p.endDate}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => reviewLeavePermit(p.id, "Approved")}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === "ar" ? "قبول" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewLeavePermit(p.id, "Rejected")}
                      className="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 text-red-600 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {lang === "ar" ? "رفض" : "Reject"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
