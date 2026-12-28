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
  fullName: BilingualText;
  role: Role;
  isActive: boolean;
  assignedBuildingId?: string; // for supervisor
  canManageStudents?: boolean; // FR-03 / FR-04 delegation flag
  studentId?: string; // for student
  avatarInitials: string;
  avatarBg: string;
}

export interface Building {
  id: string;
  name: BilingualText;
  site: BilingualText;
  address: BilingualText;
  genderType: "M" | "F";
  walkMinutes: number;
  baseMonthlyFee: number; // Base Fee (X) in EGP
  mapPos: { x: number; y: number }; // percentage coordinates on interactive map
  features: BilingualText[];
}

export interface ApartmentResidentSummary {
  studentId: string;
  name: BilingualText;
  college: BilingualText;
  academicLevel: BilingualText;
}

export interface Apartment {
  id: string;
  buildingId: string;
  floorNumber: number;
  apartmentNumber: string;
  capacity: number; // total spots in apartment (NO room/bed breakdown)
  occupiedStudentIds: string[];
  monthlyFee: number;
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
  governorate: BilingualText;
  city: BilingualText;
  distanceKm: number;
  academicScore: number; // percentage or GPA-equivalent
  guardianName: BilingualText;
  guardianRelation: BilingualText;
  guardianPhone: string;
  admissionStatus: "Pending" | "Accepted" | "Allocated" | "Waitlisted";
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
  studentType: "Freshman" | "Returning";
  college: BilingualText;
  governorate: BilingualText;
  distanceKm: number;
  academicScore: number; // 0-100
  age: number;
  cleanBehavior: boolean;
  status: "Pending" | "Accepted" | "Rejected";
}

export interface MenuComponent {
  id: string;
  name: BilingualText;
  unit: BilingualText;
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
  bookingDate: string; // YYYY-MM-DD (tomorrow or today)
  items: BookingItem[];
  totalPointsCost: number;
  qrToken: string; // encrypted personal single-use token
  backupCode: string; // 6-digit fallback code
  status: MealBookingStatus;
  createdAt: string;
  scannedAt?: string;
  scannedBy?: string;
  cancelledAt?: string;
}

export interface LeavePermit {
  id: string;
  studentId: string;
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
  status: "Idle" | "Open" | "Closed";
  openedAt?: string;
  closedAt?: string;
  records: AttendanceRecord[];
}

export interface AbsenceViolation {
  id: string;
  studentId: string;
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
  pointsDelta: number; // positive or negative (0 for forfeit marker)
  balanceAfter: number;
  referenceId: string;
  notes: BilingualText;
  createdAt: string;
}

export interface MonthlyInvoice {
  id: string;
  studentId: string;
  billingMonth: string; // e.g., "2027-01"
  baseFeeX: number;
  savedPointsCount: number;
  savedPointsValueY: number; // 1 point = 0.5 EGP discount
  netFee: number; // X - Y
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
  hasPhoto: boolean;
  createdAt: string;
  resolvedAt?: string;
}

export interface DamageFine {
  id: string;
  studentId: string;
  apartmentNumber: string;
  description: BilingualText;
  amount: number;
  fawryReferenceCode: string;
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
