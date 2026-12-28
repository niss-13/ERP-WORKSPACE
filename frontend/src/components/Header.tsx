
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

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

  const navigate = useNavigate();

  // Reference to the complete search area
  const searchRef = useRef<HTMLFormElement>(null);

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

  // Filter pages based on the entered search text
  const filteredPages = pages.filter((page) =>
    page.toLowerCase().includes(query.trim().toLowerCase())
  );

  // Navigate to the selected page
  const openPage = (page: string) => {
    navigate(`/${page.toLowerCase()}`);
    setQuery("");
    setShowSuggestions(false);
  };

  // Handle Enter key submission
  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (filteredPages.length > 0) {
      openPage(filteredPages[0]);
    }
  };

  // Close dropdown when clicking outside the search area
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <header className="relative z-50 w-full min-h-[88px] flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-5 gap-y-3 bg-[#FBF8F6] border-b border-[#E9DFDA] px-4 sm:px-6 lg:px-8 py-4">

      {/* Greeting */}
      <div className="shrink-0">
        <p className="font-serif italic text-base text-[#897A8D]">
          {greeting},
        </p>

        <p className="text-xl font-semibold text-[#382B3C] mt-0.5">
          {name}
        </p>
      </div>

      {/* Responsive search bar */}
      <form
        ref={searchRef}
        onSubmit={handleSearch}
        className="relative order-3 lg:order-none w-full lg:w-auto lg:flex-1 lg:max-w-lg lg:min-w-[180px]"
      >
        <Search
          size={17}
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
          className="w-full h-11 rounded-full border border-[#E6DDE6] bg-white pl-11 pr-4 text-sm text-[#382B3C] placeholder:text-[#A69BAA] outline-none transition-all focus:border-[#9A789F] focus:ring-2 focus:ring-[#9A789F]/15"
        />

        {/* Custom dropdown */}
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
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">

        {/* Date */}
        <div className="hidden sm:block text-right border-r border-[#E6DDE6] pr-4">
          <p className="text-sm font-medium text-[#514354]">
            {today}
          </p>

          <p className="font-serif italic text-xs text-[#9A789F] mt-0.5">
            Your workspace
          </p>
        </div>

        {/* User profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-10 h-10 rounded-full bg-[#453A4B] text-white flex items-center justify-center text-sm font-semibold">
            {name.charAt(0).toUpperCase()}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#382B3C]">
              {name}
            </p>

            <p className="text-xs text-[#897A8D] mt-0.5">
              {role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
