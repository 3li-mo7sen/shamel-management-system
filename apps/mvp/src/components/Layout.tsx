import React, { useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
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
import { ShamelBrandBar } from "./LuxorLogo";

interface NavItem {
  id: string;
  label: BilingualText;
  icon: React.FC<{ className?: string }>;
  badge?: number | string;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    users,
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
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!currentUser) return <>{children}</>;

  const currentStudent = students.find((s) => s.id === currentUser.studentId);
  const pendingLeaves = leavePermits.filter((p) => p.status === "Pending").length;
  const confirmedMeals = mealBookings.filter((b) => b.status === "Confirmed").length;
  const openTickets = tickets.filter((tk) => tk.status !== "Resolved").length;

  const navByRole: Record<Role, NavItem[]> = {
    student: [
      { id: "student-overview", label: { en: "Home", ar: "الرئيسية" }, icon: Home },
      { id: "student-housing", label: { en: "Housing", ar: "السكن" }, icon: Building2 },
      {
        id: "student-meals",
        label: { en: "Meals & QR", ar: "الوجبات" },
        icon: UtensilsCrossed,
        badge: mealBookings.some((b) => b.studentId === currentStudent?.id && b.status === "Confirmed") ? 1 : undefined,
      },
      {
        id: "student-attendance",
        label: { en: "Attendance", ar: "التمام والإجازات" },
        icon: Moon,
        badge: attendanceSession.status === "Open" ? "LIVE" : undefined,
      },
      { id: "student-billing", label: { en: "Payments", ar: "المدفوعات" }, icon: CreditCard },
      { id: "student-maintenance", label: { en: "Maintenance", ar: "الصيانة" }, icon: Wrench },
      { id: "student-profile", label: { en: "Profile", ar: "حسابي" }, icon: User },
    ],
    supervisor: [
      { id: "sup-dashboard", label: { en: "Dashboard", ar: "الرئيسية" }, icon: LayoutDashboard },
      {
        id: "sup-attendance",
        label: { en: "Night Roll Call", ar: "التمام الليلي" },
        icon: QrCode,
        badge: attendanceSession.status === "Open" ? "OPEN" : undefined,
      },
      {
        id: "sup-leaves",
        label: { en: "Leaves", ar: "الإجازات" },
        icon: ClipboardCheck,
        badge: pendingLeaves || undefined,
      },
      {
        id: "sup-inspection",
        label: { en: "Building Ops", ar: "الصيانة والإخلاء" },
        icon: FileCheck2,
        badge: openTickets || undefined,
      },
    ],
    cafeteria: [
      {
        id: "caf-scan",
        label: { en: "Scan & Serve", ar: "مسح وصرف" },
        icon: QrCode,
        badge: confirmedMeals || undefined,
      },
      { id: "caf-records", label: { en: "Kitchen & Log", ar: "المطبخ والسجل" }, icon: Ticket },
    ],
    admin: [
      { id: "admin-dashboard", label: { en: "Overview", ar: "نظرة عامة" }, icon: LayoutDashboard },
      { id: "admin-admission", label: { en: "Admissions", ar: "القبول" }, icon: Sparkles },
      { id: "admin-management", label: { en: "Management", ar: "الإدارة" }, icon: Users },
    ],
  };

  const items = navByRole[currentUser.role];
  const currentNav = items.find((i) => i.id === activeTab);

  const roleLabels: Record<Role, BilingualText> = {
    student: { en: "Student", ar: "طالب" },
    supervisor: { en: "Supervisor", ar: "مشرف مبنى" },
    cafeteria: { en: "Cafeteria", ar: "المطعم" },
    admin: { en: "Admin", ar: "الإدارة" },
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1a234e] text-white w-64 shrink-0">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <ShamelBrandBar variant="dark" compact />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {items.map((item) => {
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
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? "bg-white/15 text-white border border-white/15 shadow-xs"
                  : "text-slate-300 hover:bg-white/8 hover:text-white border border-transparent"
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <Icon className="w-4 h-4 shrink-0 opacity-90" />
                <span className="truncate">{t(item.label)}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.badge === "LIVE" || item.badge === "OPEN"
                      ? "bg-emerald-400/20 text-emerald-300"
                      : "bg-white/15 text-white"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Clean User Card */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/8">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{ backgroundColor: currentUser.avatarBg }}
          >
            {currentUser.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white truncate">{t(currentUser.fullName)}</div>
            <div className="text-[11px] text-slate-300 truncate">{t(roleLabels[currentUser.role])}</div>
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
      <aside className="hidden lg:flex shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Ultra-Clean Minimal Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#e5e9f2] px-4 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#e5e9f2] text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-slate-900 truncate">
              {currentNav ? t(currentNav.label) : "Shamel"}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Clean Switch-Account Menu (friendly for normal testers, zero dev clutter) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#f4f6fb] hover:bg-slate-100 border border-[#e5e9f2] text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <span
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ backgroundColor: currentUser.avatarBg }}
                >
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden sm:inline">{t(roleLabels[currentUser.role])}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {accountMenuOpen && (
                <div
                  className={`absolute mt-2 w-64 bg-white rounded-2xl border border-[#e5e9f2] shadow-xl p-2 z-50 ${
                    lang === "ar" ? "left-0" : "right-0"
                  }`}
                >
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400">
                    {lang === "ar" ? "تبديل الحساب للتجربة" : "Switch Test Account"}
                  </div>
                  {(["student", "supervisor", "cafeteria", "admin"] as Role[]).map((r) => {
                    const u = users.find((x) => x.role === r);
                    if (!u) return null;
                    const active = currentUser.role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          loginAsRole(r);
                          setAccountMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-start text-xs transition-colors cursor-pointer ${
                          active ? "bg-[#eef2ff] text-[#1a234e] font-bold" : "hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                          style={{ backgroundColor: u.avatarBg }}
                        >
                          {u.avatarInitials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-semibold">{t(u.fullName)}</div>
                          <div className="text-[10px] text-slate-400 truncate">{t(roleLabels[r])}</div>
                        </div>
                      </button>
                    );
                  })}
                  <div className="my-1.5 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      resetDemo();
                      setAccountMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {lang === "ar" ? "إعادة ضبط البيانات" : "Reset Demo Data"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {lang === "ar" ? "تسجيل الخروج" : "Sign Out"}
                  </button>
                </div>
              )}
            </div>

            {/* Clean Language Switcher */}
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

        <main className="flex-1 p-4 lg:p-8 max-w-[1280px] w-full mx-auto">{children}</main>
      </div>

      {/* Minimal Toast Stack */}
      <div
        className={`fixed bottom-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] ${
          lang === "ar" ? "left-5" : "right-5"
        }`}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${
              toast.tone === "success"
                ? "bg-emerald-900 text-white"
                : toast.tone === "error"
                ? "bg-red-900 text-white"
                : toast.tone === "warning"
                ? "bg-amber-900 text-white"
                : "bg-[#1a234e] text-white"
            }`}
          >
            {t(toast.text)}
          </div>
        ))}
      </div>
    </div>
  );
};
