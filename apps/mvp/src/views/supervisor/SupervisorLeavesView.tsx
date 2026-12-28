import React, { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const SupervisorLeavesView: React.FC = () => {
  const { currentUser, students, leavePermits, violations, lang, t, reviewLeavePermit } = useShamel();
  const [tab, setTab] = useState<"leaves" | "violations">("leaves");
  const bldId = currentUser?.assignedBuildingId;

  const filteredLeaves = bldId ? leavePermits.filter((p) => p.buildingId === bldId) : leavePermits;
  const filteredViolations = bldId ? violations.filter((v) => v.buildingId === bldId) : violations;

  return (
    <div className="space-y-5">
      <div className="inline-flex bg-white border border-[#e5e9f2] rounded-xl p-1">
        <button
          type="button"
          onClick={() => setTab("leaves")}
          className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
            tab === "leaves" ? "bg-[#1a234e] text-white" : "text-slate-600"
          }`}
        >
          {lang === "ar" ? "طلبات الإجازة" : "Leave Requests"}
        </button>
        <button
          type="button"
          onClick={() => setTab("violations")}
          className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
            tab === "violations" ? "bg-[#1a234e] text-white" : "text-slate-600"
          }`}
        >
          {lang === "ar" ? "سجل الغياب" : "Absence Log"}
        </button>
      </div>

      {tab === "leaves" ? (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {filteredLeaves.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا توجد طلبات إجازة" : "No leave requests"}
            </div>
          ) : (
            filteredLeaves.map((p) => {
              const stu = students.find((s) => s.id === p.studentId);
              return (
                <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{stu ? t(stu.fullName) : p.studentId}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {p.startDate} → {p.endDate} · {t(p.reason)}
                    </div>
                  </div>
                  {p.status === "Pending" ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => reviewLeavePermit(p.id, "Approved")}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {lang === "ar" ? "قبول" : "Approve"}
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewLeavePermit(p.id, "Rejected")}
                        className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {lang === "ar" ? "رفض" : "Reject"}
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        p.status === "Approved" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                      }`}
                    >
                      {p.status}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {filteredViolations.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا توجد مخالفات مسجلة" : "No violations logged"}
            </div>
          ) : (
            filteredViolations.map((v) => {
              const stu = students.find((s) => s.id === v.studentId);
              return (
                <div key={v.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{stu ? t(stu.fullName) : v.studentId}</div>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">{v.date}</div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
                    −{v.forfeitedPoints} pts
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
