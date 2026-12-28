import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  INITIAL_APARTMENTS,
  INITIAL_APPLICANTS,
  INITIAL_ATTENDANCE_SESSION,
  INITIAL_BUILDINGS,
  INITIAL_CLEARANCES,
  INITIAL_FINES,
  INITIAL_INVOICES,
  INITIAL_LEAVE_PERMITS,
  INITIAL_LEDGER,
  INITIAL_MEAL_BOOKINGS,
  INITIAL_MENU_COMPONENTS,
  INITIAL_STUDENTS,
  INITIAL_TICKETS,
  INITIAL_USERS,
  INITIAL_VIOLATIONS,
  MONTHLY_POINTS_ALLOWANCE,
} from "../data/seedData";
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
  UserAccount,
  WalletLedgerEntry,
} from "../types/shamel";

const STORAGE_KEY = "shamel_mvp_state_v1";

interface PersistedState {
  users: UserAccount[];
  buildings: Building[];
  apartments: Apartment[];
  students: StudentProfile[];
  menuComponents: MenuComponent[];
  mealBookings: DailyMealBooking[];
  leavePermits: LeavePermit[];
  attendanceSession: AttendanceSession;
  violations: AbsenceViolation[];
  ledger: WalletLedgerEntry[];
  invoices: MonthlyInvoice[];
  tickets: MaintenanceTicket[];
  fines: DamageFine[];
  clearances: ClearanceCertificate[];
  applicants: AdmissionApplicant[];
  lastReconciliation: ReconciliationReport | null;
}

const getInitialPersisted = (): PersistedState => ({
  users: INITIAL_USERS,
  buildings: INITIAL_BUILDINGS,
  apartments: INITIAL_APARTMENTS,
  students: INITIAL_STUDENTS,
  menuComponents: INITIAL_MENU_COMPONENTS,
  mealBookings: INITIAL_MEAL_BOOKINGS,
  leavePermits: INITIAL_LEAVE_PERMITS,
  attendanceSession: INITIAL_ATTENDANCE_SESSION,
  violations: INITIAL_VIOLATIONS,
  ledger: INITIAL_LEDGER,
  invoices: INITIAL_INVOICES,
  tickets: INITIAL_TICKETS,
  fines: INITIAL_FINES,
  clearances: INITIAL_CLEARANCES,
  applicants: INITIAL_APPLICANTS,
  lastReconciliation: null,
});

export interface ToastMessage {
  id: string;
  tone: "success" | "error" | "info" | "warning";
  text: BilingualText;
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
  loginAsRole: (role: Role) => void;
  loginWithCredentials: (username: string, password: string) => boolean;
  logout: () => void;
  resetDemo: () => void;

  // Student & Housing
  selectApartment: (studentId: string, apartmentId: string) => { ok: boolean; reason?: BilingualText };
  bookDailyMeal: (studentId: string, items: BookingItem[]) => { ok: boolean; booking?: DailyMealBooking; reason?: BilingualText };
  submitLeavePermit: (studentId: string, startDate: string, endDate: string, reasonText: string) => void;
  submitMaintenanceTicket: (
    studentId: string,
    category: MaintenanceTicket["category"],
    descriptionText: string,
    priority: MaintenanceTicket["priority"],
    hasPhoto: boolean
  ) => void;

  // Cafeteria
  serveMealByCode: (code: string) => {
    ok: boolean;
    booking?: DailyMealBooking;
    student?: StudentProfile;
    reason?: BilingualText;
  };

  // Supervisor & Auto-Reconciliation Engine
  reviewLeavePermit: (permitId: string, status: "Approved" | "Rejected") => void;
  openAttendanceSession: () => void;
  verifyAttendanceCode: (code: string) => { ok: boolean; student?: StudentProfile; reason?: BilingualText };
  markAttendanceManual: (studentId: string, status: AttendanceStatus) => void;
  closeAttendanceSessionAndReconcile: () => ReconciliationReport;
  updateTicketStatus: (ticketId: string, status: MaintenanceTicket["status"]) => void;
  recordDamageFine: (studentId: string, descriptionText: string, amount: number) => void;
  issueClearance: (studentId: string) => { ok: boolean; reason?: BilingualText };

  // Payments (Fawry Simulation)
  payInvoiceFawry: (invoiceId: string) => void;
  payFineFawry: (fineId: string) => void;

  // Admin & RBAC
  toggleSupervisorDelegation: (userId: string) => void;
  createStudentAccount: (nameEn: string, nameAr: string, nationalId: string, collegeEn: string, collegeAr: string) => void;
  updateMenuPrice: (componentId: string, newPrice: number) => void;
  reviewApplicant: (applicantId: string, status: "Accepted" | "Rejected") => void;
}

const ShamelContext = createContext<ShamelContextValue | null>(null);

const nowStamp = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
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

export const ShamelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>("en");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("student-overview");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as PersistedState;
    } catch {
      // ignore storage errors
    }
    return getInitialPersisted();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) ?? null,
    [state.users, currentUserId]
  );

  const pushToast = (tone: ToastMessage["tone"], text: BilingualText) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  const t = (text: BilingualText | string) => {
    if (typeof text === "string") return text;
    return lang === "ar" ? text.ar : text.en;
  };

  const toggleLang = () => setLang((prev) => (prev === "en" ? "ar" : "en"));

  const loginAsRole = (role: Role) => {
    const target = state.users.find((u) => u.role === role && u.isActive);
    if (!target) return;
    setCurrentUserId(target.id);
    setActiveTab(defaultTabForRole(role));
    pushToast("info", {
      en: `Signed in as ${target.fullName.en} (${role.toUpperCase()})`,
      ar: `تم تسجيل الدخول بحساب ${target.fullName.ar}`,
    });
  };

  const loginWithCredentials = (username: string, _password: string): boolean => {
    const clean = username.trim().toLowerCase();
    const target = state.users.find(
      (u) =>
        u.isActive &&
        (u.usernameOrNid.toLowerCase() === clean || u.email.toLowerCase() === clean)
    );
    if (!target) {
      pushToast("error", {
        en: "Invalid credentials. Use an assigned Shamel account or click a Demo Actor card below.",
        ar: "بيانات الدخول غير صحيحة. استخدم حساباً مسجلاً من الإدارة أو اختر أحد الحسابات التجريبية.",
      });
      return false;
    }
    setCurrentUserId(target.id);
    setActiveTab(defaultTabForRole(target.role));
    return true;
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const resetDemo = () => {
    const fresh = getInitialPersisted();
    setState(fresh);
    localStorage.removeItem(STORAGE_KEY);
    pushToast("info", {
      en: "Demo dataset reset to clean initial state.",
      ar: "تمت إعادة تعيين البيانات التجريبية إلى الحالة الابتدائية بنجاح.",
    });
  };

  const selectApartment = (studentId: string, apartmentId: string) => {
    const apt = state.apartments.find((a) => a.id === apartmentId);
    const student = state.students.find((s) => s.id === studentId);
    if (!apt || !student) {
      return { ok: false, reason: { en: "Apartment not found.", ar: "الشقة غير موجودة." } };
    }
    if (apt.occupiedStudentIds.includes(studentId)) {
      return {
        ok: false,
        reason: { en: "You are already allocated to this apartment.", ar: "أنت مسكّن بالفعل في هذه الشقة." },
      };
    }
    if (apt.occupiedStudentIds.length >= apt.capacity) {
      return {
        ok: false,
        reason: {
          en: "Concurrency lock: This apartment has no empty spots remaining.",
          ar: "قفل التزامن: هذه الشقة مكتملة ولا توجد بها أماكن شاغرة.",
        },
      };
    }

    setState((prev) => ({
      ...prev,
      apartments: prev.apartments.map((a) => {
        if (a.id === apartmentId) {
          return { ...a, occupiedStudentIds: [...a.occupiedStudentIds, studentId] };
        }
        return { ...a, occupiedStudentIds: a.occupiedStudentIds.filter((id) => id !== studentId) };
      }),
      students: prev.students.map((s) =>
        s.id === studentId
          ? { ...s, buildingId: apt.buildingId, apartmentId: apt.id, admissionStatus: "Allocated" }
          : s
      ),
    }));

    const bld = state.buildings.find((b) => b.id === apt.buildingId);
    pushToast("success", {
      en: `Apartment ${apt.apartmentNumber} (${bld?.name.en}) confirmed via concurrency lock.`,
      ar: `تم تأكيد التسكين في شقة ${apt.apartmentNumber} (${bld?.name.ar}) بنجاح.`,
    });
    return { ok: true };
  };

  const bookDailyMeal = (studentId: string, items: BookingItem[]) => {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return { ok: false };
    const filtered = items.filter((i) => i.quantity > 0);
    if (filtered.length === 0) {
      return {
        ok: false,
        reason: { en: "Select at least one meal component.", ar: "اختر مكوناً غذائياً واحداً على الأقل." },
      };
    }

    const totalCost = filtered.reduce((sum, i) => sum + i.quantity * i.unitPointPrice, 0);
    const existing = state.mealBookings.find(
      (b) => b.studentId === studentId && b.bookingDate === "2026-12-29" && b.status === "Confirmed"
    );

    const netDelta = existing ? totalCost - existing.totalPointsCost : totalCost;
    if (student.pointsBalance < netDelta) {
      return {
        ok: false,
        reason: { en: "Insufficient points balance in wallet.", ar: "رصيد النقاط في المحفظة غير كافٍ." },
      };
    }

    const newBalance = student.pointsBalance - netDelta;
    const randHex = Math.random().toString(16).slice(2, 6).toUpperCase();
    const randNum = Math.floor(1000 + Math.random() * 8999);
    const bookingId = existing ? existing.id : `BK-20261229-${randNum}`;
    const newBooking: DailyMealBooking = {
      id: bookingId,
      studentId,
      bookingDate: "2026-12-29",
      items: filtered,
      totalPointsCost: totalCost,
      qrToken: `SHML-MEAL-29DEC-${randNum}-${randHex}`,
      backupCode: `${Math.floor(100 + Math.random() * 899)} ${Math.floor(100 + Math.random() * 899)}`,
      status: "Confirmed",
      createdAt: nowStamp(),
    };

    const ledgerEntry: WalletLedgerEntry = {
      id: `TX-${Date.now().toString().slice(-5)}`,
      studentId,
      txType: "Meal_Booking_Debit",
      pointsDelta: -netDelta,
      balanceAfter: newBalance,
      referenceId: bookingId,
      notes: {
        en: existing
          ? `Updated single daily meal package (${totalCost} pts)`
          : `Confirmed single daily meal package (${totalCost} pts)`,
        ar: existing
          ? `تحديث باقة الوجبة اليومية الموحدة (${totalCost} نقطة)`
          : `تأكيد باقة الوجبة اليومية الموحدة (${totalCost} نقطة)`,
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
      en: `Single Daily Meal QR generated (${totalCost} pts deducted & logged in Immutable Ledger).`,
      ar: `تم إصدار رمز QR الموحد للوجبة اليومية وخصم ${totalCost} نقطة في السجل غير القابل للتعديل.`,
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
      pushToast("error", {
        en: "QR code not recognized. Please verify the student's daily meal ticket.",
        ar: "رمز QR غير صالح أو غير موجود. يرجى التحقق من تذكرة الطالب.",
      });
      return { ok: false, reason: { en: "Invalid QR token.", ar: "رمز QR غير صالح." } };
    }
    const student = state.students.find((s) => s.id === booking.studentId);
    if (booking.status === "Consumed") {
      pushToast("error", {
        en: `ANTI-FRAUD ALERT: Ticket ${booking.qrToken} was ALREADY BURNED at ${booking.scannedAt}.`,
        ar: `تنبيه أمني: التذكرة ${booking.qrToken} تم حرقها وصرفها مسبقاً في ${booking.scannedAt}.`,
      });
      return {
        ok: false,
        booking,
        student,
        reason: { en: "QR already burned (single-use violation blocked).", ar: "تم صرف وحرق الرمز مسبقاً (محاولة إعادة استخدام مرفوضة)." },
      };
    }
    if (booking.status === "Cancelled_Excused" || booking.status === "Cancelled_Violation") {
      pushToast("warning", {
        en: `Booking cancelled by Auto-Reconciliation Engine (${booking.status.replace("_", " ")}). Do NOT serve.`,
        ar: `تم إلغاء هذا الحجز تلقائياً بواسطة محرك المطابقة الليلية. يُمنع الصرف.`,
      });
      return {
        ok: false,
        booking,
        student,
        reason: { en: "Booking cancelled by nightly reconciliation.", ar: "الحجز ملغى تلقائياً بسبب الغياب الليلي." },
      };
    }

    const updatedBooking: DailyMealBooking = {
      ...booking,
      status: "Consumed",
      scannedAt: nowStamp(),
      scannedBy: currentUser?.fullName.en ?? "Cafeteria Staff",
    };

    setState((prev) => ({
      ...prev,
      mealBookings: prev.mealBookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    }));

    pushToast("success", {
      en: `Daily meal package served to ${student?.fullName.en}. QR code burned immediately.`,
      ar: `تم صرف الباقة اليومية للطالب ${student?.fullName.ar} وحرق رمز QR فوراً.`,
    });
    return { ok: true, booking: updatedBooking, student };
  };

  const submitLeavePermit = (studentId: string, startDate: string, endDate: string, reasonText: string) => {
    const newPermit: LeavePermit = {
      id: `LV-${Math.floor(1100 + Math.random() * 8800)}`,
      studentId,
      startDate,
      endDate,
      reason: { en: reasonText, ar: reasonText },
      status: "Pending",
      createdAt: nowStamp(),
    };
    setState((prev) => ({ ...prev, leavePermits: [newPermit, ...prev.leavePermits] }));
    pushToast("success", {
      en: "Overnight leave permit submitted to Building Supervisor.",
      ar: "تم إرسال طلب تصريح المبيت الخارجي إلى مشرف المبنى.",
    });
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
      attendanceSession:
        status === "Approved" && prev.attendanceSession.status === "Open"
          ? {
              ...prev.attendanceSession,
              records: prev.attendanceSession.records.map((r) =>
                r.studentId === permit.studentId && r.status === "NotMarked"
                  ? { ...r, status: "Excused_Leave", tempQrToken: null, permitId: permit.id }
                  : r
              ),
            }
          : prev.attendanceSession,
    }));
    pushToast("info", {
      en: `Leave permit ${permitId} ${status.toLowerCase()}.`,
      ar: status === "Approved" ? `تمت الموافقة على تصريح الإجازة ${permitId}.` : `تم رفض تصريح الإجازة ${permitId}.`,
    });
  };

  const openAttendanceSession = () => {
    const karnakStudents = state.students.filter((s) => s.buildingId === "bld-karnak");
    const records = karnakStudents.map((stu, idx) => {
      const approvedPermit = state.leavePermits.find(
        (p) => p.studentId === stu.id && p.status === "Approved"
      );
      return {
        id: `REC-${Date.now()}-${idx}`,
        studentId: stu.id,
        tempQrToken: approvedPermit ? null : `SHML-ATT-28DEC-${stu.universityId.split("/")[1] || idx + 100}`,
        status: (approvedPermit ? "Excused_Leave" : "NotMarked") as AttendanceStatus,
        permitId: approvedPermit?.id,
      };
    });

    setState((prev) => ({
      ...prev,
      attendanceSession: {
        id: `ATT-${Date.now().toString().slice(-6)}-KARNAK`,
        buildingId: "bld-karnak",
        supervisorId: currentUser?.id ?? "usr-sup-1",
        sessionDate: "2026-12-28",
        status: "Open",
        openedAt: nowStamp(),
        records,
      },
      lastReconciliation: null,
    }));

    pushToast("success", {
      en: "Nightly QR Attendance Session opened — temporary QR codes dispatched to active residents.",
      ar: "تم فتح جلسة الحضور الليلي وإرسال رموز QR المؤقتة للطلاب المقيمين.",
    });
  };

  const verifyAttendanceCode = (rawCode: string) => {
    if (state.attendanceSession.status !== "Open") {
      return {
        ok: false,
        reason: { en: "No active nightly attendance session.", ar: "لا توجد جلسة حضور ليلي مفتوحة حالياً." },
      };
    }
    const clean = rawCode.trim().toUpperCase();
    const rec = state.attendanceSession.records.find(
      (r) =>
        (r.tempQrToken && r.tempQrToken.toUpperCase() === clean) ||
        state.students.find((s) => s.id === r.studentId)?.universityId.toUpperCase() === clean
    );
    if (!rec) {
      pushToast("error", { en: "Temporary QR code not found in active session.", ar: "رمز الحضور المؤقت غير موجود في الجلسة الحالية." });
      return { ok: false, reason: { en: "Code not found.", ar: "الرمز غير موجود." } };
    }
    const student = state.students.find((s) => s.id === rec.studentId);
    if (rec.status === "Present_QR" || rec.status === "Present_Manual") {
      pushToast("warning", {
        en: `${student?.fullName.en}'s temporary QR was already burned.`,
        ar: `تم مسح وحرق رمز الحضور للطالب ${student?.fullName.ar} مسبقاً.`,
      });
      return { ok: false, student, reason: { en: "Already verified & burned.", ar: "تم التحقق مسبقاً." } };
    }

    setState((prev) => ({
      ...prev,
      attendanceSession: {
        ...prev.attendanceSession,
        records: prev.attendanceSession.records.map((r) =>
          r.id === rec.id ? { ...r, status: "Present_QR", verifiedAt: nowStamp() } : r
        ),
      },
    }));

    pushToast("success", {
      en: `Verified ${student?.fullName.en} via QR + Visual Photo Check. Temporary QR burned.`,
      ar: `تم تأكيد حضور ${student?.fullName.ar} ومطابقة الصورة الشخصية وحرق الرمز المؤقت.`,
    });
    return { ok: true, student };
  };

  const markAttendanceManual = (studentId: string, status: AttendanceStatus) => {
    setState((prev) => ({
      ...prev,
      attendanceSession: {
        ...prev.attendanceSession,
        records: prev.attendanceSession.records.map((r) =>
          r.studentId === studentId ? { ...r, status, verifiedAt: nowStamp() } : r
        ),
      },
    }));
    const stu = state.students.find((s) => s.id === studentId);
    pushToast("info", {
      en: `Updated ${stu?.fullName.en} attendance status (${status.replace("_", " ")}).`,
      ar: `تم تحديث حالة حضور الطالب ${stu?.fullName.ar}.`,
    });
  };

  const closeAttendanceSessionAndReconcile = (): ReconciliationReport => {
    const closedAt = nowStamp();
    // 1. Finalize all NotMarked -> Absent_Unauthorized
    const finalizedRecords = state.attendanceSession.records.map((r) =>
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

    // 2. Auto-Reconciliation Engine (FR-27..FR-30)
    for (const rec of finalizedRecords) {
      if (rec.status !== "Excused_Leave" && rec.status !== "Absent_Unauthorized") continue;
      const stuIdx = updatedStudents.findIndex((s) => s.id === rec.studentId);
      if (stuIdx === -1) continue;
      const stu = updatedStudents[stuIdx];

      const bkIdx = updatedBookings.findIndex(
        (b) => b.studentId === rec.studentId && b.bookingDate === "2026-12-29" && b.status === "Confirmed"
      );

      if (rec.status === "Excused_Leave" && bkIdx !== -1) {
        const bk = updatedBookings[bkIdx];
        updatedBookings[bkIdx] = { ...bk, status: "Cancelled_Excused", cancelledAt: closedAt };
        const refundedBal = stu.pointsBalance + bk.totalPointsCost;
        updatedStudents[stuIdx] = { ...stu, pointsBalance: refundedBal };
        excusedCancelledCount += 1;
        excusedRefundedPoints += bk.totalPointsCost;

        newLedgerEntries.push({
          id: `TX-RF-${Date.now().toString().slice(-4)}-${stuIdx}`,
          studentId: stu.id,
          txType: "Leave_Refund_Credit",
          pointsDelta: bk.totalPointsCost,
          balanceAfter: refundedBal,
          referenceId: bk.id,
          notes: {
            en: "Auto-Reconciliation: Approved leave — tomorrow's meal cancelled & points refunded",
            ar: "المطابقة التلقائية: إجازة معتمدة — إلغاء وجبة الغد ورد كامل النقاط",
          },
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
            id: `TX-PN-${Date.now().toString().slice(-4)}-${stuIdx}`,
            studentId: stu.id,
            txType: "Absence_Penalty_Forfeit",
            pointsDelta: 0,
            balanceAfter: stu.pointsBalance,
            referenceId: bk.id,
            notes: {
              en: `Auto-Reconciliation Penalty: Unexcused absence — ${forfeited} booked pts forfeited`,
              ar: `غرامة المطابقة التلقائية: غياب بدون إذن — مصادرة ${forfeited} نقطة محجوزة`,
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
          id: `VIO-${Date.now().toString().slice(-4)}-${stuIdx}`,
          studentId: stu.id,
          date: state.attendanceSession.sessionDate,
          forfeitedPoints: forfeited,
          notes: {
            en:
              forfeited > 0
                ? `Unauthorized overnight absence — booking ${bookingRef} cancelled & ${forfeited} pts forfeited`
                : "Unauthorized overnight absence recorded on student conduct file",
            ar:
              forfeited > 0
                ? `غياب ليلي بدون إذن — إلغاء الحجز ${bookingRef} ومصادرة ${forfeited} نقطة`
                : "تسجيل مخالفة غياب ليلي بدون إذن في سجل الطالب",
          },
          createdAt: closedAt,
        });
      }
    }

    const report: ReconciliationReport = {
      sessionId: state.attendanceSession.id,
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
      attendanceSession: {
        ...prev.attendanceSession,
        status: "Closed",
        closedAt,
        records: finalizedRecords,
      },
      lastReconciliation: report,
    }));

    pushToast("success", {
      en: `Auto-Reconciliation complete! Kitchen quantities updated (${excusedCancelledCount + unexcusedCancelledCount} meals cancelled).`,
      ar: `اكتملت المطابقة التلقائية بنجاح وتم تحديث كميات المطبخ (إلغاء ${excusedCancelledCount + unexcusedCancelledCount} وجبات).`,
    });

    return report;
  };

  const payInvoiceFawry = (invoiceId: string) => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.paymentStatus === "Paid") return;
    const stu = state.students.find((s) => s.id === inv.studentId);
    if (!stu) return;

    const paidAt = nowStamp();
    const newBal = stu.pointsBalance + MONTHLY_POINTS_ALLOWANCE;

    const ledgerEntry: WalletLedgerEntry = {
      id: `TX-FW-${Date.now().toString().slice(-5)}`,
      studentId: stu.id,
      txType: "Monthly_Credit",
      pointsDelta: MONTHLY_POINTS_ALLOWANCE,
      balanceAfter: newBal,
      referenceId: inv.fawryReferenceCode,
      notes: {
        en: `Fawry Webhook Verified (${inv.netFee} EGP) — +${MONTHLY_POINTS_ALLOWANCE} pts credited`,
        ar: `تأكيد سداد فوري (${inv.netFee} ج.م) — إضافة +${MONTHLY_POINTS_ALLOWANCE} نقطة للمحفظة`,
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
      en: `Fawry Webhook confirmed! Invoice paid & +${MONTHLY_POINTS_ALLOWANCE} pts credited to wallet.`,
      ar: `تم استلام إشعار فوري بنجاح! تم السداد وشحن المحفظة بـ +${MONTHLY_POINTS_ALLOWANCE} نقطة.`,
    });
  };

  const payFineFawry = (fineId: string) => {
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
    pushToast("success", {
      en: `Damage fine ${fineId} settled via Fawry.`,
      ar: `تم سداد غرامة التلفيات ${fineId} عبر فوري بنجاح.`,
    });
  };

  const submitMaintenanceTicket = (
    studentId: string,
    category: MaintenanceTicket["category"],
    descriptionText: string,
    priority: MaintenanceTicket["priority"],
    hasPhoto: boolean
  ) => {
    const stu = state.students.find((s) => s.id === studentId);
    const apt = state.apartments.find((a) => a.id === stu?.apartmentId);
    const ticket: MaintenanceTicket = {
      id: `CMP-${Math.floor(1050 + Math.random() * 8900)}`,
      studentId,
      buildingId: stu?.buildingId ?? "bld-karnak",
      apartmentNumber: apt?.apartmentNumber ?? "204",
      category,
      description: { en: descriptionText, ar: descriptionText },
      priority,
      status: "Pending",
      hasPhoto,
      createdAt: nowStamp(),
    };
    setState((prev) => ({ ...prev, tickets: [ticket, ...prev.tickets] }));
    pushToast("success", {
      en: `Maintenance ticket ${ticket.id} submitted for Apt ${ticket.apartmentNumber}.`,
      ar: `تم تسجيل بلاغ الصيانة ${ticket.id} للشقة ${ticket.apartmentNumber}.`,
    });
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
    pushToast("info", {
      en: `Ticket ${ticketId} marked as ${status}.`,
      ar: `تم تحديث حالة البلاغ ${ticketId}.`,
    });
  };

  const recordDamageFine = (studentId: string, descriptionText: string, amount: number) => {
    const stu = state.students.find((s) => s.id === studentId);
    const apt = state.apartments.find((a) => a.id === stu?.apartmentId);
    const fine: DamageFine = {
      id: `FN-${Math.floor(310 + Math.random() * 680)}`,
      studentId,
      apartmentNumber: apt?.apartmentNumber ?? "204",
      description: { en: descriptionText, ar: descriptionText },
      amount,
      fawryReferenceCode: `9899 ${Math.floor(1000 + Math.random() * 8999)} ${Math.floor(1000 + Math.random() * 8999)}`,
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
      en: `Damage fine (${amount} EGP) recorded — Student's Electronic Clearance is now automatically BLOCKED.`,
      ar: `تم تسجيل غرامة تلفيات (${amount} ج.م) — تم إيقاف إخلاء الطرف الإلكتروني تلقائياً لحين السداد.`,
    });
  };

  const issueClearance = (studentId: string) => {
    const hasUnpaidInv = state.invoices.some((i) => i.studentId === studentId && i.paymentStatus === "Unpaid");
    const hasUnpaidFine = state.fines.some((f) => f.studentId === studentId && !f.isPaid);
    if (hasUnpaidInv || hasUnpaidFine) {
      pushToast("error", {
        en: "Clearance Gate BLOCKED (FR-37): Student has unpaid monthly invoices or apartment damage fines.",
        ar: "إخلاء الطرف محظور تلقائياً (FR-37): توجد فواتير شهرية أو غرامات تلفيات غير مسددة.",
      });
      return {
        ok: false,
        reason: { en: "Unpaid financial obligations detected.", ar: "توجد مستحقات مالية غير مسددة." },
      };
    }

    const stu = state.students.find((s) => s.id === studentId);
    const code = `CLR-LUX-2026-${stu?.universityId.split("/")[1] || "9901"}`;
    setState((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.studentId === studentId ? { ...c, status: "Cleared", issuedAt: nowStamp(), certificateCode: code } : c
      ),
    }));
    pushToast("success", {
      en: `Electronic Clearance Certificate ${code} issued!`,
      ar: `تم إصدار شهادة إخلاء الطرف الإلكتروني ${code} بنجاح.`,
    });
    return { ok: true };
  };

  const toggleSupervisorDelegation = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, canManageStudents: !u.canManageStudents } : u
      ),
    }));
    pushToast("info", {
      en: "Updated Building Supervisor student-account delegation permission (FR-03).",
      ar: "تم تحديث صلاحية تفويض إدارة حسابات الطلاب لمشرف المبنى (FR-03).",
    });
  };

  const createStudentAccount = (
    nameEn: string,
    nameAr: string,
    nationalId: string,
    collegeEn: string,
    collegeAr: string
  ) => {
    const idNum = state.students.length + 1;
    const stuId = `stu-${idNum}`;
    const usrId = `usr-student-${idNum}`;
    const uniId = `2026/${12000 + idNum}`;
    const initials = nameEn
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const newUser: UserAccount = {
      id: usrId,
      usernameOrNid: nationalId,
      email: `${nameEn.toLowerCase().replace(/\s+/g, ".")}@luxor.edu.eg`,
      fullName: { en: nameEn, ar: nameAr || nameEn },
      role: "student",
      isActive: true,
      studentId: stuId,
      avatarInitials: initials || "ST",
      avatarBg: "#0d9488",
    };

    const newStudent: StudentProfile = {
      id: stuId,
      userId: usrId,
      universityId: uniId,
      nationalId,
      fullName: { en: nameEn, ar: nameAr || nameEn },
      college: { en: collegeEn, ar: collegeAr || collegeEn },
      academicLevel: { en: "First Year", ar: "الفرقة الأولى" },
      academicYear: "2026/2027",
      gender: "M",
      phone: "0100 000 0000",
      email: newUser.email,
      governorate: { en: "Qena", ar: "قنا" },
      city: { en: "Qena", ar: "قنا" },
      distanceKm: 70,
      academicScore: 89.0,
      guardianName: { en: "Guardian", ar: "ولي الأمر" },
      guardianRelation: { en: "Father", ar: "الأب" },
      guardianPhone: "0100 111 2222",
      admissionStatus: "Accepted",
      buildingId: "bld-karnak",
      apartmentId: "apt-k-102",
      pointsBalance: 1800,
      monthlyAllowance: 1800,
      avatarInitials: initials || "ST",
      avatarBg: "#0d9488",
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      students: [...prev.students, newStudent],
      clearances: [...prev.clearances, { studentId: stuId, academicYear: "2026/2027", status: "Pending" }],
    }));

    pushToast("success", {
      en: `Provisioned Login-Only account for ${nameEn} (ID: ${uniId}).`,
      ar: `تم إنشاء حساب الطالب ${nameAr || nameEn} بنجاح (الرقم الجامعي: ${uniId}).`,
    });
  };

  const updateMenuPrice = (componentId: string, newPrice: number) => {
    setState((prev) => ({
      ...prev,
      menuComponents: prev.menuComponents.map((c) =>
        c.id === componentId ? { ...c, pointPrice: Math.max(5, newPrice) } : c
      ),
    }));
    pushToast("info", {
      en: "Daily menu component point price updated (FR-13).",
      ar: "تم تحديث سعر المكون الغذائي بالنقاط (FR-13).",
    });
  };

  const reviewApplicant = (applicantId: string, status: "Accepted" | "Rejected") => {
    setState((prev) => ({
      ...prev,
      applicants: prev.applicants.map((a) => (a.id === applicantId ? { ...a, status } : a)),
    }));
    pushToast("success", {
      en: `Applicant ${applicantId} marked as ${status}.`,
      ar: status === "Accepted" ? `تم قبول طلب التسكين ${applicantId}.` : `تم رفض طلب التسكين ${applicantId}.`,
    });
  };

  const value: ShamelContextValue = {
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
    loginAsRole,
    loginWithCredentials,
    logout,
    resetDemo,
    selectApartment,
    bookDailyMeal,
    serveMealByCode,
    submitLeavePermit,
    reviewLeavePermit,
    openAttendanceSession,
    verifyAttendanceCode,
    markAttendanceManual,
    closeAttendanceSessionAndReconcile,
    payInvoiceFawry,
    payFineFawry,
    submitMaintenanceTicket,
    updateTicketStatus,
    recordDamageFine,
    issueClearance,
    toggleSupervisorDelegation,
    createStudentAccount,
    updateMenuPrice,
    reviewApplicant,
  };

  return <ShamelContext.Provider value={value}>{children}</ShamelContext.Provider>;
};

export const useShamel = () => {
  const ctx = useContext(ShamelContext);
  if (!ctx) throw new Error("useShamel must be used inside ShamelProvider");
  return ctx;
};
