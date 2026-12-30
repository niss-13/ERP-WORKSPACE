
import { useEffect, useState, type FormEvent } from "react";
import {
  UserRound,
  Building2,
  CalendarDays,
  Package,
  Search,
  RefreshCw,
  BriefcaseBusiness,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Plane,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  getMyEmployeeProfile,
  updateMyEmployeeProfile,
  type EmployeeProfile,
  type EmployeeSelfUpdate,
} from "../services/employees";
import {
  getEmployeeProducts,
  type EmployeeProduct,
} from "../services/products";

function formatDate(value: string | null) {
  if (!value) return "Not provided";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatRupees(value: number) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

type AttendanceStatus =
  | "Present"
  | "Absent"
  | "Leave"
  | "Holiday"
  | "Weekly Off"
  | "Upcoming";

// Temporary sample attendance data until backend integration.
function getDemoAttendance(date: Date): AttendanceStatus {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  if (checkDate > today) return "Upcoming";
  if (date.getDay() === 0) return "Weekly Off";
  if (date.getDate() === 8 || date.getDate() === 19) return "Leave";
  if (date.getDate() === 14) return "Absent";
  if (date.getDate() === 25) return "Holiday";

  return "Present";
}

function getStatusStyle(status: AttendanceStatus) {
  switch (status) {
    case "Present":
      return "bg-[#DFE9DE] text-[#57745A]";
    case "Absent":
      return "bg-[#F1DFDA] text-[#A36F67]";
    case "Leave":
      return "bg-[#E8DCEB] text-[#76577D]";
    case "Holiday":
      return "bg-[#F1E7D4] text-[#987746]";
    case "Weekly Off":
      return "bg-[#F2EFEC] text-[#897E78]";
    default:
      return "bg-[#F8F5F2] text-[#968A94]";
  }
}

function EmployeeDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [products, setProducts] = useState<EmployeeProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState(getDateKey(new Date()));

  // State for the employee's personal profile editor.
  const [isProfilePanelOpen, setIsProfilePanelOpen] = useState(false);
  const [profileForm, setProfileForm] = useState<EmployeeSelfUpdate>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState("");
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Fetch employee profile and products.
  const fetchDashboardData = async () => {
    try {
      setError(false);
      setLoading(true);

      const [profileData, productData] = await Promise.all([
        getMyEmployeeProfile(),
        getEmployeeProducts(),
      ]);

      setProfile(profileData);
      setProducts(productData);
    } catch (err) {
      console.error("Failed to load employee dashboard:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Open the side panel with the employee's current personal details.
  const openProfileEditor = () => {
    if (!profile) return;

    setProfileForm({
      first_name: profile.first_name ?? "",
      last_name: profile.last_name ?? "",
      email: profile.email ?? "",
      phone: profile.phone ?? "",
    });
    setProfileSaveError("");
    setProfileSaveSuccess(false);
    setIsProfilePanelOpen(true);
  };

  // Open the existing profile editor when requested from the header dropdown.
  // This waits until the employee profile has finished loading.
  useEffect(() => {
    if (!location.state?.openEditProfile || !profile) return;

    setProfileForm({
      first_name: profile.first_name ?? "",
      last_name: profile.last_name ?? "",
      email: profile.email ?? "",
      phone: profile.phone ?? "",
    });

    setProfileSaveError("");
    setProfileSaveSuccess(false);
    setIsProfilePanelOpen(true);

    // Clear the navigation state so the panel does not reopen on refresh.
    navigate(location.pathname, {
      replace: true,
      state: {},
    });
  }, [location.state, profile, navigate, location.pathname]);

  // Save only the personal fields employees are permitted to change.
  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;

    setSavingProfile(true);
    setProfileSaveError("");

    try {
      const updatedProfile = await updateMyEmployeeProfile({
        first_name: profileForm.first_name?.trim(),
        last_name: profileForm.last_name?.trim(),
        email: profileForm.email?.trim() || null,
        phone: profileForm.phone?.trim() || null,
      });

      setProfile(updatedProfile);
      setIsProfilePanelOpen(false);
      setProfileSaveSuccess(true);
    } catch (err: unknown) {
      console.error("Failed to update employee profile:", err);

      const responseDetail =
        typeof err === "object" && err !== null && "response" in err
          ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
          : undefined;

      setProfileSaveError(
        responseDetail || "Unable to update your profile. Please try again."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Filter products by name or SKU.
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.toLowerCase();

    return (
      product.name.toLowerCase().includes(search) ||
      product.sku.toLowerCase().includes(search)
    );
  });

  // Calendar calculations.
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const calendarStart = new Date(year, month, 1 - mondayOffset);

  const totalDays = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((mondayOffset + totalDays) / 7) * 7;

  const calendarDays = Array.from({ length: totalCells }, (_, index) => {
    return new Date(
      calendarStart.getFullYear(),
      calendarStart.getMonth(),
      calendarStart.getDate() + index
    );
  });

  const monthlyAttendance = calendarDays
    .filter((date) => date.getMonth() === month)
    .map((date) => getDemoAttendance(date));

  const presentDays = monthlyAttendance.filter(
    (status) => status === "Present"
  ).length;

  const absentDays = monthlyAttendance.filter(
    (status) => status === "Absent"
  ).length;

  const leaveDays = monthlyAttendance.filter(
    (status) => status === "Leave"
  ).length;

  const holidayDays = monthlyAttendance.filter(
    (status) => status === "Holiday"
  ).length;

  const selectedDateObject = new Date(`${selectedDate}T12:00:00`);
  const selectedStatus = getDemoAttendance(selectedDateObject);

  const selectedDateLabel = selectedDateObject.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const changeMonth = (direction: number) => {
    setVisibleMonth((current) => {
      return new Date(
        current.getFullYear(),
        current.getMonth() + direction,
        1
      );
    });
  };

  const goToToday = () => {
    const today = new Date();
    setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(getDateKey(today));
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-3">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-xl bg-[#514354] px-5 py-4 sm:px-7">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-1 text-xs font-medium tracking-[0.16em] text-[#E8DCEB]">
              EMPLOYEE WORKSPACE
            </p>

            <h1 className="font-serif text-2xl font-semibold text-[#FBF7F3] sm:text-[28px]">
              Welcome back, {profile?.first_name} {profile?.last_name}!
            </h1>

            <p className="mt-1 text-sm text-[#E8DCEB]">
              Here's your workspace and the latest information about your work.
            </p>
          </div>

          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 sm:flex">
            <UserRound size={24} strokeWidth={1.5} className="text-[#F1DFDA]" />
          </div>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-12 h-36 w-36 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-36 w-36 rounded-full bg-white/[0.04]" />
      </section>

      {/* Loading and error states */}
      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-64 border border-[#E9DFDA] bg-white" />
          <div className="h-40 border border-[#E9DFDA] bg-white" />
        </div>
      ) : error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3">
          <div>
            <p className="text-base font-semibold text-[#514354]">
              Unable to load your workspace
            </p>
            <p className="mt-1 text-[13px] text-[#8B6B67]">
              Please check your connection and try again.
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-2 border border-[#D7B7AE] bg-white px-3 py-2 text-[13px] font-medium text-[#765F70] hover:bg-[#FAF4F1]"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : profile ? (
        <>  

            
{/* Calendar and Attendance */}
<section className="grid grid-cols-1 gap-3 lg:grid-cols-[1.1fr_0.9fr]">

  {/* Calendar */}
  <div className="border border-[#E9DFDA] bg-white p-3">
    <div className="mb-2 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center bg-[#E8DCEB] text-[#76577D]">
          <CalendarDays size={19} />
        </div>

        <div>
          <h2 className="font-serif text-xl italic text-[#514354]">
            My calendar
          </h2>
          <p className="text-[13px] text-[#8B7D89]">
            Attendance overview
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={goToToday}
          className="mr-1 border border-[#E9DFDA] px-2 py-1 text-xs text-[#76577D] hover:bg-[#F8F5F2]"
        >
          Today
        </button>

        <button
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center border border-[#E9DFDA] text-[#76577D] hover:bg-[#F8F5F2]"
        >
          <ChevronLeft size={16} />
        </button>

        <button
          onClick={() => changeMonth(1)}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center border border-[#E9DFDA] text-[#76577D] hover:bg-[#F8F5F2]"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>

    <p className="mb-1 text-sm font-semibold text-[#514354]">
      {monthLabel}
    </p>

    {/* Weekday headings */}
    <div className="grid grid-cols-7 text-center">
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
        (day) => (
          <div
            key={day}
            className="py-1 text-xs font-semibold text-[#968A94]"
          >
            {day}
          </div>
        )
      )}
    </div>

    {/* Calendar dates with attendance colours */}
    <div className="grid grid-cols-7 gap-y-1">
      {calendarDays.map((date) => {
        const dateKey = getDateKey(date);
        const isCurrentMonth = date.getMonth() === month;
        const isSelected = dateKey === selectedDate;
        const isToday = dateKey === getDateKey(new Date());
        const status = getDemoAttendance(date);

        let statusDot = "bg-transparent";
        let statusBackground = "bg-white";
        let statusText = "text-[#514354]";

        switch (status) {
          case "Present":
            statusDot = "bg-[#57745A]";
            statusBackground = "bg-[#DFE9DE]";
            statusText = "text-[#456348]";
            break;

          case "Absent":
            statusDot = "bg-[#A36F67]";
            statusBackground = "bg-[#F1DFDA]";
            statusText = "text-[#925D56]";
            break;

          case "Leave":
            statusDot = "bg-[#76577D]";
            statusBackground = "bg-[#E8DCEB]";
            statusText = "text-[#76577D]";
            break;

          case "Holiday":
            statusDot = "bg-[#987746]";
            statusBackground = "bg-[#F1E7D4]";
            statusText = "text-[#876638]";
            break;

          case "Weekly Off":
            statusBackground = "bg-[#F2EFEC]";
            statusText = "text-[#897E78]";
            break;

          default:
            statusBackground = "bg-white";
            statusText = "text-[#968A94]";
        }

        return (
          <button
            key={dateKey}
            onClick={() => setSelectedDate(dateKey)}
            aria-label={`${date.toDateString()} - ${status}`}
            title={status}
            className={`flex h-9 flex-col items-center justify-center gap-0.5 rounded-sm border text-xs transition-colors ${
              isSelected
                ? "border-2 border-[#76577D] bg-[#E8DCEB] font-bold text-[#514354]"
                : isToday
                  ? `border border-[#76577D] ${statusBackground} font-bold ${statusText}`
                  : `border-transparent ${statusBackground} font-medium ${statusText} hover:border-[#BBA9BF]`
            } ${!isCurrentMonth ? "opacity-30" : ""}`}
          >
            <span>{date.getDate()}</span>
            <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
          </button>
        );
      })}
    </div>

    {/* Attendance legend */}
    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2 border-t border-[#EEE7E3] pt-2.5">
      {[
        { label: "Present", color: "bg-[#57745A]" },
        { label: "Absent", color: "bg-[#A36F67]" },
        { label: "Leave", color: "bg-[#76577D]" },
        { label: "Holiday", color: "bg-[#987746]" },
        { label: "Weekly Off", color: "bg-[#B8AEA7]" },
      ].map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
          <span className="text-xs text-[#806F7D]">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  </div>

  {/* Attendance Overview */}
  <div className="flex flex-col gap-2">
    <div className="border border-[#D7C4DB] bg-[#F3EDF4] p-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl italic text-[#514354]">
            Attendance
          </h2>
          <p className="text-[13px] text-[#806F7D]">
            Monthly overview · {monthLabel}
          </p>
        </div>
        <CalendarDays size={19} className="text-[#76577D]" />
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        <div className="bg-white px-2 py-2">
          <p className="text-2xl font-semibold tabular-nums text-[#57745A]">
            {presentDays}
          </p>
          <p className="text-xs text-[#806F7D]">Present</p>
        </div>

        <div className="bg-white px-2 py-2">
          <p className="text-2xl font-semibold tabular-nums text-[#76577D]">
            {leaveDays}
          </p>
          <p className="text-xs text-[#806F7D]">Leave</p>
        </div>

        <div className="bg-white px-2 py-2">
          <p className="text-2xl font-semibold tabular-nums text-[#A36F67]">
            {absentDays}
          </p>
          <p className="text-xs text-[#806F7D]">Absent</p>
        </div>
      </div>
    </div>

    {/* Selected Date */}
    <div className="flex items-center justify-between gap-2 border border-[#E9DFDA] bg-white px-3 py-2.5">
      <div>
        <p className="text-xs text-[#968A94]">SELECTED DATE</p>
        <p className="mt-1 text-sm font-semibold text-[#514354]">
          {selectedDateLabel}
        </p>
      </div>

      <span
        className={`px-2 py-1 text-xs font-medium ${getStatusStyle(
          selectedStatus
        )}`}
      >
        {selectedStatus}
      </span>
    </div>

    {/* Leave and Holiday */}
    <div className="grid grid-cols-2 gap-2">
      <div className="flex items-center gap-2 border border-[#D7C4DB] bg-[#F3EDF4] px-2.5 py-2">
        <Plane size={17} className="shrink-0 text-[#76577D]" />
        <div>
          <p className="text-xs font-semibold text-[#514354]">
            Leave days
          </p>
          <p className="text-xs text-[#806F7D]">
            {leaveDays} this month
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 border border-[#E8DCC5] bg-[#F8F3E9] px-2.5 py-2">
        <Coffee size={17} className="shrink-0 text-[#987746]" />
        <div>
          <p className="text-xs font-semibold text-[#514354]">
            Holidays
          </p>
          <p className="text-xs text-[#806F7D]">
            {holidayDays} this month
          </p>
        </div>
      </div>
    </div>
  </div>
</section>


            {/* Employment Information */}
            <div className="border border-[#D7C4DB] bg-[#F3EDF4] p-4">
              <div className="flex items-center justify-between border-b border-[#DED1E0] pb-2.5">
                <div>
                  <h2 className="font-serif text-xl italic text-[#514354]">
                    Work information
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#806F7D]">
                    Your organisational details
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center bg-white/70 text-[#76577D]">
                  <BriefcaseBusiness size={19} strokeWidth={1.7} />
                </div>
              </div>

              <div className="flex items-start gap-2.5 py-3">
                <Building2 size={18} className="mt-0.5 shrink-0 text-[#76577D]" />
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-[#806F7D]">
                    Department
                  </p>
                  <p className="mt-0.5 font-serif text-lg text-[#514354]">
                    {profile.department?.name || "Not assigned"}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-5 text-[#806F7D]">
                    {profile.department?.description ||
                      "No department description available."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-[#DED1E0] pt-3">
                <div>
                  <div className="flex items-center gap-1.5 text-[#57745A]">
                    <BriefcaseBusiness size={15} />
                    <p className="text-xs uppercase tracking-wider">
                      Designation
                    </p>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#514354]">
                    {profile.designation || "Not assigned"}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[#987746]">
                    <CalendarDays size={15} />
                    <p className="text-xs uppercase tracking-wider">
                      Joined on
                    </p>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#514354]">
                    {formatDate(profile.joining_date)}
                  </p>
                </div>

                <div className="col-span-2 border-t border-[#DED1E0] pt-2">
                  <p className="text-xs uppercase tracking-wider text-[#806F7D]">
                    Monthly salary
                  </p>
                  <p className="mt-1 font-serif text-xl font-semibold text-[#514354]">
                    {profile.salary != null
                      ? formatRupees(Number(profile.salary))
                      : "Not assigned"}
                  </p>
                </div>
              </div>

            </div>

          {/* Product Catalogue */}
          <section>
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  Product catalogue
                </h2>
                <p className="mt-0.5 text-[13px] text-[#70636F]">
                  Browse products available in your organisation.
                </p>
              </div>

              <span className="text-[13px] text-[#8B7D89]">
                {products.length} products available
              </span>
            </div>

            <div className="border border-[#E9DFDA] bg-white">
              {/* Search */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9DFDA] px-3 py-2.5">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#514354]">
                  <Package size={17} className="text-[#76577D]" />
                  Available products
                </div>

                <div className="relative w-full max-w-xs">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#968A94]"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search products..."
                    className="w-full border border-[#E6DCE3] bg-[#FBF8FA] py-1.5 pl-8 pr-3 text-[13px] text-[#514354] outline-none focus:border-[#A995A8]"
                  />
                </div>
              </div>

              {/* Product Table */}
              {filteredProducts.length === 0 ? (
                <div className="px-5 py-7 text-center">
                  <Package size={24} className="mx-auto text-[#A995A8]" />
                  <p className="mt-2 text-base font-semibold text-[#514354]">
                    No products found
                  </p>
                  <p className="mt-1 text-[13px] text-[#8B7D89]">
                    Try a different product name or SKU.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left">
                    <thead className="bg-[#F8F5F2]">
                      <tr className="text-xs uppercase tracking-wider text-[#806F7D]">
                        <th className="px-3 py-2.5 font-semibold">Product</th>
                        <th className="px-3 py-2.5 font-semibold">SKU</th>
                        <th className="px-3 py-2.5 font-semibold">Selling price</th>
                        <th className="px-3 py-2.5 font-semibold">Available stock</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="border-t border-[#EEE7E3] transition-colors hover:bg-[#FBF8FA]"
                        >
                          <td className="px-3 py-2">
                            <p className="text-[13px] font-semibold text-[#514354]">
                              {product.name}
                            </p>
                            <p className="mt-0.5 max-w-xs truncate text-xs text-[#8B7D89]">
                              {product.description || "No description"}
                            </p>
                          </td>

                          <td className="px-3 py-2 text-[13px] text-[#70636F]">
                            {product.sku}
                          </td>

                          <td className="px-3 py-2 text-[13px] font-semibold tabular-nums text-[#514354]">
                            {formatRupees(product.selling_price)}
                          </td>

                          <td className="px-3 py-2">
                            <span className="text-[13px] font-semibold tabular-nums text-[#57745A]">
                              {product.stock_quantity}
                            </span>
                            <span className="ml-1 text-xs text-[#8B7D89]">
                              units
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
      ) : null}

      {/* Right-side Edit Profile panel */}
      {isProfilePanelOpen && profile && (
        <div className="fixed inset-0 z-50">
          {/* Soft overlay behind the panel. */}
          <button
            type="button"
            aria-label="Close edit profile panel"
            disabled={savingProfile}
            onClick={() => setIsProfilePanelOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-[#302936]/40"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-[#E9DFDA] bg-[#FBF7F3] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#E9DFDA] px-5 py-5 sm:px-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#987D91]">
                  EMPLOYEE PROFILE
                </p>
                <h2
                  id="edit-profile-title"
                  className="mt-1 font-serif text-2xl italic text-[#514354]"
                >
                  Edit personal details
                </h2>
                <p className="mt-1 text-sm text-[#806F7D]">
                  Update the contact information on your profile.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close panel"
                disabled={savingProfile}
                onClick={() => setIsProfilePanelOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#E9DFDA] bg-white text-[#806F7D] transition-colors hover:bg-[#F3EDF4] disabled:opacity-50"
              >
                <X size={18} strokeWidth={1.7} />
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
                <div className="border border-[#D7C4DB] bg-[#F3EDF4] p-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#806F7D]">
                    Personal information
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#806F7D]">
                    You can update your name and contact details. Work details remain managed by your administrator.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-[#514354]">
                      First name
                    </span>
                    <input
                      type="text"
                      required
                      value={profileForm.first_name ?? ""}
                      onChange={(event) =>
                        setProfileForm((current) => ({
                          ...current,
                          first_name: event.target.value,
                        }))
                      }
                      className="w-full border border-[#DED1E0] bg-white px-3 py-2.5 text-sm text-[#514354] outline-none transition-colors placeholder:text-[#B1A5AE] focus:border-[#987D91]"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-[#514354]">
                      Last name
                    </span>
                    <input
                      type="text"
                      required
                      value={profileForm.last_name ?? ""}
                      onChange={(event) =>
                        setProfileForm((current) => ({
                          ...current,
                          last_name: event.target.value,
                        }))
                      }
                      className="w-full border border-[#DED1E0] bg-white px-3 py-2.5 text-sm text-[#514354] outline-none transition-colors placeholder:text-[#B1A5AE] focus:border-[#987D91]"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#514354]">
                    Email address
                  </span>
                  <input
                    type="email"
                    value={profileForm.email ?? ""}
                    onChange={(event) =>
                      setProfileForm((current) => ({
                        ...current,
                        email: event.target.value,
                      }))
                    }
                    placeholder="you@company.com"
                    className="w-full border border-[#DED1E0] bg-white px-3 py-2.5 text-sm text-[#514354] outline-none transition-colors placeholder:text-[#B1A5AE] focus:border-[#987D91]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#514354]">
                    Phone number
                  </span>
                  <input
                    type="tel"
                    value={profileForm.phone ?? ""}
                    onChange={(event) =>
                      setProfileForm((current) => ({
                        ...current,
                        phone: event.target.value,
                      }))
                    }
                    placeholder="Enter your phone number"
                    className="w-full border border-[#DED1E0] bg-white px-3 py-2.5 text-sm text-[#514354] outline-none transition-colors placeholder:text-[#B1A5AE] focus:border-[#987D91]"
                  />
                </label>

                {profileSaveError && (
                  <p
                    role="alert"
                    className="border border-[#E4C9C1] bg-[#F1DFDA] px-3 py-2.5 text-sm text-[#925D56]"
                  >
                    {profileSaveError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#E9DFDA] bg-[#FBF7F3] px-5 py-4 sm:px-6">
                <button
                  type="button"
                  disabled={savingProfile}
                  onClick={() => setIsProfilePanelOpen(false)}
                  className="border border-[#DED1E0] bg-white px-4 py-2.5 text-sm font-medium text-[#806F7D] transition-colors hover:bg-[#F3EDF4] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="min-w-32 bg-[#514354] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#67566A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9DFDA] pt-2 pb-1">
        <p className="text-xs text-[#968A94]">
          ERP Workspace · Employee workspace
        </p>

        <Link
          to="/products"
          className="flex items-center gap-1 text-xs font-medium text-[#76577D] hover:text-[#514354]"
        >
          Explore products
          <ArrowUpRight size={14} />
        </Link>
      </footer>
    </div>
  );
}

export default EmployeeDashboard;
