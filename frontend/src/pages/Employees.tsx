
import { useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Users,
  UserRoundCog,
  Search,
  Pencil,
  Power,
  X,
  Eye,
  Mail,
  Phone,
  CalendarDays,
  Building2,
  Filter,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getEmployees,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  type Employee,
} from "../services/employees";

import { getUsers, type UserAccount } from "../services/users";
import {
  getDepartments,
  type Department,
} from "../services/departments";

import { useAuth } from "../context/AuthContext";

interface EmployeeForm {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  designation: string;
  joining_date: string;
  salary: string;
  department_id: string;
}

interface NewEmployeeForm extends EmployeeForm {
  employee_code: string;
  user_id: string;
}

const emptyForm: EmployeeForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  designation: "",
  joining_date: "",
  salary: "",
  department_id: "",
};

const emptyNewEmployeeForm: NewEmployeeForm = {
  ...emptyForm,
  employee_code: "",
  user_id: "",
};

type StatusFilter = "All" | "Active" | "Inactive";

const PAGE_SIZE = 5;

function Employees() {
  const { user } = useAuth();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState<number | null>(null);

  const [viewEmployee, setViewEmployee] = useState<Employee | null>(null);
  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [employeeToChangeStatus, setEmployeeToChangeStatus] =
    useState<Employee | null>(null);

  // Add Employee modal state.
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmployeeForm, setNewEmployeeForm] =
    useState<NewEmployeeForm>(emptyNewEmployeeForm);

  const [form, setForm] = useState<EmployeeForm>(emptyForm);

  const [saving, setSaving] = useState(false);
  const [savingNewEmployee, setSavingNewEmployee] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const [error, setError] = useState("");
  const [createError, setCreateError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [loadError, setLoadError] = useState("");

  // Fetch employee information and Admin-only data.
  const fetchData = async () => {
    try {
      setLoadError("");

      const employeeData = await getEmployees();
      setEmployees(employeeData);

      if (user?.role === "Admin") {
        const [userData, departmentData] = await Promise.all([
          getUsers(),
          getDepartments(),
        ]);

        setUsers(userData);
        setDepartments(departmentData);
      }
    } catch (error) {
      console.error("Failed to load employee information:", error);
      setLoadError("Could not load employee information. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.role]);

  // Reset pagination whenever search or status filter changes.
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const managerCount = users.filter(
    (account) => account.role === "Manager"
  ).length;

  const activeCount = employees.filter(
    (employee) => employee.employment_status === "Active"
  ).length;

  // Only active Employee accounts that are not already linked can be selected.
  const availableEmployeeAccounts = users.filter(
    (account) =>
      account.role === "Employee" &&
      account.is_active &&
      !employees.some((employee) => employee.user_id === account.id)
  );

  // Search and filter employees.
  const filteredEmployees = employees.filter((employee) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      `${employee.first_name} ${employee.last_name}`
        .toLowerCase()
        .includes(searchText) ||
      employee.employee_code.toLowerCase().includes(searchText) ||
      (employee.email || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" ||
      employee.employment_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination calculations.
  const totalPages = Math.ceil(filteredEmployees.length / PAGE_SIZE);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  const startIndex = (safePage - 1) * PAGE_SIZE;

  const paginatedEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const getDepartmentName = (departmentId: number | null) => {
    if (!departmentId) return "Not assigned";

    const department = departments.find(
      (item) => item.id === departmentId
    );

    return department?.name || `Department #${departmentId}`;
  };

  // Generate employee initials for the avatar.
  const getInitials = (employee: Employee) =>
    `${employee.first_name.charAt(0)}${employee.last_name.charAt(0)}`.toUpperCase();

  const handleEdit = (employee: Employee) => {
    setOpenActionId(null);
    setSelectedEmployee(employee);

    setForm({
      first_name: employee.first_name,
      last_name: employee.last_name,
      email: employee.email || "",
      phone: employee.phone || "",
      designation: employee.designation || "",
      joining_date: employee.joining_date
        ? employee.joining_date.slice(0, 10)
        : "",
      salary: employee.salary ? String(employee.salary) : "",
      department_id: employee.department_id
        ? String(employee.department_id)
        : "",
    });

    setError("");
  };

  const handleInputChange = (
    field: keyof EmployeeForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Open a fresh Add Employee form.
  const handleOpenAddModal = () => {
    setNewEmployeeForm(emptyNewEmployeeForm);
    setCreateError("");
    setShowAddModal(true);
  };

  // Update fields in the Add Employee form.
  const handleNewEmployeeInputChange = (
    field: keyof NewEmployeeForm,
    value: string
  ) => {
    setNewEmployeeForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // When an account is selected, prefill its email.
  const handleAccountSelection = (userId: string) => {
    const selectedAccount = users.find(
      (account) => account.id === Number(userId)
    );

    setNewEmployeeForm((previous) => ({
      ...previous,
      user_id: userId,
      email: selectedAccount?.email || "",
    }));

    setCreateError("");
  };

  // Create a new employee record using the existing backend endpoint.
  const handleCreateEmployee = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!newEmployeeForm.user_id) {
      setCreateError("Please select an Employee account.");
      return;
    }

    setSavingNewEmployee(true);
    setCreateError("");

    try {
      const employeeData = {
        user_id: Number(newEmployeeForm.user_id),
        employee_code: newEmployeeForm.employee_code.trim(),
        first_name: newEmployeeForm.first_name.trim(),
        last_name: newEmployeeForm.last_name.trim(),
        email: newEmployeeForm.email.trim() || null,
        phone: newEmployeeForm.phone.trim() || null,
        designation: newEmployeeForm.designation.trim() || null,
        joining_date: newEmployeeForm.joining_date || null,
        salary: newEmployeeForm.salary
          ? Number(newEmployeeForm.salary)
          : null,
        department_id: newEmployeeForm.department_id
          ? Number(newEmployeeForm.department_id)
          : null,
      };

      await createEmployee(employeeData);

      // Refresh the directory so the new employee appears immediately.
      await fetchData();

      setShowAddModal(false);
      setNewEmployeeForm(emptyNewEmployeeForm);
      setCurrentPage(1);
      setSearch("");
      setStatusFilter("All");
    } catch (error: any) {
      setCreateError(
        error.response?.data?.detail ||
          "Could not create employee. Please try again."
      );
    } finally {
      setSavingNewEmployee(false);
    }
  };

  // Save employee information.
  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedEmployee) return;

    setSaving(true);
    setError("");

    try {
      // Managers can update only these five fields.
      const managerData = {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email || null,
        phone: form.phone || null,
        designation: form.designation || null,
      };

      // Admin can update all supported fields.
      const adminData = {
        ...managerData,
        joining_date: form.joining_date || null,
        salary: form.salary ? Number(form.salary) : null,
        department_id: form.department_id
          ? Number(form.department_id)
          : null,
      };

      await updateEmployee(
        selectedEmployee.id,
        user?.role === "Admin" ? adminData : managerData
      );

      await fetchData();
      setSelectedEmployee(null);
    } catch (error: any) {
      setError(
        error.response?.data?.detail ||
          "Could not update employee information."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open status confirmation dialog.
  const handleStatusChange = (employee: Employee) => {
    setOpenActionId(null);
    setEmployeeToChangeStatus(employee);
    setStatusError("");
  };

  // Change status only after Admin confirms.
  const confirmStatusChange = async () => {
    if (!employeeToChangeStatus) return;

    const newStatus =
      employeeToChangeStatus.employment_status === "Active"
        ? "Inactive"
        : "Active";

    setSavingStatus(true);
    setStatusError("");

    try {
      await updateEmployeeStatus(
        employeeToChangeStatus.id,
        newStatus
      );

      await fetchData();
      setEmployeeToChangeStatus(null);
    } catch (error: any) {
      setStatusError(
        error.response?.data?.detail ||
          "Could not update employee status."
      );
    } finally {
      setSavingStatus(false);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatSalary = (salary: string | number | null) => {
    if (!salary) return "—";

    return `₹${Number(salary).toLocaleString("en-IN")}`;
  };

  const inputClass =
    "w-full border border-[#E9DFDA] bg-white px-3 py-2.5 text-sm text-[#514354] outline-none transition-colors focus:border-[#9A789F]";

  const statusClass = (status: string) =>
    status === "Active"
      ? "bg-[#E6EDE2] text-[#496449]"
      : "bg-[#F8DFE1] text-[#A34D5D]";

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A789F]">
            People management
          </p>

          <h1 className="mt-2 font-serif text-4xl italic text-[#514354]">
            Employees
          </h1>

          <p className="mt-1 text-sm text-[#897A8D]">
            Manage your workforce and employee information.
          </p>
        </div>

        {user?.role === "Admin" && (
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 bg-[#514354] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#66566A]"
          >
            <Plus size={16} />
            Add Employee
          </button>
        )}
      </section>

      {/* Employee overview cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

        <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
          <div>
            <p className="text-xs font-medium text-[#76577D]">
              Total employees
            </p>

            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {employees.length}
            </p>

            <p className="mt-1 font-serif text-sm italic text-[#806D82]">
              Registered team members
            </p>
          </div>

          <Users size={19} strokeWidth={1.7} className="text-[#76577D]" />
        </div>

        <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] p-4">
          <div>
            <p className="text-xs font-medium text-[#57745A]">
              Active employees
            </p>

            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {activeCount}
            </p>

            <p className="mt-1 font-serif text-sm italic text-[#6E856E]">
              Currently active
            </p>
          </div>

          <Users size={19} strokeWidth={1.7} className="text-[#57745A]" />
        </div>

        {user?.role === "Admin" && (
          <div className="flex items-center justify-between border border-[#E3D3B6] bg-[#F1E7D4] p-4 sm:col-span-2 lg:col-span-1">
            <div>
              <p className="text-xs font-medium text-[#987746]">
                Total managers
              </p>

              <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
                {managerCount}
              </p>

              <p className="mt-1 font-serif text-sm italic text-[#8D795A]">
                Manager accounts
              </p>
            </div>

            <UserRoundCog
              size={19}
              strokeWidth={1.7}
              className="text-[#987746]"
            />
          </div>
        )}
      </section>

      {/* Employee directory container */}
      <section className="border border-[#EADDE8] bg-white p-4 sm:p-5">

        {/* Directory heading and search */}
        <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-serif text-3xl italic text-[#514354]">
              Team directory
            </h2>

            <p className="mt-1 text-sm text-[#897A8D]">
              Browse and manage employee records.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
            <div className="relative min-w-0 flex-1 xl:w-[360px]">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#76577D]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, employee code or email..."
                className="w-full border border-[#EAD5E7] bg-white py-3 pl-10 pr-3 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
              />
            </div>

            <div className="relative sm:w-40">
              <Filter
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#76577D]"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="w-full appearance-none border border-[#EAD5E7] bg-white py-3 pl-9 pr-3 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
              >
                <option value="All">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading and error states */}
        {loading ? (
          <div className="py-16 text-center text-sm text-[#897A8D]">
            Loading employees...
          </div>
        ) : loadError ? (
          <div className="border border-[#E4C9C1] bg-[#F1DFDA] px-5 py-5">
            <p className="text-sm text-[#A36F67]">{loadError}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                fetchData();
              }}
              className="mt-3 text-xs font-semibold text-[#76577D] underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="py-16 text-center">
            <Users
              size={28}
              strokeWidth={1.5}
              className="mx-auto mb-3 text-[#B5A6B9]"
            />

            <p className="text-sm font-medium text-[#514354]">
              {employees.length === 0
                ? "No employees added yet"
                : "No matching employees found"}
            </p>

            <p className="mt-1 text-xs text-[#897A8D]">
              {employees.length === 0
                ? "Employee records will appear here once added."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <>
            {/* Employee table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] border-collapse text-left">

                <thead>
                  <tr className="bg-[#F1E6EF] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#76577D]">
                    <th className="px-5 py-4">Employee</th>
                    <th className="px-4 py-4">Designation</th>
                    <th className="px-4 py-4">Department</th>
                    <th className="px-4 py-4">Joining date</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedEmployees.map((employee) => (
                    <tr
                      key={employee.id}
                      className="border-b border-[#F0E5EE] transition-colors hover:bg-[#FCF9FC]"
                    >
                      <td className="px-3 py-4 sm:px-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A46B91] text-sm font-semibold text-white">
                            {getInitials(employee)}
                          </div>

                          <div className="min-w-0">
                            <p className="whitespace-nowrap text-sm font-semibold text-[#514354]">
                              {employee.first_name} {employee.last_name}
                            </p>

                            <p className="mt-1 text-xs text-[#897A8D]">
                              {employee.employee_code}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-[#514354]">
                        {employee.designation || "—"}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 whitespace-nowrap text-sm text-[#514354]">
                          <Building2
                            size={16}
                            strokeWidth={1.7}
                            className="text-[#76577D]"
                          />
                          {getDepartmentName(employee.department_id)}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 whitespace-nowrap text-sm text-[#514354]">
                          <CalendarDays
                            size={15}
                            className="text-[#76577D]"
                          />
                          {formatDate(employee.joining_date)}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${statusClass(employee.employment_status)}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              employee.employment_status === "Active"
                                ? "bg-[#496449]"
                                : "bg-[#A34D5D]"
                            }`}
                          />
                          {employee.employment_status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">

                          <button
                            type="button"
                            onClick={() => {
                              setOpenActionId(null);
                              setViewEmployee(employee);
                            }}
                            className="inline-flex items-center gap-1.5 bg-[#F0E2ED] px-3 py-2 text-xs font-medium text-[#76577D] transition-colors hover:bg-[#E5D2E2]"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEdit(employee)}
                            className="inline-flex items-center gap-1.5 bg-[#F0E2ED] px-3 py-2 text-xs font-medium text-[#76577D] transition-colors hover:bg-[#E5D2E2]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          {/* Admin status action is kept inside a separate menu. */}
                          {user?.role === "Admin" && (
                            <div className="relative">
                              <button
                                type="button"
                                aria-label="More employee actions"
                                aria-expanded={openActionId === employee.id}
                                onClick={() =>
                                  setOpenActionId(
                                    openActionId === employee.id
                                      ? null
                                      : employee.id
                                  )
                                }
                                className="flex h-9 w-9 items-center justify-center bg-[#F7EDF4] text-[#76577D] transition-colors hover:bg-[#EADBE8]"
                              >
                                <MoreHorizontal size={18} />
                              </button>

                              {openActionId === employee.id && (
                                <div className="absolute right-0 top-full z-30 mt-2 w-44 border border-[#E9DFDA] bg-white p-1 shadow-lg">
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange(employee)}
                                    className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                                      employee.employment_status === "Active"
                                        ? "text-[#A36F67] hover:bg-[#F9EFEC]"
                                        : "text-[#57745A] hover:bg-[#EFF5ED]"
                                    }`}
                                  >
                                    <Power size={14} />
                                    {employee.employment_status === "Active"
                                      ? "Deactivate employee"
                                      : "Activate employee"}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Directory footer and pagination */}
            <div className="mt-5 flex flex-col gap-4 border-t border-[#F0E5EE] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#514354]">
                Showing{" "}
                <span className="font-semibold">
                  {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filteredEmployees.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold">
                  {filteredEmployees.length}
                </span>{" "}
                employees
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="flex h-9 w-9 items-center justify-center border border-[#EADDE8] text-[#76577D] transition-colors hover:bg-[#F5ECF3] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`flex h-9 min-w-9 items-center justify-center border px-2 text-sm transition-colors ${
                        safePage === page
                          ? "border-[#865276] bg-[#865276] text-white"
                          : "border-[#EADDE8] text-[#514354] hover:bg-[#F5ECF3]"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="flex h-9 w-9 items-center justify-center border border-[#EADDE8] text-[#76577D] transition-colors hover:bg-[#F5ECF3] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Add Employee modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#302735]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white shadow-xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EFE8F0] bg-white px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  Add employee
                </h2>
                <p className="mt-1 text-xs text-[#897A8D]">
                  Create an employee record and link an existing account.
                </p>
              </div>

              <button
                type="button"
                disabled={savingNewEmployee}
                onClick={() => setShowAddModal(false)}
                className="p-2 text-[#897A8D] hover:bg-[#F8F5F2] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleCreateEmployee}
              className="space-y-6 p-6"
            >
              {/* Existing account selection */}
              <section>
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-[#514354]">
                    Account linking
                  </h3>
                  <p className="mt-1 text-xs text-[#897A8D]">
                    Select an active Employee login account.
                  </p>
                </div>

                {availableEmployeeAccounts.length > 0 ? (
                  <select
                    required
                    value={newEmployeeForm.user_id}
                    onChange={(event) =>
                      handleAccountSelection(event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select an Employee account</option>

                    {availableEmployeeAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.username} — {account.email}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="border border-[#E3D3B6] bg-[#F1E7D4] px-4 py-3">
                    <p className="text-sm font-medium text-[#80653F]">
                      No available Employee accounts
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#8D795A]">
                      Create an active user account with the Employee role
                      first, or check whether existing accounts are already
                      linked to employee records.
                    </p>
                  </div>
                )}
              </section>

              {/* Personal information */}
              <section>
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-[#514354]">
                    Personal information
                  </h3>
                  <p className="mt-1 text-xs text-[#897A8D]">
                    Enter the employee's contact information.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      First name *
                    </label>
                    <input
                      required
                      value={newEmployeeForm.first_name}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "first_name",
                          event.target.value
                        )
                      }
                      className={inputClass}
                      placeholder="Enter first name"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Last name *
                    </label>
                    <input
                      required
                      value={newEmployeeForm.last_name}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "last_name",
                          event.target.value
                        )
                      }
                      className={inputClass}
                      placeholder="Enter last name"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Email
                    </label>
                    <input
                      type="email"
                      value={newEmployeeForm.email}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "email",
                          event.target.value
                        )
                      }
                      className={inputClass}
                      placeholder="Enter email address"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={newEmployeeForm.phone}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "phone",
                          event.target.value
                        )
                      }
                      className={inputClass}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>
              </section>

              {/* Employment details */}
              <section>
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-[#514354]">
                    Employment details
                  </h3>
                  <p className="mt-1 text-xs text-[#897A8D]">
                    Add the employee's official work information.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Employee code *
                    </label>
                    <input
                      required
                      value={newEmployeeForm.employee_code}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "employee_code",
                          event.target.value
                        )
                      }
                      className={inputClass}
                      placeholder="e.g. EMP001"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Designation
                    </label>
                    <input
                      value={newEmployeeForm.designation}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "designation",
                          event.target.value
                        )
                      }
                      className={inputClass}
                      placeholder="e.g. Software Developer"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Department
                    </label>
                    <select
                      value={newEmployeeForm.department_id}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "department_id",
                          event.target.value
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">No department</option>

                      {departments.map((department) => (
                        <option
                          key={department.id}
                          value={department.id}
                        >
                          {department.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Joining date
                    </label>
                    <input
                      type="date"
                      value={newEmployeeForm.joining_date}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "joining_date",
                          event.target.value
                        )
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-[#514354]">
                      Salary (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newEmployeeForm.salary}
                      onChange={(event) =>
                        handleNewEmployeeInputChange(
                          "salary",
                          event.target.value
                        )
                      }
                      className={inputClass}
                      placeholder="Enter salary"
                    />
                  </div>
                </div>
              </section>

              <p className="text-[11px] text-[#897A8D]">
                * Required fields. New employee records are automatically
                assigned Active status.
              </p>

              {createError && (
                <p className="border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3 text-sm text-[#A36F67]">
                  {createError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#EFE8F0] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={savingNewEmployee}
                  onClick={() => setShowAddModal(false)}
                  className="border border-[#E9DFDA] px-5 py-2.5 text-sm text-[#756B7B] hover:bg-[#F8F5F2] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    savingNewEmployee ||
                    availableEmployeeAccounts.length === 0
                  }
                  className="bg-[#514354] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#66566A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingNewEmployee ? "Adding employee..." : "Add employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee details modal */}
      {viewEmployee && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#302735]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EFE8F0] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  Employee details
                </h2>
                <p className="mt-1 text-xs text-[#897A8D]">
                  Complete employee information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewEmployee(null)}
                className="p-2 text-[#897A8D] hover:bg-[#F8F5F2]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#A46B91] text-lg font-semibold text-white">
                  {getInitials(viewEmployee)}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-[#514354]">
                    {viewEmployee.first_name} {viewEmployee.last_name}
                  </h3>

                  <p className="mt-1 text-xs text-[#897A8D]">
                    {viewEmployee.employee_code}
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-medium ${statusClass(viewEmployee.employment_status)}`}
                  >
                    {viewEmployee.employment_status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="bg-[#F8F5F2] p-3">
                  <p className="mb-2 text-[11px] text-[#897A8D]">Designation</p>
                  <p className="text-sm font-medium text-[#514354]">
                    {viewEmployee.designation || "—"}
                  </p>
                </div>

                <div className="bg-[#F8F5F2] p-3">
                  <p className="mb-2 text-[11px] text-[#897A8D]">Department</p>
                  <p className="text-sm font-medium text-[#514354]">
                    {getDepartmentName(viewEmployee.department_id)}
                  </p>
                </div>

                <div className="bg-[#F8F5F2] p-3">
                  <p className="mb-2 flex items-center gap-2 text-[11px] text-[#897A8D]">
                    <Mail size={13} /> Email
                  </p>
                  <p className="break-all text-sm font-medium text-[#514354]">
                    {viewEmployee.email || "—"}
                  </p>
                </div>

                <div className="bg-[#F8F5F2] p-3">
                  <p className="mb-2 flex items-center gap-2 text-[11px] text-[#897A8D]">
                    <Phone size={13} /> Phone
                  </p>
                  <p className="text-sm font-medium text-[#514354]">
                    {viewEmployee.phone || "—"}
                  </p>
                </div>

                <div className="bg-[#F8F5F2] p-3">
                  <p className="mb-2 flex items-center gap-2 text-[11px] text-[#897A8D]">
                    <CalendarDays size={13} /> Joining date
                  </p>
                  <p className="text-sm font-medium text-[#514354]">
                    {formatDate(viewEmployee.joining_date)}
                  </p>
                </div>

                {user?.role === "Admin" && (
                  <div className="bg-[#F8F5F2] p-3">
                    <p className="mb-2 text-[11px] text-[#897A8D]">
                      Salary
                    </p>
                    <p className="text-sm font-medium text-[#514354]">
                      {formatSalary(viewEmployee.salary)}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end border-t border-[#EFE8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setViewEmployee(null)}
                  className="bg-[#514354] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#66566A]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit employee modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-[#302735]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white shadow-xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EFE8F0] bg-white px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  Edit employee
                </h2>
                <p className="mt-1 text-xs text-[#897A8D]">
                  Update employee information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEmployee(null)}
                className="p-2 text-[#897A8D] hover:bg-[#F8F5F2]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#514354]">
                    First name
                  </label>
                  <input
                    required
                    value={form.first_name}
                    onChange={(e) =>
                      handleInputChange("first_name", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#514354]">
                    Last name
                  </label>
                  <input
                    required
                    value={form.last_name}
                    onChange={(e) =>
                      handleInputChange("last_name", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#514354]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      handleInputChange("email", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#514354]">
                    Phone
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) =>
                      handleInputChange("phone", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#514354]">
                    Designation
                  </label>
                  <input
                    value={form.designation}
                    onChange={(e) =>
                      handleInputChange("designation", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                {/* Admin-only fields */}
                {user?.role === "Admin" && (
                  <>
                    <div>
                      <label className="mb-2 block text-xs font-medium text-[#514354]">
                        Joining date
                      </label>
                      <input
                        type="date"
                        value={form.joining_date}
                        onChange={(e) =>
                          handleInputChange("joining_date", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-[#514354]">
                        Salary (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.salary}
                        onChange={(e) =>
                          handleInputChange("salary", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-[#514354]">
                        Department
                      </label>
                      <select
                        value={form.department_id}
                        onChange={(e) =>
                          handleInputChange("department_id", e.target.value)
                        }
                        className={inputClass}
                      >
                        <option value="">No department</option>

                        {departments.map((department) => (
                          <option
                            key={department.id}
                            value={department.id}
                          >
                            {department.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>

              {error && (
                <p className="border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3 text-sm text-[#A36F67]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#EFE8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedEmployee(null)}
                  className="border border-[#E9DFDA] px-4 py-2.5 text-sm text-[#756B7B] hover:bg-[#F8F5F2]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#514354] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#66566A] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee status confirmation */}
      {employeeToChangeStatus && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#302735]/50 p-4">
          <div className="w-full max-w-md bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl italic text-[#514354]">
                Confirm status change
              </h2>

              <button
                type="button"
                disabled={savingStatus}
                onClick={() => setEmployeeToChangeStatus(null)}
                className="p-2 text-[#897A8D] hover:bg-[#F8F5F2] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm leading-6 text-[#756B7B]">
              Are you sure you want to change the employment status of{" "}
              <span className="font-semibold text-[#514354]">
                {employeeToChangeStatus.first_name}{" "}
                {employeeToChangeStatus.last_name}
              </span>
              ?
            </p>

            {employeeToChangeStatus.employment_status === "Active" && (
              <p className="mt-4 border border-[#E4C9C1] bg-[#F1DFDA] p-3 text-xs leading-5 text-[#A36F67]">
                This will mark the employee as inactive. Please verify
                the employee before continuing.
              </p>
            )}

            {statusError && (
              <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {statusError}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                disabled={savingStatus}
                onClick={() => setEmployeeToChangeStatus(null)}
                className="border border-[#E9DFDA] px-4 py-2.5 text-sm text-[#756B7B] hover:bg-[#F8F5F2] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={savingStatus}
                onClick={confirmStatusChange}
                className="bg-[#514354] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#66566A] disabled:opacity-60"
              >
                {savingStatus ? "Updating..." : "Confirm change"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
