import React, { useState } from "react";
import { CheckCircle2, Plus, Receipt, Trash2, Upload, UserPlus, X } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { MaintenanceTicket, MenuComponent } from "../../types/shamel";
import { compressImageFile } from "../../utils/imageUpload";

export const AdminManagementView: React.FC = () => {
  const {
    users,
    students,
    buildings,
    apartments,
    menuComponents,
    invoices,
    tickets,
    violations,
    lang,
    t,
    createStaffAccount,
    createStudentAccount,
    toggleUserActive,
    toggleSupervisorDelegation,
    createMenuComponent,
    updateMenuPrice,
    deleteMenuComponent,
    generateMonthlyInvoices,
    confirmInvoicePayment,
    updateTicketStatus,
  } = useShamel();

  const [tab, setTab] = useState<"users" | "menu" | "billing" | "ops">("users");
  const [staffModal, setStaffModal] = useState(false);
  const [studentModal, setStudentModal] = useState(false);
  const [menuModal, setMenuModal] = useState(false);
  const [billingMonth, setBillingMonth] = useState("2027-01");

  const [staffForm, setStaffForm] = useState({
    fullNameEn: "",
    fullNameAr: "",
    email: "",
    password: "",
    role: "supervisor" as "supervisor" | "cafeteria" | "admin",
    assignedBuildingId: "",
    canManageStudents: true,
  });

  const [stuForm, setStuForm] = useState({
    fullNameEn: "",
    fullNameAr: "",
    email: "",
    password: "",
    nationalId: "",
    gender: "M" as "M" | "F",
    collegeEn: "Computers & Information",
    collegeAr: "الحاسبات والمعلومات",
    academicLevelEn: "Third Year",
    academicLevelAr: "الفرقة الثالثة",
    phone: "",
    governorate: "Qena",
    city: "",
    distanceKm: "90",
    academicScore: "88",
    guardianName: "",
    guardianPhone: "",
    photoDataUrl: "",
  });

  const [menuForm, setMenuForm] = useState({
    nameEn: "",
    nameAr: "",
    category: "main" as MenuComponent["category"],
    pointPrice: "50",
    portionDescEn: "",
    portionDescAr: "",
    ingredientQty: "200",
    ingredientUnitEn: "g",
    ingredientUnitAr: "جم",
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStaffAccount({
      ...staffForm,
      assignedBuildingId: staffForm.assignedBuildingId || buildings[0]?.id,
    });
    if (res.ok) {
      setStaffForm({
        fullNameEn: "",
        fullNameAr: "",
        email: "",
        password: "",
        role: "supervisor",
        assignedBuildingId: "",
        canManageStudents: true,
      });
      setStaffModal(false);
    }
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStudentAccount({
      ...stuForm,
      distanceKm: Number(stuForm.distanceKm) || 0,
      academicScore: Number(stuForm.academicScore) || 0,
      photoDataUrl: stuForm.photoDataUrl || undefined,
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
        collegeAr: "الحاسبات والمعلومات",
        academicLevelEn: "Third Year",
        academicLevelAr: "الفرقة الثالثة",
        phone: "",
        governorate: "Qena",
        city: "",
        distanceKm: "90",
        academicScore: "88",
        guardianName: "",
        guardianPhone: "",
        photoDataUrl: "",
      });
      setStudentModal(false);
    }
  };

  const handleAddMenu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuForm.nameEn.trim() && !menuForm.nameAr.trim()) return;
    createMenuComponent({
      nameEn: menuForm.nameEn || menuForm.nameAr,
      nameAr: menuForm.nameAr || menuForm.nameEn,
      category: menuForm.category,
      pointPrice: Number(menuForm.pointPrice) || 20,
      portionDescEn: menuForm.portionDescEn || menuForm.portionDescAr,
      portionDescAr: menuForm.portionDescAr || menuForm.portionDescEn,
      ingredientQty: Number(menuForm.ingredientQty) || 1,
      ingredientUnitEn: menuForm.ingredientUnitEn,
      ingredientUnitAr: menuForm.ingredientUnitAr,
    });
    setMenuForm({
      nameEn: "",
      nameAr: "",
      category: "main",
      pointPrice: "50",
      portionDescEn: "",
      portionDescAr: "",
      ingredientQty: "200",
      ingredientUnitEn: "g",
      ingredientUnitAr: "جم",
    });
    setMenuModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-white border border-[#e5e9f2] rounded-xl p-1 gap-1">
          {(
            [
              ["users", { en: "Users & Staff", ar: "المستخدمون" }],
              ["menu", { en: "Daily Menu", ar: "قائمة الوجبات" }],
              ["billing", { en: "Monthly Bills", ar: "الفواتير" }],
              ["ops", { en: "Tickets & Logs", ar: "الصيانة والمخالفات" }],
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

        {tab === "users" && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStaffModal(true)}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#e5e9f2] hover:border-[#1a234e] text-xs font-bold text-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {lang === "ar" ? "إضافة موظف" : "Add Staff"}
            </button>
            <button
              type="button"
              onClick={() => setStudentModal(true)}
              className="px-3.5 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === "ar" ? "إضافة طالب" : "Add Student"}
            </button>
          </div>
        )}

        {tab === "menu" && (
          <button
            type="button"
            onClick={() => setMenuModal(true)}
            className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === "ar" ? "إضافة صنف" : "Add Menu Item"}
          </button>
        )}

        {tab === "billing" && (
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={billingMonth}
              onChange={(e) => setBillingMonth(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#e5e9f2] bg-white text-xs font-mono"
            />
            <button
              type="button"
              onClick={() => generateMonthlyInvoices(billingMonth)}
              className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5" />
              {lang === "ar" ? "إصدار فواتير الشهر" : "Generate Invoices"}
            </button>
          </div>
        )}
      </div>

      {/* USERS TAB */}
      {tab === "users" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {users.map((u) => {
            const stu = students.find((s) => s.id === u.studentId);
            const bld = buildings.find((b) => b.id === (u.assignedBuildingId || stu?.buildingId));
            const apt = apartments.find((a) => a.id === stu?.apartmentId);
            return (
              <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {stu?.photoDataUrl ? (
                    <img src={stu.photoDataUrl} alt={u.fullName.en} className="w-9 h-9 rounded-lg object-cover" />
                  ) : (
                    <span
                      className="w-9 h-9 rounded-lg text-xs font-bold text-white flex items-center justify-center"
                      style={{ backgroundColor: u.avatarBg }}
                    >
                      {u.avatarInitials}
                    </span>
                  )}
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t(u.fullName)}</div>
                    <div className="text-xs text-slate-400">
                      <span className="font-mono">{u.email}</span>
                      {bld && ` · ${t(bld.name)}`}
                      {apt && ` · Apt ${apt.apartmentNumber}`}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#1a234e] text-[10px] font-bold uppercase">
                    {u.role}
                  </span>
                  {u.role === "supervisor" && (
                    <button
                      type="button"
                      onClick={() => toggleSupervisorDelegation(u.id)}
                      className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                        u.canManageStudents ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {u.canManageStudents
                        ? lang === "ar"
                          ? "إضافة طلاب: مفعّل"
                          : "Add Students: ON"
                        : lang === "ar"
                        ? "إضافة طلاب: مغلق"
                        : "Add Students: OFF"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleUserActive(u.id)}
                    className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                      u.isActive ? "bg-slate-100 text-slate-700" : "bg-red-50 text-red-700"
                    }`}
                  >
                    {u.isActive ? (lang === "ar" ? "نشط" : "Active") : lang === "ar" ? "موقوف" : "Disabled"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MENU TAB */}
      {tab === "menu" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {menuComponents.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا توجد أصناف في القائمة بعد" : "No menu items yet"}
            </div>
          ) : (
            menuComponents.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{t(c.name)}</div>
                  <div className="text-xs text-slate-400">{t(c.portionDesc)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMenuPrice(c.id, c.pointPrice - 5)}
                    className="w-8 h-8 rounded-xl border border-[#e5e9f2] font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-16 text-center text-sm font-extrabold text-[#1a234e]">{c.pointPrice} pts</span>
                  <button
                    type="button"
                    onClick={() => updateMenuPrice(c.id, c.pointPrice + 5)}
                    className="w-8 h-8 rounded-xl bg-[#1a234e] text-white font-bold cursor-pointer"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMenuComponent(c.id)}
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* BILLING TAB */}
      {tab === "billing" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {invoices.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar"
                ? "لا توجد فواتير بعد. اختر الشهر واضغط إصدار فواتير الشهر."
                : "No invoices yet. Select a month and click Generate Invoices."}
            </div>
          ) : (
            invoices.map((inv) => {
              const stu = students.find((s) => s.id === inv.studentId);
              return (
                <div key={inv.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{stu ? t(stu.fullName) : inv.studentId}</div>
                    <div className="text-xs text-slate-400 font-mono">
                      {inv.billingMonth} · Fawry {inv.fawryReferenceCode} · ({inv.baseFeeX} − {inv.savedPointsValueY})
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-slate-900">{inv.netFee} EGP</span>
                    {inv.paymentStatus === "Paid" ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {lang === "ar" ? "مدفوعة" : "Paid"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => confirmInvoicePayment(inv.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        {lang === "ar" ? "تأكيد السداد" : "Confirm Paid"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TICKETS & VIOLATIONS TAB */}
      {tab === "ops" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {lang === "ar" ? "بلاغات الصيانة" : "Maintenance Tickets"} ({tickets.length})
            </div>
            {tickets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">—</div>
            ) : (
              tickets.map((tk) => (
                <div key={tk.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t(tk.description)}</div>
                    <div className="text-xs text-slate-400">
                      {tk.category} · Apt {tk.apartmentNumber}
                    </div>
                  </div>
                  <select
                    value={tk.status}
                    onChange={(e) => updateTicketStatus(tk.id, e.target.value as MaintenanceTicket["status"])}
                    className="px-2.5 py-1.5 rounded-xl border border-[#e5e9f2] text-xs font-bold bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
            <div className="p-4 font-bold text-sm text-slate-900">
              {lang === "ar" ? "مخالفات الغياب" : "Absence Violations"} ({violations.length})
            </div>
            {violations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">—</div>
            ) : (
              violations.map((v) => {
                const stu = students.find((s) => s.id === v.studentId);
                return (
                  <div key={v.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{stu ? t(stu.fullName) : v.studentId}</div>
                      <div className="text-xs text-slate-400 font-mono">{v.date}</div>
                    </div>
                    <span className="text-xs font-bold text-red-600">−{v.forfeitedPoints} pts</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ADD STAFF MODAL */}
      {staffModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "إضافة موظف جديد" : "Create Staff Account"}</h3>
              <button type="button" onClick={() => setStaffModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStaff} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Full Name (EN)"}
                  value={staffForm.fullNameEn}
                  onChange={(e) => setStaffForm({ ...staffForm, fullNameEn: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  placeholder={lang === "ar" ? "الاسم بالعربية" : "Full Name (AR)"}
                  value={staffForm.fullNameAr}
                  onChange={(e) => setStaffForm({ ...staffForm, fullNameAr: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <input
                required
                type="email"
                placeholder={lang === "ar" ? "البريد الإلكتروني" : "Email"}
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
              />
              <input
                required
                minLength={6}
                type="text"
                placeholder={lang === "ar" ? "كلمة المرور" : "Password (min 6 chars)"}
                value={staffForm.password}
                onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] font-mono"
              />
              <select
                value={staffForm.role}
                onChange={(e) =>
                  setStaffForm({ ...staffForm, role: e.target.value as "supervisor" | "cafeteria" | "admin" })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] bg-white"
              >
                <option value="supervisor">{lang === "ar" ? "مشرف مبنى" : "Building Supervisor"}</option>
                <option value="cafeteria">{lang === "ar" ? "موظف مطعم" : "Cafeteria Staff"}</option>
                <option value="admin">{lang === "ar" ? "مدير نظام" : "Admin"}</option>
              </select>
              {staffForm.role === "supervisor" && (
                <>
                  <select
                    value={staffForm.assignedBuildingId || buildings[0]?.id || ""}
                    onChange={(e) => setStaffForm({ ...staffForm, assignedBuildingId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] bg-white"
                  >
                    {buildings.length === 0 ? (
                      <option value="">{lang === "ar" ? "أضف مبنى أولاً" : "Add a building first"}</option>
                    ) : (
                      buildings.map((b) => (
                        <option key={b.id} value={b.id}>
                          {t(b.name)}
                        </option>
                      ))
                    )}
                  </select>
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={staffForm.canManageStudents}
                      onChange={(e) => setStaffForm({ ...staffForm, canManageStudents: e.target.checked })}
                    />
                    {lang === "ar" ? "السماح بإنشاء حسابات الطلاب" : "Allow managing student accounts"}
                  </label>
                </>
              )}
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer">
                {lang === "ar" ? "إنشاء الحساب" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD STUDENT MODAL */}
      {studentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "إضافة حساب طالب" : "Create Student Account"}</h3>
              <button type="button" onClick={() => setStudentModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStudent} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Full Name (EN)"}
                  value={stuForm.fullNameEn}
                  onChange={(e) => setStuForm({ ...stuForm, fullNameEn: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  placeholder={lang === "ar" ? "الاسم بالعربية" : "Full Name (AR)"}
                  value={stuForm.fullNameAr}
                  onChange={(e) => setStuForm({ ...stuForm, fullNameAr: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="email"
                  placeholder={lang === "ar" ? "البريد الإلكتروني" : "Email"}
                  value={stuForm.email}
                  onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  required
                  minLength={6}
                  placeholder={lang === "ar" ? "كلمة المرور" : "Password"}
                  value={stuForm.password}
                  onChange={(e) => setStuForm({ ...stuForm, password: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2] font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder={lang === "ar" ? "الرقم القومي" : "National ID"}
                  value={stuForm.nationalId}
                  onChange={(e) => setStuForm({ ...stuForm, nationalId: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2] font-mono"
                />
                <select
                  value={stuForm.gender}
                  onChange={(e) => setStuForm({ ...stuForm, gender: e.target.value as "M" | "F" })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2] bg-white"
                >
                  <option value="M">{lang === "ar" ? "بنين" : "Male"}</option>
                  <option value="F">{lang === "ar" ? "بنات" : "Female"}</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder={lang === "ar" ? "الكلية" : "College"}
                  value={lang === "ar" ? stuForm.collegeAr : stuForm.collegeEn}
                  onChange={(e) => setStuForm({ ...stuForm, collegeEn: e.target.value, collegeAr: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  placeholder={lang === "ar" ? "الهاتف" : "Phone"}
                  value={stuForm.phone}
                  onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-slate-300 cursor-pointer text-xs font-semibold text-slate-600">
                <Upload className="w-4 h-4 text-[#1a234e]" />
                {stuForm.photoDataUrl ? (lang === "ar" ? "تم رفع الصورة ✓" : "Photo ready ✓") : lang === "ar" ? "صورة الطالب (اختياري)" : "Student Photo (optional)"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const d = await compressImageFile(f, 480);
                      setStuForm((p) => ({ ...p, photoDataUrl: d }));
                    }
                  }}
                />
              </label>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer">
                {lang === "ar" ? "إنشاء حساب الطالب" : "Create Student"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD MENU ITEM MODAL */}
      {menuModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "إضافة صنف غذائي" : "Add Menu Item"}</h3>
              <button type="button" onClick={() => setMenuModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddMenu} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder={lang === "ar" ? "الاسم بالعربية" : "Name (AR)"}
                  value={menuForm.nameAr}
                  onChange={(e) => setMenuForm({ ...menuForm, nameAr: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  required
                  placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Name (EN)"}
                  value={menuForm.nameEn}
                  onChange={(e) => setMenuForm({ ...menuForm, nameEn: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <input
                placeholder={lang === "ar" ? "وصف الحصة (مثال: 250 جم دجاج + أرز)" : "Portion (e.g., 250g chicken + rice)"}
                value={lang === "ar" ? menuForm.portionDescAr : menuForm.portionDescEn}
                onChange={(e) =>
                  setMenuForm({ ...menuForm, portionDescEn: e.target.value, portionDescAr: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  required
                  type="number"
                  placeholder={lang === "ar" ? "النقاط" : "Points"}
                  value={menuForm.pointPrice}
                  onChange={(e) => setMenuForm({ ...menuForm, pointPrice: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  required
                  type="number"
                  placeholder={lang === "ar" ? "الكمية" : "Qty"}
                  value={menuForm.ingredientQty}
                  onChange={(e) => setMenuForm({ ...menuForm, ingredientQty: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  required
                  placeholder={lang === "ar" ? "الوحدة (جم)" : "Unit (g)"}
                  value={lang === "ar" ? menuForm.ingredientUnitAr : menuForm.ingredientUnitEn}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, ingredientUnitEn: e.target.value, ingredientUnitAr: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer">
                {lang === "ar" ? "حفظ الصنف" : "Save Item"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
