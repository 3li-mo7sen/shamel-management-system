import React, { useState } from "react";
import { Building2, CreditCard, ShieldCheck, UtensilsCrossed } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const AdminManagementView: React.FC = () => {
  const {
    users,
    students,
    buildings,
    apartments,
    menuComponents,
    invoices,
    lang,
    t,
    toggleSupervisorDelegation,
    updateMenuPrice,
  } = useShamel();

  const [section, setSection] = useState<"students" | "rbac" | "menus" | "fawry">("students");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "إدارة النظام والصلاحيات والقوائم" : "System Management, RBAC & Menus"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "إدارة الطلاب والمباني والشقق، تفويض صلاحيات المشرفين (FR-03)، تسعير مكونات التغذية (FR-13)، وفواتير فوري"
            : "Manage residents, 2-level apartments, supervisor delegation (FR-03), daily menu pricing (FR-13), and Fawry invoices"}
        </p>
      </div>

      {/* Mariam-style Pill Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["students", { en: "Students & Apartments", ar: "الطلاب والشقق" }, Building2],
            ["rbac", { en: "Users & RBAC Delegation", ar: "المستخدمون وتفويض الصلاحيات" }, ShieldCheck],
            ["menus", { en: "Daily Menu Pricing (FR-13)", ar: "أسعار مكونات الوجبات" }, UtensilsCrossed],
            ["fawry", { en: "Payments & Fawry (FR-33)", ar: "المدفوعات وفوري" }, CreditCard],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              section === id
                ? "bg-[#111827] text-white"
                : "bg-white border border-[#e5e9f2] text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {t(label)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {section === "students" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الاسم" : "Name"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الرقم الجامعي" : "University ID"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الكلية" : "College"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المبنى" : "Building"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الشقة" : "Apartment"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "رصيد النقاط" : "Points Balance"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => {
                  const b = buildings.find((x) => x.id === s.buildingId);
                  const a = apartments.find((x) => x.id === s.apartmentId);
                  return (
                    <tr key={s.id}>
                      <td className="py-3 font-bold text-slate-900">{t(s.fullName)}</td>
                      <td className="py-3 font-mono text-slate-600">{s.universityId}</td>
                      <td className="py-3 text-slate-700">{t(s.college)}</td>
                      <td className="py-3 font-semibold text-slate-800">{b ? t(b.name) : "—"}</td>
                      <td className="py-3 font-bold text-[#1a234e]">{a?.apartmentNumber ?? "—"}</td>
                      <td className="py-3 text-end font-bold text-slate-900">{s.pointsBalance.toLocaleString()} pts</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "rbac" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
          <div className="text-xs text-slate-500">
            {lang === "ar"
              ? "دخول مقيد بالصلاحيات فقط (FR-01..FR-03): يمكنك منح أو سحب صلاحية إدارة حسابات الطلاب لمشرف المبنى."
              : "Login-Only RBAC (FR-01..FR-03): Grant or revoke Student account management delegation for Building Supervisors."}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المستخدم" : "User"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "اسم الدخول" : "Username"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الدور" : "Role"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "تفويض حسابات الطلاب (FR-03)" : "Student Delegation (FR-03)"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 font-bold text-slate-900">{t(u.fullName)}</td>
                    <td className="py-3 font-mono text-slate-600">{u.usernameOrNid}</td>
                    <td className="py-3">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#1a234e] font-bold uppercase text-[10px]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-end">
                      {u.role === "supervisor" ? (
                        <button
                          type="button"
                          onClick={() => toggleSupervisorDelegation(u.id)}
                          className={`px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
                            u.canManageStudents
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {u.canManageStudents
                            ? lang === "ar"
                              ? "مفعّل — انقر للسحب"
                              : "Granted — Click to Revoke"
                            : lang === "ar"
                            ? "مسحوب — انقر للتفويض"
                            : "Revoked — Click to Grant"}
                        </button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "menus" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المكون" : "Component"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الحصة" : "Portion"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "السعر بالنقاط" : "Point Price"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {menuComponents.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 font-bold text-slate-900">{t(c.name)}</td>
                    <td className="py-3 text-slate-600">{t(c.portionDesc)}</td>
                    <td className="py-3 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateMenuPrice(c.id, c.pointPrice - 5)}
                          className="w-7 h-7 rounded-lg border border-[#e5e9f2] font-bold hover:bg-slate-50 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-16 text-center font-extrabold text-[#1a234e]">{c.pointPrice} pts</span>
                        <button
                          type="button"
                          onClick={() => updateMenuPrice(c.id, c.pointPrice + 5)}
                          className="w-7 h-7 rounded-lg bg-[#1a234e] text-white font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "fawry" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الطالب" : "Student"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الشهر" : "Month"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الأساسي (X)" : "Base (X)"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الخصم (Y)" : "Saved (Y)"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الصافي (X−Y)" : "Net Fee"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "كود فوري" : "Fawry Ref"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الحالة" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => {
                  const stu = students.find((s) => s.id === inv.studentId);
                  return (
                    <tr key={inv.id}>
                      <td className="py-3 font-bold text-slate-900">{stu ? t(stu.fullName) : inv.studentId}</td>
                      <td className="py-3 font-mono">{inv.billingMonth}</td>
                      <td className="py-3 text-end">{inv.baseFeeX} EGP</td>
                      <td className="py-3 text-end text-emerald-700 font-bold">−{inv.savedPointsValueY} EGP</td>
                      <td className="py-3 text-end font-extrabold text-[#1a234e]">{inv.netFee} EGP</td>
                      <td className="py-3 font-mono text-slate-600">{inv.fawryReferenceCode}</td>
                      <td className="py-3 text-end">
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                            inv.paymentStatus === "Paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {inv.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
