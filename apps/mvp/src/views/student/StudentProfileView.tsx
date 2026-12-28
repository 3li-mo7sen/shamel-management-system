import React from "react";
import { Building2, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const StudentProfileView: React.FC = () => {
  const { currentUser, students, buildings, apartments, lang, t } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];
  const building = buildings.find((b) => b.id === student.buildingId);
  const apartment = apartments.find((a) => a.id === student.apartmentId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? "البطاقة الرقمية والملف الشخصي" : "Digital Identity Card & Profile"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === "ar"
              ? "البيانات الأكاديمية والتسكين وولي الأمر المعتمدة لدى إدارة المدن الجامعية"
              : "Official academic, 2-level housing, and guardian details registered with Luxor University Housing"}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5" />
          {lang === "ar" ? "حساب موثّق" : "Verified Resident Account"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Student Digital Card */}
          <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6">
            <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-extrabold text-white shadow-xs"
                style={{ backgroundColor: student.avatarBg }}
              >
                {student.avatarInitials}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{t(student.fullName)}</h2>
                <div className="text-xs text-slate-500 mt-0.5">
                  {student.universityId} · {t(student.college)} · Luxor University
                </div>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {[
                [lang === "ar" ? "الرقم القومي" : "National ID", student.nationalId],
                [lang === "ar" ? "الفرقة الدراسية" : "Academic Level", `${t(student.academicLevel)} · ${student.academicYear}`],
                [lang === "ar" ? "محل الإقامة" : "Home Residence", `${t(student.governorate)} — ${t(student.city)} (${student.distanceKm} km)`],
                [lang === "ar" ? "التقدير / النسبة" : "Academic Score", `${student.academicScore}%`],
              ].map(([k, v], i) => (
                <div key={i} className="p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-bold text-slate-900 mt-1">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 2-Level Housing Card (Strictly NO Rooms or Beds) */}
          <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-[#1a234e]" />
              {lang === "ar" ? "بيانات التسكين (مبنى ← شقة)" : "Housing Allocation (Building → Apartment)"}
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
                <dt className="text-slate-500">{lang === "ar" ? "المبنى السكني" : "Building"}</dt>
                <dd className="font-bold text-slate-900 mt-1">{building ? t(building.name) : "—"}</dd>
              </div>
              <div className="p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
                <dt className="text-slate-500">{lang === "ar" ? "الشقة والدور" : "Apartment & Floor"}</dt>
                <dd className="font-bold text-slate-900 mt-1">
                  {apartment
                    ? lang === "ar"
                      ? `شقة ${apartment.apartmentNumber} · الدور ${apartment.floorNumber}`
                      : `Apt ${apartment.apartmentNumber} · Floor ${apartment.floorNumber}`
                    : "—"}
                </dd>
              </div>
              <div className="p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
                <dt className="text-slate-500">{lang === "ar" ? "المصروفات الأساسية (X)" : "Base Monthly Fee (X)"}</dt>
                <dd className="font-bold text-[#1a234e] mt-1">
                  {apartment ? `${apartment.monthlyFee.toLocaleString()} EGP` : "—"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Contact & Guardian Card */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6 space-y-4 h-fit">
          <h3 className="font-bold text-base text-slate-900">
            {lang === "ar" ? "بيانات التواصل وولي الأمر" : "Contact & Guardian Details"}
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
              <Phone className="w-4 h-4 text-[#1a234e]" />
              <div>
                <div className="text-slate-500">{lang === "ar" ? "الهاتف" : "Mobile"}</div>
                <div className="font-bold text-slate-900 font-mono">{student.phone}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
              <Mail className="w-4 h-4 text-[#1a234e]" />
              <div>
                <div className="text-slate-500">{lang === "ar" ? "البريد الجامعي" : "University Email"}</div>
                <div className="font-bold text-slate-900 break-all">{student.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
              <User className="w-4 h-4 text-[#1a234e]" />
              <div>
                <div className="text-slate-500">
                  {lang === "ar" ? `ولي الأمر (${student.guardianRelation.ar})` : `Guardian (${student.guardianRelation.en})`}
                </div>
                <div className="font-bold text-slate-900">{t(student.guardianName)}</div>
                <div className="text-slate-500 font-mono mt-0.5">{student.guardianPhone}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
