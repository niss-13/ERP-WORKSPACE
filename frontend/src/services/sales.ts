import api from "./api";

// Defines the structure of one sale
export interface Sale {
  id: number;
  sale_number: string;
  customer_id: number;
  total_amount: string;
  status: string;
  created_at: string;
}

// Fetches all sales from the backend
export const getSales = async (): Promise<Sale[]> => {
  const response = await api.get("/api/sales");

  return response.data;
};