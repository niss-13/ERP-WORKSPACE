
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";

function MainLayout() {
  // Get the logged-in user's information
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-[#F8F5F2]">

      {/* Permanent sidebar navigation */}
      <Sidebar />

      {/* Main application area */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Header displays the logged-in user's details */}
        <Header
          name={user?.username || "User"}
          role={user?.role || "Employee"}
        />

        {/* Displays the selected page */}
        <main className="flex-1 min-w-0 p-6 sm:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default MainLayout;
