
import { useEffect, useMemo, useState } from "react";
import {
  ShoppingCart,
  Clock,
  CheckCircle2,
  Search,
  Plus,
  X,
  ClipboardList,
  ArrowDownToLine,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getPurchases,
  createPurchase,
  updatePurchaseStatus,
  receivePurchaseItem,
} from "../services/purchases";

import type {
  Purchase,
  PurchaseCreate,
} from "../services/purchases";

import { getProducts } from "../services/products";
import type { Product } from "../services/products";
import { getSuppliers, Supplier } from "../services/supplier";

// Form row used when adding products to a purchase.
interface PurchaseItemForm {
  product_id: number;
  quantity: number;
  unit_price: number;
}

const currency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const statusStyles: Record<string, string> = {
  Draft: "bg-[#F1E7D4] text-[#987746]",
  Pending: "bg-[#E8DCEB] text-[#76577D]",
  Approved: "bg-[#DFE9DE] text-[#57745A]",
  "Partially Received": "bg-[#F1DFDA] text-[#A36F67]",
  Received: "bg-[#DCE9E2] text-[#52765F]",
  Cancelled: "bg-[#EEE9E6] text-[#80736D]",
};

export default function Purchases() {
  const { user } = useAuth();

  const isAdminOrManager =
    user?.role === "Admin" || user?.role === "Manager";

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);

  const [selectedPurchase, setSelectedPurchase] =
    useState<Purchase | null>(null);

  const [receiveItem, setReceiveItem] = useState<{
    purchaseId: number;
    itemId: number;
    productName: string;
    remaining: number;
  } | null>(null);

  const [receivedQuantity, setReceivedQuantity] = useState(1);

  const [supplierId, setSupplierId] = useState("");
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItemForm[]>([
    { product_id: 0, quantity: 1, unit_price: 0 },
  ]);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load purchases, suppliers and products from the backend.
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [purchaseData, supplierData, productData] =
        await Promise.all([
          getPurchases(),
          getSuppliers(),
          getProducts(),
        ]);

      setPurchases(purchaseData);
      setSuppliers(supplierData);
      setProducts(productData);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Failed to load purchase information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate overview values from the purchase records.
  const totalAmount = purchases.reduce(
    (sum, purchase) => sum + Number(purchase.total_amount),
    0
  );

  const pendingCount = purchases.filter(
    (purchase) =>
      purchase.status === "Pending" ||
      purchase.status === "Draft"
  ).length;

  const receivedCount = purchases.filter(
    (purchase) => purchase.status === "Received"
  ).length;

  // Filter purchase orders using search and status.
  const filteredPurchases = useMemo(() => {
    const search = searchText.toLowerCase();

    return purchases.filter((purchase) => {
      const supplier = suppliers.find(
        (item) => item.id === purchase.supplier_id
      );

      const matchesSearch =
        purchase.purchase_number.toLowerCase().includes(search) ||
        supplier?.name.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        purchase.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [purchases, suppliers, searchText, statusFilter]);

  const getSupplierName = (id: number) =>
    suppliers.find((supplier) => supplier.id === id)?.name ||
    `Supplier #${id}`;

  const getProductName = (id: number) =>
    products.find((product) => product.id === id)?.name ||
    `Product #${id}`;

  // Add another product row to the purchase form.
  const addPurchaseItem = () => {
    setPurchaseItems([
      ...purchaseItems,
      { product_id: 0, quantity: 1, unit_price: 0 },
    ]);
  };

  const removePurchaseItem = (index: number) => {
    setPurchaseItems(
      purchaseItems.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // Update one product row.
  const updatePurchaseItem = (
    index: number,
    field: keyof PurchaseItemForm,
    value: number
  ) => {
    setPurchaseItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const formTotal = purchaseItems.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );

  // Create a new purchase order.
  const handleCreatePurchase = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!supplierId) {
      setError("Please select a supplier.");
      return;
    }

    if (
      purchaseItems.some(
        (item) =>
          !item.product_id ||
          item.quantity <= 0 ||
          item.unit_price <= 0
      )
    ) {
      setError("Please enter valid product, quantity and unit price.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data: PurchaseCreate = {
        supplier_id: Number(supplierId),
        items: purchaseItems.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
      };

      await createPurchase(data);

      setShowCreateModal(false);
      setSupplierId("");
      setPurchaseItems([
        { product_id: 0, quantity: 1, unit_price: 0 },
      ]);

      setMessage("Purchase order created successfully.");
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Failed to create purchase."
      );
    } finally {
      setSaving(false);
    }
  };

  // Change purchase status according to the backend rules.
  const handleStatusChange = async (
    purchaseId: number,
    status: string
  ) => {
    try {
      setError("");
      setMessage("");

      await updatePurchaseStatus(purchaseId, status);

      setMessage(`Purchase status changed to ${status}.`);
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Could not update purchase status."
      );
    }
  };

  // Open the receive-stock form for a particular purchase item.
  const openReceiveModal = (
    purchase: Purchase,
    item: Purchase["items"][number]
  ) => {
    const remaining = item.quantity - item.received_quantity;

    if (remaining <= 0) return;

    setReceiveItem({
      purchaseId: purchase.id,
      itemId: item.id,
      productName: getProductName(item.product_id),
      remaining,
    });

    setReceivedQuantity(1);
    setShowReceiveModal(true);
  };

  // Receive stock and update the purchase record.
  const handleReceiveStock = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!receiveItem || receivedQuantity <= 0) return;

    if (receivedQuantity > receiveItem.remaining) {
      setError(
        `Only ${receiveItem.remaining} units are remaining.`
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      await receivePurchaseItem(
        receiveItem.purchaseId,
        receiveItem.itemId,
        receivedQuantity
      );

      setShowReceiveModal(false);
      setReceiveItem(null);

      setMessage("Products received and stock updated successfully.");
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Failed to receive products."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isAdminOrManager) {
    return (
      <div className="p-8 text-center">
        <h2 className="font-serif text-2xl italic text-[#514354]">
          Access Restricted
        </h2>
        <p className="mt-2 text-sm text-[#887D87]">
          You do not have permission to access purchase management.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">

      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A789F]">
            Inventory Management
          </p>

          <h1 className="mt-2 font-serif text-3xl italic text-[#514354]">
            Purchases
          </h1>

          <p className="mt-1 text-sm text-[#887D87]">
            Manage supplier orders and incoming stock.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setMessage("");
            setShowCreateModal(true);
          }}
          className="flex items-center justify-center gap-2 bg-[#514354] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#6A586D]"
        >
          <Plus size={17} />
          Create Purchase
        </button>
      </section>

      {/* Feedback messages */}
      {message && (
        <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] px-4 py-3 text-sm text-[#57745A]">
          {message}
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3 text-sm text-[#A36F67]">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Purchase overview */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <div className="border border-[#D7C4DB] bg-[#E8DCEB] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#76577D]">
              Total Purchases
            </p>
            <ShoppingCart size={19} strokeWidth={1.7} className="text-[#76577D]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
            {purchases.length}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#76577D]">
            Purchase orders created
          </p>
        </div>

        <div className="border border-[#E3D3B6] bg-[#F1E7D4] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#987746]">
              Purchase Value
            </p>
            <ClipboardList size={19} strokeWidth={1.7} className="text-[#987746]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#514354]">
            {currency(totalAmount)}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#987746]">
            Total order value
          </p>
        </div>

        <div className="border border-[#E4C9C1] bg-[#F1DFDA] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#A36F67]">
              Awaiting Action
            </p>
            <Clock size={19} strokeWidth={1.7} className="text-[#A36F67]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
            {pendingCount}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#A36F67]">
            Draft and pending orders
          </p>
        </div>

        <div className="border border-[#C7D8C5] bg-[#DFE9DE] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#57745A]">
              Received Orders
            </p>
            <CheckCircle2 size={19} strokeWidth={1.7} className="text-[#57745A]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
            {receivedCount}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#57745A]">
            Fully received purchases
          </p>
        </div>

      </section>

      {/* Purchase directory */}
      <section className="border border-[#E5DDD8] bg-white">

        <div className="flex flex-col justify-between gap-4 border-b border-[#EDE6E1] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
              Purchase Directory
            </h2>
            <p className="mt-1 text-xs text-[#887D87]">
              View and manage all purchase orders.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A899A]"
              />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search purchase or supplier..."
                className="w-full border border-[#E5DDD8] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#9A789F] sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-[#E5DDD8] bg-white px-3 py-2.5 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Partially Received">Partially Received</option>
              <option value="Received">Received</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#887D87]">
            Loading purchases...
          </div>
        ) : filteredPurchases.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingCart
              size={30}
              strokeWidth={1.5}
              className="mx-auto text-[#C7A6C9]"
            />
            <p className="mt-3 font-serif text-lg italic text-[#514354]">
              No purchases found
            </p>
            <p className="mt-1 text-sm text-[#887D87]">
              Create a purchase order to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#F8F5F2]">
                <tr className="text-xs font-semibold uppercase tracking-wide text-[#887D87]">
                  <th className="px-5 py-4">Purchase Order</th>
                  <th className="px-5 py-4">Supplier</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Total Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EAE5]">
                {filteredPurchases.map((purchase) => (
                  <tr
                    key={purchase.id}
                    className="transition hover:bg-[#FCFAF8]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#514354]">
                        {purchase.purchase_number}
                      </p>
                      <p className="mt-1 text-xs text-[#9A899A]">
                        #{purchase.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#514354]">
                      {getSupplierName(purchase.supplier_id)}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#887D87]">
                      {formatDate(purchase.created_at)}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#514354]">
                      {purchase.items.length} products
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold tabular-nums text-[#514354]">
                      {currency(Number(purchase.total_amount))}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-2.5 py-1 text-xs font-medium ${
                          statusStyles[purchase.status] ||
                          "bg-[#EEE9E6] text-[#80736D]"
                        }`}
                      >
                        {purchase.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">

                        {purchase.status === "Draft" && (
                          <>
                            <button
                              onClick={() =>
                                handleStatusChange(purchase.id, "Pending")
                              }
                              className="border border-[#D7C4DB] px-2.5 py-1.5 text-xs text-[#76577D] hover:bg-[#E8DCEB]"
                            >
                              Submit
                            </button>

                            <button
                              onClick={() =>
                                handleStatusChange(purchase.id, "Cancelled")
                              }
                              className="border border-[#E4C9C1] px-2.5 py-1.5 text-xs text-[#A36F67] hover:bg-[#F1DFDA]"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {purchase.status === "Pending" && (
                          <>
                            <button
                              onClick={() =>
                                handleStatusChange(purchase.id, "Approved")
                              }
                              className="border border-[#C7D8C5] px-2.5 py-1.5 text-xs text-[#57745A] hover:bg-[#DFE9DE]"
                            >
                              Approve
                            </button>

                            <button
                              onClick={() =>
                                handleStatusChange(purchase.id, "Cancelled")
                              }
                              className="border border-[#E4C9C1] px-2.5 py-1.5 text-xs text-[#A36F67] hover:bg-[#F1DFDA]"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {(purchase.status === "Approved" ||
                          purchase.status === "Partially Received") && (
                          <button
                            onClick={() => {
                              setSelectedPurchase(purchase);
                            }}
                            className="border border-[#C7D8C5] px-2.5 py-1.5 text-xs text-[#57745A] hover:bg-[#DFE9DE]"
                          >
                            Receive Stock
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedPurchase(purchase)}
                          className="border border-[#D7C4DB] px-2.5 py-1.5 text-xs text-[#76577D] hover:bg-[#E8DCEB]"
                        >
                          View
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Purchase details modal */}
      {selectedPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EDE6E1] p-5">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  Purchase Details
                </h2>
                <p className="mt-1 text-xs text-[#887D87]">
                  {selectedPurchase.purchase_number}
                </p>
              </div>

              <button
                onClick={() => setSelectedPurchase(null)}
                className="text-[#887D87] hover:text-[#514354]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="bg-[#F8F5F2] p-3">
                  <p className="text-xs text-[#887D87]">Supplier</p>
                  <p className="mt-1 text-sm font-semibold text-[#514354]">
                    {getSupplierName(selectedPurchase.supplier_id)}
                  </p>
                </div>

                <div className="bg-[#F8F5F2] p-3">
                  <p className="text-xs text-[#887D87]">Order Date</p>
                  <p className="mt-1 text-sm font-semibold text-[#514354]">
                    {formatDate(selectedPurchase.created_at)}
                  </p>
                </div>

                <div className="bg-[#F8F5F2] p-3">
                  <p className="text-xs text-[#887D87]">Total Amount</p>
                  <p className="mt-1 text-sm font-semibold text-[#514354]">
                    {currency(Number(selectedPurchase.total_amount))}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-serif text-lg italic text-[#514354]">
                  Ordered Products
                </h3>

                <div className="overflow-x-auto border border-[#EDE6E1]">
                  <table className="w-full min-w-[600px] text-left">
                    <thead className="bg-[#F8F5F2]">
                      <tr className="text-xs text-[#887D87]">
                        <th className="px-3 py-3">Product</th>
                        <th className="px-3 py-3">Ordered</th>
                        <th className="px-3 py-3">Received</th>
                        <th className="px-3 py-3">Unit Price</th>
                        <th className="px-3 py-3">Subtotal</th>
                        {["Approved", "Partially Received"].includes(
                          selectedPurchase.status
                        ) && <th className="px-3 py-3">Action</th>}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0EAE5]">
                      {selectedPurchase.items.map((item) => {
                        const remaining =
                          item.quantity - item.received_quantity;

                        return (
                          <tr key={item.id}>
                            <td className="px-3 py-3 text-sm text-[#514354]">
                              {getProductName(item.product_id)}
                            </td>

                            <td className="px-3 py-3 text-sm text-[#514354]">
                              {item.quantity}
                            </td>

                            <td className="px-3 py-3 text-sm text-[#57745A]">
                              {item.received_quantity}
                            </td>

                            <td className="px-3 py-3 text-sm text-[#514354]">
                              {currency(Number(item.unit_price))}
                            </td>

                            <td className="px-3 py-3 text-sm font-medium text-[#514354]">
                              {currency(Number(item.subtotal))}
                            </td>

                            {["Approved", "Partially Received"].includes(
                              selectedPurchase.status
                            ) && (
                              <td className="px-3 py-3">
                                {remaining > 0 ? (
                                  <button
                                    onClick={() =>
                                      openReceiveModal(selectedPurchase, item)
                                    }
                                    className="flex items-center gap-1 text-xs font-medium text-[#57745A] hover:underline"
                                  >
                                    <ArrowDownToLine size={14} />
                                    Receive
                                  </button>
                                ) : (
                                  <span className="text-xs text-[#57745A]">
                                    Complete
                                  </span>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#EDE6E1] pt-4">
                <span className="text-sm text-[#887D87]">
                  Purchase Status
                </span>
                <span
                  className={`px-3 py-1.5 text-xs font-medium ${
                    statusStyles[selectedPurchase.status] || ""
                  }`}
                >
                  {selectedPurchase.status}
                </span>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Create purchase modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EDE6E1] p-5">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  Create Purchase Order
                </h2>
                <p className="mt-1 text-xs text-[#887D87]">
                  Select a supplier and add the products you want to order.
                </p>
              </div>

              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#887D87] hover:text-[#514354]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreatePurchase} className="space-y-6 p-5">

              {/* Supplier selection */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Supplier <span className="text-[#A36F67]">*</span>
                </label>

                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  required
                  className="w-full border border-[#E5DDD8] bg-white px-3 py-3 text-sm outline-none focus:border-[#9A789F]"
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                      {supplier.company_name
                        ? ` - ${supplier.company_name}`
                        : ""}
                    </option>
                  ))}
                </select>

                {suppliers.length === 0 && (
                  <p className="mt-1 text-xs text-[#A36F67]">
                    No suppliers available. Add a supplier first.
                  </p>
                )}
              </div>

              {/* Product rows */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-serif text-lg italic text-[#514354]">
                    Purchase Items
                  </h3>

                  <button
                    type="button"
                    onClick={addPurchaseItem}
                    className="flex items-center gap-1 text-xs font-medium text-[#76577D] hover:underline"
                  >
                    <Plus size={15} />
                    Add Product
                  </button>
                </div>

                <div className="space-y-3">
                  {purchaseItems.map((item, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 gap-3 border border-[#EDE6E1] bg-[#FCFAF8] p-3 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-5">
                        <label className="mb-1 block text-xs text-[#887D87]">
                          Product
                        </label>

                        <select
                          value={item.product_id || ""}
                          required
                          onChange={(e) => {
                            const productId = Number(e.target.value);
                            const product = products.find(
                              (p) => p.id === productId
                            );

                            updatePurchaseItem(
                              index,
                              "product_id",
                              productId
                            );

                            // Use the product's purchase price by default.
                            if (product) {
                              updatePurchaseItem(
                                index,
                                "unit_price",
                                Number(product.purchase_price)
                              );
                            }
                          }}
                          className="w-full border border-[#E5DDD8] bg-white px-2 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                        >
                          <option value="">Select product</option>
                          {products.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name} ({product.sku})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs text-[#887D87]">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={item.quantity}
                          onChange={(e) =>
                            updatePurchaseItem(
                              index,
                              "quantity",
                              Number(e.target.value)
                            )
                          }
                          className="w-full border border-[#E5DDD8] px-2 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-xs text-[#887D87]">
                          Unit Price (₹)
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          required
                          value={item.unit_price || ""}
                          onChange={(e) =>
                            updatePurchaseItem(
                              index,
                              "unit_price",
                              Number(e.target.value)
                            )
                          }
                          className="w-full border border-[#E5DDD8] px-2 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                        />
                      </div>

                      <div className="flex items-end justify-between sm:col-span-2">
                        <div>
                          <p className="text-xs text-[#887D87]">Subtotal</p>
                          <p className="mt-1 text-sm font-semibold text-[#514354]">
                            {currency(item.quantity * item.unit_price)}
                          </p>
                        </div>

                        {purchaseItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePurchaseItem(index)}
                            className="mb-1 text-[#A36F67] hover:text-red-700"
                            title="Remove product"
                          >
                            <X size={17} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {products.length === 0 && (
                  <p className="mt-2 text-xs text-[#A36F67]">
                    No products available. Add products before creating a purchase.
                  </p>
                )}
              </div>

              {/* Total amount */}
              <div className="flex items-center justify-between border-t border-[#EDE6E1] pt-4">
                <span className="text-sm text-[#887D87]">
                  Purchase Total
                </span>
                <span className="text-xl font-semibold tabular-nums text-[#514354]">
                  {currency(formTotal)}
                </span>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#EDE6E1] pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="border border-[#E5DDD8] px-5 py-2.5 text-sm text-[#514354] hover:bg-[#F8F5F2]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || suppliers.length === 0 || products.length === 0}
                  className="bg-[#514354] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6A586D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Purchase"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Receive stock modal */}
      {showReceiveModal && receiveItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EDE6E1] p-5">
              <h2 className="font-serif text-xl italic text-[#514354]">
                Receive Products
              </h2>

              <button
                onClick={() => setShowReceiveModal(false)}
                className="text-[#887D87]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReceiveStock} className="space-y-5 p-5">

              <div className="bg-[#DFE9DE] p-4">
                <p className="text-xs text-[#57745A]">Product</p>
                <p className="mt-1 font-medium text-[#514354]">
                  {receiveItem.productName}
                </p>
                <p className="mt-2 text-xs text-[#57745A]">
                  Remaining quantity: {receiveItem.remaining} units
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Quantity Received
                </label>

                <input
                  type="number"
                  min="1"
                  max={receiveItem.remaining}
                  required
                  value={receivedQuantity}
                  onChange={(e) =>
                    setReceivedQuantity(Number(e.target.value))
                  }
                  className="w-full border border-[#E5DDD8] px-3 py-3 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              <p className="text-xs text-[#887D87]">
                Receiving these products will increase the stock quantity in your inventory.
              </p>

              <div className="flex justify-end gap-3 border-t border-[#EDE6E1] pt-4">
                <button
                  type="button"
                  onClick={() => setShowReceiveModal(false)}
                  className="border border-[#E5DDD8] px-4 py-2.5 text-sm text-[#514354]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    receivedQuantity <= 0 ||
                    receivedQuantity > receiveItem.remaining
                  }
                  className="bg-[#57745A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#466349] disabled:opacity-50"
                >
                  {saving ? "Processing..." : "Confirm Receipt"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
