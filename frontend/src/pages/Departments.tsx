
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Building2,
  Pencil,
  Trash2,
  X,
  Layers3,
  FileText,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  type Department,
  type DepartmentPayload,
} from "../services/departments";

import { useAuth } from "../context/AuthContext";

const emptyForm: DepartmentPayload = {
  name: "",
  description: "",
};

export default function Departments() {
  const { user } = useAuth();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [form, setForm] = useState<DepartmentPayload>(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAdmin = user?.role === "Admin";

  // Fetch department information from the backend
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDepartments();
      setDepartments(data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to load departments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Filter departments using their names and descriptions
  const filteredDepartments = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return departments;

    return departments.filter(
      (department) =>
        department.name.toLowerCase().includes(term) ||
        department.description?.toLowerCase().includes(term)
    );
  }, [departments, search]);

  const documentedCount = departments.filter(
    (department) => department.description?.trim()
  ).length;

  // Open the modal for adding a department
  const openAddModal = () => {
    setSelectedDepartment(null);
    setForm(emptyForm);
    setError("");
    setShowFormModal(true);
  };

  // Open the modal with the selected department's information
  const openEditModal = (department: Department) => {
    setSelectedDepartment(department);

    setForm({
      name: department.name,
      description: department.description || "",
    });

    setError("");
    setShowFormModal(true);
  };

  // Save a new department or update an existing one
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a department name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload: DepartmentPayload = {
        name: form.name.trim(),
        description: form.description?.trim() || null,
      };

      if (selectedDepartment) {
        await updateDepartment(selectedDepartment.id, payload);
        setSuccess("Department updated successfully.");
      } else {
        await createDepartment(payload);
        setSuccess("Department created successfully.");
      }

      setShowFormModal(false);
      setForm(emptyForm);
      setSelectedDepartment(null);

      await fetchDepartments();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete the selected department after confirmation
  const handleDelete = async () => {
    if (!selectedDepartment) return;

    try {
      setSaving(true);
      setError("");

      await deleteDepartment(selectedDepartment.id);

      setShowDeleteModal(false);
      setSelectedDepartment(null);
      setSuccess("Department deleted successfully.");

      await fetchDepartments();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to delete department."
      );
    } finally {
      setSaving(false);
    }
  };

  // Keep the success message visible only briefly
  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => setSuccess(""), 3500);
    return () => window.clearTimeout(timer);
  }, [success]);

  if (!isAdmin) {
    return (
      <div className="rounded-xl border border-[#E8DCEB] bg-white p-8 text-center">
        <Building2 className="mx-auto mb-3 h-8 w-8 text-[#76577D]" />
        <h2 className="font-semibold text-[#514354]">
          Access restricted
        </h2>
        <p className="mt-1 text-sm text-[#887D88]">
          Only administrators can manage departments.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A789F]">
            Organization management
          </p>

          <h1 className="mt-1 font-serif text-3xl italic text-[#514354]">
            Departments
          </h1>

          <p className="mt-1 text-sm text-[#887D88]">
            Organize and manage your organization's departments.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#514354] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#403443]"
        >
          <Plus size={16} />
          Add Department
        </button>
      </div>

      {/* Success message */}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-[#C9DCC9] bg-[#EDF4EC] px-4 py-3 text-sm text-[#57745A]">
          <span className="font-medium">{success}</span>
        </div>
      )}

      {/* Department overview cards */}
<section className="grid grid-cols-1 gap-3 sm:grid-cols-2">

  {/* Total Departments */}
  <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
    <div>
      <p className="text-xs font-medium text-[#76577D]">
        Total departments
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {departments.length}
      </p>

      <p className="mt-1 font-serif text-sm italic text-[#806D82]">
        Departments in your organization
      </p>
    </div>

    <Building2 size={19} strokeWidth={1.7} className="text-[#76577D]" />
  </div>

  {/* Documented Departments */}
  <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] p-4">
    <div>
      <p className="text-xs font-medium text-[#57745A]">
        Documented departments
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {documentedCount}
      </p>

      <p className="mt-1 font-serif text-sm italic text-[#6E856E]">
        Departments with descriptions
      </p>
    </div>

    <FileText size={19} strokeWidth={1.7} className="text-[#57745A]" />
  </div>

</section> 
      
      {/* Department directory */}
      <section className="overflow-hidden rounded-xl border border-[#E9E1E6] bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EEE8ED] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
             Department Directory
              </h2>

            <p className="mt-1 text-xs text-[#887D88]">
              View and manage department information.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A789F]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search departments..."
              className="w-full rounded-lg border border-[#E9E1E6] bg-[#FCFAFB] py-2.5 pl-9 pr-3 text-sm text-[#514354] outline-none transition focus:border-[#9A789F]"
            />
          </div>
        </div>

        {error && !showFormModal && !showDeleteModal && (
          <div className="mx-5 mt-4 flex items-start gap-2 rounded-lg border border-[#E8C5B9] bg-[#FAEFEC] px-4 py-3 text-sm text-[#A36F67]">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#887D88]">
            <RefreshCw size={17} className="animate-spin" />
            Loading departments...
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Layers3
              size={26}
              className="mx-auto mb-3 text-[#B49DB8]"
            />

            <h3 className="font-medium text-[#514354]">
              {search ? "No matching departments" : "No departments yet"}
            </h3>

            <p className="mt-1 text-sm text-[#887D88]">
              {search
                ? "Try searching with another department name."
                : "Create your first department to get started."}
            </p>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-[#FAF8F9]">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-[#887D88]">
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Description</th>
                    <th className="px-5 py-4">Department ID</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EAF0]">
                  {filteredDepartments.map((department) => (
                    <tr
                      key={department.id}
                      className="transition hover:bg-[#FCFAFB]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8DCEB] text-[#76577D]">
                            <Building2 size={16} />
                          </div>

                          <span className="text-sm font-semibold text-[#514354]">
                            {department.name}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-5 py-4">
                        <p className="truncate text-sm text-[#887D88]">
                          {department.description || "No description provided"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm text-[#887D88]">
                          #{department.id}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(department)}
                            title="Edit department"
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E8DCEB] px-3 py-2 text-xs font-medium text-[#76577D] transition hover:bg-[#F2EBF3]"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>

                          <button
                            onClick={() => {
                              setSelectedDepartment(department);
                              setError("");
                              setShowDeleteModal(true);
                            }}
                            title="Delete department"
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#F1DFDA] px-3 py-2 text-xs font-medium text-[#A36F67] transition hover:bg-[#FAEFEC]"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Directory footer */}
            <div className="border-t border-[#EEE8ED] px-5 py-3">
              <p className="text-xs text-[#887D88]">
                Showing {filteredDepartments.length} of {departments.length} departments
              </p>
            </div>
          </>
        )}
      </section>

      {/* Add / Edit department modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302633]/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EEE8ED] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  {selectedDepartment ? "Edit department" : "Add department"}
                </h2>

                <p className="mt-1 text-xs text-[#887D88]">
                  Enter the department information below.
                </p>
              </div>

              <button
                onClick={() => setShowFormModal(false)}
                className="rounded-md p-2 text-[#887D88] transition hover:bg-[#F5F0F4]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-[#E8C5B9] bg-[#FAEFEC] px-3 py-2.5 text-sm text-[#A36F67]">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                  Department name <span className="text-[#A36F67]">*</span>
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Human Resources"
                  className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm text-[#514354] outline-none transition focus:border-[#9A789F]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                  Description
                </label>

                <textarea
                  rows={4}
                  maxLength={500}
                  value={form.description || ""}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe the responsibilities of this department..."
                  className="w-full resize-none rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm text-[#514354] outline-none transition focus:border-[#9A789F]"
                />

                <p className="mt-1 text-right text-xs text-[#A394A4]">
                  {(form.description || "").length}/500 characters
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#EEE8ED] pt-4">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="rounded-lg border border-[#E9E1E6] px-4 py-2.5 text-sm font-medium text-[#76577D] hover:bg-[#FAF8F9]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#514354] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#403443] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : selectedDepartment
                      ? "Save changes"
                      : "Create department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && selectedDepartment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302633]/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1DFDA] text-[#A36F67]">
              <Trash2 size={18} />
            </div>

            <h2 className="font-serif text-2xl italic text-[#514354]">
              Delete department?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#887D88]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#514354]">
                {selectedDepartment.name}
              </span>
              ? This action cannot be undone.
            </p>

            <p className="mt-3 rounded-lg bg-[#FAF5F2] px-3 py-2 text-xs leading-relaxed text-[#A36F67]">
              Departments with assigned employees cannot be deleted.
            </p>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#E8C5B9] bg-[#FAEFEC] px-3 py-2.5 text-sm text-[#A36F67]">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setError("");
                }}
                className="rounded-lg border border-[#E9E1E6] px-4 py-2.5 text-sm font-medium text-[#76577D] hover:bg-[#FAF8F9]"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={saving}
                className="rounded-lg bg-[#A36F67] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#8D5D56] disabled:opacity-60"
              >
                {saving ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
