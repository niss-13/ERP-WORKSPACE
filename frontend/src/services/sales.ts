import api from "./api";

// One item inside a sale
export interface SaleItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

// Complete sale details
export interface Sale {
  id: number;
  sale_number: string;
  customer_id: number;
  total_amount: string | number;
  status: string;
  created_at: string;
  items?: SaleItem[];
}

// Data required to create a sale
export interface SaleCreate {
  customer_id: number;
  items: {
    product_id: number;
    quantity: number;
    unit_price: number;
  }[];
}

// Fetch all sales
export const getSales = async (): Promise<Sale[]> => {
  const response = await api.get("/api/sales");
  return response.data;
};

// Create a new sale
export const createSale = async (data: SaleCreate) => {
  const response = await api.post("/api/sales", data);
  return response.data;
};

// Update a sale's status
export const updateSaleStatus = async (
  saleId: number,
  status: string
) => {
  const response = await api.patch(
    `/api/sales/${saleId}/status`,
    { status }
  );
  return response.data;
};