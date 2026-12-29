import api from "./api";

// Supplier information returned by the backend
export interface Supplier {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  company_name: string | null;
  address: string | null;
}

// Data required to create a supplier
export interface SupplierPayload {
  name: string;
  email?: string | null;
  phone: string;
  company_name?: string | null;
  address?: string | null;
}

// Fetch all suppliers
export const getSuppliers = async (): Promise<Supplier[]> => {
  const response = await api.get("/api/suppliers/");
  return response.data;
};

// Add a new supplier
export const createSupplier = async (
  data: SupplierPayload
): Promise<Supplier> => {
  const response = await api.post("/api/suppliers/", data);
  return response.data;
};

// Update an existing supplier
export const updateSupplier = async (
  supplierId: number,
  data: Partial<SupplierPayload>
): Promise<Supplier> => {
  const response = await api.patch(`/api/suppliers/${supplierId}`, data);
  return response.data;
};

// Delete a supplier
export const deleteSupplier = async (
  supplierId: number
): Promise<void> => {
  await api.delete(`/api/suppliers/${supplierId}`);
};