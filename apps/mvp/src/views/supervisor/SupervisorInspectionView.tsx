import React, { useState } from "react";
import { Plus, Upload, X } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { MaintenanceTicket } from "../../types/shamel";
import { compressImageFile } from "../../utils/imageUpload";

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

  const bldId = currentUser?.assignedBuildingId;
  const bldStudents = bldId ? students.filter((s) => s.buildingId === bldId) : students;
  const bldTickets = bldId ? tickets.filter((tk) => tk.buildingId === bldId) : tickets;

  const [tab, setTab] = useState<"maintenance" | "clearance" | "students">("maintenance");
  const [fineModal, setFineModal] = useState(false);
  const [fineStudentId, setFineStudentId] = useState("");
  const [fineDesc, setFineDesc] = useState("");
  const [fineAmount, setFineAmount] = useState("200");
  const [finePhoto, setFinePhoto] = useState("");

  const [addStuModal, setAddStuModal] = useState(false);
  const [stuForm, setStuForm] = useState({
    fullNameEn: "",
    fullNameAr: "",
    email: "",
    password: "",
    nationalId: "",
    gender: "M" as "M" | "F",
    collegeEn: "Computers & Information",
    phone: "",
  });

  const handleFine = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = fineStudentId || bldStudents[0]?.id;
    if (!targetId || !fineDesc.trim()) return;
    recordDamageFine(targetId, fineDesc.trim(), Math.max(10, Number(fineAmount) || 100), finePhoto || undefined);
    setFineDesc("");
    setFinePhoto("");
    setFineModal(false);
  };

  const handleCreateStu = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStudentAccount({
      fullNameEn: stuForm.fullNameEn,
      fullNameAr: stuForm.fullNameAr || stuForm.fullNameEn,
      email: stuForm.email,
      password: stuForm.password,
      nationalId: stuForm.nationalId,
      gender: stuForm.gender,
      collegeEn: stuForm.collegeEn,
      collegeAr: stuForm.collegeEn,
      academicLevelEn: "First Year",
      academicLevelAr: "الفرقة الأولى",
      phone: stuForm.phone,
      governorate: "Qena",
      city: "",
      distanceKm: 80,
      academicScore: 85,
      guardianName: "",
      guardianPhone: "",
    });
    if (res.ok) {
      setStuForm({
        fullNameEn: "",
        fullNameAr: "",
        email: "",
        password: "",
        nationalId: "",
        gender: "M",
        collegeEn: "Computers & Information",
        phone: "",
      });
      setAddStuModal(false);
    }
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

        {tab === "clearance" && bldStudents.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setFineStudentId(bldStudents[0]?.id ?? "");
              setFineModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === "ar" ? "تسجيل غرامة تلف" : "Add Damage Fine"}
          </button>
        )}

        {tab === "students" && currentUser?.canManageStudents && (
          <button
            type="button"
            onClick={() => setAddStuModal(true)}
            className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === "ar" ? "إضافة طالب" : "Add Student"}
          </button>
        )}
      </div>

      {tab === "maintenance" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {bldTickets.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا توجد بلاغات صيانة" : "No maintenance tickets"}
            </div>
          ) : (
            bldTickets.map((tk) => (
              <div key={tk.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {tk.photoDataUrl && (
                    <img src={tk.photoDataUrl} alt="Fault" className="w-12 h-12 rounded-xl object-cover border border-[#e5e9f2]" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t(tk.description)}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {tk.category} · {lang === "ar" ? `شقة ${tk.apartmentNumber}` : `Apt ${tk.apartmentNumber}`}
                    </div>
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
            ))
          )}
        </div>
      )}

      {tab === "clearance" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {bldStudents.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا يوجد طلاب في هذا المبنى" : "No residents in this building"}
            </div>
          ) : (
            bldStudents.map((stu) => {
              const clr = clearances.find((c) => c.studentId === stu.id);
              const apt = apartments.find((a) => a.id === stu.apartmentId);
              const unpaid = fines.filter((f) => f.studentId === stu.id && !f.isPaid).length;
              return (
                <div key={stu.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t(stu.fullName)}</div>
                    <div className="text-xs text-slate-400">
                      {lang === "ar" ? `شقة ${apt?.apartmentNumber ?? "—"}` : `Apt ${apt?.apartmentNumber ?? "—"}`}
                      {unpaid > 0 && (
                        <span className="text-red-600 font-bold">
                          {" "}
                          · {unpaid} {lang === "ar" ? "غرامة" : "fine"}
                        </span>
                      )}
                    </div>
                  </div>
                  {clr?.status === "Cleared" ? (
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
            })
          )}
        </div>
      )}

      {tab === "students" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {bldStudents.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا يوجد طلاب" : "No students yet"}
            </div>
          ) : (
            bldStudents.map((s) => {
              const apt = apartments.find((a) => a.id === s.apartmentId);
              return (
                <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t(s.fullName)}</div>
                    <div className="text-xs text-slate-400">
                      {t(s.college)} · {s.universityId}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#1a234e]">
                    {lang === "ar" ? `شقة ${apt?.apartmentNumber ?? "—"}` : `Apt ${apt?.apartmentNumber ?? "—"}`}
                  </span>
                </div>
              );
            })
          )}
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
                {bldStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s.fullName)}
                  </option>
                ))}
              </select>
              <input
                required
                type="text"
                value={fineDesc}
                onChange={(e) => setFineDesc(e.target.value)}
                placeholder={lang === "ar" ? "وصف التلف" : "Damage description"}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
              <input
                required
                type="number"
                value={fineAmount}
                onChange={(e) => setFineAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm"
              />
              <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-slate-300 cursor-pointer text-xs font-semibold text-slate-600">
                <Upload className="w-4 h-4 text-[#1a234e]" />
                {finePhoto ? (lang === "ar" ? "تم رفع الصورة ✓" : "Photo ready ✓") : lang === "ar" ? "صورة التلف (اختياري)" : "Damage Photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setFinePhoto(await compressImageFile(f, 520));
                  }}
                />
              </label>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-sm font-bold cursor-pointer">
                {lang === "ar" ? "حفظ الغرامة" : "Save Fine"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delegated Add Student Modal */}
      {addStuModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "إضافة حساب طالب" : "Add Student"}</h3>
              <button type="button" onClick={() => setAddStuModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateStu} className="space-y-3 text-sm">
              <input
                required
                placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Full Name (EN)"}
                value={stuForm.fullNameEn}
                onChange={(e) => setStuForm({ ...stuForm, fullNameEn: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
              />
              <input
                placeholder={lang === "ar" ? "الاسم بالعربية" : "Full Name (AR)"}
                value={stuForm.fullNameAr}
                onChange={(e) => setStuForm({ ...stuForm, fullNameAr: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
              />
              <input
                required
                type="email"
                placeholder={lang === "ar" ? "البريد الإلكتروني" : "Email"}
                value={stuForm.email}
                onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
              />
              <input
                required
                minLength={6}
                placeholder={lang === "ar" ? "كلمة المرور" : "Password"}
                value={stuForm.password}
                onChange={(e) => setStuForm({ ...stuForm, password: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] font-mono"
              />
              <input
                required
                placeholder={lang === "ar" ? "الرقم القومي" : "National ID"}
                value={stuForm.nationalId}
                onChange={(e) => setStuForm({ ...stuForm, nationalId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] font-mono"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer">
                {lang === "ar" ? "إنشاء الحساب" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
