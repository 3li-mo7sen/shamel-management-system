import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { hashPassword, INITIAL_ADMIN_USER, INITIAL_SETTINGS } from "../data/seedData";
import type {
  AbsenceViolation,
  AdmissionApplicant,
  Apartment,
  AttendanceSession,
  AttendanceStatus,
  BilingualText,
  BookingItem,
  Building,
  ClearanceCertificate,
  DailyMealBooking,
  DamageFine,
  Lang,
  LeavePermit,
  MaintenanceTicket,
  MenuComponent,
  MonthlyInvoice,
  ReconciliationReport,
  Role,
  StudentProfile,
  SystemSettings,
  UserAccount,
  WalletLedgerEntry,
} from "../types/shamel";

const STORAGE_KEY = "shamel_production_state_v1";
const SESSION_USER_KEY = "shamel_session_user_id_v1";

interface PersistedState {
  settings: SystemSettings;
  users: UserAccount[];
  buildings: Building[];
  apartments: Apartment[];
  students: StudentProfile[];
  menuComponents: MenuComponent[];
  mealBookings: DailyMealBooking[];
  leavePermits: LeavePermit[];
  attendanceSessions: AttendanceSession[];
  violations: AbsenceViolation[];
  ledger: WalletLedgerEntry[];
  invoices: MonthlyInvoice[];
  tickets: MaintenanceTicket[];
  fines: DamageFine[];
  clearances: ClearanceCertificate[];
  applicants: AdmissionApplicant[];
  lastReconciliation: ReconciliationReport | null;
}

const getEmptyProductionState = (): PersistedState => ({
  settings: { ...INITIAL_SETTINGS },
  users: [{ ...INITIAL_ADMIN_USER }],
  buildings: [],
  apartments: [],
  students: [],
  menuComponents: [],
  mealBookings: [],
  leavePermits: [],
  attendanceSessions: [],
  violations: [],
  ledger: [],
  invoices: [],
  tickets: [],
  fines: [],
  clearances: [],
  applicants: [],
  lastReconciliation: null,
});

export interface ToastMessage {
  id: string;
  tone: "success" | "error" | "info" | "warning";
  text: BilingualText;
}

export interface CreateBuildingInput {
  nameEn: string;
  nameAr: string;
  siteEn: string;
  siteAr: string;
  addressEn: string;
  addressAr: string;
  genderType: "M" | "F";
  walkMinutes: number;
  baseMonthlyFee: number;
}

export interface CreateApartmentInput {
  buildingId: string;
  floorNumber: number;
  apartmentNumber: string;
  capacity: number;
}

export interface CreateStaffInput {
  fullNameEn: string;
  fullNameAr: string;
  email: string;
  password: string;
  role: "supervisor" | "cafeteria" | "admin";
  assignedBuildingId?: string;
  canManageStudents?: boolean;
}

export interface CreateStudentInput {
  fullNameEn: string;
  fullNameAr: string;
  email: string;
  password: string;
  nationalId: string;
  gender: "M" | "F";
  collegeEn: string;
  collegeAr: string;
  academicLevelEn: string;
  academicLevelAr: string;
  phone: string;
  governorate: string;
  city: string;
  distanceKm: number;
  academicScore: number;
  guardianName: string;
  guardianPhone: string;
  photoDataUrl?: string;
}

export interface SubmitApplicationInput {
  nationalId: string;
  fullNameEn: string;
  fullNameAr: string;
  email: string;
  phone: string;
  gender: "M" | "F";
  studentType: "Freshman" | "Returning";
  collegeEn: string;
  collegeAr: string;
  academicLevelEn: string;
  academicLevelAr: string;
  governorate: string;
  city: string;
  distanceKm: number;
  academicScore: number;
  age: number;
  cleanBehavior: boolean;
  guardianName: string;
  guardianPhone: string;
  photoDataUrl?: string;
}

export interface CreateMenuComponentInput {
  nameEn: string;
  nameAr: string;
  category: MenuComponent["category"];
  pointPrice: number;
  portionDescEn: string;
  portionDescAr: string;
  ingredientQty: number;
  ingredientUnitEn: string;
  ingredientUnitAr: string;
}

interface ShamelContextValue extends PersistedState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (text: BilingualText | string) => string;
  currentUser: UserAccount | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  toasts: ToastMessage[];
  pushToast: (tone: ToastMessage["tone"], text: BilingualText) => void;

  // Auth
  loginWithCredentials: (identifier: string, password: string) => boolean;
  logout: () => void;
  changeOwnPassword: (currentPassword: string, newPassword: string) => boolean;

  // Public Admission
  submitHousingApplication: (input: SubmitApplicationInput) => { ok: boolean; applicationId?: string };

  // Admin: Buildings & Apartments
  createBuilding: (input: CreateBuildingInput) => void;
  deleteBuilding: (buildingId: string) => void;
  createApartment: (input: CreateApartmentInput) => { ok: boolean };
  deleteApartment: (apartmentId: string) => void;
  autoAssignUnallocatedStudents: () => number;

  // Admin: Admissions & Users
  reviewApplicant: (applicantId: string, status: "Accepted" | "Rejected", initialPassword?: string) => void;
  createStaffAccount: (input: CreateStaffInput) => { ok: boolean };
  createStudentAccount: (input: CreateStudentInput) => { ok: boolean };
  toggleUserActive: (userId: string) => void;
  toggleSupervisorDelegation: (userId: string) => void;
  resetUserPassword: (userId: string, newPassword: string) => void;

  // Admin: Menu & Billing & Settings
  createMenuComponent: (input: CreateMenuComponentInput) => void;
  updateMenuPrice: (componentId: string, newPrice: number) => void;
  deleteMenuComponent: (componentId: string) => void;
  generateMonthlyInvoices: (billingMonth: string) => number;
  confirmInvoicePayment: (invoiceId: string) => void;
  updateSettings: (patch: Partial<SystemSettings>) => void;
  exportSystemBackup: () => string;
  importSystemBackup: (json: string) => boolean;
  wipeAllData: () => void;

  // Student
  selectApartment: (studentId: string, apartmentId: string) => { ok: boolean };
  bookDailyMeal: (studentId: string, bookingDate: string, items: BookingItem[]) => { ok: boolean; booking?: DailyMealBooking };
  submitLeavePermit: (studentId: string, startDate: string, endDate: string, reasonText: string) => void;
  submitMaintenanceTicket: (
    studentId: string,
    category: MaintenanceTicket["category"],
    descriptionText: string,
    priority: MaintenanceTicket["priority"],
    photoDataUrl?: string
  ) => void;
  confirmFinePayment: (fineId: string) => void;

  // Supervisor
  reviewLeavePermit: (permitId: string, status: "Approved" | "Rejected") => void;
  openAttendanceSession: (buildingId: string) => void;
  verifyAttendanceCode: (buildingId: string, code: string) => { ok: boolean; student?: StudentProfile; reason?: BilingualText };
  markAttendanceManual: (buildingId: string, studentId: string, status: AttendanceStatus) => void;
  closeAttendanceSessionAndReconcile: (buildingId: string) => ReconciliationReport | null;
  updateTicketStatus: (ticketId: string, status: MaintenanceTicket["status"]) => void;
  recordDamageFine: (studentId: string, descriptionText: string, amount: number, photoDataUrl?: string) => void;
  issueClearance: (studentId: string) => { ok: boolean };

  // Cafeteria
  serveMealByCode: (code: string) => {
    ok: boolean;
    booking?: DailyMealBooking;
    student?: StudentProfile;
    reason?: BilingualText;
  };
}

const ShamelContext = createContext<ShamelContextValue | null>(null);

const nowStamp = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const getTodayDate = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const defaultTabForRole = (role: Role): string => {
  switch (role) {
    case "student":
      return "student-overview";
    case "supervisor":
      return "sup-dashboard";
    case "cafeteria":
      return "caf-scan";
    case "admin":
      return "admin-dashboard";
  }
};

const pickAvatarBg = (seed: string) => {
  const colors = ["#1a234e", "#2563eb", "#0f766e", "#b45309", "#4338ca", "#059669", "#7c3aed", "#0284c7"];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % colors.length;
  return colors[Math.abs(h)];
};

const makeInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "SH";

const generateFawryCode = () =>
  `98${Math.floor(10 + Math.random() * 89)} ${Math.floor(1000 + Math.random() * 8999)} ${Math.floor(1000 + Math.random() * 8999)}`;

export const ShamelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>("en");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return getEmptyProductionState();
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_USER_KEY);
    } catch {
      return null;
    }
  });

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId && u.isActive) ?? null,
    [state.users, currentUserId]
  );

  const [activeTab, setActiveTab] = useState<string>(() =>
    currentUser ? defaultTabForRole(currentUser.role) : "student-overview"
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota warning
    }
  }, [state]);

  useEffect(() => {
    try {
      if (currentUserId) localStorage.setItem(SESSION_USER_KEY, currentUserId);
      else localStorage.removeItem(SESSION_USER_KEY);
    } catch {
      // ignore
    }
  }, [currentUserId]);

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  const pushToast = (tone: ToastMessage["tone"], text: BilingualText) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  };

  const t = (text: BilingualText | string) => {
    if (typeof text === "string") return text;
    return lang === "ar" ? text.ar : text.en;
  };

  const toggleLang = () => setLang((prev) => (prev === "en" ? "ar" : "en"));

  // ================= AUTH =================
  const loginWithCredentials = (identifier: string, password: string): boolean => {
    const clean = identifier.trim().toLowerCase();
    const pwdHash = hashPassword(password);
    const trimmedHash = hashPassword(password.trim());
    const matched = state.users.find(
      (u) =>
        (u.email.toLowerCase() === clean || u.usernameOrNid.toLowerCase() === clean) &&
        (u.passwordHash === pwdHash || u.passwordHash === trimmedHash)
    );
    if (!matched) {
      pushToast("error", {
        en: "Invalid email/ID or password.",
        ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      });
      return false;
    }
    if (!matched.isActive) {
      pushToast("error", {
        en: "This account has been deactivated by Administration.",
        ar: "تم إيقاف هذا الحساب من قِبل الإدارة.",
      });
      return false;
    }
    setCurrentUserId(matched.id);
    setActiveTab(defaultTabForRole(matched.role));
    pushToast("success", {
      en: `Welcome, ${matched.fullName.en}`,
      ar: `أهلاً بك، ${matched.fullName.ar}`,
    });
    return true;
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const changeOwnPassword = (currentPassword: string, newPassword: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.passwordHash !== hashPassword(currentPassword)) {
      pushToast("error", { en: "Current password is incorrect.", ar: "كلمة المرور الحالية غير صحيحة." });
      return false;
    }
    if (newPassword.length < 6) {
      pushToast("error", { en: "New password must be at least 6 characters.", ar: "كلمة المرور الجديدة 6 أحرف على الأقل." });
      return false;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, passwordHash: hashPassword(newPassword) } : u)),
    }));
    pushToast("success", { en: "Password updated.", ar: "تم تحديث كلمة المرور بنجاح." });
    return true;
  };

  // ================= PUBLIC HOUSING APPLICATION =================
  const submitHousingApplication = (input: SubmitApplicationInput) => {
    if (!state.settings.admissionOpen) {
      pushToast("error", { en: "Housing applications are currently closed.", ar: "التقديم للسكن مغلق حالياً." });
      return { ok: false };
    }
    const exists =
      state.applicants.some((a) => a.nationalId === input.nationalId.trim()) ||
      state.students.some((s) => s.nationalId === input.nationalId.trim());
    if (exists) {
      pushToast("error", {
        en: "An application or resident already exists with this National ID.",
        ar: "يوجد طلب أو طالب مسجل بالفعل بهذا الرقم القومي.",
      });
      return { ok: false };
    }

    const appId = `APP-${new Date().getFullYear()}-${String(state.applicants.length + 1).padStart(3, "0")}`;
    const newApp: AdmissionApplicant = {
      id: appId,
      nationalId: input.nationalId.trim(),
      fullName: { en: input.fullNameEn.trim(), ar: input.fullNameAr.trim() || input.fullNameEn.trim() },
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      gender: input.gender,
      studentType: input.studentType,
      college: { en: input.collegeEn.trim(), ar: input.collegeAr.trim() || input.collegeEn.trim() },
      academicLevel: { en: input.academicLevelEn.trim(), ar: input.academicLevelAr.trim() || input.academicLevelEn.trim() },
      governorate: { en: input.governorate.trim(), ar: input.governorate.trim() },
      city: { en: input.city.trim(), ar: input.city.trim() },
      distanceKm: Math.max(0, Number(input.distanceKm) || 0),
      academicScore: Math.min(100, Math.max(0, Number(input.academicScore) || 0)),
      age: Math.max(16, Number(input.age) || 18),
      cleanBehavior: input.cleanBehavior,
      guardianName: { en: input.guardianName.trim(), ar: input.guardianName.trim() },
      guardianPhone: input.guardianPhone.trim(),
      photoDataUrl: input.photoDataUrl,
      status: "Pending",
      createdAt: nowStamp(),
    };

    setState((prev) => ({ ...prev, applicants: [newApp, ...prev.applicants] }));
    pushToast("success", {
      en: `Application ${appId} submitted! Check your status using your National ID.`,
      ar: `تم تقديم الطلب ${appId} بنجاح! يمكنك الاستعلام بالرقم القومي.`,
    });
    return { ok: true, applicationId: appId };
  };

  // ================= BUILDINGS & APARTMENTS =================
  const createBuilding = (input: CreateBuildingInput) => {
    const bld: Building = {
      id: `bld-${Date.now().toString(36)}`,
      name: { en: input.nameEn.trim(), ar: input.nameAr.trim() || input.nameEn.trim() },
      site: { en: input.siteEn.trim() || "Luxor Campus", ar: input.siteAr.trim() || input.siteEn.trim() || "حرم الأقصر" },
      address: { en: input.addressEn.trim(), ar: input.addressAr.trim() || input.addressEn.trim() },
      genderType: input.genderType,
      walkMinutes: Math.max(1, Number(input.walkMinutes) || 5),
      baseMonthlyFee: Math.max(100, Number(input.baseMonthlyFee) || 1200),
      createdAt: nowStamp(),
    };
    setState((prev) => ({ ...prev, buildings: [...prev.buildings, bld] }));
    pushToast("success", {
      en: `Building "${bld.name.en}" added.`,
      ar: `تمت إضافة مبنى "${bld.name.ar}".`,
    });
  };

  const deleteBuilding = (buildingId: string) => {
    const hasOccupied = state.apartments.some(
      (a) => a.buildingId === buildingId && a.occupiedStudentIds.length > 0
    );
    if (hasOccupied) {
      pushToast("error", {
        en: "Cannot delete a building with allocated students.",
        ar: "لا يمكن حذف مبنى يحتوي على طلاب مسكّنين.",
      });
      return;
    }
    setState((prev) => ({
      ...prev,
      buildings: prev.buildings.filter((b) => b.id !== buildingId),
      apartments: prev.apartments.filter((a) => a.buildingId !== buildingId),
    }));
    pushToast("info", { en: "Building removed.", ar: "تم حذف المبنى." });
  };

  const createApartment = (input: CreateApartmentInput) => {
    const dup = state.apartments.some(
      (a) => a.buildingId === input.buildingId && a.apartmentNumber.toLowerCase() === input.apartmentNumber.trim().toLowerCase()
    );
    if (dup) {
      pushToast("error", { en: "Apartment number already exists in this building.", ar: "رقم الشقة موجود بالفعل في هذا المبنى." });
      return { ok: false };
    }
    const apt: Apartment = {
      id: `apt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      buildingId: input.buildingId,
      floorNumber: Math.max(1, Number(input.floorNumber) || 1),
      apartmentNumber: input.apartmentNumber.trim(),
      capacity: Math.max(1, Math.min(10, Number(input.capacity) || 4)),
      occupiedStudentIds: [],
    };
    setState((prev) => ({ ...prev, apartments: [...prev.apartments, apt] }));
    pushToast("success", {
      en: `Apartment ${apt.apartmentNumber} added.`,
      ar: `تمت إضافة شقة ${apt.apartmentNumber}.`,
    });
    return { ok: true };
  };

  const deleteApartment = (apartmentId: string) => {
    const apt = state.apartments.find((a) => a.id === apartmentId);
    if (apt && apt.occupiedStudentIds.length > 0) {
      pushToast("error", { en: "Cannot delete an occupied apartment.", ar: "لا يمكن حذف شقة بها طلاب." });
      return;
    }
    setState((prev) => ({ ...prev, apartments: prev.apartments.filter((a) => a.id !== apartmentId) }));
    pushToast("info", { en: "Apartment deleted.", ar: "تم حذف الشقة." });
  };

  const selectApartment = (studentId: string, apartmentId: string) => {
    const apt = state.apartments.find((a) => a.id === apartmentId);
    const student = state.students.find((s) => s.id === studentId);
    if (!apt || !student) return { ok: false };
    const bld = state.buildings.find((b) => b.id === apt.buildingId);
    if (bld && bld.genderType !== student.gender) {
      pushToast("error", { en: "This building is assigned to the other gender.", ar: "هذا المبنى غير مطابق لنوع الطالب." });
      return { ok: false };
    }
    if (apt.occupiedStudentIds.includes(studentId)) return { ok: false };
    if (apt.occupiedStudentIds.length >= apt.capacity) {
      pushToast("error", { en: "This apartment is full.", ar: "هذه الشقة مكتملة." });
      return { ok: false };
    }

    setState((prev) => ({
      ...prev,
      apartments: prev.apartments.map((a) => {
        if (a.id === apartmentId) return { ...a, occupiedStudentIds: [...a.occupiedStudentIds, studentId] };
        return { ...a, occupiedStudentIds: a.occupiedStudentIds.filter((id) => id !== studentId) };
      }),
      students: prev.students.map((s) =>
        s.id === studentId
          ? { ...s, buildingId: apt.buildingId, apartmentId: apt.id, admissionStatus: "Allocated" }
          : s
      ),
    }));

    pushToast("success", {
      en: `Confirmed Apartment ${apt.apartmentNumber} (${bld?.name.en ?? ""}).`,
      ar: `تم تأكيد شقة ${apt.apartmentNumber} (${bld?.name.ar ?? ""}).`,
    });
    return { ok: true };
  };

  const autoAssignUnallocatedStudents = (): number => {
    let assignedCount = 0;
    const nextApts = state.apartments.map((a) => ({ ...a, occupiedStudentIds: [...a.occupiedStudentIds] }));
    const nextStudents = state.students.map((s) => {
      if (s.apartmentId) return s;
      const matchingApt = nextApts.find((a) => {
        const b = state.buildings.find((x) => x.id === a.buildingId);
        return b && b.genderType === s.gender && a.occupiedStudentIds.length < a.capacity;
      });
      if (!matchingApt) return s;
      matchingApt.occupiedStudentIds.push(s.id);
      assignedCount += 1;
      return {
        ...s,
        buildingId: matchingApt.buildingId,
        apartmentId: matchingApt.id,
        admissionStatus: "Allocated" as const,
      };
    });

    if (assignedCount > 0) {
      setState((prev) => ({ ...prev, apartments: nextApts, students: nextStudents }));
      pushToast("success", {
        en: `Auto-assigned ${assignedCount} accepted student(s) to open apartments.`,
        ar: `تم تسكين ${assignedCount} طالب/طلاب تلقائياً في الشقق المتاحة.`,
      });
    } else {
      pushToast("info", {
        en: "No unallocated students or no matching open spots.",
        ar: "لا يوجد طلاب بدون تسكين أو لا توجد شقق شاغرة مطابقة.",
      });
    }
    return assignedCount;
  };

  // ================= USERS, STAFF & ADMISSIONS =================
  const createStaffAccount = (input: CreateStaffInput) => {
    const emailClean = input.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === emailClean || u.usernameOrNid.toLowerCase() === emailClean)) {
      pushToast("error", { en: "Email already in use.", ar: "البريد الإلكتروني مستخدم بالفعل." });
      return { ok: false };
    }
    const newUser: UserAccount = {
      id: `usr-${Date.now().toString(36)}`,
      usernameOrNid: emailClean,
      email: emailClean,
      passwordHash: hashPassword(input.password),
      fullName: { en: input.fullNameEn.trim(), ar: input.fullNameAr.trim() || input.fullNameEn.trim() },
      role: input.role,
      isActive: true,
      assignedBuildingId: input.role === "supervisor" ? input.assignedBuildingId : undefined,
      canManageStudents: input.role === "supervisor" ? Boolean(input.canManageStudents) : undefined,
      avatarInitials: makeInitials(input.fullNameEn),
      avatarBg: pickAvatarBg(emailClean),
      createdAt: nowStamp(),
    };
    setState((prev) => ({ ...prev, users: [...prev.users, newUser] }));
    pushToast("success", {
      en: `Account created for ${newUser.fullName.en}.`,
      ar: `تم إنشاء حساب ${newUser.fullName.ar} بنجاح.`,
    });
    return { ok: true };
  };

  const createStudentAccount = (input: CreateStudentInput) => {
    const emailClean = input.email.trim().toLowerCase();
    const nidClean = input.nationalId.trim();
    if (
      state.users.some((u) => u.email.toLowerCase() === emailClean || u.usernameOrNid === nidClean) ||
      state.students.some((s) => s.nationalId === nidClean)
    ) {
      pushToast("error", { en: "Student email or National ID already exists.", ar: "البريد أو الرقم القومي مسجل بالفعل." });
      return { ok: false };
    }

    const seq = state.students.length + 1;
    const stuId = `stu-${Date.now().toString(36)}-${seq}`;
    const usrId = `usr-stu-${Date.now().toString(36)}-${seq}`;
    const uniId = `${new Date().getFullYear()}/${String(10000 + seq)}`;
    const initialPoints = state.settings.monthlyPointsAllowance;

    const newUser: UserAccount = {
      id: usrId,
      usernameOrNid: nidClean,
      email: emailClean,
      passwordHash: hashPassword(input.password),
      fullName: { en: input.fullNameEn.trim(), ar: input.fullNameAr.trim() || input.fullNameEn.trim() },
      role: "student",
      isActive: true,
      studentId: stuId,
      avatarInitials: makeInitials(input.fullNameEn),
      avatarBg: pickAvatarBg(nidClean),
      createdAt: nowStamp(),
    };

    const newStudent: StudentProfile = {
      id: stuId,
      userId: usrId,
      universityId: uniId,
      nationalId: nidClean,
      fullName: { en: input.fullNameEn.trim(), ar: input.fullNameAr.trim() || input.fullNameEn.trim() },
      college: { en: input.collegeEn.trim(), ar: input.collegeAr.trim() || input.collegeEn.trim() },
      academicLevel: { en: input.academicLevelEn.trim(), ar: input.academicLevelAr.trim() || input.academicLevelEn.trim() },
      academicYear: state.settings.academicYear,
      gender: input.gender,
      phone: input.phone.trim(),
      email: emailClean,
      photoDataUrl: input.photoDataUrl,
      governorate: { en: input.governorate.trim(), ar: input.governorate.trim() },
      city: { en: input.city.trim(), ar: input.city.trim() },
      distanceKm: Number(input.distanceKm) || 0,
      academicScore: Number(input.academicScore) || 0,
      guardianName: { en: input.guardianName.trim(), ar: input.guardianName.trim() },
      guardianRelation: { en: "Guardian", ar: "ولي الأمر" },
      guardianPhone: input.guardianPhone.trim(),
      admissionStatus: "Accepted",
      buildingId: null,
      apartmentId: null,
      pointsBalance: initialPoints,
      monthlyAllowance: initialPoints,
      avatarInitials: makeInitials(input.fullNameEn),
      avatarBg: pickAvatarBg(nidClean),
    };

    const initialLedger: WalletLedgerEntry = {
      id: `TX-${Date.now().toString().slice(-6)}`,
      studentId: stuId,
      txType: "Monthly_Credit",
      pointsDelta: initialPoints,
      balanceAfter: initialPoints,
      referenceId: uniId,
      notes: { en: "Initial monthly points balance", ar: "الرصيد الافتتاحي الشهري للنقاط" },
      createdAt: nowStamp(),
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      students: [...prev.students, newStudent],
      ledger: [initialLedger, ...prev.ledger],
      clearances: [
        ...prev.clearances,
        { studentId: stuId, academicYear: prev.settings.academicYear, status: "Pending" },
      ],
    }));

    pushToast("success", {
      en: `Student account created (${emailClean}).`,
      ar: `تم إنشاء حساب الطالب (${emailClean}) بنجاح.`,
    });
    return { ok: true };
  };

  const reviewApplicant = (applicantId: string, status: "Accepted" | "Rejected", initialPassword = "Shamel@2026") => {
    const app = state.applicants.find((a) => a.id === applicantId);
    if (!app) return;

    setState((prev) => ({
      ...prev,
      applicants: prev.applicants.map((a) => (a.id === applicantId ? { ...a, status } : a)),
    }));

    if (status === "Accepted") {
      createStudentAccount({
        fullNameEn: app.fullName.en,
        fullNameAr: app.fullName.ar,
        email: app.email,
        password: initialPassword,
        nationalId: app.nationalId,
        gender: app.gender,
        collegeEn: app.college.en,
        collegeAr: app.college.ar,
        academicLevelEn: app.academicLevel.en,
        academicLevelAr: app.academicLevel.ar,
        phone: app.phone,
        governorate: app.governorate.en,
        city: app.city.en,
        distanceKm: app.distanceKm,
        academicScore: app.academicScore,
        guardianName: app.guardianName.en,
        guardianPhone: app.guardianPhone,
        photoDataUrl: app.photoDataUrl,
      });
    } else {
      pushToast("info", { en: `Application ${applicantId} rejected.`, ar: `تم رفض الطلب ${applicantId}.` });
    }
  };

  const toggleUserActive = (userId: string) => {
    if (userId === INITIAL_ADMIN_USER.id) {
      pushToast("error", { en: "Cannot deactivate primary admin.", ar: "لا يمكن إيقاف حساب المدير الرئيسي." });
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u)),
    }));
    pushToast("info", { en: "Account status updated.", ar: "تم تحديث حالة الحساب." });
  };

  const toggleSupervisorDelegation = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, canManageStudents: !u.canManageStudents } : u
      ),
    }));
    pushToast("info", { en: "Supervisor permissions updated.", ar: "تم تحديث صلاحيات مشرف المبنى." });
  };

  const resetUserPassword = (userId: string, newPassword: string) => {
    if (newPassword.length < 6) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, passwordHash: hashPassword(newPassword) } : u)),
    }));
    pushToast("success", { en: "User password reset.", ar: "تم إعادة تعيين كلمة المرور." });
  };

  // ================= MENU & MEAL BOOKING =================
  const createMenuComponent = (input: CreateMenuComponentInput) => {
    const comp: MenuComponent = {
      id: `cmp-${Date.now().toString(36)}`,
      name: { en: input.nameEn.trim(), ar: input.nameAr.trim() || input.nameEn.trim() },
      category: input.category,
      pointPrice: Math.max(5, Number(input.pointPrice) || 20),
      portionDesc: {
        en: input.portionDescEn.trim(),
        ar: input.portionDescAr.trim() || input.portionDescEn.trim(),
      },
      ingredientQty: Math.max(1, Number(input.ingredientQty) || 1),
      ingredientUnit: {
        en: input.ingredientUnitEn.trim() || "unit",
        ar: input.ingredientUnitAr.trim() || input.ingredientUnitEn.trim() || "وحدة",
      },
    };
    setState((prev) => ({ ...prev, menuComponents: [...prev.menuComponents, comp] }));
    pushToast("success", { en: `Menu item "${comp.name.en}" added.`, ar: `تمت إضافة "${comp.name.ar}" إلى القائمة.` });
  };

  const updateMenuPrice = (componentId: string, newPrice: number) => {
    setState((prev) => ({
      ...prev,
      menuComponents: prev.menuComponents.map((c) =>
        c.id === componentId ? { ...c, pointPrice: Math.max(5, newPrice) } : c
      ),
    }));
    pushToast("info", { en: "Menu price updated.", ar: "تم تحديث السعر." });
  };

  const deleteMenuComponent = (componentId: string) => {
    setState((prev) => ({
      ...prev,
      menuComponents: prev.menuComponents.filter((c) => c.id !== componentId),
    }));
    pushToast("info", { en: "Menu item removed.", ar: "تم حذف الصنف." });
  };

  const bookDailyMeal = (studentId: string, bookingDate: string, items: BookingItem[]) => {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false };
    const filtered = items.filter((i) => i.quantity > 0);
    if (filtered.length === 0) {
      pushToast("error", { en: "Select at least one item.", ar: "اختر صنفاً واحداً على الأقل." });
      return { ok: false };
    }

    const totalCost = filtered.reduce((sum, i) => sum + i.quantity * i.unitPointPrice, 0);
    const existing = state.mealBookings.find(
      (b) => b.studentId === studentId && b.bookingDate === bookingDate && b.status === "Confirmed"
    );
    const netDelta = existing ? totalCost - existing.totalPointsCost : totalCost;
    if (student.pointsBalance < netDelta) {
      pushToast("error", { en: "Insufficient points balance.", ar: "رصيد النقاط غير كافٍ." });
      return { ok: false };
    }

    const newBalance = student.pointsBalance - netDelta;
    const randHex = Math.random().toString(16).slice(2, 6).toUpperCase();
    const randNum = Math.floor(1000 + Math.random() * 8999);
    const bookingId = existing ? existing.id : `BK-${bookingDate.replace(/-/g, "")}-${randNum}`;
    const newBooking: DailyMealBooking = {
      id: bookingId,
      studentId,
      bookingDate,
      items: filtered,
      totalPointsCost: totalCost,
      qrToken: `SHML-MEAL-${bookingDate.replace(/-/g, "")}-${randNum}-${randHex}`,
      backupCode: `${Math.floor(100 + Math.random() * 899)} ${Math.floor(100 + Math.random() * 899)}`,
      status: "Confirmed",
      createdAt: nowStamp(),
    };

    const ledgerEntry: WalletLedgerEntry = {
      id: `TX-${Date.now().toString().slice(-6)}`,
      studentId,
      txType: "Meal_Booking_Debit",
      pointsDelta: -netDelta,
      balanceAfter: newBalance,
      referenceId: bookingId,
      notes: {
        en: `Daily meal booking (${bookingDate})`,
        ar: `حجز وجبة يوم (${bookingDate})`,
      },
      createdAt: nowStamp(),
    };

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, pointsBalance: newBalance } : s)),
      mealBookings: existing
        ? prev.mealBookings.map((b) => (b.id === existing.id ? newBooking : b))
        : [newBooking, ...prev.mealBookings],
      ledger: [ledgerEntry, ...prev.ledger],
    }));

    pushToast("success", {
      en: `Meal pass ready (${totalCost} pts deducted).`,
      ar: `تم إصدار تذكرة الوجبة بنجاح (خصم ${totalCost} نقطة).`,
    });
    return { ok: true, booking: newBooking };
  };

  const serveMealByCode = (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase().replace(/\s+/g, "");
    const booking = state.mealBookings.find(
      (b) =>
        b.qrToken.toUpperCase() === clean ||
        b.backupCode.replace(/\s+/g, "") === clean ||
        b.id.toUpperCase() === clean
    );
    if (!booking) {
      pushToast("error", { en: "Invalid QR or backup code.", ar: "الرمز غير صحيح أو غير موجود." });
      return { ok: false, reason: { en: "Code not recognized.", ar: "رمز غير صالح." } };
    }
    const student = state.students.find((s) => s.id === booking.studentId);
    if (booking.status === "Consumed") {
      pushToast("error", {
        en: `Already served at ${booking.scannedAt}.`,
        ar: `تم صرف هذه التذكرة مسبقاً في ${booking.scannedAt}.`,
      });
      return {
        ok: false,
        booking,
        student,
        reason: { en: "Already used — cannot scan twice.", ar: "تم الصرف مسبقاً — لا يمكن إعادة الاستخدام." },
      };
    }
    if (booking.status !== "Confirmed") {
      pushToast("warning", { en: "This meal booking was cancelled.", ar: "هذا الحجز ملغى." });
      return {
        ok: false,
        booking,
        student,
        reason: { en: "Booking cancelled.", ar: "الحجز ملغى." },
      };
    }

    const updated: DailyMealBooking = {
      ...booking,
      status: "Consumed",
      scannedAt: nowStamp(),
      scannedBy: currentUser?.fullName.en ?? "Cafeteria Staff",
    };

    setState((prev) => ({
      ...prev,
      mealBookings: prev.mealBookings.map((b) => (b.id === booking.id ? updated : b)),
    }));
    pushToast("success", {
      en: `Served to ${student?.fullName.en}. Pass burned.`,
      ar: `تم الصرف للطالب ${student?.fullName.ar} وحرق التذكرة.`,
    });
    return { ok: true, booking: updated, student };
  };

  // ================= ATTENDANCE, LEAVES & RECONCILIATION =================
  const submitLeavePermit = (studentId: string, startDate: string, endDate: string, reasonText: string) => {
    const stu = state.students.find((s) => s.id === studentId);
    const permit: LeavePermit = {
      id: `LV-${Date.now().toString().slice(-5)}`,
      studentId,
      buildingId: stu?.buildingId ?? null,
      startDate,
      endDate,
      reason: { en: reasonText, ar: reasonText },
      status: "Pending",
      createdAt: nowStamp(),
    };
    setState((prev) => ({ ...prev, leavePermits: [permit, ...prev.leavePermits] }));
    pushToast("success", { en: "Leave request submitted.", ar: "تم إرسال طلب الإجازة." });
  };

  const reviewLeavePermit = (permitId: string, status: "Approved" | "Rejected") => {
    const permit = state.leavePermits.find((p) => p.id === permitId);
    if (!permit) return;
    setState((prev) => ({
      ...prev,
      leavePermits: prev.leavePermits.map((p) =>
        p.id === permitId
          ? { ...p, status, reviewedBy: currentUser?.fullName.en ?? "Supervisor", reviewedAt: nowStamp() }
          : p
      ),
      attendanceSessions:
        status === "Approved"
          ? prev.attendanceSessions.map((sess) =>
              sess.status === "Open" && sess.buildingId === permit.buildingId
                ? {
                    ...sess,
                    records: sess.records.map((r) =>
                      r.studentId === permit.studentId && r.status === "NotMarked"
                        ? { ...r, status: "Excused_Leave", tempQrToken: null, permitId: permit.id }
                        : r
                    ),
                  }
                : sess
            )
          : prev.attendanceSessions,
    }));
    pushToast("info", {
      en: status === "Approved" ? "Leave approved." : "Leave rejected.",
      ar: status === "Approved" ? "تم قبول الإجازة." : "تم رفض الإجازة.",
    });
  };

  const openAttendanceSession = (buildingId: string) => {
    const existingOpen = state.attendanceSessions.find((s) => s.buildingId === buildingId && s.status === "Open");
    if (existingOpen) return;

    const residents = state.students.filter((s) => s.buildingId === buildingId);
    if (residents.length === 0) {
      pushToast("warning", {
        en: "No residents allocated to this building yet.",
        ar: "لا يوجد طلاب مسكّنون في هذا المبنى بعد.",
      });
      return;
    }

    const today = getTodayDate();
    const records = residents.map((stu, idx) => {
      const approvedPermit = state.leavePermits.find(
        (p) => p.studentId === stu.id && p.status === "Approved" && p.startDate <= today && p.endDate >= today
      );
      return {
        id: `REC-${Date.now()}-${idx}`,
        studentId: stu.id,
        tempQrToken: approvedPermit
          ? null
          : `SHML-ATT-${today.replace(/-/g, "")}-${stu.universityId.split("/")[1] || idx + 100}`,
        status: (approvedPermit ? "Excused_Leave" : "NotMarked") as AttendanceStatus,
        permitId: approvedPermit?.id,
      };
    });

    const newSession: AttendanceSession = {
      id: `ATT-${Date.now().toString(36).toUpperCase()}`,
      buildingId,
      supervisorId: currentUser?.id ?? "",
      sessionDate: today,
      status: "Open",
      openedAt: nowStamp(),
      records,
    };

    setState((prev) => ({
      ...prev,
      attendanceSessions: [newSession, ...prev.attendanceSessions],
    }));
    pushToast("success", {
      en: "Nightly roll call opened. Temporary QR codes sent to residents.",
      ar: "تم فتح التمام الليلي وإرسال رموز الحضور المؤقتة للطلاب.",
    });
  };

  const verifyAttendanceCode = (buildingId: string, rawCode: string) => {
    const session = state.attendanceSessions.find((s) => s.buildingId === buildingId && s.status === "Open");
    if (!session) {
      return { ok: false, reason: { en: "No active roll call.", ar: "لا توجد جلسة مفتوحة." } };
    }
    const clean = rawCode.trim().toUpperCase();
    const rec = session.records.find(
      (r) =>
        (r.tempQrToken && r.tempQrToken.toUpperCase() === clean) ||
        state.students.find((s) => s.id === r.studentId)?.universityId.toUpperCase() === clean ||
        state.students.find((s) => s.id === r.studentId)?.nationalId === clean
    );
    if (!rec) {
      pushToast("error", { en: "QR code not found in this building's roll call.", ar: "الرمز غير موجود في جلسة هذا المبنى." });
      return { ok: false, reason: { en: "Code not found.", ar: "الرمز غير موجود." } };
    }
    const student = state.students.find((s) => s.id === rec.studentId);
    if (rec.status === "Present_QR" || rec.status === "Present_Manual") {
      pushToast("warning", { en: `${student?.fullName.en} is already checked in.`, ar: `تم تسجيل حضور ${student?.fullName.ar} مسبقاً.` });
      return { ok: false, student, reason: { en: "Already checked in.", ar: "تم التحقق مسبقاً." } };
    }

    setState((prev) => ({
      ...prev,
      attendanceSessions: prev.attendanceSessions.map((s) =>
        s.id === session.id
          ? {
              ...s,
              records: s.records.map((r) =>
                r.id === rec.id ? { ...r, status: "Present_QR", verifiedAt: nowStamp() } : r
              ),
            }
          : s
      ),
    }));
    pushToast("success", {
      en: `${student?.fullName.en} checked in via QR.`,
      ar: `تم تأكيد حضور ${student?.fullName.ar} بالـ QR.`,
    });
    return { ok: true, student };
  };

  const markAttendanceManual = (buildingId: string, studentId: string, status: AttendanceStatus) => {
    const session = state.attendanceSessions.find((s) => s.buildingId === buildingId && s.status === "Open");
    if (!session) return;
    setState((prev) => ({
      ...prev,
      attendanceSessions: prev.attendanceSessions.map((s) =>
        s.id === session.id
          ? {
              ...s,
              records: s.records.map((r) =>
                r.studentId === studentId ? { ...r, status, verifiedAt: nowStamp() } : r
              ),
            }
          : s
      ),
    }));
  };

  const closeAttendanceSessionAndReconcile = (buildingId: string): ReconciliationReport | null => {
    const session = state.attendanceSessions.find((s) => s.buildingId === buildingId && s.status === "Open");
    if (!session) return null;

    const closedAt = nowStamp();
    const tomorrow = getTomorrowDate();
    const finalizedRecords = session.records.map((r) =>
      r.status === "NotMarked" ? { ...r, status: "Absent_Unauthorized" as AttendanceStatus } : r
    );

    const updatedStudents = [...state.students];
    const updatedBookings = [...state.mealBookings];
    const newLedgerEntries: WalletLedgerEntry[] = [];
    const newViolations: AbsenceViolation[] = [];
    const details: ReconciliationReport["details"] = [];

    let excusedCancelledCount = 0;
    let excusedRefundedPoints = 0;
    let unexcusedCancelledCount = 0;
    let unexcusedForfeitedPoints = 0;
    let violationsLogged = 0;

    for (const rec of finalizedRecords) {
      if (rec.status !== "Excused_Leave" && rec.status !== "Absent_Unauthorized") continue;
      const stuIdx = updatedStudents.findIndex((s) => s.id === rec.studentId);
      if (stuIdx === -1) continue;
      const stu = updatedStudents[stuIdx];

      const bkIdx = updatedBookings.findIndex(
        (b) => b.studentId === rec.studentId && b.bookingDate === tomorrow && b.status === "Confirmed"
      );

      if (rec.status === "Excused_Leave" && bkIdx !== -1) {
        const bk = updatedBookings[bkIdx];
        updatedBookings[bkIdx] = { ...bk, status: "Cancelled_Excused", cancelledAt: closedAt };
        const refundedBal = stu.pointsBalance + bk.totalPointsCost;
        updatedStudents[stuIdx] = { ...stu, pointsBalance: refundedBal };
        excusedCancelledCount += 1;
        excusedRefundedPoints += bk.totalPointsCost;

        newLedgerEntries.push({
          id: `TX-RF-${Date.now().toString().slice(-5)}-${stuIdx}`,
          studentId: stu.id,
          txType: "Leave_Refund_Credit",
          pointsDelta: bk.totalPointsCost,
          balanceAfter: refundedBal,
          referenceId: bk.id,
          notes: { en: "Approved leave — tomorrow's meal refunded", ar: "إجازة معتمدة — رد نقاط وجبة الغد" },
          createdAt: closedAt,
        });
        details.push({
          studentId: stu.id,
          studentName: stu.fullName,
          outcome: "Excused_Refund",
          points: bk.totalPointsCost,
          bookingId: bk.id,
        });
      } else if (rec.status === "Absent_Unauthorized") {
        let forfeited = 0;
        let bookingRef = "N/A";
        if (bkIdx !== -1) {
          const bk = updatedBookings[bkIdx];
          updatedBookings[bkIdx] = { ...bk, status: "Cancelled_Violation", cancelledAt: closedAt };
          forfeited = bk.totalPointsCost;
          bookingRef = bk.id;
          unexcusedCancelledCount += 1;
          unexcusedForfeitedPoints += forfeited;

          newLedgerEntries.push({
            id: `TX-PN-${Date.now().toString().slice(-5)}-${stuIdx}`,
            studentId: stu.id,
            txType: "Absence_Penalty_Forfeit",
            pointsDelta: 0,
            balanceAfter: stu.pointsBalance,
            referenceId: bk.id,
            notes: {
              en: `Unexcused absence — ${forfeited} booked pts forfeited`,
              ar: `غياب بدون إذن — مصادرة ${forfeited} نقطة محجوزة`,
            },
            createdAt: closedAt,
          });
          details.push({
            studentId: stu.id,
            studentName: stu.fullName,
            outcome: "Unexcused_Forfeit",
            points: forfeited,
            bookingId: bk.id,
          });
        }
        violationsLogged += 1;
        newViolations.push({
          id: `VIO-${Date.now().toString().slice(-5)}-${stuIdx}`,
          studentId: stu.id,
          buildingId,
          date: session.sessionDate,
          forfeitedPoints: forfeited,
          notes: {
            en: forfeited > 0 ? `Unexcused absence (${bookingRef} cancelled)` : "Unexcused overnight absence",
            ar: forfeited > 0 ? `غياب بدون إذن (إلغاء ${bookingRef})` : "غياب ليلي بدون إذن",
          },
          createdAt: closedAt,
        });
      }
    }

    const report: ReconciliationReport = {
      sessionId: session.id,
      buildingId,
      closedAt,
      excusedCancelledCount,
      excusedRefundedPoints,
      unexcusedCancelledCount,
      unexcusedForfeitedPoints,
      violationsLogged,
      details,
    };

    setState((prev) => ({
      ...prev,
      students: updatedStudents,
      mealBookings: updatedBookings,
      ledger: [...newLedgerEntries, ...prev.ledger],
      violations: [...newViolations, ...prev.violations],
      attendanceSessions: prev.attendanceSessions.map((s) =>
        s.id === session.id ? { ...s, status: "Closed", closedAt, records: finalizedRecords } : s
      ),
      lastReconciliation: report,
    }));

    pushToast("success", {
      en: "Roll call closed & tomorrow's kitchen totals updated.",
      ar: "تم إغلاق التمام الليلي وتحديث كميات المطبخ تلقائياً.",
    });
    return report;
  };

  // ================= BILLING, MAINTENANCE, FINES & CLEARANCE =================
  const generateMonthlyInvoices = (billingMonth: string): number => {
    const allocated = state.students.filter((s) => s.buildingId && s.apartmentId);
    const created: MonthlyInvoice[] = [];
    const conversionLedger: WalletLedgerEntry[] = [];
    const updatedStudents = [...state.students];

    for (let i = 0; i < allocated.length; i++) {
      const stu = allocated[i];
      const already = state.invoices.some((inv) => inv.studentId === stu.id && inv.billingMonth === billingMonth);
      if (already) continue;

      const bld = state.buildings.find((b) => b.id === stu.buildingId);
      const baseFeeX = bld?.baseMonthlyFee ?? 1200;
      const savedPointsCount = Math.max(0, stu.pointsBalance);
      const rawDiscount = Math.round(savedPointsCount * state.settings.pointToEgpRate);
      const savedPointsValueY = Math.min(baseFeeX, rawDiscount);
      const netFee = Math.max(0, baseFeeX - savedPointsValueY);
      const invId = `INV-${billingMonth}-${String(state.invoices.length + created.length + 1).padStart(3, "0")}`;

      created.push({
        id: invId,
        studentId: stu.id,
        billingMonth,
        baseFeeX,
        savedPointsCount,
        savedPointsValueY,
        netFee,
        fawryReferenceCode: generateFawryCode(),
        paymentStatus: "Unpaid",
        dueDate: `${billingMonth}-05`,
      });

      if (savedPointsCount > 0) {
        const sIdx = updatedStudents.findIndex((x) => x.id === stu.id);
        if (sIdx !== -1) {
          updatedStudents[sIdx] = { ...updatedStudents[sIdx], pointsBalance: 0 };
          conversionLedger.push({
            id: `TX-CV-${Date.now().toString().slice(-5)}-${i}`,
            studentId: stu.id,
            txType: "Month_End_Discount_Conversion",
            pointsDelta: -savedPointsCount,
            balanceAfter: 0,
            referenceId: invId,
            notes: {
              en: `Converted ${savedPointsCount} saved pts into ${savedPointsValueY} EGP discount`,
              ar: `تحويل ${savedPointsCount} نقطة موفرة إلى خصم ${savedPointsValueY} ج.م`,
            },
            createdAt: nowStamp(),
          });
        }
      }
    }

    if (created.length === 0) {
      pushToast("info", {
        en: "Invoices already exist for all allocated students for this month.",
        ar: "الفواتير صادرة بالفعل لجميع الطلاب المسكّنين لهذا الشهر.",
      });
      return 0;
    }

    setState((prev) => ({
      ...prev,
      students: updatedStudents,
      invoices: [...created, ...prev.invoices],
      ledger: [...conversionLedger, ...prev.ledger],
      clearances: prev.clearances.map((c) =>
        created.some((inv) => inv.studentId === c.studentId) && c.status !== "Cleared"
          ? { ...c, status: "Blocked" }
          : c
      ),
    }));

    pushToast("success", {
      en: `Generated ${created.length} monthly invoice(s) for ${billingMonth}.`,
      ar: `تم إصدار ${created.length} فاتورة لشهر ${billingMonth}.`,
    });
    return created.length;
  };

  const confirmInvoicePayment = (invoiceId: string) => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.paymentStatus === "Paid") return;
    const stu = state.students.find((s) => s.id === inv.studentId);
    if (!stu) return;

    const paidAt = nowStamp();
    const allowance = state.settings.monthlyPointsAllowance;
    const newBal = stu.pointsBalance + allowance;

    const ledgerEntry: WalletLedgerEntry = {
      id: `TX-FW-${Date.now().toString().slice(-6)}`,
      studentId: stu.id,
      txType: "Monthly_Credit",
      pointsDelta: allowance,
      balanceAfter: newBal,
      referenceId: inv.fawryReferenceCode,
      notes: {
        en: `Monthly payment confirmed (${inv.netFee} EGP) — +${allowance} pts`,
        ar: `تأكيد سداد فوري (${inv.netFee} ج.م) — إضافة +${allowance} نقطة`,
      },
      createdAt: paidAt,
    };

    setState((prev) => {
      const nextInvoices = prev.invoices.map((i) =>
        i.id === invoiceId ? { ...i, paymentStatus: "Paid" as const, paidAt } : i
      );
      const hasUnpaidInv = nextInvoices.some((i) => i.studentId === stu.id && i.paymentStatus === "Unpaid");
      const hasUnpaidFine = prev.fines.some((f) => f.studentId === stu.id && !f.isPaid);
      return {
        ...prev,
        invoices: nextInvoices,
        students: prev.students.map((s) => (s.id === stu.id ? { ...s, pointsBalance: newBal } : s)),
        ledger: [ledgerEntry, ...prev.ledger],
        clearances: prev.clearances.map((c) =>
          c.studentId === stu.id && !hasUnpaidInv && !hasUnpaidFine && c.status === "Blocked"
            ? { ...c, status: "Pending" }
            : c
        ),
      };
    });

    pushToast("success", {
      en: `Payment confirmed & +${allowance} pts credited.`,
      ar: `تم تأكيد الدفع وإضافة +${allowance} نقطة.`,
    });
  };

  const confirmFinePayment = (fineId: string) => {
    const fine = state.fines.find((f) => f.id === fineId);
    if (!fine || fine.isPaid) return;
    const paidAt = nowStamp();
    setState((prev) => {
      const nextFines = prev.fines.map((f) => (f.id === fineId ? { ...f, isPaid: true, paidAt } : f));
      const hasUnpaidInv = prev.invoices.some((i) => i.studentId === fine.studentId && i.paymentStatus === "Unpaid");
      const hasUnpaidFine = nextFines.some((f) => f.studentId === fine.studentId && !f.isPaid);
      return {
        ...prev,
        fines: nextFines,
        clearances: prev.clearances.map((c) =>
          c.studentId === fine.studentId && !hasUnpaidInv && !hasUnpaidFine && c.status === "Blocked"
            ? { ...c, status: "Pending" }
            : c
        ),
      };
    });
    pushToast("success", { en: "Damage fine settled.", ar: "تم سداد غرامة التلفيات." });
  };

  const submitMaintenanceTicket = (
    studentId: string,
    category: MaintenanceTicket["category"],
    descriptionText: string,
    priority: MaintenanceTicket["priority"],
    photoDataUrl?: string
  ) => {
    const stu = state.students.find((s) => s.id === studentId);
    const apt = state.apartments.find((a) => a.id === stu?.apartmentId);
    if (!stu || !stu.buildingId || !apt) {
      pushToast("error", { en: "You must be assigned to an apartment first.", ar: "يجب تسكينك في شقة أولاً." });
      return;
    }
    const ticket: MaintenanceTicket = {
      id: `CMP-${Date.now().toString().slice(-5)}`,
      studentId,
      buildingId: stu.buildingId,
      apartmentNumber: apt.apartmentNumber,
      category,
      description: { en: descriptionText, ar: descriptionText },
      priority,
      status: "Pending",
      photoDataUrl,
      createdAt: nowStamp(),
    };
    setState((prev) => ({ ...prev, tickets: [ticket, ...prev.tickets] }));
    pushToast("success", { en: `Ticket ${ticket.id} submitted.`, ar: `تم إرسال البلاغ ${ticket.id}.` });
  };

  const updateTicketStatus = (ticketId: string, status: MaintenanceTicket["status"]) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((tk) =>
        tk.id === ticketId
          ? { ...tk, status, resolvedAt: status === "Resolved" ? nowStamp() : undefined }
          : tk
      ),
    }));
    pushToast("info", { en: `Ticket status updated.`, ar: `تم تحديث حالة البلاغ.` });
  };

  const recordDamageFine = (studentId: string, descriptionText: string, amount: number, photoDataUrl?: string) => {
    const stu = state.students.find((s) => s.id === studentId);
    const apt = state.apartments.find((a) => a.id === stu?.apartmentId);
    if (!stu || !stu.buildingId) return;
    const fine: DamageFine = {
      id: `FN-${Date.now().toString().slice(-5)}`,
      studentId,
      buildingId: stu.buildingId,
      apartmentNumber: apt?.apartmentNumber ?? "—",
      description: { en: descriptionText, ar: descriptionText },
      amount: Math.max(10, amount),
      fawryReferenceCode: generateFawryCode(),
      photoDataUrl,
      isPaid: false,
      issuedAt: nowStamp(),
    };
    setState((prev) => ({
      ...prev,
      fines: [fine, ...prev.fines],
      clearances: prev.clearances.map((c) =>
        c.studentId === studentId ? { ...c, status: "Blocked", issuedAt: undefined, certificateCode: undefined } : c
      ),
    }));
    pushToast("warning", {
      en: "Damage fine recorded. Clearance is blocked until settled.",
      ar: "تم تسجيل غرامة التلفيات وإيقاف إخلاء الطرف لحين السداد.",
    });
  };

  const issueClearance = (studentId: string) => {
    const hasUnpaidInv = state.invoices.some((i) => i.studentId === studentId && i.paymentStatus === "Unpaid");
    const hasUnpaidFine = state.fines.some((f) => f.studentId === studentId && !f.isPaid);
    if (hasUnpaidInv || hasUnpaidFine) {
      pushToast("error", {
        en: "Cannot approve clearance — unpaid bills or fines remain.",
        ar: "لا يمكن اعتماد إخلاء الطرف لوجود فواتير أو غرامات غير مسددة.",
      });
      return { ok: false };
    }
    const stu = state.students.find((s) => s.id === studentId);
    const code = `CLR-LUX-${new Date().getFullYear()}-${stu?.universityId.split("/")[1] || Date.now().toString().slice(-4)}`;
    setState((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.studentId === studentId ? { ...c, status: "Cleared", issuedAt: nowStamp(), certificateCode: code } : c
      ),
    }));
    pushToast("success", { en: `Clearance ${code} issued.`, ar: `تم إصدار شهادة إخلاء الطرف ${code}.` });
    return { ok: true };
  };

  // ================= SETTINGS & BACKUP =================
  const updateSettings = (patch: Partial<SystemSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    pushToast("success", { en: "Settings saved.", ar: "تم حفظ الإعدادات." });
  };

  const exportSystemBackup = () => JSON.stringify(state, null, 2);

  const importSystemBackup = (json: string): boolean => {
    try {
      const parsed = JSON.parse(json) as PersistedState;
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.buildings)) {
        throw new Error("Invalid backup");
      }
      setState(parsed);
      pushToast("success", { en: "System data restored from backup.", ar: "تم استعادة بيانات النظام بنجاح." });
      return true;
    } catch {
      pushToast("error", { en: "Invalid backup JSON file.", ar: "ملف النسخة الاحتياطية غير صالح." });
      return false;
    }
  };

  const wipeAllData = () => {
    const empty = getEmptyProductionState();
    setState(empty);
    setCurrentUserId(INITIAL_ADMIN_USER.id);
    setActiveTab("admin-dashboard");
    pushToast("info", { en: "All system data cleared back to zero.", ar: "تم تصفير جميع بيانات النظام بنجاح." });
  };

  return (
    <ShamelContext.Provider
      value={{
        ...state,
        lang,
        setLang,
        toggleLang,
        t,
        currentUser,
        activeTab,
        setActiveTab,
        toasts,
        pushToast,
        loginWithCredentials,
        logout,
        changeOwnPassword,
        submitHousingApplication,
        createBuilding,
        deleteBuilding,
        createApartment,
        deleteApartment,
        autoAssignUnallocatedStudents,
        reviewApplicant,
        createStaffAccount,
        createStudentAccount,
        toggleUserActive,
        toggleSupervisorDelegation,
        resetUserPassword,
        createMenuComponent,
        updateMenuPrice,
        deleteMenuComponent,
        generateMonthlyInvoices,
        confirmInvoicePayment,
        updateSettings,
        exportSystemBackup,
        importSystemBackup,
        wipeAllData,
        selectApartment,
        bookDailyMeal,
        submitLeavePermit,
        submitMaintenanceTicket,
        confirmFinePayment,
        reviewLeavePermit,
        openAttendanceSession,
        verifyAttendanceCode,
        markAttendanceManual,
        closeAttendanceSessionAndReconcile,
        updateTicketStatus,
        recordDamageFine,
        issueClearance,
        serveMealByCode,
      }}
    >
      {children}
    </ShamelContext.Provider>
  );
};

export const useShamel = () => {
  const ctx = useContext(ShamelContext);
  if (!ctx) throw new Error("useShamel must be used inside ShamelProvider");
  return ctx;
};
