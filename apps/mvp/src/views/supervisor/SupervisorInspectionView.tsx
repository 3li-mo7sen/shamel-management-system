import React, { useState } from "react";
import { FileCheck2, Hammer, ShieldAlert, UserPlus, Wrench } from "lucide-react";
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

  const [fineStudentId, setFineStudentId] = useState(students[0]?.id ?? "stu-1");
  const [fineDesc, setFineDesc] = useState("");
  const [fineAmount, setFineAmount] = useState("200");

  // Delegated Student Account Creation (FR-04)
  const [newStuNameEn, setNewStuNameEn] = useState("");
  const [newStuNameAr, setNewStuNameAr] = useState("");
  const [newStuNid, setNewStuNid] = useState("");

  const handleRecordFine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fineDesc.trim()) return;
    recordDamageFine(fineStudentId, fineDesc.trim(), Math.max(50, Number(fineAmount) || 150));
    setFineDesc("");
  };

  const handleDelegatedCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuNameEn.trim() || !newStuNid.trim()) return;
    createStudentAccount(
      newStuNameEn.trim(),
      newStuNameAr.trim() || newStuNameEn.trim(),
      newStuNid.trim(),
      "Computers & Information",
      "الحاسبات والمعلومات"
    );
    setNewStuNameEn("");
    setNewStuNameAr("");
    setNewStuNid("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "الصيانة وفحص الشقق وإخلاء الطرف الإلكتروني" : "Maintenance, Inspection & Electronic Clearance"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "متابعة بلاغات صيانة الشقق، تسجيل التلفيات والغرامات، وإصدار إخلاء الطرف الإلكتروني (FR-35..FR-37)"
            : "Update apartment maintenance tickets, record end-of-year damage fines, and verify clearance gates (FR-35..FR-37)"}
        </p>
      </div>

      {/* Maintenance Tickets Queue (FR-35) */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Wrench className="w-4 h-4 text-[#1a234e]" />
          {lang === "ar" ? "بلاغات الصيانة الواردة (FR-35)" : "Building Maintenance Tickets (FR-35)"}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">#</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الشقة" : "Apt"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "النوع" : "Category"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الوصف" : "Description"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "تحديث الحالة" : "Update Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tickets.map((tk) => (
                <tr key={tk.id}>
                  <td className="py-3 font-mono font-bold text-slate-700">{tk.id}</td>
                  <td className="py-3 font-semibold">{tk.apartmentNumber}</td>
                  <td className="py-3">{tk.category}</td>
                  <td className="py-3 text-slate-800">{t(tk.description)}</td>
                  <td className="py-3 text-end">
                    <select
                      value={tk.status}
                      onChange={(e) => updateTicketStatus(tk.id, e.target.value as MaintenanceTicket["status"])}
                      className="px-2.5 py-1 rounded-lg border border-[#e5e9f2] bg-white font-semibold text-xs cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* End-of-Year Inspection & Electronic Clearance Gate */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <FileCheck2 className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "بوابة إخلاء الطرف الإلكتروني (FR-37)" : "Electronic Clearance Gate (FR-37)"}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الطالب" : "Student"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الشقة" : "Apt"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "غرامات غير مسددة" : "Unpaid Fines"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الحالة" : "Status"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "إصدار الشهادة" : "Issue Clearance"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clearances.map((clr) => {
                  const stu = students.find((s) => s.id === clr.studentId);
                  if (!stu) return null;
                  const apt = apartments.find((a) => a.id === stu.apartmentId);
                  const unpaidFines = fines.filter((f) => f.studentId === stu.id && !f.isPaid).length;
                  return (
                    <tr key={clr.studentId}>
                      <td className="py-3 font-bold text-slate-900">{t(stu.fullName)}</td>
                      <td className="py-3">{apt?.apartmentNumber ?? "—"}</td>
                      <td className="py-3 font-bold text-red-600">{unpaidFines}</td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                            clr.status === "Cleared"
                              ? "bg-emerald-50 text-emerald-700"
                              : clr.status === "Blocked"
                              ? "bg-red-50 text-red-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {clr.status}
                        </span>
                      </td>
                      <td className="py-3 text-end">
                        {clr.status === "Cleared" ? (
                          <span className="font-mono text-[11px] text-emerald-700 font-bold">
                            {clr.certificateCode}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => issueClearance(stu.id)}
                            className="px-3 py-1 rounded-lg bg-[#1e2a63] hover:bg-[#151e49] text-white font-bold cursor-pointer"
                          >
                            {lang === "ar" ? "إصدار إخلاء طرف" : "Issue Clearance"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Record Damage Fine Form (FR-36) */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Hammer className="w-4 h-4 text-amber-700" />
            {lang === "ar" ? "تسجيل تلفيات شقة (FR-36)" : "Record Apartment Damage Fine (FR-36)"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {lang === "ar"
              ? "تسجيل أي غرامة يوقف إخلاء الطرف الإلكتروني للطالب تلقائياً حتى السداد."
              : "Recording a damage fine automatically blocks electronic clearance until settled via Fawry."}
          </p>
          <form onSubmit={handleRecordFine} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {lang === "ar" ? "الطالب" : "Resident Student"}
              </label>
              <select
                value={fineStudentId}
                onChange={(e) => setFineStudentId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm bg-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s.fullName)} ({s.universityId})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {lang === "ar" ? "وصف التلف" : "Damage Description"}
              </label>
              <input
                type="text"
                value={fineDesc}
                onChange={(e) => setFineDesc(e.target.value)}
                placeholder={lang === "ar" ? "مثال: كسر باب دولاب الشقة" : "e.g., Broken apartment wardrobe hinge"}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {lang === "ar" ? "قيمة الغرامة (ج.م)" : "Fine Amount (EGP)"}
              </label>
              <input
                type="number"
                value={fineAmount}
                onChange={(e) => setFineAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "تسجيل الغرامة وإيقاف إخلاء الطرف" : "Record Fine & Block Clearance"}
            </button>
          </form>
        </div>
      </div>

      {/* Delegated Student Account Creation (FR-03 / FR-04) */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "إدارة حسابات الطلاب المفوّضة (FR-04)" : "Delegated Student Account Provisioning (FR-04)"}
          </h2>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              currentUser?.canManageStudents ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}
          >
            {currentUser?.canManageStudents
              ? lang === "ar"
                ? "مفوّض من الإدارة ✓"
                : "Delegation Active (FR-03) ✓"
              : lang === "ar"
              ? "الصلاحية مسحوبة من الإدارة"
              : "Delegation Revoked by Admin"}
          </span>
        </div>

        {currentUser?.canManageStudents ? (
          <form onSubmit={handleDelegatedCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={newStuNameEn}
              onChange={(e) => setNewStuNameEn(e.target.value)}
              placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Full Name (EN)"}
              className="px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
            />
            <input
              type="text"
              value={newStuNameAr}
              onChange={(e) => setNewStuNameAr(e.target.value)}
              placeholder={lang === "ar" ? "الاسم بالعربية" : "Full Name (AR)"}
              className="px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
            />
            <input
              type="text"
              value={newStuNid}
              onChange={(e) => setNewStuNid(e.target.value)}
              placeholder={lang === "ar" ? "الرقم القومي (14 رقم)" : "14-Digit National ID"}
              className="px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm font-mono"
            />
            <button
              type="submit"
              className="py-2 px-4 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
            >
              {lang === "ar" ? "إنشاء حساب طالب" : "Provision Student"}
            </button>
          </form>
        ) : (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            {lang === "ar"
              ? "قامت الإدارة بسحب صلاحية إنشاء حسابات الطلاب لهذا المشرف. يمكنك إعادة تفعيلها من بوابة الإدارة."
              : "Admin has revoked Student account delegation for this supervisor. Re-enable it in Admin → System Management."}
          </div>
        )}
      </div>
    </div>
  );
};
