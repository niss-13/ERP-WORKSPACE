
import api from "./api";

// Customer information returned by the backend
export interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  address: string | null;
}

// Data required to create a customer
export interface CustomerPayload {
  name: string;
  email?: string | null;
  phone: string;
  address?: string | null;
}

// Fetch all customers
export const getCustomers = async (): Promise<Customer[]> => {
  const response = await api.get("/api/customers/");
  return response.data;
};

// Create a new customer
export const createCustomer = async (
  data: CustomerPayload
): Promise<Customer> => {
  const response = await api.post("/api/customers/", data);
  return response.data;
};

// Update an existing customer
export const updateCustomer = async (
  customerId: number,
  data: Partial<CustomerPayload>
): Promise<Customer> => {
  const response = await api.patch(
    `/api/customers/${customerId}`,
    data
  );
  return response.data;
};

// Delete a customer
export const deleteCustomer = async (
  customerId: number
): Promise<void> => {
  await api.delete(`/api/customers/${customerId}`);
};
