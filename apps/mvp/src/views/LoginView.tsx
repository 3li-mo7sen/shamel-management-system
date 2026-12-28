import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, FilePlus2, Search, Upload, X } from "lucide-react";
import { ShamelBrandBar } from "../components/LuxorLogo";
import { useShamel } from "../store/ShamelContext";
import { compressImageFile } from "../utils/imageUpload";

export const LoginView: React.FC = () => {
  const {
    lang,
    toggleLang,
    t,
    loginWithCredentials,
    submitHousingApplication,
    students,
    applicants,
    buildings,
    apartments,
    settings,
  } = useShamel();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Admission Inquiry Modal (FR-08)
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [nidQuery, setNidQuery] = useState("");
  const [inquirySearched, setInquirySearched] = useState(false);

  // Real Electronic Housing Application Modal (FR-05)
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyStep, setApplyStep] = useState<1 | 2>(1);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [appForm, setAppForm] = useState({
    nationalId: "",
    fullNameEn: "",
    fullNameAr: "",
    email: "",
    phone: "",
    gender: "M" as "M" | "F",
    studentType: "Freshman" as "Freshman" | "Returning",
    collegeEn: "Computers & Information",
    collegeAr: "الحاسبات والمعلومات",
    academicLevelEn: "First Year",
    academicLevelAr: "الفرقة الأولى",
    governorate: "",
    city: "",
    distanceKm: "120",
    academicScore: "90",
    age: "19",
    cleanBehavior: true,
    guardianName: "",
    guardianPhone: "",
    photoDataUrl: "",
    agreed: false,
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!identifier.trim() || !password) {
      setLoginError(
        lang === "ar" ? "يرجى إدخال البريد الإلكتروني وكلمة المرور." : "Please enter your email/ID and password."
      );
      return;
    }
    const ok = loginWithCredentials(identifier, password);
    if (!ok) {
      setLoginError(
        lang === "ar"
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
          : "Invalid email/ID or password."
      );
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 480);
      setAppForm((prev) => ({ ...prev, photoDataUrl: dataUrl }));
    } catch {
      // ignore invalid image
    }
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appForm.agreed) return;
    const res = submitHousingApplication({
      nationalId: appForm.nationalId,
      fullNameEn: appForm.fullNameEn,
      fullNameAr: appForm.fullNameAr || appForm.fullNameEn,
      email: appForm.email,
      phone: appForm.phone,
      gender: appForm.gender,
      studentType: appForm.studentType,
      collegeEn: appForm.collegeEn,
      collegeAr: appForm.collegeAr,
      academicLevelEn: appForm.academicLevelEn,
      academicLevelAr: appForm.academicLevelAr,
      governorate: appForm.governorate,
      city: appForm.city,
      distanceKm: Number(appForm.distanceKm) || 0,
      academicScore: Number(appForm.academicScore) || 0,
      age: Number(appForm.age) || 19,
      cleanBehavior: appForm.cleanBehavior,
      guardianName: appForm.guardianName,
      guardianPhone: appForm.guardianPhone,
      photoDataUrl: appForm.photoDataUrl || undefined,
    });
    if (res.ok && res.applicationId) {
      setSubmittedId(res.applicationId);
    }
  };

  const matchedStudent = students.find((s) => s.nationalId === nidQuery.trim());
  const matchedApplicant = applicants.find((a) => a.nationalId === nidQuery.trim());
  const base = import.meta.env.BASE_URL;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f4f6fb]">
      {/* Brand Hero */}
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
          <span>{settings.academicYear}</span>
        </div>
      </div>

      {/* Pure Production Login Panel — ZERO Hints, ZERO Demo Cards */}
      <div className="flex-1 p-6 lg:p-12 flex flex-col justify-center max-w-md mx-auto w-full space-y-5">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-7 lg:p-8 shadow-xs">
          <h2 className="text-2xl font-bold text-slate-900">
            {lang === "ar" ? "تسجيل الدخول" : "Sign In"}
          </h2>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {lang === "ar" ? "البريد الإلكتروني أو الرقم القومي" : "Email or National ID"}
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                inputMode="email"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (loginError) setLoginError("");
                }}
                placeholder={lang === "ar" ? "أدخل البريد أو الرقم القومي" : "Enter your email or ID"}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1a234e]/20 focus:border-[#1a234e]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {lang === "ar" ? "كلمة المرور" : "Password"}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError("");
                  }}
                  placeholder="••••••••"
                  className={`w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1a234e]/20 focus:border-[#1a234e] ${
                    lang === "ar" ? "pl-10" : "pr-10"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={`absolute top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer ${
                    lang === "ar" ? "left-2" : "right-2"
                  }`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {lang === "ar" ? "دخول" : "Sign In"}
            </button>
          </form>
        </div>

        {/* Public Applicant Services */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setApplyOpen(true);
              setApplyStep(1);
              setSubmittedId(null);
            }}
            className="bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-4 text-start transition-all cursor-pointer"
          >
            <FilePlus2 className="w-5 h-5 text-[#1a234e]" />
            <div className="mt-2.5 font-bold text-xs text-slate-900">
              {lang === "ar" ? "تقديم طلب سكن" : "Apply for Housing"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setInquiryOpen(true);
              setInquirySearched(false);
            }}
            className="bg-white hover:border-[#1a234e] rounded-2xl border border-[#e5e9f2] p-4 text-start transition-all cursor-pointer"
          >
            <Search className="w-5 h-5 text-[#1a234e]" />
            <div className="mt-2.5 font-bold text-xs text-slate-900">
              {lang === "ar" ? "الاستعلام عن القبول" : "Check Admission"}
            </div>
          </button>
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
              <button type="button" onClick={() => setInquiryOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={nidQuery}
                onChange={(e) => setNidQuery(e.target.value)}
                placeholder={lang === "ar" ? "الرقم القومي (14 رقم)" : "14-digit National ID"}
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
                      {matchedStudent.apartmentId
                        ? lang === "ar"
                          ? "مقبول ومسكّن"
                          : "Accepted & Allocated"
                        : lang === "ar"
                        ? "مقبول — سجل الدخول لاختيار الشقة"
                        : "Accepted — Sign in to choose apartment"}
                    </div>
                    {matchedStudent.apartmentId && (
                      <div className="text-xs text-slate-600">
                        {t(buildings.find((b) => b.id === matchedStudent.buildingId)?.name ?? { en: "", ar: "" })} ·{" "}
                        {lang === "ar" ? "شقة" : "Apt"}{" "}
                        {apartments.find((a) => a.id === matchedStudent.apartmentId)?.apartmentNumber}
                      </div>
                    )}
                  </div>
                ) : matchedApplicant ? (
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900">{t(matchedApplicant.fullName)}</div>
                    <div className="text-xs font-bold text-amber-700">{matchedApplicant.status}</div>
                  </div>
                ) : (
                  <div className="text-xs text-red-600">
                    {lang === "ar" ? "لا يوجد طلب بهذا الرقم القومي" : "No application found"}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Electronic Housing Application Modal (FR-05) */}
      {applyOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#e5e9f2] max-w-lg w-full p-6 shadow-xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">
                {lang === "ar" ? "طلب التقديم للمدينة الجامعية" : "Housing Application"}
              </h3>
              <button type="button" onClick={() => setApplyOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedId ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <div className="font-bold text-base text-slate-900">
                  {lang === "ar" ? "تم استلام طلبك بنجاح" : "Application Submitted"}
                </div>
                <div className="font-mono text-sm font-bold text-[#1a234e]">{submittedId}</div>
                <button
                  type="button"
                  onClick={() => setApplyOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer"
                >
                  {lang === "ar" ? "إغلاق" : "Done"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4 text-sm">
                {applyStep === 1 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder={lang === "ar" ? "الاسم بالعربية" : "Full Name (AR)"}
                        value={appForm.fullNameAr}
                        onChange={(e) => setAppForm({ ...appForm, fullNameAr: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Full Name (EN)"}
                        value={appForm.fullNameEn}
                        onChange={(e) => setAppForm({ ...appForm, fullNameEn: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        minLength={14}
                        maxLength={14}
                        placeholder={lang === "ar" ? "الرقم القومي (14 رقم)" : "National ID (14 digits)"}
                        value={appForm.nationalId}
                        onChange={(e) => setAppForm({ ...appForm, nationalId: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] font-mono"
                      />
                      <input
                        required
                        type="email"
                        placeholder={lang === "ar" ? "البريد الإلكتروني" : "Email"}
                        value={appForm.email}
                        onChange={(e) => setAppForm({ ...appForm, email: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        placeholder={lang === "ar" ? "رقم الموبايل" : "Phone"}
                        value={appForm.phone}
                        onChange={(e) => setAppForm({ ...appForm, phone: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <select
                        value={appForm.gender}
                        onChange={(e) => setAppForm({ ...appForm, gender: e.target.value as "M" | "F" })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] bg-white"
                      >
                        <option value="M">{lang === "ar" ? "ذكر (بنين)" : "Male"}</option>
                        <option value="F">{lang === "ar" ? "أنثى (بنات)" : "Female"}</option>
                      </select>
                    </div>

                    <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 text-xs font-semibold text-slate-600">
                      <Upload className="w-4 h-4 text-[#1a234e]" />
                      {appForm.photoDataUrl
                        ? lang === "ar"
                          ? "تم رفع الصورة الشخصية ✓"
                          : "Photo uploaded ✓"
                        : lang === "ar"
                        ? "رفع صورة شخصية رسمية"
                        : "Upload Official Photo"}
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>

                    <button
                      type="button"
                      onClick={() => setApplyStep(2)}
                      className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer"
                    >
                      {lang === "ar" ? "التالي" : "Next"}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={appForm.studentType}
                        onChange={(e) =>
                          setAppForm({ ...appForm, studentType: e.target.value as "Freshman" | "Returning" })
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] bg-white"
                      >
                        <option value="Freshman">{lang === "ar" ? "مستجد" : "Freshman"}</option>
                        <option value="Returning">{lang === "ar" ? "قديم" : "Returning"}</option>
                      </select>
                      <input
                        required
                        placeholder={lang === "ar" ? "الكلية" : "College"}
                        value={lang === "ar" ? appForm.collegeAr : appForm.collegeEn}
                        onChange={(e) =>
                          setAppForm({ ...appForm, collegeEn: e.target.value, collegeAr: e.target.value })
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        placeholder={lang === "ar" ? "المحافظة" : "Governorate"}
                        value={appForm.governorate}
                        onChange={(e) => setAppForm({ ...appForm, governorate: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        placeholder={lang === "ar" ? "المدينة / المركز" : "City"}
                        value={appForm.city}
                        onChange={(e) => setAppForm({ ...appForm, city: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        type="number"
                        placeholder={lang === "ar" ? "المسافة للجامعة (كم)" : "Distance (km)"}
                        value={appForm.distanceKm}
                        onChange={(e) => setAppForm({ ...appForm, distanceKm: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        type="number"
                        step="0.1"
                        placeholder={lang === "ar" ? "المجموع / النسبة %" : "Score / GPA %"}
                        value={appForm.academicScore}
                        onChange={(e) => setAppForm({ ...appForm, academicScore: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        placeholder={lang === "ar" ? "اسم ولي الأمر" : "Guardian Name"}
                        value={appForm.guardianName}
                        onChange={(e) => setAppForm({ ...appForm, guardianName: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                      <input
                        required
                        placeholder={lang === "ar" ? "هاتف ولي الأمر" : "Guardian Phone"}
                        value={appForm.guardianPhone}
                        onChange={(e) => setAppForm({ ...appForm, guardianPhone: e.target.value })}
                        className="px-3.5 py-2.5 rounded-xl border border-[#e5e9f2]"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={appForm.agreed}
                        onChange={(e) => setAppForm({ ...appForm, agreed: e.target.checked })}
                      />
                      {lang === "ar"
                        ? "أقر بصحة البيانات والالتزام بلوائح المدينة الجامعية"
                        : "I confirm all information is accurate and agree to housing rules"}
                    </label>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setApplyStep(1)}
                        className="px-4 py-2.5 rounded-xl border border-[#e5e9f2] text-slate-700 font-bold cursor-pointer"
                      >
                        {lang === "ar" ? "رجوع" : "Back"}
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer"
                      >
                        {lang === "ar" ? "إرسال الطلب" : "Submit Application"}
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
