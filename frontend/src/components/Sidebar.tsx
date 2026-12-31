
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Building2,
  Package,
  ShoppingBag,
  UserRound,
  Truck,
  ShoppingCart,
  ChartNoAxesColumnIncreasing,
  FileText,
  Blocks,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

// Main sidebar navigation
const navigation = [
  {
    group: "Overview",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    group: "People",
    items: [
      { name: "Employees", path: "/employees", icon: Users },
      { name: "Departments", path: "/departments", icon: Building2 },
      { name: "Customers", path: "/customers", icon: UserRound },
      { name: "Suppliers", path: "/suppliers", icon: Truck },
    ],
  },
  {
    group: "Inventory",
    items: [
      { name: "Products", path: "/products", icon: Package },
      { name: "Categories", path: "/categories", icon: ShoppingBag },
    ],
  },
  {
    group: "Transactions",
    items: [
      { name: "Purchases", path: "/purchases", icon: ShoppingCart },
      { name: "Sales", path: "/sales", icon: ChartNoAxesColumnIncreasing },
      { name: "Invoices", path: "/invoices", icon: FileText },
    ],
  },
];

function Sidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Employees can only access Dashboard and Products
  const filteredNavigation =
    user?.role === "Employee"
      ? navigation
          .map((section) => ({
            ...section,
            items: section.items.filter(
              (item) =>
                item.path === "/dashboard" ||
                item.path === "/products"
            ),
          }))
          .filter((section) => section.items.length > 0)
      : navigation;

  // Remember the sidebar's collapsed state
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("sidebar_collapsed") === "true"
  );

  const toggle = () => {
    localStorage.setItem("sidebar_collapsed", String(!collapsed));
    setCollapsed(!collapsed);
  };

  // Logout and redirect to login
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Shared navigation link styling
  const linkClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 ${
      collapsed ? "justify-center" : ""
    } rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-white ${
      isActive
        ? "bg-[#DFDAE1] text-[#382B3C]"
        : "text-[#E4DDE7] hover:bg-white/10 hover:text-white"
    }`;

  return (
    <aside
      className={`${
        collapsed ? "w-20 px-3" : "w-64 px-4"
      } box-border min-w-0 shrink-0 sticky top-0 h-screen overflow-hidden flex flex-col bg-[#453A4B] text-white py-5 transition-[width] duration-200`}
    >
      {/* Application branding */}
      <div
        className={`flex items-center gap-3 mb-4 ${
          collapsed ? "justify-center" : "px-2"
        }`}
      >
        <div className="w-10 h-10 shrink-0 rounded-xl bg-[#DFDAE1] text-[#453A4B] flex items-center justify-center">
          <Blocks size={20} strokeWidth={1.8} />
        </div>

        {!collapsed && (
          <span className="text-lg font-semibold whitespace-nowrap">
            ERP <span className="font-serif italic font-normal">Workspace</span>
          </span>
        )}
      </div>

      {/* Expand or collapse sidebar */}
      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        className={`flex items-center gap-3 w-full rounded-lg px-3 py-2 mb-4 text-sm text-[#C3B6C8] hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white ${
          collapsed ? "justify-center" : ""
        }`}
      >
        {collapsed ? (
          <PanelLeftOpen size={18} />
        ) : (
          <PanelLeftClose size={18} />
        )}
      </button>

      {/* Role-based navigation */}
      <nav className="sidebar-nav-scroll flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden space-y-5">

        {/* Administration appears first and is Admin-only */}
        {user?.role === "Admin" && (
          <div>
            {collapsed ? (
              <div className="border-t border-white/15 mx-2 mb-3" />
            ) : (
              <p className="font-serif italic text-sm text-[#C3B6C8] px-3 mb-1">
                Administration
              </p>
            )}

            <NavLink
              to="/users"
              title={collapsed ? "User Management" : undefined}
              aria-label="User Management"
              className={({ isActive }) => linkClass(isActive)}
            >
              <ShieldCheck
                size={18}
                strokeWidth={1.8}
                className="shrink-0"
              />
              {!collapsed && <span>User Management</span>}
            </NavLink>
          </div>
        )}

        {/* Main navigation groups */}
        {filteredNavigation.map(({ group, items }) => (
          <div key={group}>
            {collapsed ? (
              <div className="border-t border-white/15 mx-2 mb-3" />
            ) : (
              <p className="font-serif italic text-sm text-[#C3B6C8] px-3 mb-1">
                {group}
              </p>
            )}

            <div className="space-y-0.5">
              {items.map(({ name, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  title={collapsed ? name : undefined}
                  aria-label={name}
                  className={({ isActive }) => linkClass(isActive)}
                >
                  <Icon
                    size={18}
                    strokeWidth={1.8}
                    className="shrink-0"
                  />
                  {!collapsed && <span>{name}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout stays at the bottom */}
      <div className="shrink-0 mt-auto pt-5 border-t border-white/15">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-medium text-[#E4DDE7] hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-white ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut size={18} strokeWidth={1.8} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
