
import api from "./api";

// Individual product displayed on an invoice
export interface InvoiceItem {
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number | string;
  subtotal: number | string;
}

// Customer information displayed on an invoice
export interface InvoiceCustomer {
  customer_id: number;
  customer_name: string;
  email: string | null;
  phone: string;
}

// Complete invoice information
export interface Invoice {
  id: number;
  sale_id: number;
  invoice_number: string;
  invoice_date: string;
  total_amount: number | string;
  payment_status: string;
  paid_amount: number | string;
  customer: InvoiceCustomer;
  items: InvoiceItem[];
}

// Response after recording a payment
export interface InvoicePaymentResponse {
  message: string;
  invoice_number: string;
  total_amount: number | string;
  paid_amount: number | string;
  remaining_amount: number | string;
  payment_status: string;
}

// Fetch all invoices
export const getInvoices = async (): Promise<Invoice[]> => {
  const response = await api.get("/api/invoices/");
  return response.data;
};

// Fetch one invoice using its ID
export const getInvoice = async (
  invoiceId: number
): Promise<Invoice> => {
  const response = await api.get("/api/invoices/", {
    params: { invoice_id: invoiceId },
  });
  return response.data;
};

// Record a payment against an invoice
export const recordInvoicePayment = async (
  invoiceId: number,
  amount: number
): Promise<InvoicePaymentResponse> => {
  const response = await api.patch(
    `/api/invoices/${invoiceId}/payment`,
    { amount }
  );

  return response.data;
};
