
import api from "./api";

// Defines the data returned by the dashboard summary endpoint
export interface DashboardSummary {
  total_employees: number;
  total_products: number;
  total_customers: number;
  total_suppliers: number;
  total_purchases: number;
  total_sales: number;
  low_stock_products: number;
  total_purchase_value: string;
  total_sales_value: string;
}

// Fetches dashboard summary from the FastAPI backend
export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await api.get("/api/dashboard/summary");

  return response.data;
};
