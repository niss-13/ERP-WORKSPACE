
import api from "./api";

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface CategoryPayload {
  name: string;
  description?: string | null;
}

// Fetch all categories
export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get("/api/categories/");
  return response.data;
};

// Create a category
export const createCategory = async (
  data: CategoryPayload
): Promise<Category> => {
  const response = await api.post("/api/categories/", data);
  return response.data;
};

// Update a category
export const updateCategory = async (
  categoryId: number,
  data: Partial<CategoryPayload>
): Promise<Category> => {
  const response = await api.patch(`/api/categories/${categoryId}`, data);
  return response.data;
};

// Delete a category
export const deleteCategory = async (categoryId: number): Promise<void> => {
  await api.delete(`/api/categories/${categoryId}`);
};
