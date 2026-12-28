import React, { useState } from "react";
import {
  Building2,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  Users,
  UtensilsCrossed,
  Wrench,
  X,
} from "lucide-react";
import { useShamel } from "../store/ShamelContext";
import type { BilingualText, Role } from "../types/shamel";
import { LuxorLogo } from "./LuxorLogo";

interface NavItem {
  id: string;
  label: BilingualText;
  icon: React.FC<{ className?: string }>;
  badge?: number | string;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    activeTab,
    setActiveTab,
    lang,
    toggleLang,
    t,
    loginAsRole,
    logout,
    resetDemo,
    toasts,
    students,
    leavePermits,
    mealBookings,
    tickets,
    attendanceSession,
  } = useShamel();

  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const currentStudent = students.find((s) => s.id === currentUser.studentId);
  const pendingLeaves = leavePermits.filter((p) => p.status === "Pending").length;
  const confirmedMeals = mealBookings.filter((b) => b.status === "Confirmed").length;
  const openTickets = tickets.filter((tk) => tk.status !== "Resolved").length;

  const navByRole: Record<Role, { section: BilingualText; items: NavItem[] }[]> = {
    student: [
      {
        section: { en: "Student Portal", ar: "بوابة الطالب" },
        items: [
          { id: "student-overview", label: { en: "Overview", ar: "نظرة عامة" }, icon: Home },
          { id: "student-housing", label: { en: "Housing Selection", ar: "اختيار السكن" }, icon: Building2 },
          {
            id: "student-meals",
            label: { en: "Points Wallet & Daily QR", ar: "محفظة النقاط والوجبات" },
            icon: UtensilsCrossed,
            badge: mealBookings.some((b) => b.studentId === currentStudent?.id && b.status === "Confirmed") ? 1 : undefined,
          },
          {
            id: "student-attendance",
            label: { en: "Night Attendance & Leaves", ar: "الحضور الليلي والإجازات" },
            icon: Moon,
            badge: attendanceSession.status === "Open" ? "LIVE" : undefined,
          },
          { id: "student-billing", label: { en: "Fawry Billing & Ledger", ar: "الفواتير وسجل المحفظة" }, icon: CreditCard },
          {
            id: "student-maintenance",
            label: { en: "Complaints & Maintenance", ar: "الشكاوى والصيانة" },
            icon: Wrench,
          },
        ],
      },
      {
        section: { en: "Account", ar: "الحساب" },
        items: [{ id: "student-profile", label: { en: "Digital ID & Profile", ar: "البطاقة والملف الشخصي" }, icon: User }],
      },
    ],
    supervisor: [
      {
        section: { en: "Building Supervisor", ar: "مشرف المبنى" },
        items: [
          { id: "sup-dashboard", label: { en: "Supervisor Dashboard", ar: "لوحة المشرف" }, icon: LayoutDashboard },
          {
            id: "sup-attendance",
            label: { en: "Nightly QR & Reconcile", ar: "الحضور الليلي والمطابقة" },
            icon: QrCode,
            badge: attendanceSession.status === "Open" ? "OPEN" : undefined,
          },
          {
            id: "sup-leaves",
            label: { en: "Leaves & Violations", ar: "الإجازات والمخالفات" },
            icon: ClipboardCheck,
            badge: pendingLeaves || undefined,
          },
          {
            id: "sup-inspection",
            label: { en: "Maintenance & Clearance", ar: "الصيانة وإخلاء الطرف" },
            icon: FileCheck2,
            badge: openTickets || undefined,
          },
        ],
      },
    ],
    cafeteria: [
      {
        section: { en: "Cafeteria Operations", ar: "إدارة المطعم" },
        items: [
          {
            id: "caf-scan",
            label: { en: "Meal QR Scanner", ar: "ماسح وجبات QR" },
            icon: QrCode,
            badge: confirmedMeals || undefined,
          },
          {
            id: "caf-records",
            label: { en: "Daily Records & Prep", ar: "سجل الوجبات والتجهيز" },
            icon: Ticket,
          },
        ],
      },
    ],
    admin: [
      {
        section: { en: "Housing Administration", ar: "الإدارة العامة" },
        items: [
          { id: "admin-dashboard", label: { en: "Executive Dashboard", ar: "لوحة الإدارة" }, icon: LayoutDashboard },
          { id: "admin-admission", label: { en: "Al-Zahraa Admission", ar: "تنسيق القبول (الزهراء)" }, icon: Sparkles },
          { id: "admin-management", label: { en: "System Management", ar: "إدارة النظام والصلاحيات" }, icon: Users },
        ],
      },
    ],
  };

  const sections = navByRole[currentUser.role];
  const currentNav = sections.flatMap((s) => s.items).find((i) => i.id === activeTab);

  const roleLabels: Record<Role, BilingualText> = {
    student: { en: "Student", ar: "طالب" },
    supervisor: { en: "Supervisor", ar: "مشرف مبنى" },
    cafeteria: { en: "Cafeteria", ar: "مطعم" },
    admin: { en: "Admin", ar: "مدير النظام" },
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1a234e] text-white w-64 shrink-0">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <LuxorLogo />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {sections.map((sec, idx) => (
          <div key={idx}>
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {t(sec.section)}
            </div>
            <div className="space-y-1">
              {sec.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-white/15 text-white border border-white/15 shadow-xs"
                        : "text-slate-300 hover:bg-white/8 hover:text-white border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0 opacity-90" />
                      <span className="truncate">{t(item.label)}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.badge === "LIVE" || item.badge === "OPEN"
                            ? "bg-emerald-400/20 text-emerald-300 border border-emerald-400/30"
                            : "bg-indigo-500/40 text-indigo-100"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Identity Card matching exact Shamel mockup */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/6 border border-white/10">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{ backgroundColor: currentUser.avatarBg }}
          >
            {currentUser.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white truncate">{t(currentUser.fullName)}</div>
            <div className="text-[11px] text-slate-300 truncate">
              {currentStudent ? t(currentStudent.college) : t(roleLabels[currentUser.role])}
            </div>
            <div className="text-[10px] text-slate-400 font-mono truncate">
              {currentStudent ? currentStudent.universityId : currentUser.usernameOrNid}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title={lang === "ar" ? "تسجيل الخروج" : "Sign out"}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f6fb]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#e5e9f2] px-4 lg:px-7 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#e5e9f2] text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 flex items-center gap-1.5 truncate">
              <span>{t(roleLabels[currentUser.role])}</span>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {currentNav ? t(currentNav.label) : "Shamel"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Interactive MVP Role Switcher for Evaluators & Network Testers */}
            <div className="hidden md:flex items-center gap-1 bg-[#f4f6fb] border border-[#e5e9f2] rounded-xl p-1">
              <span className="px-2 text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1a234e]" />
                {lang === "ar" ? "تبديل الدور:" : "Demo Role:"}
              </span>
              {(["student", "supervisor", "cafeteria", "admin"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => loginAsRole(r)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    currentUser.role === r
                      ? "bg-[#1a234e] text-white shadow-xs"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {t(roleLabels[r])}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={resetDemo}
              title={lang === "ar" ? "إعادة تعيين البيانات التجريبية" : "Reset demo state"}
              className="p-2 rounded-xl border border-[#e5e9f2] text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Exact Shamel Bilingual Toggle Pill */}
            <button
              type="button"
              onClick={toggleLang}
              className="flex items-center bg-[#f4f6fb] border border-[#e5e9f2] rounded-xl p-0.5 text-xs font-bold cursor-pointer"
            >
              <span
                className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                  lang === "ar" ? "bg-[#1a234e] text-white" : "text-slate-600"
                }`}
              >
                عربي
              </span>
              <span
                className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                  lang === "en" ? "bg-[#1a234e] text-white" : "text-slate-600"
                }`}
              >
                EN
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Demo Role Switcher Strip */}
        <div className="md:hidden bg-white border-b border-[#e5e9f2] px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {(["student", "supervisor", "cafeteria", "admin"] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => loginAsRole(r)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                currentUser.role === r ? "bg-[#1a234e] text-white" : "bg-[#f4f6fb] text-slate-600"
              }`}
            >
              {t(roleLabels[r])}
            </button>
          ))}
        </div>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-7 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {/* Live Toast Notifications */}
      <div
        className={`fixed bottom-5 z-50 flex flex-col gap-2 max-w-md w-[calc(100%-2rem)] ${
          lang === "ar" ? "left-5" : "right-5"
        }`}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-medium backdrop-blur-md transition-all ${
              toast.tone === "success"
                ? "bg-emerald-950/95 text-emerald-50 border-emerald-700"
                : toast.tone === "error"
                ? "bg-red-950/95 text-red-50 border-red-700"
                : toast.tone === "warning"
                ? "bg-amber-950/95 text-amber-50 border-amber-700"
                : "bg-[#1a234e]/95 text-white border-indigo-700"
            }`}
          >
            {t(toast.text)}
          </div>
        ))}
      </div>
    </div>
  );
};
