import { useAuth } from "../context/AuthContext";
import Dashboard from "./Dashboard";
import EmployeeDashboard from "./EmployeeDashboard";

function DashboardRouter() {
  const { user } = useAuth();

  if (user?.role === "Employee") {
    return <EmployeeDashboard />;
  }

  return <Dashboard />;
}

export default DashboardRouter;