
import { useAuth } from "../context/AuthContext";

import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  type Supplier,
  type SupplierPayload,
} from "../services/supplier";

import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

export default function Suppliers() {
  const { user } = useAuth();

  // Supplier data and page states
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] =
    useState<Supplier | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Supplier form data
  const [formData, setFormData] = useState<SupplierPayload>({
    name: "",
    company_name: "",
    email: "",
    phone: "",
    address: "",
  });

  const isAdmin = user?.role === "Admin";
  const canManage = user?.role === "Admin" || user?.role === "Manager";

  // Load suppliers from the backend
  const loadSuppliers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSuppliers();
      setSuppliers(data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Failed to load suppliers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  // Filter suppliers using the search input
  const filteredSuppliers = suppliers.filter((supplier) => {
    const searchText = search.toLowerCase();

    return (
      supplier.name.toLowerCase().includes(searchText) ||
      supplier.company_name?.toLowerCase().includes(searchText) ||
      supplier.email?.toLowerCase().includes(searchText) ||
      supplier.phone.toLowerCase().includes(searchText)
    );
  });

  // Overview calculations
  const emailCount = suppliers.filter(
    (supplier) => supplier.email
  ).length;

  const companyCount = suppliers.filter(
    (supplier) => supplier.company_name
  ).length;

  // Open the form for adding a supplier
  const openAddModal = () => {
    setEditingSupplier(null);

    setFormData({
      name: "",
      company_name: "",
      email: "",
      phone: "",
      address: "",
    });

    setError("");
    setShowModal(true);
  };

  // Open the form with existing supplier information
  const openEditModal = (supplier: Supplier) => {
    setEditingSupplier(supplier);

    setFormData({
      name: supplier.name,
      company_name: supplier.company_name || "",
      email: supplier.email || "",
      phone: supplier.phone,
      address: supplier.address || "",
    });

    setError("");
    setShowModal(true);
  };

  // Update form values
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add or update a supplier
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim()) {
      setError("Supplier name and phone number are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload: SupplierPayload = {
        name: formData.name.trim(),
        company_name: formData.company_name?.trim() || null,
        email: formData.email?.trim() || null,
        phone: formData.phone.trim(),
        address: formData.address?.trim() || null,
      };

      if (editingSupplier) {
        await updateSupplier(editingSupplier.id, payload);
        setSuccess("Supplier updated successfully.");
      } else {
        await createSupplier(payload);
        setSuccess("Supplier added successfully.");
      }

      setShowModal(false);
      setEditingSupplier(null);

      await loadSuppliers();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to save supplier."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a supplier (Admin only)
  const handleDelete = async () => {
    if (!deleteId || !isAdmin) return;

    try {
      setError("");
      setSuccess("");

      await deleteSupplier(deleteId);

      setDeleteId(null);
      setSuccess("Supplier deleted successfully.");

      await loadSuppliers();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to delete supplier."
      );
    }
  };

  // Employees and other unauthorized roles cannot access this page
  if (!canManage) {
    return (
      <div className="p-6 text-sm text-[#A36F67]">
        You do not have permission to access supplier management.
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#987746]">
            Inventory Management
          </p>

          <h1 className="mt-1 font-serif text-3xl italic text-[#514354]">
            Suppliers
          </h1>

          <p className="mt-2 text-sm text-[#827687]">
            Manage your supplier information and business contacts.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-[#514354] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#67566A]"
        >
          <Plus size={17} />
          Add Supplier
        </button>
      </div>

      {/* Success and error messages */}
      {success && (
        <div className="border border-[#C7D8C5] bg-[#EDF3EC] px-4 py-3 text-sm text-[#57745A]">
          {success}
        </div>
      )}

      {error && !showModal && (
        <div className="border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3 text-sm text-[#A36F67]">
          {error}
        </div>
      )}

      {/* Supplier overview cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

        {/* Total Suppliers */}
        <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
          <div>
            <p className="text-xs font-medium text-[#76577D]">
              Total suppliers
            </p>

            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {suppliers.length}
            </p>

            <p className="mt-1 font-serif text-sm italic text-[#806D82]">
              Registered suppliers
            </p>
          </div>

          <Users size={19} strokeWidth={1.7} className="text-[#76577D]" />
        </div>

        {/* Suppliers with Email */}
        <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] p-4">
          <div>
            <p className="text-xs font-medium text-[#57745A]">
              With email
            </p>

            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {emailCount}
            </p>

            <p className="mt-1 font-serif text-sm italic text-[#6E856E]">
              Email addresses available
            </p>
          </div>

          <Mail size={19} strokeWidth={1.7} className="text-[#57745A]" />
        </div>

        {/* Company Suppliers */}
        <div className="flex items-center justify-between border border-[#E3D3B6] bg-[#F1E7D4] p-4 sm:col-span-2 lg:col-span-1">
          <div>
            <p className="text-xs font-medium text-[#987746]">
              Company details
            </p>

            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {companyCount}
            </p>

            <p className="mt-1 font-serif text-sm italic text-[#8D795A]">
              Suppliers with company names
            </p>
          </div>

          <Building2 size={19} strokeWidth={1.7} className="text-[#987746]" />
        </div>

      </section>

      {/* Supplier directory */}
      <section className="border border-[#E8E0E8] bg-white">

        <div className="flex flex-col justify-between gap-4 border-b border-[#E8E0E8] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
              Supplier directory
            </h2>

            <p className="mt-1 text-xs text-[#887D88]">
              View and manage your registered suppliers.
            </p>
          </div>

          {/* Search suppliers */}
          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#887D88]"
            />

            <input
              type="text"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-[#E3D9E4] bg-[#FCFAFC] py-2 pl-9 pr-3 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
            />
          </div>
        </div>

        {/* Supplier table */}
        {loading ? (
          <div className="p-10 text-center text-sm text-[#887D88]">
            Loading suppliers...
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="p-10 text-center">
            <Building2 size={27} className="mx-auto text-[#B6A6B8]" />

            <p className="mt-3 text-sm font-medium text-[#514354]">
              No suppliers found
            </p>

            <p className="mt-1 text-xs text-[#887D88]">
              {search
                ? "Try a different search term."
                : "Add your first supplier to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-[#F8F5F8]">
                <tr className="border-b border-[#E8E0E8]">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#827687]">
                    Supplier
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#827687]">
                    Company
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#827687]">
                    Contact
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#827687]">
                    Address
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#827687]">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr
                    key={supplier.id}
                    className="border-b border-[#F0EAF0] transition hover:bg-[#FCFAFC]"
                  >
                    {/* Supplier name */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#514354]">
                        {supplier.name}
                      </p>

                      <p className="mt-1 text-xs text-[#887D88]">
                        Supplier #{supplier.id}
                      </p>
                    </td>

                    {/* Company */}
                    <td className="px-5 py-4">
                      <p className="text-sm text-[#514354]">
                        {supplier.company_name || "—"}
                      </p>
                    </td>

                    {/* Contact information */}
                    <td className="px-5 py-4">
                      <div className="space-y-1.5">
                        {supplier.email && (
                          <p className="flex items-center gap-2 text-xs text-[#827687]">
                            <Mail size={13} />
                            {supplier.email}
                          </p>
                        )}

                        <p className="flex items-center gap-2 text-xs text-[#827687]">
                          <Phone size={13} />
                          {supplier.phone}
                        </p>
                      </div>
                    </td>

                    {/* Address */}
                    <td className="px-5 py-4">
                      <p className="flex max-w-[200px] items-start gap-2 text-xs text-[#827687]">
                        {supplier.address ? (
                          <>
                            <MapPin size={13} className="mt-0.5 shrink-0" />
                            {supplier.address}
                          </>
                        ) : (
                          "—"
                        )}
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => openEditModal(supplier)}
                          title="Edit supplier"
                          className="text-[#76577D] transition hover:text-[#514354]"
                        >
                          <Pencil size={16} />
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => setDeleteId(supplier.id)}
                            title="Delete supplier"
                            className="text-[#A36F67] transition hover:text-red-700"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {/* Directory footer */}
        {!loading && suppliers.length > 0 && (
          <div className="border-t border-[#E8E0E8] px-5 py-3">
            <p className="text-xs text-[#887D88]">
              Showing {filteredSuppliers.length} of {suppliers.length} suppliers
            </p>
          </div>
        )}

      </section>

      {/* Add / Edit Supplier Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg border border-[#E8DCEB] bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#E8E0E8] p-5">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  {editingSupplier ? "Edit Supplier" : "Add Supplier"}
                </h2>

                <p className="mt-1 text-xs text-[#887D88]">
                  Enter the supplier's business and contact details.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowModal(false);
                  setError("");
                }}
                className="text-[#887D88] hover:text-[#514354]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">

              {error && (
                <div className="border border-[#E4C9C1] bg-[#F1DFDA] px-3 py-2 text-xs text-[#A36F67]">
                  {error}
                </div>
              )}

              {/* Supplier name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#514354]">
                  Supplier Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter supplier name"
                  required
                  className="w-full border border-[#E3D9E4] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              {/* Company name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#514354]">
                  Company Name
                </label>

                <input
                  type="text"
                  name="company_name"
                  value={formData.company_name || ""}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  className="w-full border border-[#E3D9E4] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              {/* Email and phone */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#514354]">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email || ""}
                    onChange={handleChange}
                    placeholder="Email address"
                    className="w-full border border-[#E3D9E4] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#514354]">
                    Phone Number *
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone number"
                    required
                    className="w-full border border-[#E3D9E4] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#514354]">
                  Address
                </label>

                <textarea
                  name="address"
                  value={formData.address || ""}
                  onChange={handleChange}
                  placeholder="Enter supplier address"
                  rows={3}
                  className="w-full resize-none border border-[#E3D9E4] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              {/* Form buttons */}
              <div className="flex justify-end gap-3 border-t border-[#E8E0E8] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                  className="border border-[#D9CEDA] px-4 py-2 text-sm text-[#514354] hover:bg-[#F8F5F8]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#514354] px-5 py-2 text-sm font-medium text-white hover:bg-[#67566A] disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingSupplier
                      ? "Save Changes"
                      : "Add Supplier"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId !== null && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm border border-[#E8DCEB] bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl italic text-[#514354]">
                Delete Supplier
              </h2>

              <button
                onClick={() => setDeleteId(null)}
                className="text-[#887D88] hover:text-[#514354]"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-[#827687]">
              Are you sure you want to delete this supplier? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="border border-[#D9CEDA] px-4 py-2 text-sm text-[#514354] hover:bg-[#F8F5F8]"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="bg-[#A36F67] px-4 py-2 text-sm font-medium text-white hover:bg-[#895A53]"
              >
                Delete
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
