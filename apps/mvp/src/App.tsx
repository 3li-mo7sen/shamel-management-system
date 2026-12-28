import React from "react";
import { Layout } from "./components/Layout";
import { ShamelProvider, useShamel } from "./store/ShamelContext";
import { LoginView } from "./views/LoginView";
import { AdminAdmissionView } from "./views/admin/AdminAdmissionView";
import { AdminBuildingsView } from "./views/admin/AdminBuildingsView";
import { AdminDashboardView } from "./views/admin/AdminDashboardView";
import { AdminManagementView } from "./views/admin/AdminManagementView";
import { AdminSettingsView } from "./views/admin/AdminSettingsView";
import { CafeteriaRecordsView } from "./views/cafeteria/CafeteriaRecordsView";
import { CafeteriaScanView } from "./views/cafeteria/CafeteriaScanView";
import { StudentAttendanceLeavesView } from "./views/student/StudentAttendanceLeavesView";
import { StudentBillingView } from "./views/student/StudentBillingView";
import { StudentHousingView } from "./views/student/StudentHousingView";
import { StudentMaintenanceView } from "./views/student/StudentMaintenanceView";
import { StudentMealsView } from "./views/student/StudentMealsView";
import { StudentOverviewView } from "./views/student/StudentOverviewView";
import { StudentProfileView } from "./views/student/StudentProfileView";
import { SupervisorAttendanceView } from "./views/supervisor/SupervisorAttendanceView";
import { SupervisorDashboardView } from "./views/supervisor/SupervisorDashboardView";
import { SupervisorInspectionView } from "./views/supervisor/SupervisorInspectionView";
import { SupervisorLeavesView } from "./views/supervisor/SupervisorLeavesView";

const ShamelRouter: React.FC = () => {
  const { currentUser, activeTab } = useShamel();

  if (!currentUser) {
    return <LoginView />;
  }

  const renderView = () => {
    switch (activeTab) {
      case "student-overview":
        return <StudentOverviewView />;
      case "student-housing":
        return <StudentHousingView />;
      case "student-meals":
        return <StudentMealsView />;
      case "student-attendance":
        return <StudentAttendanceLeavesView />;
      case "student-billing":
        return <StudentBillingView />;
      case "student-maintenance":
        return <StudentMaintenanceView />;
      case "student-profile":
        return <StudentProfileView />;

      case "sup-dashboard":
        return <SupervisorDashboardView />;
      case "sup-attendance":
        return <SupervisorAttendanceView />;
      case "sup-leaves":
        return <SupervisorLeavesView />;
      case "sup-inspection":
        return <SupervisorInspectionView />;

      case "caf-scan":
        return <CafeteriaScanView />;
      case "caf-records":
        return <CafeteriaRecordsView />;

      case "admin-dashboard":
        return <AdminDashboardView />;
      case "admin-buildings":
        return <AdminBuildingsView />;
      case "admin-admission":
        return <AdminAdmissionView />;
      case "admin-management":
        return <AdminManagementView />;
      case "admin-settings":
        return <AdminSettingsView />;

      default:
        return <AdminDashboardView />;
    }
  };

  return <Layout>{renderView()}</Layout>;
};

export function App() {
  return (
    <ShamelProvider>
      <ShamelRouter />
    </ShamelProvider>
  );
}

export default App;
