
import { useEffect, useState } from "react";
import { Search, Plus, Pencil, Trash2, Layers, X } from "lucide-react";

import {
  Category,
  CategoryPayload,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/categories";

import { useAuth } from "../context/AuthContext";

export default function Categories() {
  const { user } = useAuth();

  const isAdmin = user?.role === "Admin";

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState<CategoryPayload>({
    name: "",
    description: "",
  });

  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Load categories from the backend
  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories();
      setCategories(data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // Filter categories using the search field
  const filteredCategories = categories.filter((category) => {
    const searchText = search.toLowerCase();

    return (
      category.name.toLowerCase().includes(searchText) ||
      (category.description || "").toLowerCase().includes(searchText)
    );
  });

  // Open the form for adding a category
  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({ name: "", description: "" });
    setError("");
    setShowModal(true);
  };

  // Open the form with the selected category's information
  const openEditModal = (category: Category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      description: category.description || "",
    });

    setError("");
    setShowModal(true);
  };

  // Save a new category or update an existing one
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: formData.name.trim(),
        description: formData.description?.trim() || null,
      };

      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
        setSuccess("Category updated successfully.");
      } else {
        await createCategory(payload);
        setSuccess("Category created successfully.");
      }

      setShowModal(false);
      await loadCategories();
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a category after confirmation
  const handleDelete = async (categoryId: number) => {
    try {
      setError("");
      setSuccess("");

      await deleteCategory(categoryId);

      setSuccess("Category deleted successfully.");
      setDeleteId(null);

      await loadCategories();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete category. It may have products assigned to it."
      );
    }
  };

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A789F]">
            Inventory management
          </p>

          <h1 className="mt-1 font-serif text-3xl italic text-[#514354]">
            Categories
          </h1>

          <p className="mt-1 text-sm text-[#827687]">
            Organise and manage your product categories.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#514354] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#403443]"
          >
            <Plus size={16} />
            Add Category
          </button>
        )}
      </div>

      {/* Category overview cards */}
<section className="grid grid-cols-1 gap-3 sm:grid-cols-2">

  {/* Total Categories */}
  <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
    <div>
      <p className="text-xs font-medium text-[#76577D]">
        Total Categories
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {categories.length}
      </p>

      <p className="mt-1 font-serif text-sm italic text-[#806D82]">
        Categories in your inventory
      </p>
    </div>

    <Layers size={19} strokeWidth={1.7} className="text-[#76577D]" />
  </div>

  {/* Available Categories */}
  <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] p-4">
    <div>
      <p className="text-xs font-medium text-[#57745A]">
        Available Categories
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
        {categories.length}
      </p>

      <p className="mt-1 font-serif text-sm italic text-[#6E856E]">
        Categories currently listed
      </p>
    </div>

    <Layers size={19} strokeWidth={1.7} className="text-[#57745A]" />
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

      {/* Category directory */}
      <div className="overflow-hidden rounded-xl border border-[#E9E1E8] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EEE7EE] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
              Category directory
            </h2>

            <p className="mt-1 text-xs text-[#827687]">
              Browse and manage your product categories.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8D9B]"
            />

            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#E9E1E8] bg-[#FBF9FA] py-2.5 pl-9 pr-3 text-sm text-[#514354] outline-none transition focus:border-[#9A789F]"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-[#827687]">
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Layers size={25} className="mx-auto text-[#B6A8B8]" />

            <p className="mt-3 text-sm font-medium text-[#514354]">
              {search ? "No matching categories found" : "No categories yet"}
            </p>

            <p className="mt-1 text-xs text-[#827687]">
              {search
                ? "Try searching with a different name."
                : "Add a category to start organising your products."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[#FAF7F9]">
                <tr className="text-xs font-semibold uppercase tracking-wider text-[#827687]">
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Category ID</th>
                  {isAdmin && (
                    <th className="px-6 py-4 text-right">Actions</th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EAF0]">
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="transition hover:bg-[#FCFAFC]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#F0E8F1] p-2">
                          <Layers
                            size={16}
                            className="text-[#76577D]"
                          />
                        </div>

                        <span className="text-sm font-medium text-[#514354]">
                          {category.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-[#827687]">
                      {category.description || "No description"}
                    </td>

                    <td className="px-6 py-4 text-sm text-[#827687]">
                      #{category.id}
                    </td>

                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(category)}
                            title="Edit category"
                            className="rounded-lg p-2 text-[#76577D] transition hover:bg-[#F0E8F1]"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => setDeleteId(category.id)}
                            title="Delete category"
                            className="rounded-lg p-2 text-[#A36F67] transition hover:bg-[#F8ECE8]"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredCategories.length > 0 && (
          <div className="border-t border-[#EEE7EE] px-6 py-3">
            <p className="text-xs text-[#827687]">
              Showing {filteredCategories.length} of {categories.length} categories
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit category modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302735]/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EEE7EE] px-6 py-4">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h2>

                <p className="mt-1 text-xs text-[#827687]">
                  Enter the category information below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-[#827687] hover:bg-[#F5F0F5]"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-lg border border-[#E8C5B9] bg-[#F8ECE8] px-3 py-2 text-sm text-[#A36F67]">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Category Name *
                </label>

                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter category name"
                  className="w-full rounded-lg border border-[#E9E1E8] px-3 py-2.5 text-sm outline-none focus:border-[#9A789F]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#514354]">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Enter a short description"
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
                    : editingCategory
                      ? "Save Changes"
                      : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302735]/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl italic text-[#514354]">
                Delete Category
              </h2>

              <button
                onClick={() => setDeleteId(null)}
                className="rounded-lg p-2 text-[#827687] hover:bg-[#F5F0F5]"
              >
                <X size={17} />
              </button>
            </div>

            <p className="text-sm leading-6 text-[#827687]">
              Are you sure you want to delete this category? This action cannot
              be undone. Categories assigned to products cannot be deleted.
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
