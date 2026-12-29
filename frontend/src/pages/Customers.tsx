import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  type Customer,
  type CustomerPayload,
} from "../services/customer"; 

import { useEffect, useState } from "react";
import {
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

import { useAuth } from "../context/AuthContext";

export default function Customers() {
  const { user } = useAuth();

  const isAdmin = user?.role === "Admin";
  const canManage = user?.role === "Admin" || user?.role === "Manager";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<CustomerPayload>({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  // Fetch customers from the backend
  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCustomers();
      setCustomers(data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Search customers by name, email, phone or address
  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase();

    return (
      customer.name.toLowerCase().includes(searchText) ||
      (customer.email || "").toLowerCase().includes(searchText) ||
      customer.phone.toLowerCase().includes(searchText) ||
      (customer.address || "").toLowerCase().includes(searchText)
    );
  });

  // Open the form for adding a customer
  const openAddModal = () => {
    setEditingCustomer(null);

    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
    });

    setError("");
    setShowModal(true);
  };

  // Open the form with existing customer details
  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);

    setFormData({
      name: customer.name,
      email: customer.email || "",
      phone: customer.phone,
      address: customer.address || "",
    });

    setError("");
    setShowModal(true);
  };

  // Create or update a customer
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim()) {
      setError("Customer name and phone number are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: formData.name.trim(),
        email: formData.email?.trim() || null,
        phone: formData.phone.trim(),
        address: formData.address?.trim() || null,
      };

      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, payload);
        setSuccess("Customer updated successfully.");
      } else {
        await createCustomer(payload);
        setSuccess("Customer added successfully.");
      }

      setShowModal(false);
      await loadCustomers();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to save customer."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a customer
  const handleDelete = async (customerId: number) => {
    try {
      setError("");
      setSuccess("");

      await deleteCustomer(customerId);

      setDeleteId(null);
      setSuccess("Customer deleted successfully.");

      await loadCustomers();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to delete customer."
      );
    }
  };

  // Prevent unauthorized roles from viewing this page
  if (!canManage) {
    return (
      <div className="rounded-xl border border-[#E8C5B9] bg-white p-8 text-center">
        <h2 className="font-serif text-xl italic text-[#514354]">
          Access Restricted
        </h2>
        <p className="mt-2 text-sm text-[#827687]">
          You do not have permission to view customer management.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A789F]">
            Relationship management
          </p>

          <h1 className="mt-1 font-serif text-3xl italic text-[#514354]">
            Customers
          </h1>

          <p className="mt-1 text-sm text-[#827687]">
            Manage your customer information and contact details.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#514354] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#403443]"
        >
          <Plus size={16} />
          Add Customer
        </button>
      </div>

    {/* Customer overview cards */}
<section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

  {/* Total Customers */}
  <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
    <div>
      <p className="text-xs font-medium text-[#76577D]">
        Total Customers
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {customers.length}
      </p>

      <p className="mt-1 font-serif text-sm italic text-[#806D82]">
        Registered customers
      </p>
    </div>

    <Users size={19} strokeWidth={1.7} className="text-[#76577D]" />
  </div>

  {/* Customers with Email */}
  <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] p-4">
    <div>
      <p className="text-xs font-medium text-[#57745A]">
        With Email
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {customers.filter((customer) => customer.email).length}
      </p>

      <p className="mt-1 font-serif text-sm italic text-[#6E856E]">
        Email addresses available
      </p>
    </div>

    <Mail size={19} strokeWidth={1.7} className="text-[#57745A]" />
  </div>

  {/* Customer Contact Details */}
  <div className="flex items-center justify-between border border-[#E4C9C1] bg-[#F1DFDA] p-4 sm:col-span-2 lg:col-span-1">
    <div>
      <p className="text-xs font-medium text-[#A36F67]">
        Contact Details
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {customers.filter((customer) => customer.phone).length}
      </p>

      <p className="mt-1 font-serif text-sm italic text-[#98736D]">
        Customers with phone numbers
      </p>
    </div>

    <Phone size={19} strokeWidth={1.7} className="text-[#A36F67]" />
  </div>

</section>   

    
      {/* Success message */}
      {success && (
        <div className="rounded-lg border border-[#C9DDC8] bg-[#EDF5EC] px-4 py-3 text-sm text-[#57745A]">
          {success}
        </div>
      )}

      {/* Error message */}
      {error && !showModal && (
        <div className="rounded-lg border border-[#E8C5B9] bg-[#F8ECE8] px-4 py-3 text-sm text-[#A36F67]">
          {error}
        </div>
      )}

      {/* Customer directory */}
      <div className="overflow-hidden rounded-xl border border-[#E9E1E8] bg-white">

        <div className="flex flex-col gap-4 border-b border-[#EEE7EE] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
              Customer directory
            </h2>
            <p className="mt-1 text-xs text-[#827687]">
              Browse and manage customer records.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8D9B]"
            />

            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#E9E1E8] bg-[#FBF9FA] py-2.5 pl-9 pr-3 text-sm text-[#514354] outline-none transition focus:border-[#9A789F]"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-[#827687]">
            Loading customers...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Users size={25} className="mx-auto text-[#B6A8B8]" />

            <p className="mt-3 text-sm font-medium text-[#514354]">
              {search ? "No matching customers found" : "No customers yet"}
            </p>

            <p className="mt-1 text-xs text-[#827687]">
              {search
                ? "Try searching with a different keyword."
                : "Add a customer to start building your directory."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#FAF7F9]">
                <tr className="text-xs font-semibold uppercase tracking-wider text-[#827687]">
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Address</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EAF0]">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-[#FCFAFC]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8DCEB] text-sm font-semibold text-[#76577D]">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-medium text-[#514354]">
                            {customer.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#9A8D9B]">
                            Customer #{customer.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-[#827687]">
                      {customer.email || "Not provided"}
                    </td>

                    <td className="px-6 py-4 text-sm text-[#827687]">
                      {customer.phone}
                    </td>

                    <td className="px-6 py-4 text-sm text-[#827687]">
                      <div className="flex max-w-[220px] items-center gap-1.5">
                        {customer.address && (
                          <MapPin size={13} className="shrink-0 text-[#9A789F]" />
                        )}
                        <span className="truncate">
                          {customer.address || "Not provided"}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(customer)}
                          title="Edit customer"
                          className="rounded-lg p-2 text-[#76577D] transition hover:bg-[#F0E8F1]"
                        >
                          <Pencil size={15} />
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => setDeleteId(customer.id)}
                            title="Delete customer"
                            className="rounded-lg p-2 text-[#A36F67] transition hover:bg-[#F8ECE8]"
                          >
                            <Trash2 size={15} />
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

        {!loading && filteredCustomers.length > 0 && (
          <div className="border-t border-[#EEE7EE] px-6 py-3">
            <p className="text-xs text-[#827687]">
              Showing {filteredCustomers.length} of {customers.length} customers
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit customer modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302735]/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EEE7EE] px-6 py-4">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  {editingCustomer ? "Edit Customer" : "Add Customer"}
                </h2>
                <p className="mt-1 text-xs text-[#827687]">
                  Enter the customer information below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-[#827687] hover:bg-[#F5F0F5]"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">

              {error && (
                <div className="rounded-lg border border-[#E8C5B9] bg-[#F8ECE8] px-3 py-2 text-sm text-[#A36F67]">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter customer name"
                  className="w-full rounded-lg border border-[#E9E1E8] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="Enter email address"
                  className="w-full rounded-lg border border-[#E9E1E8] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="Enter phone number"
                  className="w-full rounded-lg border border-[#E9E1E8] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Address
                </label>
                <textarea
                  rows={3}
                  value={formData.address || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="Enter customer address"
                  className="w-full resize-none rounded-lg border border-[#E9E1E8] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-[#EEE7EE] pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-[#E9E1E8] px-4 py-2 text-sm font-medium text-[#827687] hover:bg-[#FAF7F9]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#514354] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#403443] disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingCustomer
                      ? "Save Changes"
                      : "Add Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302735]/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl italic text-[#514354]">
                Delete Customer
              </h2>

              <button
                onClick={() => setDeleteId(null)}
                className="rounded-lg p-2 text-[#827687] hover:bg-[#F5F0F5]"
              >
                <X size={17} />
              </button>
            </div>

            <p className="text-sm leading-6 text-[#827687]">
              Are you sure you want to delete this customer? This action cannot
              be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="rounded-lg border border-[#E9E1E8] px-4 py-2 text-sm text-[#827687] hover:bg-[#FAF7F9]"
              >
                Cancel
              </button>

              <button
                onClick={() => handleDelete(deleteId)}
                className="rounded-lg bg-[#A36F67] px-4 py-2 text-sm font-medium text-white hover:bg-[#895B54]"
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
