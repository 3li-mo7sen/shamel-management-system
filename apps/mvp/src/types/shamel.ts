export type Lang = "en" | "ar";

export type Role = "student" | "supervisor" | "cafeteria" | "admin";

export interface BilingualText {
  en: string;
  ar: string;
}

export interface UserAccount {
  id: string;
  usernameOrNid: string;
  email: string;
  passwordHash: string;
  fullName: BilingualText;
  role: Role;
  isActive: boolean;
  assignedBuildingId?: string;
  canManageStudents?: boolean;
  studentId?: string;
  avatarInitials: string;
  avatarBg: string;
  createdAt: string;
}

export interface Building {
  id: string;
  name: BilingualText;
  site: BilingualText;
  address: BilingualText;
  genderType: "M" | "F";
  walkMinutes: number;
  baseMonthlyFee: number;
  createdAt: string;
}

export interface Apartment {
  id: string;
  buildingId: string;
  floorNumber: number;
  apartmentNumber: string;
  capacity: number;
  occupiedStudentIds: string[];
}

export interface StudentProfile {
  id: string;
  userId: string;
  universityId: string;
  nationalId: string;
  fullName: BilingualText;
  college: BilingualText;
  academicLevel: BilingualText;
  academicYear: string;
  gender: "M" | "F";
  phone: string;
  email: string;
  photoDataUrl?: string;
  governorate: BilingualText;
  city: BilingualText;
  distanceKm: number;
  academicScore: number;
  guardianName: BilingualText;
  guardianRelation: BilingualText;
  guardianPhone: string;
  admissionStatus: "Accepted" | "Allocated";
  buildingId: string | null;
  apartmentId: string | null;
  pointsBalance: number;
  monthlyAllowance: number;
  avatarInitials: string;
  avatarBg: string;
}

export interface AdmissionApplicant {
  id: string;
  nationalId: string;
  fullName: BilingualText;
  email: string;
  phone: string;
  gender: "M" | "F";
  studentType: "Freshman" | "Returning";
  college: BilingualText;
  academicLevel: BilingualText;
  governorate: BilingualText;
  city: BilingualText;
  distanceKm: number;
  academicScore: number;
  age: number;
  cleanBehavior: boolean;
  guardianName: BilingualText;
  guardianPhone: string;
  photoDataUrl?: string;
  status: "Pending" | "Accepted" | "Rejected";
  createdAt: string;
}

export interface MenuComponent {
  id: string;
  name: BilingualText;
  category: "morning" | "main" | "evening" | "drink";
  pointPrice: number;
  portionDesc: BilingualText;
  ingredientQty: number;
  ingredientUnit: BilingualText;
}

export interface BookingItem {
  componentId: string;
  quantity: number;
  unitPointPrice: number;
}

export type MealBookingStatus =
  | "Confirmed"
  | "Consumed"
  | "Cancelled_Excused"
  | "Cancelled_Violation";

export interface DailyMealBooking {
  id: string;
  studentId: string;
  bookingDate: string;
  items: BookingItem[];
  totalPointsCost: number;
  qrToken: string;
  backupCode: string;
  status: MealBookingStatus;
  createdAt: string;
  scannedAt?: string;
  scannedBy?: string;
  cancelledAt?: string;
}

export interface LeavePermit {
  id: string;
  studentId: string;
  buildingId: string | null;
  startDate: string;
  endDate: string;
  reason: BilingualText;
  status: "Pending" | "Approved" | "Rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export type AttendanceStatus =
  | "NotMarked"
  | "Present_QR"
  | "Present_Manual"
  | "Excused_Leave"
  | "Absent_Unauthorized";

export interface AttendanceRecord {
  id: string;
  studentId: string;
  tempQrToken: string | null;
  status: AttendanceStatus;
  verifiedAt?: string;
  permitId?: string;
}

export interface AttendanceSession {
  id: string;
  buildingId: string;
  supervisorId: string;
  sessionDate: string;
  status: "Open" | "Closed";
  openedAt: string;
  closedAt?: string;
  records: AttendanceRecord[];
}

export interface AbsenceViolation {
  id: string;
  studentId: string;
  buildingId: string;
  date: string;
  forfeitedPoints: number;
  notes: BilingualText;
  createdAt: string;
}

export type LedgerTxType =
  | "Monthly_Credit"
  | "Meal_Booking_Debit"
  | "Leave_Refund_Credit"
  | "Absence_Penalty_Forfeit"
  | "Month_End_Discount_Conversion";

export interface WalletLedgerEntry {
  id: string;
  studentId: string;
  txType: LedgerTxType;
  pointsDelta: number;
  balanceAfter: number;
  referenceId: string;
  notes: BilingualText;
  createdAt: string;
}

export interface MonthlyInvoice {
  id: string;
  studentId: string;
  billingMonth: string;
  baseFeeX: number;
  savedPointsCount: number;
  savedPointsValueY: number;
  netFee: number;
  fawryReferenceCode: string;
  paymentStatus: "Unpaid" | "Paid";
  dueDate: string;
  paidAt?: string;
}

export interface MaintenanceTicket {
  id: string;
  studentId: string;
  buildingId: string;
  apartmentNumber: string;
  category: "Plumbing" | "Electricity" | "Furniture" | "AC" | "Cleaning";
  description: BilingualText;
  priority: "Normal" | "Urgent";
  status: "Pending" | "In Progress" | "Resolved";
  photoDataUrl?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface DamageFine {
  id: string;
  studentId: string;
  buildingId: string;
  apartmentNumber: string;
  description: BilingualText;
  amount: number;
  fawryReferenceCode: string;
  photoDataUrl?: string;
  isPaid: boolean;
  issuedAt: string;
  paidAt?: string;
}

export interface ClearanceCertificate {
  studentId: string;
  academicYear: string;
  status: "Pending" | "Blocked" | "Cleared";
  issuedAt?: string;
  certificateCode?: string;
}

export interface ReconciliationReport {
  sessionId: string;
  buildingId: string;
  closedAt: string;
  excusedCancelledCount: number;
  excusedRefundedPoints: number;
  unexcusedCancelledCount: number;
  unexcusedForfeitedPoints: number;
  violationsLogged: number;
  details: {
    studentId: string;
    studentName: BilingualText;
    outcome: "Excused_Refund" | "Unexcused_Forfeit";
    points: number;
    bookingId: string;
  }[];
}

export interface SystemSettings {
  monthlyPointsAllowance: number;
  pointToEgpRate: number;
  academicYear: string;
  admissionOpen: boolean;
}
