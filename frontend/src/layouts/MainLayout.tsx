
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";

function MainLayout() {
  // Get the logged-in user's information
  const { user } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8F5F2]">

      {/* Permanent sidebar navigation */}
      <Sidebar />

      {/* Main application area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">

        {/* Header stays visible while the page content scrolls */}
        <div className="shrink-0 z-50">
          <Header
            name={user?.username || "User"}
            role={user?.role || "Employee"}
          />
        </div>

        {/* Only the page content scrolls */}
        <main className="flex-1 min-h-0 min-w-0 overflow-y-auto p-6 sm:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default MainLayout;
