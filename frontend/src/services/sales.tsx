
import api from "./api";

// One product included in a sale.
export interface SaleItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

// Product information submitted when creating a sale.
export interface SaleItemCreate {
  product_id: number;
  quantity: number;
  unit_price: number;
}

// Data required to create a sale.
export interface SaleCreate {
  customer_id: number;
  items: SaleItemCreate[];
}

// Complete sale returned by the backend.
export interface Sale {
  id: number;
  sale_number: string;
  customer_id: number;
  total_amount: number;
  status: string;
  created_at: string;
  items: SaleItem[];
}

// Fetch all sales.
export const getSales = async (): Promise<Sale[]> => {
  const response = await api.get("/api/sales/");
  return response.data;
};

// Create a new sale.
export const createSale = async (
  data: SaleCreate
): Promise<Sale> => {
  const response = await api.post("/api/sales/", data);
  return response.data;
};

// Update the status of a sale.
export const updateSaleStatus = async (
  saleId: number,
  status: string
): Promise<Sale> => {
  const response = await api.patch(
    `/api/sales/${saleId}/status`,
    { status }
  );

  return response.data;
};
