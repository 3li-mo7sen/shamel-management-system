import React, { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  QrCode,
  Search,
  ShieldCheck,
  UserCheck,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { LuxorLogo } from "../components/LuxorLogo";
import { useShamel } from "../store/ShamelContext";
import type { Role } from "../types/shamel";

export const LoginView: React.FC = () => {
  const { lang, toggleLang, t, loginAsRole, loginWithCredentials, students, applicants, buildings, apartments } =
    useShamel();

  const [username, setUsername] = useState("202311407");
  const [password, setPassword] = useState("••••••••••");
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [nidQuery, setNidQuery] = useState("30405122701234");
  const [inquirySearched, setInquirySearched] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithCredentials(username, password);
  };

  const matchedStudent = students.find((s) => s.nationalId === nidQuery.trim());
  const matchedApplicant = applicants.find((a) => a.nationalId === nidQuery.trim());

  const demoActors: {
    role: Role;
    title: { en: string; ar: string };
    user: { en: string; ar: string };
    desc: { en: string; ar: string };
    icon: React.FC<{ className?: string }>;
    accent: string;
  }[] = [
    {
      role: "student",
      title: { en: "Student Portal", ar: "بوابة الطالب" },
      user: { en: "Ali Mohsen · Apt 204", ar: "علي محسن · شقة 204" },
      desc: {
        en: "2-level apartment map, single daily meal QR, nightly QR, Fawry billing",
        ar: "اختيار الشقة، باقة الوجبة اليومية وQR، الحضور الليلي، فواتير فوري",
      },
      icon: Building2,
      accent: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      role: "supervisor",
      title: { en: "Building Supervisor", ar: "مشرف المبنى" },
      user: { en: "Hussein Yasser · Karnak", ar: "حسين ياسر · مبنى الكرنك" },
      desc: {
        en: "Nightly QR attendance, Auto-Reconciliation Engine, leaves & clearance",
        ar: "جلسة الحضور الليلي، محرك المطابقة التلقائية، الإجازات وإخلاء الطرف",
      },
      icon: UserCheck,
      accent: "bg-teal-50 text-teal-700 border-teal-200",
    },
    {
      role: "cafeteria",
      title: { en: "Cafeteria Staff", ar: "موظف المطعم" },
      user: { en: "Mariam Talaat · Main Hall", ar: "مريم طلعت · الصالة الرئيسية" },
      desc: {
        en: "Scan & burn single-use daily meal QRs + live kitchen preparation counts",
        ar: "مسح وحرق تذاكر QR اليومية ومتابعة كميات التجهيز الفورية",
      },
      icon: UtensilsCrossed,
      accent: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      role: "admin",
      title: { en: "Housing Admin", ar: "إدارة المدن الجامعية" },
      user: { en: "Fadel Ramadan · HQ", ar: "فضل رمضان · الإدارة العامة" },
      desc: {
        en: "Al-Zahraa priority ranking, RBAC delegation, kitchen reports & Fawry KPIs",
        ar: "تنسيق الزهراء، تفويض الصلاحيات، تقارير المطبخ والمؤشرات المالية",
      },
      icon: ShieldCheck,
      accent: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f4f6fb]">
      {/* Brand Side Panel */}
      <div className="lg:w-[44%] bg-[#1a234e] text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
        <div className="absolute top-16 -left-16 w-64 h-64 rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <LuxorLogo />
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
            >
              {lang === "en" ? "عربي" : "EN"}
            </button>
          </div>

          <div className="mt-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-indigo-100">
              <QrCode className="w-3.5 h-3.5" />
              {lang === "ar" ? "النسخة الأولية التفاعلية — الفصل الدراسي الأول" : "First-Term Interactive MVP · Live Demo"}
            </span>
            <h1 className="mt-4 text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              {lang === "ar"
                ? "نظام شامل لإدارة المدن الجامعية الذكي"
                : "Shamel Smart University Dormitory System"}
            </h1>
            <p className="mt-4 text-slate-300 text-sm leading-relaxed max-w-lg">
              {lang === "ar"
                ? "منصة ويب موحدة تربط تنسيق القبول، اختيار الشقق التفاعلي، محفظة نقاط التغذية برمز QR يومي موحد، الحضور الليلي، محرك المطابقة التلقائية، وسداد المصروفات عبر فوري — بدون أي بوابات إلكترونية أو أجهزة إضافية."
                : "A software-only web platform unifying Al-Zahraa admission, 2-level Building → Apartment selection, points-based Single Daily Meal QR, nightly attendance verification, auto-reconciliation, and Fawry billing."}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              {
                en: "Building → Apartment 2-Level Map",
                ar: "تسكين ثنائي المستوى (مبنى ← شقة)",
              },
              {
                en: "Single Daily Meal QR (Burn-on-Scan)",
                ar: "رمز QR يومي موحد يُحرق عند الصرف",
              },
              {
                en: "Live Attendance → Kitchen Reconciliation",
                ar: "مطابقة تلقائية بين الغياب والمطبخ",
              },
              {
                en: "Net Fee = Base Fee (X) − Saved Points (Y)",
                ar: "صافي المصروفات = الأساسي − النقاط الموفرة",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-2 bg-white/7 border border-white/10 rounded-xl px-3.5 py-2.5 text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t(item)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/10 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            {lang === "ar"
              ? "كلية الحاسبات والمعلومات · جامعة الأقصر"
              : "Faculty of Computers & Information · Luxor University"}
          </span>
          <span>{lang === "ar" ? "إشراف: د. باسم عبدالعاطي الديب" : "Supervised by Dr. Bassem A. Eldeeb"}</span>
        </div>
      </div>

      {/* Login & Interactive Demo Actor Selector */}
      <div className="flex-1 p-6 lg:p-12 flex flex-col justify-center max-w-2xl mx-auto w-full">
        {/* Login-Only Card (FR-01) */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6 lg:p-8 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {lang === "ar" ? "تسجيل الدخول إلى النظام" : "Sign in to Shamel"}
              </h2>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#1a234e]" />
                {lang === "ar"
                  ? "دخول مقيد بالصلاحيات فقط — يتم إنشاء الحسابات عبر الإدارة (FR-01)"
                  : "Login-Only RBAC — Accounts are provisioned by Housing Administration (FR-01)"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setInquiryOpen(true);
                setInquirySearched(false);
              }}
              className="text-xs font-semibold text-[#1a234e] bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              {lang === "ar" ? "استعلام القبول (FR-08)" : "Admission Inquiry"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {lang === "ar" ? "الرقم الجامعي / اسم المستخدم" : "University ID / Username"}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="202311407"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1a234e]/20 focus:border-[#1a234e]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {lang === "ar" ? "كلمة المرور" : "Password"}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1a234e]/20 focus:border-[#1a234e]"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {lang === "ar" ? "دخول" : "Sign In"}
              </button>
            </div>
          </form>
        </div>

        {/* 1-Click Interactive Demo Accounts */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">
              {lang === "ar"
                ? "جرّب النظام فوراً — اختر دور المستخدم (بيانات حية مترابطة)"
                : "Instant Interactive Demo — Choose an Actor (Live Shared State)"}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {demoActors.map((actor) => {
              const Icon = actor.icon;
              return (
                <button
                  key={actor.role}
                  type="button"
                  onClick={() => loginAsRole(actor.role)}
                  className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-4 transition-all hover:shadow-md group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-9 h-9 rounded-xl border flex items-center justify-center ${actor.accent}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 text-slate-400 group-hover:text-[#1a234e] transition-transform ${
                        lang === "ar" ? "rotate-180 group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"
                      }`}
                    />
                  </div>
                  <div className="mt-3 font-bold text-sm text-slate-900">{t(actor.title)}</div>
                  <div className="text-xs font-medium text-[#1a234e] mt-0.5">{t(actor.user)}</div>
                  <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">{t(actor.desc)}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* FR-08 National ID Admission Inquiry Modal */}
      {inquiryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#e5e9f2] max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {lang === "ar" ? "الاستعلام عن حالة القبول بالرقم القومي (FR-08)" : "Admission Status Inquiry (FR-08)"}
              </h3>
              <button
                type="button"
                onClick={() => setInquiryOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {lang === "ar"
                ? "أدخل الرقم القومي (مثال: 30405122701234 أو 30704192501122)"
                : "Enter 14-digit National ID (e.g., 30405122701234 or 30704192501122)"}
            </p>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={nidQuery}
                onChange={(e) => setNidQuery(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#e5e9f2] text-sm font-mono"
              />
              <button
                type="button"
                onClick={() => setInquirySearched(true)}
                className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-sm font-semibold cursor-pointer"
              >
                {lang === "ar" ? "استعلام" : "Check"}
              </button>
            </div>

            {inquirySearched && (
              <div className="mt-4 p-4 rounded-xl bg-[#f4f6fb] border border-[#e5e9f2] text-sm">
                {matchedStudent ? (
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900">{t(matchedStudent.fullName)}</div>
                    <div className="text-xs text-slate-600">{t(matchedStudent.college)}</div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 mt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === "ar" ? "مقبول ومسكّن" : "Accepted & Allocated"}
                    </div>
                    <div className="text-xs text-slate-700 pt-1">
                      {t(buildings.find((b) => b.id === matchedStudent.buildingId)?.name ?? { en: "", ar: "" })} —{" "}
                      {lang === "ar" ? "شقة" : "Apt"}{" "}
                      {apartments.find((a) => a.id === matchedStudent.apartmentId)?.apartmentNumber}
                    </div>
                  </div>
                ) : matchedApplicant ? (
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900">{t(matchedApplicant.fullName)}</div>
                    <div className="text-xs text-slate-600">
                      {t(matchedApplicant.college)} · {t(matchedApplicant.governorate)} ({matchedApplicant.distanceKm} km)
                    </div>
                    <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 mt-1">
                      {matchedApplicant.status}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-red-600 font-medium">
                    {lang === "ar"
                      ? "لم يتم العثور على طلب بهذا الرقم القومي."
                      : "No housing application found for this National ID."}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
