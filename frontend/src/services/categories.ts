
import api from "./api";

// Category information returned by the backend
export interface Category {
  id: number;
  name: string;
  description: string | null;
}

// Fetch all categories
export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get("/api/categories/");
  return response.data;
};
