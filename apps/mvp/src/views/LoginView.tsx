import React, { useState } from "react";
import { ArrowRight, Building2, CheckCircle2, Search, ShieldCheck, UserCheck, UtensilsCrossed, X } from "lucide-react";
import { ShamelBrandBar } from "../components/LuxorLogo";
import { useShamel } from "../store/ShamelContext";
import type { Role } from "../types/shamel";

export const LoginView: React.FC = () => {
  const { lang, toggleLang, t, loginAsRole, loginWithCredentials, students, applicants, buildings, apartments } =
    useShamel();

  const [email, setEmail] = useState("student@shamel.edu");
  const [password, setPassword] = useState("123456");
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [nidQuery, setNidQuery] = useState("30405122701234");
  const [inquirySearched, setInquirySearched] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithCredentials(email, password);
  };

  const matchedStudent = students.find((s) => s.nationalId === nidQuery.trim());
  const matchedApplicant = applicants.find((a) => a.nationalId === nidQuery.trim());

  const testAccounts: {
    role: Role;
    title: { en: string; ar: string };
    email: string;
    icon: React.FC<{ className?: string }>;
    accent: string;
  }[] = [
    {
      role: "student",
      title: { en: "Student", ar: "طالب" },
      email: "student@shamel.edu",
      icon: Building2,
      accent: "bg-blue-50 text-blue-700",
    },
    {
      role: "supervisor",
      title: { en: "Supervisor", ar: "مشرف مبنى" },
      email: "supervisor@shamel.edu",
      icon: UserCheck,
      accent: "bg-teal-50 text-teal-700",
    },
    {
      role: "cafeteria",
      title: { en: "Cafeteria", ar: "المطعم" },
      email: "cafeteria@shamel.edu",
      icon: UtensilsCrossed,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      role: "admin",
      title: { en: "Admin", ar: "الإدارة" },
      email: "admin@shamel.edu",
      icon: ShieldCheck,
      accent: "bg-indigo-50 text-indigo-700",
    },
  ];

  const base = import.meta.env.BASE_URL;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f4f6fb]">
      {/* Brand Hero — Minimal, High-Impact, Real Official Logos */}
      <div className="lg:w-[44%] bg-[#1a234e] text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -bottom-28 -right-28 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <ShamelBrandBar variant="dark" />
          <button
            type="button"
            onClick={toggleLang}
            className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
          >
            {lang === "en" ? "عربي" : "EN"}
          </button>
        </div>

        <div className="relative z-10 my-10 flex flex-col items-start">
          <img
            src={`${base}logos/shamel-logo-white.png`}
            alt="SHAMEL"
            className="h-24 w-auto object-contain mb-6 hidden lg:block"
          />
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            {lang === "ar" ? "إدارة ذكية للمدن الجامعية" : "Smart Campus Housing"}
          </h1>
          <p className="mt-3 text-slate-300 text-sm max-w-sm">
            {lang === "ar"
              ? "السكن، الوجبات، التمام الليلي، والمدفوعات في مكان واحد."
              : "Housing, meals, nightly attendance, and payments — all in one place."}
          </p>
        </div>

        <div className="relative z-10 pt-5 border-t border-white/10 text-xs text-slate-300 flex items-center justify-between">
          <span>{lang === "ar" ? "جامعة الأقصر" : "Luxor University"}</span>
          <span>{lang === "ar" ? "المدن الجامعية" : "University Housing"}</span>
        </div>
      </div>

      {/* Clean Login + 4 Ready Test Accounts */}
      <div className="flex-1 p-6 lg:p-12 flex flex-col justify-center max-w-xl mx-auto w-full space-y-6">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6 lg:p-8 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              {lang === "ar" ? "تسجيل الدخول" : "Sign In"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setInquiryOpen(true);
                setInquirySearched(false);
              }}
              className="text-xs font-semibold text-[#1a234e] bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              {lang === "ar" ? "نتيجة القبول" : "Check Admission"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {lang === "ar" ? "البريد الإلكتروني" : "Email"}
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1a234e]/20 focus:border-[#1a234e]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {lang === "ar" ? "كلمة المرور" : "Password"}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1a234e]/20 focus:border-[#1a234e]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {lang === "ar" ? "دخول" : "Continue"}
            </button>
          </form>
        </div>

        {/* 4 Ready Test Accounts for Normal Users */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold text-slate-700">
              {lang === "ar" ? "حسابات جاهزة للتجربة" : "Try With Test Accounts"}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {lang === "ar" ? "كلمة المرور: 123456" : "Password: 123456"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {testAccounts.map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => loginAsRole(acc.role)}
                  className="text-start bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-4 transition-all hover:shadow-sm group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${acc.accent}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 text-slate-300 group-hover:text-[#1a234e] transition-transform ${
                        lang === "ar" ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                  <div className="mt-3 font-bold text-sm text-slate-900">{t(acc.title)}</div>
                  <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{acc.email}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Admission Status Inquiry Modal */}
      {inquiryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#e5e9f2] max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {lang === "ar" ? "الاستعلام عن القبول" : "Check Admission"}
              </h3>
              <button
                type="button"
                onClick={() => setInquiryOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={nidQuery}
                onChange={(e) => setNidQuery(e.target.value)}
                placeholder={lang === "ar" ? "الرقم القومي" : "National ID"}
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#e5e9f2] text-sm font-mono"
              />
              <button
                type="button"
                onClick={() => setInquirySearched(true)}
                className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer"
              >
                {lang === "ar" ? "بحث" : "Check"}
              </button>
            </div>

            {inquirySearched && (
              <div className="mt-4 p-4 rounded-xl bg-[#f4f6fb] text-sm">
                {matchedStudent ? (
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900">{t(matchedStudent.fullName)}</div>
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === "ar" ? "مقبول" : "Accepted"}
                    </div>
                    <div className="text-xs text-slate-600">
                      {t(buildings.find((b) => b.id === matchedStudent.buildingId)?.name ?? { en: "", ar: "" })} ·{" "}
                      {lang === "ar" ? "شقة" : "Apt"}{" "}
                      {apartments.find((a) => a.id === matchedStudent.apartmentId)?.apartmentNumber}
                    </div>
                  </div>
                ) : matchedApplicant ? (
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900">{t(matchedApplicant.fullName)}</div>
                    <div className="text-xs font-bold text-amber-700">{matchedApplicant.status}</div>
                  </div>
                ) : (
                  <div className="text-xs text-red-600">
                    {lang === "ar" ? "غير موجود" : "Not found"}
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
