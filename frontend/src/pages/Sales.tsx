
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  ShoppingCart,
  IndianRupee,
  Clock,
  CheckCircle,
  Eye,
  X,
  Trash2,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getSales,
  createSale,
  updateSaleStatus,
  type Sale,
  type SaleItem,
  type SaleCreate,
} from "../services/sales";

import {
  getCustomers,
  type Customer,
} from "../services/customer";

import {
  getProducts,
  type Product,
} from "../services/products";

// Form-specific type for adding products to a sale.
interface SaleItemForm {
  product_id: number;
  quantity: number;
  unit_price: number;
}

// Every sale displayed on this page has an items array.
type SaleWithItems = Sale & {
  items: SaleItem[];
};

// Currency formatting.
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

// Date formatting.
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Status colors.
const getStatusStyle = (status: string) => {
  switch (status) {
    case "Draft":
      return "bg-[#F1E7D4] text-[#987746]";
    case "Confirmed":
      return "bg-[#E8DCEB] text-[#76577D]";
    case "Completed":
      return "bg-[#DFE9DE] text-[#57745A]";
    case "Cancelled":
      return "bg-[#F1DFDA] text-[#A36F67]";
    default:
      return "bg-[#F8F5F2] text-[#897E89]";
  }
};

export default function Sales() {
  const { user } = useAuth();

  // Normalize the role to avoid case or whitespace mismatches.
  const isAdminOrManager =
    ["admin", "manager"].includes(
      String(user?.role ?? "").trim().toLowerCase()
    );

  const [sales, setSales] = useState<SaleWithItems[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<SaleWithItems | null>(null);

  const [customerId, setCustomerId] = useState("");
  const [saleItems, setSaleItems] = useState<SaleItemForm[]>([
    { product_id: 0, quantity: 1, unit_price: 0 },
  ]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load each resource independently.
  // A failed sales request will not prevent customers/products from loading.
  const loadData = async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      getSales(),
      getCustomers(),
      getProducts(),
    ]);

    const errors: string[] = [];

    if (results[0].status === "fulfilled") {
      setSales(
        results[0].value.map((sale) => ({
          ...sale,
          items: sale.items ?? [],
        }))
      );
    } else {
      errors.push("Unable to load sales.");
    }

    if (results[1].status === "fulfilled") {
      setCustomers(results[1].value);
    } else {
      errors.push("Unable to load customers.");
    }

    if (results[2].status === "fulfilled") {
      setProducts(results[2].value);
    } else {
      errors.push("Unable to load products.");
    }

    if (errors.length > 0) {
      setError(errors.join(" "));
    }

    setLoading(false);
  };

  useEffect(() => {
    if (isAdminOrManager) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [isAdminOrManager]);

  // Find a customer name using the customer ID.
  const getCustomerName = (id: number) =>
    customers.find((customer) => customer.id === id)?.name || "Unknown";

  // Find a product name using the product ID.
  const getProductName = (id: number) =>
    products.find((product) => product.id === id)?.name || "Unknown";

  // Overview calculations.
  const totalSales = sales.length;

  const totalSalesValue = sales
    .filter((sale) => sale.status !== "Cancelled")
    .reduce((total, sale) => total + Number(sale.total_amount), 0);

  const pendingSales = sales.filter(
    (sale) => sale.status === "Draft"
  ).length;

  const completedSales = sales.filter(
    (sale) => sale.status === "Completed"
  ).length;

  // Search and status filtering.
  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const customerName = getCustomerName(sale.customer_id).toLowerCase();
      const searchText = search.toLowerCase();

      const matchesSearch =
        sale.sale_number.toLowerCase().includes(searchText) ||
        customerName.includes(searchText);

      const matchesStatus =
        statusFilter === "All" || sale.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [sales, customers, search, statusFilter]);

  // Calculate the current sale total.
  const formTotal = saleItems.reduce(
    (total, item) => total + item.quantity * item.unit_price,
    0
  );

  // Add another product row.
  const addSaleItem = () => {
    setSaleItems((previous) => [
      ...previous,
      { product_id: 0, quantity: 1, unit_price: 0 },
    ]);
  };

  // Remove a product row.
  const removeSaleItem = (index: number) => {
    if (saleItems.length === 1) return;

    setSaleItems((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Update a product row.
  const updateSaleItem = (
    index: number,
    field: keyof SaleItemForm,
    value: number
  ) => {
    setSaleItems((previous) =>
      previous.map((item, i) => {
        if (i !== index) return item;

        if (field === "product_id") {
          const product = products.find((p) => p.id === value);

          return {
            ...item,
            product_id: value,
            unit_price: product ? Number(product.selling_price) : 0,
          };
        }

        return { ...item, [field]: value };
      })
    );
  };

  // Open a fresh sale form.
  const openCreateModal = () => {
    setCustomerId("");
    setSaleItems([{ product_id: 0, quantity: 1, unit_price: 0 }]);
    setError("");
    setShowCreateModal(true);
  };

  // Create a new Draft sale.
  const handleCreateSale = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (
      saleItems.some(
        (item) =>
          !item.product_id ||
          item.quantity <= 0 ||
          item.unit_price <= 0
      )
    ) {
      setError("Please select valid products, quantities and prices.");
      return;
    }

    // Prevent selling more than the available stock.
    for (const item of saleItems) {
      const product = products.find(
        (p) => p.id === item.product_id
      );

      if (!product || item.quantity > product.stock_quantity) {
        setError(
          `Insufficient stock for ${product?.name ?? "the selected product"}.`
        );
        return;
      }
    }

    try {
      setSaving(true);
      setError("");

      const payload: SaleCreate = {
        customer_id: Number(customerId),
        items: saleItems.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
      };

      await createSale(payload);

      setShowCreateModal(false);
      setMessage("Sale created successfully as a Draft.");

      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to create sale."
      );
    } finally {
      setSaving(false);
    }
  };

  // Change a sale's status.
  const handleStatusChange = async (
    saleId: number,
    status: string
  ) => {
    const confirmationMessage =
      status === "Confirmed"
        ? "Confirm this sale? Product stock will be deducted and an invoice will be generated."
        : status === "Cancelled"
        ? "Cancel this sale? If it was confirmed, the deducted stock will be restored."
        : status === "Completed"
        ? "Mark this sale as completed?"
        : "Update this sale?";

    if (!window.confirm(confirmationMessage)) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await updateSaleStatus(saleId, status);

      setSelectedSale(null);

      setMessage(
        status === "Confirmed"
          ? "Sale confirmed. Stock has been deducted and an invoice has been generated."
          : `Sale status updated to ${status}.`
      );

      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to update sale status."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isAdminOrManager) {
    return (
      <div className="p-6 text-sm text-[#A36F67]">
        You do not have permission to access Sales Management.
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9A789F]">
            Business Management
          </p>

          <h1 className="mt-1 font-serif text-3xl italic text-[#514354]">
            Sales
          </h1>

          <p className="mt-1 text-sm text-[#897E89]">
            Manage customer orders, sales and order status.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 border border-[#D7C4DB] px-4 py-2.5 text-sm text-[#76577D] hover:bg-[#E8DCEB] disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-[#76577D] px-4 py-2.5 text-sm text-white hover:bg-[#614566]"
          >
            <Plus size={16} />
            Create Sale
          </button>
        </div>
      </div>

      {/* Success and error messages */}
      {message && (
        <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] px-4 py-3 text-sm text-[#57745A]">
          <span>{message}</span>
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && !showCreateModal && (
        <div className="flex items-center justify-between border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3 text-sm text-[#A36F67]">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Overview cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <div className="border border-[#D7C4DB] bg-[#E8DCEB] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#76577D]">Total Sales</p>
            <ShoppingCart size={19} strokeWidth={1.7} className="text-[#76577D]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
            {totalSales}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#897E89]">
            All recorded orders
          </p>
        </div>

        <div className="border border-[#C7D8C5] bg-[#DFE9DE] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#57745A]">Sales Value</p>
            <IndianRupee size={19} strokeWidth={1.7} className="text-[#57745A]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#514354]">
            {formatCurrency(totalSalesValue)}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#718472]">
            Excluding cancelled sales
          </p>
        </div>

        <div className="border border-[#E3D3B6] bg-[#F1E7D4] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#987746]">Draft Orders</p>
            <Clock size={19} strokeWidth={1.7} className="text-[#987746]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
            {pendingSales}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#987746]">
            Awaiting confirmation
          </p>
        </div>

        <div className="border border-[#E4C9C1] bg-[#F1DFDA] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#A36F67]">Completed Sales</p>
            <CheckCircle size={19} strokeWidth={1.7} className="text-[#A36F67]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
            {completedSales}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#A36F67]">
            Successfully completed
          </p>
        </div>
      </section>

      {/* Sales directory */}
      <section className="border border-[#E4DCE3] bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DCE3] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
              Sales Directory
            </h2>
            <p className="mt-1 text-xs text-[#897E89]">
              View and manage all customer orders.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex items-center gap-2 border border-[#E4DCE3] px-3 py-2">
              <Search size={15} className="text-[#9A789F]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sales..."
                className="w-full bg-transparent text-sm outline-none sm:w-44"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-[#E4DCE3] bg-white px-3 py-2 text-sm text-[#514354] outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F8F5F2]">
              <tr className="text-xs font-medium text-[#897E89]">
                <th className="px-5 py-4">Sale Number</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Items</th>
                <th className="px-5 py-4">Total Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0E9EF]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#897E89]">
                    Loading sales...
                  </td>
                </tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#897E89]">
                    No sales found.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="text-sm hover:bg-[#FCFAFB]">
                    <td className="px-5 py-4 font-medium text-[#514354]">
                      {sale.sale_number}
                    </td>
                     <td className="px-5 py-4 text-[#514354]">
                      <div className="max-w-[220px] whitespace-normal break-words">
                      {getCustomerName(sale.customer_id)}
                      </div>
                     </td>
                    <td className="px-5 py-4 text-[#897E89]">
                      {formatDate(sale.created_at)}
                    </td>
                    <td className="px-5 py-4 text-[#897E89]">
                      {sale.items.length}
                    </td>
                    <td className="px-5 py-4 font-medium tabular-nums text-[#514354]">
                      {formatCurrency(Number(sale.total_amount))}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-block px-3 py-1 text-xs font-medium ${getStatusStyle(sale.status)}`}>
                        {sale.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedSale(sale)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#76577D] hover:text-[#514354]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#E4DCE3] px-5 py-3 text-xs text-[#897E89]">
          Showing {filteredSales.length} of {sales.length} sales
        </div>
      </section>

      {/* Create sale modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#302633]/40 p-4">
          <div className="my-6 w-full max-w-3xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#E4DCE3] p-5">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  Create New Sale
                </h2>
                <p className="mt-1 text-xs text-[#897E89]">
                  A new sale will be saved as a Draft.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setError("");
                }}
                className="text-[#897E89] hover:text-[#514354]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSale} className="space-y-5 p-5">

              {error && (
                <div className="border border-[#E4C9C1] bg-[#F1DFDA] px-3 py-2 text-sm text-[#A36F67]">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-medium text-[#514354]">
                  Select Customer *
                </label>

                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                  disabled={customers.length === 0}
                  className="w-full border border-[#D7C4DB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#9A789F] disabled:bg-[#F8F5F2]"
                >
                  <option value="">
                    {customers.length === 0
                      ? "No customers available"
                      : "Choose a customer"}
                  </option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg italic text-[#514354]">
                    Sale Items
                  </h3>

                  <button
                    type="button"
                    onClick={addSaleItem}
                    className="flex items-center gap-1 text-xs font-medium text-[#76577D] hover:text-[#514354]"
                  >
                    <Plus size={15} />
                    Add Product
                  </button>
                </div>

                {saleItems.map((item, index) => {
                  const selectedProduct = products.find(
                    (product) => product.id === item.product_id
                  );

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-1 gap-3 border border-[#E4DCE3] bg-[#FCFAFB] p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"
                    >
                      <div>
                        <label className="mb-1.5 block text-xs text-[#897E89]">
                          Product *
                        </label>

                        <select
                          value={item.product_id || ""}
                          onChange={(e) =>
                            updateSaleItem(
                              index,
                              "product_id",
                              Number(e.target.value)
                            )
                          }
                          required
                          disabled={products.length === 0}
                          className="w-full border border-[#E4DCE3] bg-white px-3 py-2 text-sm outline-none disabled:bg-[#F8F5F2]"
                        >
                          <option value="">
                            {products.length === 0
                              ? "No products available"
                              : "Select product"}
                          </option>

                          {products.map((product) => (
                            <option
                              key={product.id}
                              value={product.id}
                              disabled={product.stock_quantity <= 0}
                            >
                              {product.name} (Stock: {product.stock_quantity})
                            </option>
                          ))}
                        </select>

                        {selectedProduct && (
                          <p className="mt-1 text-xs text-[#897E89]">
                            Available stock: {selectedProduct.stock_quantity}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-[#897E89]">
                          Quantity *
                        </label>
                        <input
                          type="number"
                          min="1"
                          max={selectedProduct?.stock_quantity}
                          value={item.quantity}
                          onChange={(e) =>
                            updateSaleItem(
                              index,
                              "quantity",
                              Number(e.target.value)
                            )
                          }
                          required
                          className="w-full border border-[#E4DCE3] bg-white px-3 py-2 text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-[#897E89]">
                          Unit Price *
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.unit_price}
                          onChange={(e) =>
                            updateSaleItem(
                              index,
                              "unit_price",
                              Number(e.target.value)
                            )
                          }
                          required
                          className="w-full border border-[#E4DCE3] bg-white px-3 py-2 text-sm outline-none"
                        />
                      </div>

                      <div className="flex items-end justify-between gap-3 lg:flex-col lg:items-center lg:justify-center">
                        <p className="text-sm font-medium tabular-nums text-[#514354]">
                          {formatCurrency(item.quantity * item.unit_price)}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeSaleItem(index)}
                          disabled={saleItems.length === 1}
                          className="text-[#A36F67] disabled:opacity-30"
                          title="Remove product"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
                <span className="text-sm font-medium text-[#76577D]">
                  Sale Total
                </span>
                <span className="text-xl font-semibold tabular-nums text-[#514354]">
                  {formatCurrency(formTotal)}
                </span>
              </div>

              <p className="text-xs text-[#897E89]">
                Stock will only be deducted after this Draft sale is confirmed.
              </p>

              <div className="flex justify-end gap-3 border-t border-[#E4DCE3] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setError("");
                  }}
                  className="border border-[#D7C4DB] px-5 py-2.5 text-sm text-[#76577D] hover:bg-[#F8F5F2]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    customers.length === 0 ||
                    products.length === 0
                  }
                  className="bg-[#76577D] px-5 py-2.5 text-sm text-white hover:bg-[#614566] disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Draft Sale"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sale details modal */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#302633]/40 p-4">
          <div className="my-6 w-full max-w-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#E4DCE3] p-5">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  Sale Details
                </h2>
                <p className="mt-1 text-xs text-[#897E89]">
                  {selectedSale.sale_number}
                </p>
              </div>

              <button
                onClick={() => setSelectedSale(null)}
                className="text-[#897E89] hover:text-[#514354]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#897E89]">Customer</p>
                  <p className="mt-1 max-w-full break-words whitespace-normal text-sm font-medium text-[#514354]">
                   {getCustomerName(selectedSale.customer_id)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#897E89]">Created Date</p>
                  <p className="mt-1 text-sm font-medium text-[#514354]">
                    {formatDate(selectedSale.created_at)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#897E89]">Sale Status</p>
                  <span className={`mt-1 inline-block px-3 py-1 text-xs font-medium ${getStatusStyle(selectedSale.status)}`}>
                    {selectedSale.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-[#897E89]">Total Amount</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-[#514354]">
                    {formatCurrency(Number(selectedSale.total_amount))}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-serif text-lg italic text-[#514354]">
                  Products
                </h3>

                <div className="overflow-x-auto border border-[#E4DCE3]">
                  <table className="w-full min-w-[450px] text-left text-sm">
                    <thead className="bg-[#F8F5F2] text-xs text-[#897E89]">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Quantity</th>
                        <th className="px-4 py-3">Unit Price</th>
                        <th className="px-4 py-3">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0E9EF]">
                      {selectedSale.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 text-[#514354]">
                            {getProductName(item.product_id)}
                          </td>
                          <td className="px-4 py-3 text-[#897E89]">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-[#897E89]">
                            {formatCurrency(Number(item.unit_price))}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#514354]">
                            {formatCurrency(Number(item.subtotal))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E4DCE3] pt-4">
                <span className="text-sm font-medium text-[#514354]">
                  Total
                </span>
                <span className="text-xl font-semibold tabular-nums text-[#514354]">
                  {formatCurrency(Number(selectedSale.total_amount))}
                </span>
              </div>

              {/* Actions allowed by the backend workflow. */}
              <div className="flex flex-wrap justify-end gap-2 border-t border-[#E4DCE3] pt-4">

                {selectedSale.status === "Draft" && (
                  <>
                    <button
                      onClick={() => handleStatusChange(selectedSale.id, "Cancelled")}
                      disabled={saving}
                      className="border border-[#E4C9C1] px-4 py-2 text-sm text-[#A36F67] hover:bg-[#F1DFDA]"
                    >
                      Cancel Sale
                    </button>

                    <button
                      onClick={() => handleStatusChange(selectedSale.id, "Confirmed")}
                      disabled={saving}
                      className="bg-[#76577D] px-4 py-2 text-sm text-white hover:bg-[#614566] disabled:opacity-50"
                    >
                      Confirm Sale
                    </button>
                  </>
                )}

                {selectedSale.status === "Confirmed" && (
                  <>
                    <button
                      onClick={() => handleStatusChange(selectedSale.id, "Cancelled")}
                      disabled={saving}
                      className="border border-[#E4C9C1] px-4 py-2 text-sm text-[#A36F67] hover:bg-[#F1DFDA]"
                    >
                      Cancel & Restore Stock
                    </button>

                    <button
                      onClick={() => handleStatusChange(selectedSale.id, "Completed")}
                      disabled={saving}
                      className="bg-[#57745A] px-4 py-2 text-sm text-white hover:bg-[#456148] disabled:opacity-50"
                    >
                      Mark Completed
                    </button>
                  </>
                )}

                <button
                  onClick={() => setSelectedSale(null)}
                  className="border border-[#D7C4DB] px-4 py-2 text-sm text-[#76577D] hover:bg-[#F8F5F2]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
