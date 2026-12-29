
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Package,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  RefreshCw,
  Boxes,
  TrendingUp,
  TrendingDown,
  History,
  SlidersHorizontal,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  getStockHistory,
  type Product,
  type ProductCreate,
  type StockHistory,
} from "../services/products";

import {
  getCategories,
  type Category,
} from "../services/categories";

import { useAuth } from "../context/AuthContext";

const emptyForm: ProductCreate = {
  sku: "",
  name: "",
  description: "",
  purchase_price: 0,
  selling_price: 0,
  stock_quantity: 0,
  minimum_stock_level: 5,
  category_id: 0,
};

type StockForm = {
  action: "add" | "reduce";
  quantity: number;
};

const currency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function Products() {
  const { user } = useAuth();

  const isAdmin = user?.role === "Admin";
  const canManage = isAdmin || user?.role === "Manager";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const [showProductModal, setShowProductModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [form, setForm] = useState<ProductCreate>(emptyForm);

  const [stockForm, setStockForm] = useState<StockForm>({
    action: "add",
    quantity: 1,
  });

  const [history, setHistory] = useState<StockHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load products and categories
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productData, categoryData] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);

      setProducts(productData);
      setCategories(categoryData);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to load product information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Clear success messages after a short interval
  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => setSuccess(""), 3500);
    return () => window.clearTimeout(timer);
  }, [success]);

  // Category name helper
  const getCategoryName = (categoryId: number) =>
    categories.find((category) => category.id === categoryId)?.name ||
    "Uncategorized";

  // Calculate product overview figures
  const lowStockCount = products.filter(
    (product) =>
      product.stock_quantity <= product.minimum_stock_level
  ).length;

  const totalStock = products.reduce(
    (total, product) => total + product.stock_quantity,
    0
  );

  const stockValue = products.reduce(
    (total, product) =>
      total + product.purchase_price * product.stock_quantity,
    0
  );

  // Search and filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const term = search.toLowerCase().trim();

      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "all" ||
        product.category_id.toString() === categoryFilter;

      const isLowStock =
        product.stock_quantity <= product.minimum_stock_level;

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "low" && isLowStock) ||
        (stockFilter === "healthy" && !isLowStock) ||
        (stockFilter === "out" && product.stock_quantity === 0);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, categoryFilter, stockFilter]);

  // Open the Add Product modal
  const openAddModal = () => {
    setSelectedProduct(null);

    setForm({
      ...emptyForm,
      category_id: categories[0]?.id || 0,
    });

    setError("");
    setShowProductModal(true);
  };

  // Open the Edit Product modal
  const openEditModal = (product: Product) => {
    setSelectedProduct(product);

    setForm({
      sku: product.sku,
      name: product.name,
      description: product.description || "",
      purchase_price: product.purchase_price,
      selling_price: product.selling_price,
      stock_quantity: product.stock_quantity,
      minimum_stock_level: product.minimum_stock_level,
      category_id: product.category_id,
    });

    setError("");
    setShowProductModal(true);
  };

  // Create or update product information
  const handleProductSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (!selectedProduct && !form.sku.trim()) {
      setError("Please enter a product SKU.");
      return;
    }

    if (!selectedProduct && !form.category_id) {
      setError("Please select a category.");
      return;
    }

    if (
      Number(form.purchase_price) < 0 ||
      Number(form.selling_price) < 0 ||
      Number(form.minimum_stock_level) < 0
    ) {
      setError("Prices and minimum stock cannot be negative.");
      return;
    }

    if (
      !selectedProduct &&
      Number(form.stock_quantity) < 0
    ) {
      setError("Opening stock cannot be negative.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (selectedProduct) {
        // Only send fields allowed by ProductUpdate
        await updateProduct(selectedProduct.id, {
          name: form.name.trim(),
          description: form.description?.trim() || null,
          purchase_price: Number(form.purchase_price),
          selling_price: Number(form.selling_price),
          minimum_stock_level: Number(form.minimum_stock_level),
        });

        setSuccess("Product updated successfully.");
      } else {
        await createProduct({
          sku: form.sku.trim(),
          name: form.name.trim(),
          description: form.description?.trim() || null,
          purchase_price: Number(form.purchase_price),
          selling_price: Number(form.selling_price),
          stock_quantity: Number(form.stock_quantity),
          minimum_stock_level: Number(form.minimum_stock_level),
          category_id: Number(form.category_id),
        });

        setSuccess("Product created successfully.");
      }

      setShowProductModal(false);
      setSelectedProduct(null);
      setForm(emptyForm);

      await fetchData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a product
  const handleDelete = async () => {
    if (!selectedProduct) return;

    try {
      setSaving(true);
      setError("");

      await deleteProduct(selectedProduct.id);

      setShowDeleteModal(false);
      setSelectedProduct(null);
      setSuccess("Product deleted successfully.");

      await fetchData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to delete product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open stock adjustment modal
  const openStockModal = (product: Product) => {
    setSelectedProduct(product);

    setStockForm({
      action: "add",
      quantity: 1,
    });

    setError("");
    setShowStockModal(true);
  };

  // Add or reduce stock
  const handleStockAdjustment = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedProduct) return;

    const quantity = Number(stockForm.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Enter a valid quantity greater than zero.");
      return;
    }

    if (
      stockForm.action === "reduce" &&
      quantity > selectedProduct.stock_quantity
    ) {
      setError("Insufficient stock available.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await adjustStock(selectedProduct.id, {
        action: stockForm.action,
        quantity,
      });

      setShowStockModal(false);
      setSuccess("Stock updated successfully.");

      await fetchData();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to adjust stock."
      );
    } finally {
      setSaving(false);
    }
  };

  // Load stock history for the selected product
  const openHistoryModal = async (product: Product) => {
    setSelectedProduct(product);
    setHistory([]);
    setHistoryLoading(true);
    setError("");
    setShowHistoryModal(true);

    try {
      const data = await getStockHistory(product.id);
      setHistory(data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to load stock history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  if (!canManage) {
    return (
      <div className="rounded-xl border border-[#E8DCEB] bg-white p-8 text-center">
        <Package className="mx-auto mb-3 h-8 w-8 text-[#76577D]" />
        <h2 className="font-semibold text-[#514354]">
          Access restricted
        </h2>
        <p className="mt-1 text-sm text-[#887D88]">
          You do not have permission to view product management.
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
            Inventory management
          </p>

          <h1 className="mt-1 font-serif text-3xl italic text-[#514354]">
            Products
          </h1>

          <p className="mt-1 text-sm text-[#887D88]">
            Manage your product catalogue, pricing, and stock levels.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openAddModal}
            disabled={categories.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#514354] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#403443] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} />
            Add Product
          </button>
        )}
      </div>

      {/* Success message */}
      {success && (
        <div className="rounded-lg border border-[#C9DCC9] bg-[#EDF4EC] px-4 py-3 text-sm font-medium text-[#57745A]">
          {success}
        </div>
      )}

     {/* Product overview cards */}
<section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

  {/* Total Products */}
  <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
    <div>
      <p className="text-xs font-medium text-[#76577D]">
        Total products
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {products.length}
      </p>
      <p className="mt-1 font-serif text-sm italic text-[#806D82]">
        Unique products listed
      </p>
    </div>
    <Package size={19} strokeWidth={1.7} className="text-[#76577D]" />
  </div>

  {/* Total Stock Units */}
  <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] p-4">
    <div>
      <p className="text-xs font-medium text-[#57745A]">
        Total stock units
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {totalStock.toLocaleString("en-IN")}
      </p>
      <p className="mt-1 font-serif text-sm italic text-[#6E856E]">
        Units currently available
      </p>
    </div>
    <Boxes size={19} strokeWidth={1.7} className="text-[#57745A]" />
  </div>

  {/* Low Stock Items */}
  <div className="flex items-center justify-between border border-[#E4C9C1] bg-[#F1DFDA] p-4">
    <div>
      <p className="text-xs font-medium text-[#A36F67]">
        Low stock items
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {lowStockCount}
      </p>
      <p className="mt-1 font-serif text-sm italic text-[#98736D]">
        At or below minimum level
      </p>
    </div>
    <TrendingDown size={19} strokeWidth={1.7} className="text-[#A36F67]" />
  </div>

  {/* Stock Value */}
  <div className="flex items-center justify-between border border-[#E3D3B6] bg-[#F1E7D4] p-4">
    <div>
      <p className="text-xs font-medium text-[#987746]">
        Stock value
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-[#514354]">
        {currency(stockValue)}
      </p>
      <p className="mt-1 font-serif text-sm italic text-[#8D795A]">
        Based on purchase prices
      </p>
    </div>
    <TrendingUp size={19} strokeWidth={1.7} className="text-[#987746]" />
  </div>

</section>

      {/* Product directory */}
      <section className="overflow-hidden rounded-xl border border-[#E9E1E6] bg-white">

        <div className="flex flex-col justify-between gap-4 border-b border-[#EEE8ED] p-5 xl:flex-row xl:items-center">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
              Product directory
            </h2>

            <p className="mt-1 text-xs text-[#887D88]">
              Browse products and monitor their stock levels.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

            {/* Search */}
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A789F]"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-[#E9E1E6] bg-[#FCFAFB] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#9A789F]"
              />
            </div>

            {/* Category filter */}
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-lg border border-[#E9E1E6] bg-[#FCFAFB] px-3 py-2.5 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {/* Stock filter */}
            <select
              value={stockFilter}
              onChange={(event) => setStockFilter(event.target.value)}
              className="rounded-lg border border-[#E9E1E6] bg-[#FCFAFB] px-3 py-2.5 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
            >
              <option value="all">All stock levels</option>
              <option value="healthy">Healthy stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>

          </div>
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#887D88]">
            <RefreshCw size={17} className="animate-spin" />
            Loading products...
          </div>
        ) : error && products.length === 0 ? (
          <div className="flex items-center gap-2 px-5 py-12 text-sm text-[#A36F67]">
            <AlertCircle size={17} />
            {error}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package size={27} className="mx-auto mb-3 text-[#B49DB8]" />

            <h3 className="font-medium text-[#514354]">
              No products found
            </h3>

            <p className="mt-1 text-sm text-[#887D88]">
              Try changing your search or filter selection.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-[#FAF8F9]">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-[#887D88]">
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Purchase price</th>
                    <th className="px-5 py-4">Selling price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EAF0]">
                  {filteredProducts.map((product) => {
                    const isLow =
                      product.stock_quantity <= product.minimum_stock_level;

                    const isOut = product.stock_quantity === 0;

                    return (
                      <tr
                        key={product.id}
                        className="transition hover:bg-[#FCFAFB]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8DCEB] text-[#76577D]">
                              <Package size={16} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#514354]">
                                {product.name}
                              </p>

                              <p className="mt-0.5 text-xs text-[#A394A4]">
                                SKU: {product.sku}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-sm text-[#76577D]">
                            {getCategoryName(product.category_id)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#514354]">
                          {currency(product.purchase_price)}
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-[#514354]">
                          {currency(product.selling_price)}
                        </td>

                        <td className="px-5 py-4">
                          <div>
                            <p className="text-sm font-semibold text-[#514354]">
                              {product.stock_quantity}
                            </p>

                            <p className="mt-0.5 text-xs text-[#A394A4]">
                              Min: {product.minimum_stock_level}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                              isOut
                                ? "bg-[#F1DFDA] text-[#A36F67]"
                                : isLow
                                  ? "bg-[#F8F1E5] text-[#987746]"
                                  : "bg-[#DFE9DE] text-[#57745A]"
                            }`}
                          >
                            {isOut
                              ? "Out of stock"
                              : isLow
                                ? "Low stock"
                                : "In stock"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1.5">

                            <button
                              onClick={() => openHistoryModal(product)}
                              title="Stock history"
                              className="rounded-md border border-[#E9E1E6] p-2 text-[#76577D] transition hover:bg-[#F2EBF3]"
                            >
                              <History size={14} />
                            </button>

                            <button
                              onClick={() => openStockModal(product)}
                              title="Adjust stock"
                              className="rounded-md border border-[#DFE9DE] p-2 text-[#57745A] transition hover:bg-[#EDF3EC]"
                            >
                              <SlidersHorizontal size={14} />
                            </button>

                            {canManage && (
                              <button
                                onClick={() => openEditModal(product)}
                                title="Edit product"
                                className="rounded-md border border-[#E8DCEB] p-2 text-[#76577D] transition hover:bg-[#F2EBF3]"
                              >
                                <Pencil size={14} />
                              </button>
                            )}

                            {isAdmin && (
                              <button
                                onClick={() => {
                                  setSelectedProduct(product);
                                  setError("");
                                  setShowDeleteModal(true);
                                }}
                                title="Delete product"
                                className="rounded-md border border-[#F1DFDA] p-2 text-[#A36F67] transition hover:bg-[#FAEFEC]"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}

                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#EEE8ED] px-5 py-3">
              <p className="text-xs text-[#887D88]">
                Showing {filteredProducts.length} of {products.length} products
              </p>
            </div>
          </>
        )}
      </section>

      {/* Add / Edit product modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#302633]/40 p-4">
          <div className="my-6 w-full max-w-2xl rounded-xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EEE8ED] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  {selectedProduct ? "Edit product" : "Add product"}
                </h2>

                <p className="mt-1 text-xs text-[#887D88]">
                  {selectedProduct
                    ? "Update the product's information."
                    : "Enter the details to add a new product."}
                </p>
              </div>

              <button
                onClick={() => setShowProductModal(false)}
                className="rounded-md p-2 text-[#887D88] hover:bg-[#F5F0F4]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="space-y-5 p-6">

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-[#E8C5B9] bg-[#FAEFEC] px-3 py-2.5 text-sm text-[#A36F67]">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                    Product name *
                  </label>

                  <input
                    required
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    placeholder="Enter product name"
                    className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                    SKU *
                  </label>

                  <input
                    required
                    disabled={!!selectedProduct}
                    value={form.sku}
                    onChange={(event) =>
                      setForm({ ...form, sku: event.target.value })
                    }
                    placeholder="e.g. PRD-001"
                    className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F] disabled:bg-[#F5F1F4] disabled:text-[#A394A4]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                    Category *
                  </label>

                  <select
                    required
                    disabled={!!selectedProduct}
                    value={form.category_id}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        category_id: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[#E9E1E6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#9A789F] disabled:bg-[#F5F1F4]"
                  >
                    <option value={0}>Select category</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                    Minimum stock level *
                  </label>

                  <input
                    type="number"
                    required
                    min="0"
                    value={form.minimum_stock_level}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        minimum_stock_level: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                    Purchase price (₹) *
                  </label>

                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.purchase_price}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        purchase_price: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                    Selling price (₹) *
                  </label>

                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.selling_price}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        selling_price: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                  />
                </div>

                {!selectedProduct && (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                      Opening stock *
                    </label>

                    <input
                      type="number"
                      required
                      min="0"
                      value={form.stock_quantity}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          stock_quantity: Number(event.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description || ""}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Enter product description..."
                  className="w-full resize-none rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              {selectedProduct && (
                <p className="rounded-lg bg-[#F5F0F4] px-3 py-2 text-xs text-[#76577D]">
                  SKU, category, and current stock are managed separately and cannot be changed in this form.
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#EEE8ED] pt-4">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="rounded-lg border border-[#E9E1E6] px-4 py-2.5 text-sm font-medium text-[#76577D]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#514354] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#403443] disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : selectedProduct
                      ? "Save changes"
                      : "Create product"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Stock adjustment modal */}
      {showStockModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302633]/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EEE8ED] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  Adjust stock
                </h2>

                <p className="mt-1 text-xs text-[#887D88]">
                  {selectedProduct.name} · {selectedProduct.sku}
                </p>
              </div>

              <button
                onClick={() => setShowStockModal(false)}
                className="rounded-md p-2 text-[#887D88] hover:bg-[#F5F0F4]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleStockAdjustment} className="space-y-5 p-6">

              <div className="rounded-lg bg-[#F5F0F4] p-4">
                <p className="text-xs text-[#887D88]">Current stock</p>
                <p className="mt-1 text-2xl font-semibold text-[#514354]">
                  {selectedProduct.stock_quantity} units
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Adjustment type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setStockForm({ ...stockForm, action: "add" })
                    }
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium ${
                      stockForm.action === "add"
                        ? "border-[#A9BDA9] bg-[#EDF3EC] text-[#57745A]"
                        : "border-[#E9E1E6] text-[#887D88]"
                    }`}
                  >
                    <ArrowUpRight size={15} />
                    Add stock
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setStockForm({ ...stockForm, action: "reduce" })
                    }
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium ${
                      stockForm.action === "reduce"
                        ? "border-[#E8C5B9] bg-[#FAEFEC] text-[#A36F67]"
                        : "border-[#E9E1E6] text-[#887D88]"
                    }`}
                  >
                    <ArrowDownRight size={15} />
                    Reduce stock
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#514354]">
                  Quantity
                </label>

                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={stockForm.quantity}
                  onChange={(event) =>
                    setStockForm({
                      ...stockForm,
                      quantity: Number(event.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-[#E9E1E6] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              <div className="rounded-lg border border-[#E9E1E6] p-3">
                <p className="text-xs text-[#887D88]">Expected stock after adjustment</p>

                <p className="mt-1 text-lg font-semibold text-[#514354]">
                  {stockForm.action === "add"
                    ? selectedProduct.stock_quantity + (Number(stockForm.quantity) || 0)
                    : selectedProduct.stock_quantity - (Number(stockForm.quantity) || 0)}{" "}
                  units
                </p>
              </div>

              {error && (
                <p className="text-sm text-[#A36F67]">{error}</p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#EEE8ED] pt-4">
                <button
                  type="button"
                  onClick={() => setShowStockModal(false)}
                  className="rounded-lg border border-[#E9E1E6] px-4 py-2.5 text-sm font-medium text-[#76577D]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#514354] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {saving ? "Updating..." : "Update stock"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Stock history modal */}
      {showHistoryModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#302633]/40 p-4">
          <div className="my-6 w-full max-w-2xl rounded-xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EEE8ED] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  Stock history
                </h2>

                <p className="mt-1 text-xs text-[#887D88]">
                  {selectedProduct.name} · {selectedProduct.sku}
                </p>
              </div>

              <button
                onClick={() => setShowHistoryModal(false)}
                className="rounded-md p-2 text-[#887D88] hover:bg-[#F5F0F4]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {historyLoading ? (
                <div className="flex justify-center gap-2 py-10 text-sm text-[#887D88]">
                  <RefreshCw size={16} className="animate-spin" />
                  Loading stock history...
                </div>
              ) : error ? (
                <p className="py-8 text-center text-sm text-[#A36F67]">
                  {error}
                </p>
              ) : history.length === 0 ? (
                <div className="py-10 text-center">
                  <History size={25} className="mx-auto mb-3 text-[#B49DB8]" />

                  <p className="text-sm font-medium text-[#514354]">
                    No stock history available
                  </p>

                  <p className="mt-1 text-xs text-[#887D88]">
                    Stock adjustments will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[550px] text-left">
                    <thead className="bg-[#FAF8F9]">
                      <tr className="text-xs font-semibold uppercase tracking-wider text-[#887D88]">
                        <th className="px-3 py-3">Action</th>
                        <th className="px-3 py-3">Quantity</th>
                        <th className="px-3 py-3">Previous</th>
                        <th className="px-3 py-3">New stock</th>
                        <th className="px-3 py-3">Date</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0EAF0]">
                      {history.map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                entry.action === "add"
                                  ? "bg-[#DFE9DE] text-[#57745A]"
                                  : "bg-[#F1DFDA] text-[#A36F67]"
                              }`}
                            >
                              {entry.action}
                            </span>
                          </td>

                          <td className="px-3 py-3 text-sm font-medium text-[#514354]">
                            {entry.quantity}
                          </td>

                          <td className="px-3 py-3 text-sm text-[#887D88]">
                            {entry.previous_quantity}
                          </td>

                          <td className="px-3 py-3 text-sm font-medium text-[#514354]">
                            {entry.new_quantity}
                          </td>

                          <td className="px-3 py-3 text-xs text-[#887D88]">
                            {new Date(entry.created_at).toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302633]/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1DFDA] text-[#A36F67]">
              <Trash2 size={18} />
            </div>

            <h2 className="font-serif text-2xl italic text-[#514354]">
              Delete product?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#887D88]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#514354]">
                {selectedProduct.name}
              </span>
              ? This action cannot be undone.
            </p>

            {error && (
              <p className="mt-3 text-sm text-[#A36F67]">{error}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-lg border border-[#E9E1E6] px-4 py-2.5 text-sm font-medium text-[#76577D]"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={saving}
                className="rounded-lg bg-[#A36F67] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#8D5D56] disabled:opacity-60"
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
