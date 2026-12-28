import React, { useState } from "react";
import { useShamel } from "../../store/ShamelContext";

export const AdminManagementView: React.FC = () => {
  const { users, students, buildings, apartments, menuComponents, invoices, lang, t, toggleSupervisorDelegation, updateMenuPrice } =
    useShamel();

  const [tab, setTab] = useState<"students" | "staff" | "menu" | "payments">("students");

  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap bg-white border border-[#e5e9f2] rounded-xl p-1 gap-1">
        {(
          [
            ["students", { en: "Students", ar: "الطلاب" }],
            ["staff", { en: "Staff Access", ar: "الصلاحيات" }],
            ["menu", { en: "Menu Prices", ar: "أسعار الوجبات" }],
            ["payments", { en: "Payments", ar: "المدفوعات" }],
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

      {tab === "students" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {students.map((s) => {
            const b = buildings.find((x) => x.id === s.buildingId);
            const a = apartments.find((x) => x.id === s.apartmentId);
            return (
              <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{t(s.fullName)}</div>
                  <div className="text-xs text-slate-500">
                    {t(s.college)} · {b ? t(b.name) : "—"} · {lang === "ar" ? `شقة ${a?.apartmentNumber}` : `Apt ${a?.apartmentNumber}`}
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#1a234e]">{s.pointsBalance.toLocaleString()} pts</span>
              </div>
            );
          })}
        </div>
      )}

      {tab === "staff" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {users.map((u) => (
            <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900">{t(u.fullName)}</div>
                <div className="text-xs font-mono text-slate-400">{u.email}</div>
              </div>
              {u.role === "supervisor" ? (
                <button
                  type="button"
                  onClick={() => toggleSupervisorDelegation(u.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    u.canManageStudents ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {u.canManageStudents
                    ? lang === "ar"
                      ? "صلاحية إضافة الطلاب: مفعّلة"
                      : "Manage Students: ON"
                    : lang === "ar"
                    ? "صلاحية إضافة الطلاب: مغلقة"
                    : "Manage Students: OFF"}
                </button>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#1a234e] text-[11px] font-bold uppercase">
                  {u.role}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "menu" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {menuComponents.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-3">
              <div className="text-sm font-bold text-slate-900">{t(c.name)}</div>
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
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "payments" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {invoices.map((inv) => {
            const stu = students.find((s) => s.id === inv.studentId);
            return (
              <div key={inv.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{stu ? t(stu.fullName) : inv.studentId}</div>
                  <div className="text-xs text-slate-400 font-mono">
                    {inv.billingMonth} · {inv.fawryReferenceCode}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-slate-900">{inv.netFee} EGP</span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      inv.paymentStatus === "Paid"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {inv.paymentStatus}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
