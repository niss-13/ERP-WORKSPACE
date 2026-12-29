import { useEffect, useState, FormEvent } from "react";
import {
  FileText,
  IndianRupee,
  Wallet,
  Clock,
  Search,
  Eye,
  CreditCard,
  X,
  CalendarDays,
  User,
  Package,
  Phone,
  Mail,
  Download,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { useAuth } from "../context/AuthContext";
import {
  getInvoices,
  recordInvoicePayment,
  Invoice,
} from "../services/invoices";

// Convert API values safely into numbers.
const toNumber = (value: number | string) => Number(value) || 0;

// Format currency for the application.
const formatCurrency = (value: number | string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(toNumber(value));

// Format invoice dates.
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Generate and download an invoice as a PDF.
const downloadInvoicePDF = (invoice: Invoice) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const total = toNumber(invoice.total_amount);
  const paid = toNumber(invoice.paid_amount);
  const balance = total - paid;

  // Invoice heading.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(81, 67, 84);
  doc.text("INVOICE", 15, 22);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(invoice.invoice_number, 15, 30);

  doc.setTextColor(100, 90, 100);
  doc.text(
    `Invoice Date: ${formatDate(invoice.invoice_date)}`,
    pageWidth - 15,
    22,
    { align: "right" }
  );
  doc.text(`Sale ID: ${invoice.sale_id}`, pageWidth - 15, 30, {
    align: "right",
  });

  // Divider below the heading.
  doc.setDrawColor(215, 196, 219);
  doc.line(15, 37, pageWidth - 15, 37);

  // Customer information.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(81, 67, 84);
  doc.text("Bill To", 15, 49);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(invoice.customer.customer_name, 15, 57);
  doc.text(invoice.customer.email || "No email provided", 15, 64);
  doc.text(invoice.customer.phone, 15, 71);

  // Invoice product table.
  autoTable(doc, {
    startY: 82,
    head: [["Product", "Quantity", "Unit Price", "Subtotal"]],
    body: invoice.items.map((item) => [
      item.product_name,
      String(item.quantity),
      `INR ${toNumber(item.unit_price).toFixed(2)}`,
      `INR ${toNumber(item.subtotal).toFixed(2)}`,
    ]),
    theme: "grid",
    headStyles: {
      fillColor: [118, 87, 125],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    bodyStyles: {
      textColor: [81, 67, 84],
      fontSize: 9,
    },
    styles: {
      cellPadding: 4,
    },
    columnStyles: {
      1: { halign: "center" },
      2: { halign: "right" },
      3: { halign: "right" },
    },
  });

  // Payment summary.
  const tableEndY =
    (doc as any).lastAutoTable?.finalY ?? 90;

  let summaryY = tableEndY + 15;

  if (summaryY + 40 > pageHeight - 20) {
    doc.addPage();
    summaryY = 25;
  }

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);

  doc.text("Total Amount", 125, summaryY);
  doc.text(`INR ${total.toFixed(2)}`, pageWidth - 15, summaryY, {
    align: "right",
  });

  doc.text("Amount Paid", 125, summaryY + 9);
  doc.setTextColor(87, 116, 90);
  doc.text(`INR ${paid.toFixed(2)}`, pageWidth - 15, summaryY + 9, {
    align: "right",
  });

  doc.setDrawColor(215, 196, 219);
  doc.line(125, summaryY + 14, pageWidth - 15, summaryY + 14);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(81, 67, 84);

  doc.text("Remaining Balance", 125, summaryY + 23);
  doc.text(`INR ${balance.toFixed(2)}`, pageWidth - 15, summaryY + 23, {
    align: "right",
  });

  doc.setFont("helvetica", "normal");
  doc.text(`Payment Status: ${invoice.payment_status}`, 15, summaryY + 23);

  // Add footer to every PDF page.
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(140, 130, 140);

    doc.text(
      "Generated from ERP Management System",
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
  }

  // Save the PDF using the invoice number.
  doc.save(`${invoice.invoice_number}.pdf`);
};

export default function Invoices() {
  const { user } = useAuth();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedInvoice, setSelectedInvoice] =
    useState<Invoice | null>(null);

  const [paymentInvoice, setPaymentInvoice] =
    useState<Invoice | null>(null);

  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load invoices from the backend.
  const loadInvoices = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getInvoices();
      setInvoices(data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Unable to load invoices."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  // Only Admin and Manager can access invoices.
  if (user?.role !== "Admin" && user?.role !== "Manager") {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-[#514354]">
          Access Restricted
        </h2>
        <p className="mt-2 text-sm text-[#806F80]">
          You do not have permission to view invoices.
        </p>
      </div>
    );
  }

  // Filter invoices using search and payment status.
  const filteredInvoices = invoices.filter((invoice) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      invoice.invoice_number.toLowerCase().includes(search) ||
      invoice.customer.customer_name.toLowerCase().includes(search) ||
      String(invoice.sale_id).includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      invoice.payment_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate overview values.
  const totalRevenue = invoices.reduce(
    (sum, invoice) => sum + toNumber(invoice.total_amount),
    0
  );

  const totalReceived = invoices.reduce(
    (sum, invoice) => sum + toNumber(invoice.paid_amount),
    0
  );

  const outstandingBalance = totalRevenue - totalReceived;

  // Open the payment modal.
  const openPaymentModal = (invoice: Invoice) => {
    setPaymentInvoice(invoice);
    setPaymentAmount("");
    setPaymentError("");
  };

  // Record a payment against an invoice.
  const handleRecordPayment = async (e: FormEvent) => {
    e.preventDefault();

    if (!paymentInvoice) return;

    const amount = Number(paymentAmount);
    const total = toNumber(paymentInvoice.total_amount);
    const paid = toNumber(paymentInvoice.paid_amount);
    const remaining = total - paid;

    if (!amount || amount <= 0) {
      setPaymentError("Enter a valid payment amount.");
      return;
    }

    if (amount > remaining) {
      setPaymentError(
        `Payment cannot exceed the remaining balance of ${formatCurrency(
          remaining
        )}.`
      );
      return;
    }

    try {
      setPaymentLoading(true);
      setPaymentError("");

      await recordInvoicePayment(paymentInvoice.id, amount);

      setPaymentInvoice(null);
      setPaymentAmount("");
      setSuccessMessage("Payment recorded successfully.");

      await loadInvoices();

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      setPaymentError(
        err.response?.data?.detail || "Unable to record payment."
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  // Reusable payment status styling.
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-[#DFE9DE] text-[#57745A] border-[#C7D8C5]";

      case "Partially Paid":
        return "bg-[#F1E7D4] text-[#987746] border-[#E3D3B6]";

      default:
        return "bg-[#F1DFDA] text-[#A36F67] border-[#E4C9C1]";
    }
  };

  return (
    <div className="space-y-7 p-6">

      {/* Page heading */}
      <div>
        <h1 className="font-serif text-3xl italic text-[#514354]">
          Invoices
        </h1>
        <p className="mt-1 text-sm text-[#806F80]">
          Manage invoices, track payments and monitor outstanding balances.
        </p>
      </div>

      {/* Success and error messages */}
      {successMessage && (
        <div className="border border-[#C7D8C5] bg-[#DFE9DE] px-4 py-3 text-sm text-[#57745A]">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3 text-sm text-[#A36F67]">
          {error}
        </div>
      )}

      {/* Invoice overview cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <div className="border border-[#D7C4DB] bg-[#E8DCEB] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#76577D]">
              Total Invoices
            </p>
            <FileText size={19} strokeWidth={1.7} className="text-[#76577D]" />
          </div>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-[#514354]">
            {invoices.length}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#76577D]">
            Generated invoices
          </p>
        </div>

        <div className="border border-[#C7D8C5] bg-[#DFE9DE] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#57745A]">
              Total Revenue
            </p>
            <IndianRupee size={19} strokeWidth={1.7} className="text-[#57745A]" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-[#514354]">
            {formatCurrency(totalRevenue)}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#57745A]">
            Value of all invoices
          </p>
        </div>

        <div className="border border-[#C7D8C5] bg-[#DFE9DE] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#57745A]">
              Amount Received
            </p>
            <Wallet size={19} strokeWidth={1.7} className="text-[#57745A]" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-[#514354]">
            {formatCurrency(totalReceived)}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#57745A]">
            Payments collected
          </p>
        </div>

        <div className="border border-[#E4C9C1] bg-[#F1DFDA] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#A36F67]">
              Outstanding Balance
            </p>
            <Clock size={19} strokeWidth={1.7} className="text-[#A36F67]" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-[#514354]">
            {formatCurrency(outstandingBalance)}
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#A36F67]">
            Pending payments
          </p>
        </div>

      </div>

      {/* Invoice directory */}
      <div className="border border-[#E5DCE5] bg-white">

        <div className="flex flex-col gap-4 border-b border-[#E5DCE5] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl italic text-[#514354]">
              Invoice Directory
            </h2>
            <p className="mt-1 text-xs text-[#806F80]">
              View invoices and manage customer payments.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A789F]"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search invoices..."
                className="w-full border border-[#D7C4DB] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#9A789F] sm:w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-[#D7C4DB] px-3 py-2 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>

          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#806F80]">
            Loading invoices...
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="p-12 text-center">
            <FileText
              size={30}
              strokeWidth={1.5}
              className="mx-auto text-[#9A789F]"
            />
            <p className="mt-3 text-sm font-medium text-[#514354]">
              No invoices found
            </p>
            <p className="mt-1 text-xs text-[#806F80]">
              Invoices will appear here after sales are confirmed.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">

              <thead className="bg-[#F8F5F2]">
                <tr className="text-xs font-medium text-[#76577D]">
                  <th className="px-5 py-4">Invoice</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Paid</th>
                  <th className="px-5 py-4">Balance</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EEE7EE]">
                {filteredInvoices.map((invoice) => {
                  const total = toNumber(invoice.total_amount);
                  const paid = toNumber(invoice.paid_amount);
                  const balance = total - paid;

                  return (
                    <tr
                      key={invoice.id}
                      className="text-sm transition-colors hover:bg-[#FBF9F8]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#514354]">
                          {invoice.invoice_number}
                        </p>
                        <p className="mt-1 text-xs text-[#9A789F]">
                          Sale #{invoice.sale_id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-[#514354]">
                        {invoice.customer.customer_name}
                      </td>

                      <td className="px-5 py-4 text-[#806F80]">
                        {formatDate(invoice.invoice_date)}
                      </td>

                      <td className="px-5 py-4 font-medium tabular-nums text-[#514354]">
                        {formatCurrency(total)}
                      </td>

                      <td className="px-5 py-4 tabular-nums text-[#57745A]">
                        {formatCurrency(paid)}
                      </td>

                      <td className="px-5 py-4 tabular-nums text-[#A36F67]">
                        {formatCurrency(balance)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex border px-2.5 py-1 text-xs font-medium ${getStatusStyle(
                            invoice.payment_status
                          )}`}
                        >
                          {invoice.payment_status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-4">

                          <button
                            onClick={() => setSelectedInvoice(invoice)}
                            title="View invoice"
                            className="text-[#76577D] hover:text-[#514354]"
                          >
                            <Eye size={17} strokeWidth={1.7} />
                          </button>

                          {/* Download invoice PDF directly from the table */}
                          <button
                            onClick={() => downloadInvoicePDF(invoice)}
                            title="Download invoice PDF"
                            className="text-[#76577D] hover:text-[#514354]"
                          >
                            <Download size={17} strokeWidth={1.7} />
                          </button>

                          {balance > 0 && (
                            <button
                              onClick={() => openPaymentModal(invoice)}
                              title="Record payment"
                              className="text-[#57745A] hover:text-[#3E5C42]"
                            >
                              <CreditCard size={17} strokeWidth={1.7} />
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

        <div className="border-t border-[#E5DCE5] px-5 py-3 text-xs text-[#806F80]">
          Showing {filteredInvoices.length} of {invoices.length} invoices
        </div>

      </div>

      {/* Invoice details modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white">

            <div className="flex items-center justify-between border-b border-[#E5DCE5] p-5">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  Invoice Details
                </h2>
                <p className="mt-1 text-xs text-[#806F80]">
                  {selectedInvoice.invoice_number}
                </p>
              </div>

              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-[#806F80] hover:text-[#514354]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">

              {/* Customer and invoice information */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div className="border border-[#E5DCE5] p-4">
                  <div className="mb-3 flex items-center gap-2 text-[#76577D]">
                    <User size={17} />
                    <h3 className="text-sm font-medium">Customer Details</h3>
                  </div>

                  <p className="font-medium text-[#514354]">
                    {selectedInvoice.customer.customer_name}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-xs text-[#806F80]">
                    <Mail size={14} />
                    {selectedInvoice.customer.email || "No email provided"}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-xs text-[#806F80]">
                    <Phone size={14} />
                    {selectedInvoice.customer.phone}
                  </p>
                </div>

                <div className="border border-[#E5DCE5] p-4">
                  <div className="mb-3 flex items-center gap-2 text-[#76577D]">
                    <CalendarDays size={17} />
                    <h3 className="text-sm font-medium">Invoice Information</h3>
                  </div>

                  <p className="text-xs text-[#806F80]">
                    Invoice Number
                  </p>
                  <p className="mt-1 font-medium text-[#514354]">
                    {selectedInvoice.invoice_number}
                  </p>

                  <p className="mt-3 text-xs text-[#806F80]">
                    Invoice Date
                  </p>
                  <p className="mt-1 text-sm text-[#514354]">
                    {formatDate(selectedInvoice.invoice_date)}
                  </p>

                  <p className="mt-3 text-xs text-[#806F80]">
                    Related Sale
                  </p>
                  <p className="mt-1 text-sm text-[#514354]">
                    Sale #{selectedInvoice.sale_id}
                  </p>
                </div>

              </div>

              {/* Invoice items */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Package size={17} className="text-[#76577D]" />
                  <h3 className="text-sm font-medium text-[#514354]">
                    Invoice Items
                  </h3>
                </div>

                <div className="overflow-x-auto border border-[#E5DCE5]">
                  <table className="w-full min-w-[450px] text-left text-sm">
                    <thead className="bg-[#F8F5F2] text-xs text-[#76577D]">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Quantity</th>
                        <th className="px-4 py-3">Unit Price</th>
                        <th className="px-4 py-3">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#EEE7EE]">
                      {selectedInvoice.items.map((item, index) => (
                        <tr key={`${item.product_id}-${index}`}>
                          <td className="px-4 py-3 text-[#514354]">
                            {item.product_name}
                          </td>
                          <td className="px-4 py-3 text-[#806F80]">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-[#806F80]">
                            {formatCurrency(item.unit_price)}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#514354]">
                            {formatCurrency(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment summary */}
              <div className="ml-auto max-w-sm space-y-3 border border-[#E5DCE5] p-4">

                <div className="flex justify-between text-sm">
                  <span className="text-[#806F80]">Total Amount</span>
                  <span className="font-medium text-[#514354]">
                    {formatCurrency(selectedInvoice.total_amount)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-[#806F80]">Amount Paid</span>
                  <span className="font-medium text-[#57745A]">
                    {formatCurrency(selectedInvoice.paid_amount)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-[#E5DCE5] pt-3 text-sm">
                  <span className="font-medium text-[#514354]">
                    Remaining Balance
                  </span>
                  <span className="font-semibold text-[#A36F67]">
                    {formatCurrency(
                      toNumber(selectedInvoice.total_amount) -
                        toNumber(selectedInvoice.paid_amount)
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#806F80]">
                    Payment Status
                  </span>
                  <span
                    className={`border px-2.5 py-1 text-xs font-medium ${getStatusStyle(
                      selectedInvoice.payment_status
                    )}`}
                  >
                    {selectedInvoice.payment_status}
                  </span>
                </div>

              </div>

              {/* Download PDF and payment actions */}
              <div className="flex flex-col gap-3 sm:flex-row">

                <button
                  onClick={() => downloadInvoicePDF(selectedInvoice)}
                  className="flex flex-1 items-center justify-center gap-2 border border-[#D7C4DB] px-4 py-3 text-sm font-medium text-[#76577D] hover:bg-[#F8F5F2]"
                >
                  <Download size={16} />
                  Download PDF
                </button>

                {toNumber(selectedInvoice.total_amount) >
                  toNumber(selectedInvoice.paid_amount) && (
                  <button
                    onClick={() => {
                      openPaymentModal(selectedInvoice);
                      setSelectedInvoice(null);
                    }}
                    className="flex-1 bg-[#76577D] px-4 py-3 text-sm font-medium text-white hover:bg-[#624568]"
                  >
                    Record Payment
                  </button>
                )}

              </div>

            </div>
          </div>
        </div>
      )}

      {/* Record payment modal */}
      {paymentInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white">

            <div className="flex items-center justify-between border-b border-[#E5DCE5] p-5">
              <div>
                <h2 className="font-serif text-xl italic text-[#514354]">
                  Record Payment
                </h2>
                <p className="mt-1 text-xs text-[#806F80]">
                  {paymentInvoice.invoice_number}
                </p>
              </div>

              <button
                onClick={() => setPaymentInvoice(null)}
                className="text-[#806F80] hover:text-[#514354]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-5 p-5">

              <div className="border border-[#D7C4DB] bg-[#F8F5F2] p-4">
                <p className="text-xs text-[#806F80]">
                  Remaining Balance
                </p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-[#514354]">
                  {formatCurrency(
                    toNumber(paymentInvoice.total_amount) -
                      toNumber(paymentInvoice.paid_amount)
                  )}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-[#514354]">
                  Payment Amount (INR)
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={
                    toNumber(paymentInvoice.total_amount) -
                    toNumber(paymentInvoice.paid_amount)
                  }
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter payment amount"
                  required
                  className="w-full border border-[#D7C4DB] px-4 py-3 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
                />
              </div>

              {paymentError && (
                <p className="border border-[#E4C9C1] bg-[#F1DFDA] px-3 py-2 text-xs text-[#A36F67]">
                  {paymentError}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentInvoice(null)}
                  className="flex-1 border border-[#D7C4DB] px-4 py-3 text-sm font-medium text-[#76577D] hover:bg-[#F8F5F2]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={paymentLoading}
                  className="flex-1 bg-[#76577D] px-4 py-3 text-sm font-medium text-white hover:bg-[#624568] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paymentLoading ? "Saving..." : "Confirm Payment"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}