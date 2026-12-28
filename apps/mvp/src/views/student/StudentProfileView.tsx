import React from "react";
import { Building2, Mail, Phone, User } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const StudentProfileView: React.FC = () => {
  const { currentUser, students, buildings, apartments, lang, t } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId);
  if (!student) return null;

  const building = buildings.find((b) => b.id === student.buildingId);
  const apartment = apartments.find((a) => a.id === student.apartmentId);
  const base = import.meta.env.BASE_URL;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-[#1a234e] text-white rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between pb-5 border-b border-white/15">
          <div className="flex items-center gap-3.5">
            {student.photoDataUrl ? (
              <img
                src={student.photoDataUrl}
                alt={student.fullName.en}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white/25"
              />
            ) : (
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-extrabold text-white"
                style={{ backgroundColor: student.avatarBg }}
              >
                {student.avatarInitials}
              </div>
            )}
            <div>
              <div className="text-lg font-bold">{t(student.fullName)}</div>
              <div className="text-xs text-indigo-200">{t(student.college)}</div>
              <div className="text-xs font-mono text-indigo-300 mt-0.5">{student.universityId}</div>
            </div>
          </div>
          <img
            src={`${base}logos/luxor-logo-white.png`}
            alt="Luxor University"
            className="h-14 w-auto object-contain opacity-90"
          />
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <div className="text-indigo-300">{lang === "ar" ? "المبنى" : "Building"}</div>
            <div className="font-bold mt-0.5">{building ? t(building.name) : "—"}</div>
          </div>
          <div>
            <div className="text-indigo-300">{lang === "ar" ? "الشقة" : "Apartment"}</div>
            <div className="font-bold mt-0.5">
              {apartment ? `${apartment.apartmentNumber} · F${apartment.floorNumber}` : "—"}
            </div>
          </div>
          <div>
            <div className="text-indigo-300">{lang === "ar" ? "الفرقة" : "Level"}</div>
            <div className="font-bold mt-0.5">{t(student.academicLevel)}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100 text-xs">
        {[
          { icon: Building2, label: { en: "National ID", ar: "الرقم القومي" }, val: student.nationalId },
          { icon: Phone, label: { en: "Mobile", ar: "الهاتف" }, val: student.phone || "—" },
          { icon: Mail, label: { en: "Email", ar: "البريد" }, val: student.email },
          {
            icon: User,
            label: { en: "Guardian", ar: "ولي الأمر" },
            val: student.guardianName.en ? `${t(student.guardianName)} · ${student.guardianPhone}` : "—",
          },
        ].map((row, idx) => {
          const Icon = row.icon;
          return (
            <div key={idx} className="p-4 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2.5 text-slate-500 font-medium">
                <Icon className="w-4 h-4 text-[#1a234e]" />
                {t(row.label)}
              </span>
              <span className="font-bold text-slate-900">{row.val}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
