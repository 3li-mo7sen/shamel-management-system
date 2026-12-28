import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { MaintenanceTicket } from "../../types/shamel";

export const SupervisorInspectionView: React.FC = () => {
  const {
    currentUser,
    students,
    apartments,
    tickets,
    fines,
    clearances,
    lang,
    t,
    updateTicketStatus,
    recordDamageFine,
    issueClearance,
    createStudentAccount,
  } = useShamel();

  const [tab, setTab] = useState<"maintenance" | "clearance" | "students">("maintenance");
  const [fineModal, setFineModal] = useState(false);
  const [fineStudentId, setFineStudentId] = useState(students[0]?.id ?? "stu-1");
  const [fineDesc, setFineDesc] = useState("");
  const [fineAmount, setFineAmount] = useState("200");

  const [addStudentModal, setAddStudentModal] = useState(false);
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [nid, setNid] = useState("");

  const handleFine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fineDesc.trim()) return;
    recordDamageFine(fineStudentId, fineDesc.trim(), Math.max(50, Number(fineAmount) || 150));
    setFineDesc("");
    setFineModal(false);
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() || !nid.trim()) return;
    createStudentAccount(nameEn.trim(), nameAr.trim() || nameEn.trim(), nid.trim(), "Computers & Information", "الحاسبات والمعلومات");
    setNameEn("");
    setNameAr("");
    setNid("");
    setAddStudentModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-[#e5e9f2] rounded-xl p-1">
          {(
            [
              ["maintenance", { en: "Maintenance", ar: "الصيانة" }],
              ["clearance", { en: "Clearance", ar: "إخلاء الطرف" }],
              ["students", { en: "Students", ar: "الطلاب" }],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                tab === id ? "bg-[#1a234e] text-white" : "text-slate-600"
              }`}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {tab === "clearance" && (
          <button
            type="button"
            onClick={() => setFineModal(true)}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === "ar" ? "تسجيل غرامة تلف" : "Add Damage Fine"}
          </button>
        )}

        {tab === "students" && currentUser?.canManageStudents && (
          <button
            type="button"
            onClick={() => setAddStudentModal(true)}
            className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === "ar" ? "إضافة طالب" : "Add Student"}
          </button>
        )}
      </div>

      {tab === "maintenance" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {tickets.map((tk) => (
            <div key={tk.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900">{t(tk.description)}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {tk.category} · {lang === "ar" ? `شقة ${tk.apartmentNumber}` : `Apt ${tk.apartmentNumber}`}
                </div>
              </div>
              <select
                value={tk.status}
                onChange={(e) => updateTicketStatus(tk.id, e.target.value as MaintenanceTicket["status"])}
                className="px-3 py-1.5 rounded-xl border border-[#e5e9f2] text-xs font-bold bg-white cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === "clearance" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {clearances.map((clr) => {
            const stu = students.find((s) => s.id === clr.studentId);
            if (!stu) return null;
            const apt = apartments.find((a) => a.id === stu.apartmentId);
            const unpaid = fines.filter((f) => f.studentId === stu.id && !f.isPaid).length;
            return (
              <div key={clr.studentId} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{t(stu.fullName)}</div>
                  <div className="text-xs text-slate-400">
                    {lang === "ar" ? `شقة ${apt?.apartmentNumber}` : `Apt ${apt?.apartmentNumber}`}
                    {unpaid > 0 && (
                      <span className="text-red-600 font-bold">
                        {" "}
                        · {unpaid} {lang === "ar" ? "غرامة" : "fine"}
                      </span>
                    )}
                  </div>
                </div>
                {clr.status === "Cleared" ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    {lang === "ar" ? "تم الإخلاء" : "Cleared"}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => issueClearance(stu.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#1e2a63] text-white text-xs font-bold cursor-pointer"
                  >
                    {lang === "ar" ? "اعتماد الإخلاء" : "Approve"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "students" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {students.map((s) => {
            const apt = apartments.find((a) => a.id === s.apartmentId);
            return (
              <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{t(s.fullName)}</div>
                  <div className="text-xs text-slate-400">{t(s.college)} · {s.universityId}</div>
                </div>
                <span className="text-xs font-bold text-[#1a234e]">
                  {lang === "ar" ? `شقة ${apt?.apartmentNumber ?? "—"}` : `Apt ${apt?.apartmentNumber ?? "—"}`}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Damage Fine Modal */}
      {fineModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "غرامة تلفيات" : "Add Damage Fine"}</h3>
              <button type="button" onClick={() => setFineModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleFine} className="space-y-3">
              <select
                value={fineStudentId}
                onChange={(e) => setFineStudentId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm bg-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s.fullName)}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={fineDesc}
                onChange={(e) => setFineDesc(e.target.value)}
                placeholder={lang === "ar" ? "وصف التلف" : "Damage description"}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
              <input
                type="number"
                value={fineAmount}
                onChange={(e) => setFineAmount(e.target.value)}
                placeholder="200"
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-sm font-bold cursor-pointer"
              >
                {lang === "ar" ? "حفظ الغرامة" : "Save Fine"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {addStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "إضافة حساب طالب" : "Add Student"}</h3>
              <button type="button" onClick={() => setAddStudentModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateStudent} className="space-y-3">
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Full Name (EN)"}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
              <input
                type="text"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder={lang === "ar" ? "الاسم بالعربية" : "Full Name (AR)"}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
              <input
                type="text"
                value={nid}
                onChange={(e) => setNid(e.target.value)}
                placeholder={lang === "ar" ? "الرقم القومي" : "National ID"}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm font-mono"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer"
              >
                {lang === "ar" ? "إنشاء الحساب" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
