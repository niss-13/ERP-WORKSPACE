
import api from "./api";

// One product included in a purchase order.
export interface PurchaseItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  received_quantity: number;
}

// Data required when creating a purchase item.
export interface PurchaseItemCreate {
  product_id: number;
  quantity: number;
  unit_price: number;
}

// Data required to create a purchase order.
export interface PurchaseCreate {
  supplier_id: number;
  items: PurchaseItemCreate[];
}

// Complete purchase order returned by the backend.
export interface Purchase {
  id: number;
  purchase_number: string;
  supplier_id: number;
  total_amount: number;
  status: string;
  created_at: string;
  items: PurchaseItem[];
}

// Fetch all purchase orders.
export const getPurchases = async (): Promise<Purchase[]> => {
  const response = await api.get("/api/purchases/");
  return response.data;
};

// Create a new purchase order.
export const createPurchase = async (
  data: PurchaseCreate
): Promise<Purchase> => {
  const response = await api.post("/api/purchases/", data);
  return response.data;
};

// Update a purchase order's status.
export const updatePurchaseStatus = async (
  purchaseId: number,
  status: string
) => {
  const response = await api.patch(
    `/api/purchases/${purchaseId}/status`,
    { status }
  );

  return response.data;
};

// Receive products from an approved purchase order.
export const receivePurchaseItem = async (
  purchaseId: number,
  itemId: number,
  receivedQuantity: number
) => {
  const response = await api.post(
    `/api/purchases/${purchaseId}/items/${itemId}/receive`,
    { received_quantity: receivedQuantity }
  );

  return response.data;
};
