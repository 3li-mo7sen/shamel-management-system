import React from "react";
import { AlertOctagon, CheckCircle2, ClipboardCheck, XCircle } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const SupervisorLeavesView: React.FC = () => {
  const { students, leavePermits, violations, lang, t, reviewLeavePermit } = useShamel();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "تصاريح الإجازات وسجل مخالفات الغياب" : "Overnight Leaves & Absence Violations"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "مراجعة طلبات المبيت الخارجي ومتابعة مخالفات الغياب بدون إذن (FR-21, FR-26, FR-29)"
            : "Approve/reject overnight leave permits and monitor unauthorized absence violations (FR-21, FR-26, FR-29)"}
        </p>
      </div>

      {/* All Leave Permits */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <ClipboardCheck className="w-4 h-4 text-[#1a234e]" />
          {lang === "ar" ? "طلبات تصاريح المبيت الخارجي" : "Overnight Leave Permits"}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الطالب" : "Student"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الفترة" : "Dates"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "السبب" : "Reason"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الحالة" : "Status"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "إجراء" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leavePermits.map((p) => {
                const stu = students.find((s) => s.id === p.studentId);
                return (
                  <tr key={p.id}>
                    <td className="py-3 font-bold text-slate-900">{stu ? t(stu.fullName) : p.studentId}</td>
                    <td className="py-3 font-mono text-slate-600">
                      {p.startDate} → {p.endDate}
                    </td>
                    <td className="py-3 text-slate-700">{t(p.reason)}</td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                          p.status === "Approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : p.status === "Rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 text-end">
                      {p.status === "Pending" ? (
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
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unauthorized Absence Violations Log */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <AlertOctagon className="w-4 h-4 text-red-600" />
          {lang === "ar" ? "سجل مخالفات الغياب الليلي بدون إذن" : "Unauthorized Overnight Absence Violations"}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">#</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الطالب" : "Student"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "التاريخ" : "Date"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "النقاط المصادرة" : "Forfeited Pts"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "التفاصيل" : "Notes"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {violations.map((v) => {
                const stu = students.find((s) => s.id === v.studentId);
                return (
                  <tr key={v.id}>
                    <td className="py-3 font-mono text-slate-500">{v.id}</td>
                    <td className="py-3 font-bold text-slate-900">{stu ? t(stu.fullName) : v.studentId}</td>
                    <td className="py-3 font-mono text-slate-600">{v.date}</td>
                    <td className="py-3 font-bold text-red-600">{v.forfeitedPoints} pts</td>
                    <td className="py-3 text-slate-700">{t(v.notes)}</td>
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
