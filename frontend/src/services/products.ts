
import api from "./api";

// Complete product information returned to Admins and Managers
export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  purchase_price: number;
  selling_price: number;
  stock_quantity: number;
  minimum_stock_level: number;
  category_id: number;
}

// Limited product information returned to Employees
export interface EmployeeProduct {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  selling_price: number;
  stock_quantity: number;
  category_id: number;
}

// Fields required when creating a product
export interface ProductCreate {
  sku: string;
  name: string;
  description: string | null;
  purchase_price: number;
  selling_price: number;
  stock_quantity: number;
  minimum_stock_level: number;
  category_id: number;
}

// Fields allowed when updating a product
export interface ProductUpdate {
  name?: string;
  description?: string | null;
  purchase_price?: number;
  selling_price?: number;
  minimum_stock_level?: number;
}

// Stock adjustment information
export interface StockAdjustment {
  action: "add" | "reduce";
  quantity: number;
}

// Stock history returned by the backend
export interface StockHistory {
  id: number;
  product_id: number;
  user_id: number;
  action: string;
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  created_at: string;
}

// Fetch all products for Admins and Managers
export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get("/api/products/");
  return response.data;
};

// Fetch products for the Employee dashboard
export const getEmployeeProducts = async (): Promise<EmployeeProduct[]> => {
  const response = await api.get("/api/products/");
  return response.data;
};

// Create a product
export const createProduct = async (
  productData: ProductCreate
): Promise<Product> => {
  const response = await api.post("/api/products/", productData);
  return response.data;
};

// Update product information
export const updateProduct = async (
  productId: number,
  productData: ProductUpdate
): Promise<Product> => {
  const response = await api.patch(
    `/api/products/${productId}`,
    productData
  );
  return response.data;
};

// Delete a product
export const deleteProduct = async (
  productId: number
): Promise<{ message: string }> => {
  const response = await api.delete(`/api/products/${productId}`);
  return response.data;
};

// Add or reduce product stock
export const adjustStock = async (
  productId: number,
  stockData: StockAdjustment
): Promise<Product> => {
  const response = await api.post(
    `/api/products/${productId}/adjust-stock`,
    stockData
  );
  return response.data;
};

// Fetch products that need restocking
export const getLowStockProducts = async (): Promise<Product[]> => {
  const response = await api.get("/api/products/low-stock");
  return response.data;
};

// Fetch stock history for a particular product
export const getStockHistory = async (
  productId: number
): Promise<StockHistory[]> => {
  const response = await api.get(
    `/api/products/${productId}/stock-history`
  );
  return response.data;
};
