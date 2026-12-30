
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useNavigate } from "react-router-dom";
import {
  Search,
  ChevronDown,
  KeyRound,
  LogOut,
  UserRoundPen,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

type HeaderProps = {
  name?: string;
  role?: string;
};

const pages = [
  "Dashboard",
  "Employees",
  "Departments",
  "Products",
  "Categories",
  "Customers",
  "Suppliers",
  "Purchases",
  "Sales",
  "Invoices",
];

function Header({ name = "Admin", role = "Administrator" }: HeaderProps) {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const navigate = useNavigate();
  const searchRef = useRef<HTMLFormElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Get the authenticated user directly from AuthContext.
  const { logout, user } = useAuth();

  // Use the authenticated role first, then fall back to the prop.
  const currentRole = String(user?.role || role).trim();
  const isEmployee = currentRole.toLowerCase() === "employee";

  console.log("Logged-in user:", user);
  console.log("Role received by Header:", user?.role);
  console.log("Is Employee:", isEmployee);

  const now = new Date();
  const hour = now.getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : "Good evening";

  const today = now.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const filteredPages = pages.filter((page) =>
    page.toLowerCase().includes(query.trim().toLowerCase())
  );

  const openPage = (page: string) => {
    navigate(`/${page.toLowerCase()}`);
    setQuery("");
    setShowSuggestions(false);
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (filteredPages.length > 0) {
      openPage(filteredPages[0]);
    }
  };

  // Opens the existing Employee Dashboard profile editor.
  const handleUpdateProfile = () => {
  setShowProfileMenu(false);

  navigate("/dashboard", {
    state: { openEditProfile: true },
  });
};

  // Opens the Change Password page.
  const handleChangePassword = () => {
    setShowProfileMenu(false);
    navigate("/change-password");
  };

  // Logs out the user and redirects to login.
  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate("/login", { replace: true });
  };

  // Closes menus when clicking outside.
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        searchRef.current &&
        !searchRef.current.contains(target)
      ) {
        setShowSuggestions(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <header className="relative z-50 w-full min-h-[72px] flex items-center justify-between gap-5 bg-[#FBF8F6] border-b border-[#E9DFDA] px-4 sm:px-6 lg:px-8 py-2">

      {/* Greeting */}
      <div className="shrink-0">
        <p className="font-serif italic text-sm text-[#897A8D]">
          {greeting},
        </p>

        <p className="text-lg font-semibold text-[#382B3C] mt-0">
          {name}
        </p>
      </div>

      {/* Search bar */}
      <form
        ref={searchRef}
        onSubmit={handleSearch}
        className="relative flex-1 max-w-md min-w-[140px]"
      >
        <Search
          size={16}
          strokeWidth={1.8}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#897A8D]"
        />

        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setShowSuggestions(false);
            }
          }}
          placeholder="Search pages..."
          aria-label="Go to a page"
          aria-expanded={showSuggestions}
          className="w-full h-9 rounded-full border border-[#E6DDE6] bg-white pl-10 pr-4 text-sm text-[#382B3C] placeholder:text-[#A69BAA] outline-none transition-all focus:border-[#9A789F] focus:ring-2 focus:ring-[#9A789F]/15"
        />

        {showSuggestions && (
          <div className="absolute top-full left-0 right-0 mt-2 z-[100] max-h-72 overflow-y-auto rounded-xl border border-[#E6DDE6] bg-white shadow-xl shadow-[#453A4B]/10 py-1.5">

            <p className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A69BAA]">
              {query.trim() ? "Search results" : "Quick navigation"}
            </p>

            {filteredPages.length > 0 ? (
              filteredPages.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => openPage(page)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-[#514354] hover:bg-[#F3EAF3] hover:text-[#76577D] transition-colors"
                >
                  <Search
                    size={14}
                    strokeWidth={1.8}
                    className="text-[#9A789F]"
                  />
                  <span>{page}</span>
                </button>
              ))
            ) : (
              <p className="px-4 py-3 text-sm text-[#897A8D]">
                No matching pages found.
              </p>
            )}
          </div>
        )}
      </form>

      {/* Date and profile */}
      <div className="flex items-center gap-3 shrink-0">

        {/* Date */}
        <div className="hidden sm:block text-right border-r border-[#E6DDE6] pr-3">
          <p className="text-xs font-medium text-[#514354]">
            {today}
          </p>

          <p className="font-serif italic text-[11px] text-[#9A789F] mt-0.5">
            Your workspace
          </p>
        </div>

        {/* User profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            aria-expanded={showProfileMenu}
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#F3EAF3] transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-[#453A4B] text-white flex items-center justify-center text-sm font-semibold">
              {name.charAt(0).toUpperCase()}
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-[#382B3C]">
                {name}
              </p>

              <p className="text-[11px] text-[#897A8D] mt-0.5">
                {currentRole}
              </p>
            </div>

            <ChevronDown
              size={15}
              strokeWidth={1.8}
              className={`text-[#897A8D] transition-transform ${
                showProfileMenu ? "rotate-180" : ""
              }`}
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[#E6DDE6] bg-white shadow-xl shadow-[#453A4B]/10 py-2 z-[110]">

              {/* Profile information */}
              <div className="px-4 py-2.5 border-b border-[#F0E9EF]">
                <p className="text-sm font-semibold text-[#382B3C]">
                  {name}
                </p>

                <p className="text-xs text-[#897A8D] mt-1">
                  {currentRole}
                </p>
              </div>

              {/* Update Profile - Employees only */}
              {isEmployee && (
                <button
                  type="button"
                  onClick={handleUpdateProfile}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#514354] hover:bg-[#F3EAF3] hover:text-[#76577D] transition-colors"
                >
                  <UserRoundPen size={16} strokeWidth={1.8} />
                  <span>Update Profile</span>
                </button>
              )}

              {/* Change Password */}
              <button
                type="button"
                onClick={handleChangePassword}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#514354] hover:bg-[#F3EAF3] hover:text-[#76577D] transition-colors"
              >
                <KeyRound size={16} strokeWidth={1.8} />
                <span>Change Password</span>
              </button>

              <div className="border-t border-[#F0E9EF] my-1" />

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#A36F67] hover:bg-[#F8EEEC] transition-colors"
              >
                <LogOut size={16} strokeWidth={1.8} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
