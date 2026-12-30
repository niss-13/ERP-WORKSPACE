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

// Fill in your business details. Empty fields are not printed.
const SELLER = {
  name: "ERP Workspace",
  address: "", // e.g. "12 MG Road, Indore, Madhya Pradesh 452001"
  phone: "",
  email: "",
  gstin: "",
  bank: "", // e.g. "Bank: HDFC | A/c: 000000 | IFSC: HDFC0000000"
};

const num = (v: number | string) => Number(v) || 0;

// Built-in PDF fonts have no rupee symbol, so amounts are labelled "Rs."
const money = (v: number) =>
  v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const date = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen",
  "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

// Indian numbering system: thousand, lakh, crore.
const words = (n: number): string => {
  if (n < 20) return ONES[n];
  if (n < 100) return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(" ");
  const units: [number, string][] = [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"], [100, "Hundred"]];
  const [size, label] = units.find(([s]) => n >= s)!;
  return [words(Math.floor(n / size)), label, words(n % size)].filter(Boolean).join(" ");
};

const amountInWords = (value: number) => {
  const paise = Math.round(value * 100);
  const r = Math.floor(paise / 100);
  const p = paise % 100;
  return `Rupees ${words(r) || "Zero"}${p ? ` and ${words(p)} Paise` : ""} Only`;
};

// Generate and download an invoice as a PDF.
const downloadInvoicePDF = (invoice: Invoice) => {
  const doc = new jsPDF();
  const L = 10, R = 200, MID = 118, BOTTOM = 282;
  const total = num(invoice.total_amount);
  const paid = num(invoice.paid_amount);
  const balance = Math.max(total - paid, 0);

  const text = (value: string | string[], x: number, y: number, size = 9, bold = false,
    align: "left" | "center" | "right" = "left") => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(0);
    doc.text(value, x, y, { align });
  };
  const wrap = (value: string, width: number, size = 9, bold = false): string[] => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    return doc.splitTextToSize(value, width);
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => doc.line(x1, y1, x2, y2);
  const pen = () => { doc.setDrawColor(0); doc.setLineWidth(0.3); };
  pen();

  // Title
  text("INVOICE", 105, 17, 14, true, "center");
  line(L, 21, R, 21);

  // Seller and customer (left)
  let y = 28;
  text(SELLER.name, L + 3, y, 14, true);
  y += 5;
  [SELLER.address, SELLER.phone && `Phone: ${SELLER.phone}`, SELLER.email,
    SELLER.gstin && `GSTIN: ${SELLER.gstin}`].filter(Boolean).forEach((v) => {
    const l = wrap(v as string, MID - L - 6);
    text(l, L + 3, y);
    y += l.length * 4.3;
  });
  const split = Math.max(y + 1, 45);
  line(L, split, MID, split);
  text("Bill To:", L + 3, split + 6);
  const name = wrap(invoice.customer.customer_name, MID - L - 6, 10.5, true);
  text(name, L + 3, split + 12, 10.5, true);
  y = split + 12 + name.length * 4.8;
  [invoice.customer.email, invoice.customer.phone && `Phone: ${invoice.customer.phone}`]
    .filter(Boolean).forEach((v) => {
      const l = wrap(v as string, MID - L - 6);
      text(l, L + 3, y);
      y += l.length * 4.3;
    });
  const headerEnd = Math.max(y + 1, split + 30);

  // Invoice details (right)
  line(MID, 21, MID, headerEnd);
  const cell = (headerEnd - 21) / 4;
  [["Invoice No.", invoice.invoice_number], ["Invoice Date", date(invoice.invoice_date)],
    ["Sale Reference", `#${invoice.sale_id}`], ["Payment Status", invoice.payment_status]]
    .forEach(([label, value], i) => {
      const top = 21 + i * cell;
      if (i) line(MID, top, R, top);
      text(label, MID + 3, top + cell / 2 + 1.2);
      text(value, R - 3, top + cell / 2 + 1.2, 9.5, true, "right");
    });

  // Items: blank space runs down to the total, like a printed bill book.
  const X = [L, 22, 120, 138, 168, R];
  autoTable(doc, {
    startY: headerEnd,
    margin: { left: L, right: L, top: 12, bottom: 297 - BOTTOM },
    head: [["S.No", "Description of Goods", "Qty", "Rate (Rs.)", "Amount (Rs.)"]],
    body: invoice.items.map((item, i) => [String(i + 1), item.product_name,
      String(item.quantity), money(num(item.unit_price)), money(num(item.subtotal))]),
    theme: "plain",
    styles: { fontSize: 9, textColor: 0, cellPadding: 2.5, lineColor: 0,
      lineWidth: { left: 0.3, right: 0.3 }, overflow: "linebreak" },
    headStyles: { fontStyle: "bold", halign: "center", lineWidth: 0.3, fillColor: [232, 232, 232] },
    columnStyles: { 0: { cellWidth: 12, halign: "center" }, 1: { cellWidth: 98 },
      2: { cellWidth: 18, halign: "center" }, 3: { cellWidth: 30, halign: "right" },
      4: { cellWidth: 32, halign: "right" } },
  });

  pen();
  let end = (doc as any).lastAutoTable.finalY;
  const FOOT = 82; // height of totals, words and signature
  if (end > BOTTOM - FOOT) {
    line(L, end, R, end);
    doc.addPage();
    pen();
    end = 12;
    line(L, end, R, end);
  }
  const t = BOTTOM - FOOT;
  X.forEach((x) => line(x, end, x, t));

  // Totals
  [["Total", total], ["Amount Paid", paid], ["Balance Due", balance]].forEach(([label, value], i) => {
    const top = t + i * 9;
    line(L, top, R, top);
    text(label as string, 165, top + 6, 10, i !== 1, "right");
    text(money(value as number), R - 2.5, top + 6, 10, i !== 1, "right");
  });
  line(168, t, 168, t + 27);
  line(L, t + 27, R, t + 27);

  text("Amount in words:", L + 3, t + 33);
  text(wrap(amountInWords(total), R - L - 6, 10, true), L + 3, t + 39, 10, true);
  line(L, t + 49, R, t + 49);

  // Bank details or terms (left), signature (right)
  line(MID, t + 49, MID, BOTTOM);
  if (SELLER.bank) {
    text("Bank Details:", L + 3, t + 55, 9, true);
    text(wrap(SELLER.bank, MID - L - 6), L + 3, t + 61);
  }
  text(`For ${SELLER.name}`, R - 3, t + 55, 9, true, "right");
  text("Authorised Signatory", R - 3, BOTTOM - 4, 9, false, "right");

  // Outer border and page number
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    pen();
    doc.rect(L, p === 1 ? 10 : 12, R - L, BOTTOM - (p === 1 ? 10 : 12));
    text(`Page ${p} of ${pages}`, R, BOTTOM + 6, 8, false, "right");
  }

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
                        <div className="max-w-[220px] whitespace-normal break-words">
                          {invoice.customer.customer_name}
                        </div>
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

      {/* Invoice preview modal (matches the PDF layout) */}
      {selectedInvoice && (() => {
        const total = toNumber(selectedInvoice.total_amount);
        const paid = toNumber(selectedInvoice.paid_amount);
        const balance = Math.max(total - paid, 0);
        const { customer } = selectedInvoice;
        const th = "border-r border-black px-2 py-2 last:border-r-0";
        const td = "border-r border-black px-2 py-2 align-top last:border-r-0";

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="flex max-h-[90vh] w-full max-w-3xl flex-col bg-white">
              <div className="flex items-center justify-between border-b border-[#E5DCE5] px-5 py-3">
                <h2 className="text-sm font-medium text-[#514354]">
                  {selectedInvoice.invoice_number}
                </h2>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  title="Close"
                  className="text-[#806F80] hover:text-[#514354]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="overflow-auto p-5">
                <div className="min-w-[600px] border border-black text-xs text-black">
                  <div className="border-b border-black py-2 text-center text-lg font-bold">
                    INVOICE
                  </div>

                  <div className="grid grid-cols-[3fr_2fr] border-b border-black">
                    <div className="border-r border-black">
                      <div className="space-y-1 border-b border-black p-3">
                        <p className="text-lg font-bold">{SELLER.name}</p>
                        {SELLER.address && <p>{SELLER.address}</p>}
                        {SELLER.phone && <p>Phone: {SELLER.phone}</p>}
                        {SELLER.email && <p>{SELLER.email}</p>}
                        {SELLER.gstin && <p>GSTIN: {SELLER.gstin}</p>}
                      </div>
                      <div className="space-y-1 break-words p-3">
                        <p>Bill To:</p>
                        <p className="text-sm font-bold">{customer.customer_name}</p>
                        {customer.email && <p>{customer.email}</p>}
                        {customer.phone && <p>Phone: {customer.phone}</p>}
                      </div>
                    </div>

                    <div className="flex flex-col divide-y divide-black">
                      {[
                        ["Invoice No.", selectedInvoice.invoice_number],
                        ["Invoice Date", date(selectedInvoice.invoice_date)],
                        ["Sale Reference", `#${selectedInvoice.sale_id}`],
                        ["Payment Status", selectedInvoice.payment_status],
                      ].map(([label, value]) => (
                        <div key={label} className="flex flex-1 items-center justify-between gap-2 px-3 py-2">
                          <span>{label}</span>
                          <span className="font-bold">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <table className="w-full border-b border-black">
                    <thead className="border-b border-black bg-[#E8E8E8]">
                      <tr>
                        <th className={`${th} w-12`}>S.No</th>
                        <th className={th}>Description of Goods</th>
                        <th className={`${th} w-14`}>Qty</th>
                        <th className={`${th} w-28 text-right`}>Rate (Rs.)</th>
                        <th className={`${th} w-28 text-right`}>Amount (Rs.)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.items.map((item, index) => (
                        <tr key={`${item.product_id}-${index}`}>
                          <td className={`${td} text-center`}>{index + 1}</td>
                          <td className={td}>{item.product_name}</td>
                          <td className={`${td} text-center`}>{item.quantity}</td>
                          <td className={`${td} text-right`}>{money(toNumber(item.unit_price))}</td>
                          <td className={`${td} text-right`}>{money(toNumber(item.subtotal))}</td>
                        </tr>
                      ))}
                      {/* Blank space, like a printed bill book */}
                      <tr className="h-32">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <td key={i} className={td} />
                        ))}
                      </tr>
                    </tbody>
                  </table>

                  {([
                    ["Total", total],
                    ["Amount Paid", paid],
                    ["Balance Due", balance],
                  ] as const).map(([label, value]) => (
                    <div
                      key={label}
                      className={`flex border-b border-black ${label === "Amount Paid" ? "" : "font-bold"}`}
                    >
                      <span className="flex-1 border-r border-black px-2 py-2 text-right">{label}</span>
                      <span className="w-28 px-2 py-2 text-right">{money(value)}</span>
                    </div>
                  ))}

                  <div className="border-b border-black p-3">
                    <p>Amount in words:</p>
                    <p className="mt-1 text-sm font-bold">{amountInWords(total)}</p>
                  </div>

                  <div className="grid grid-cols-[3fr_2fr]">
                    <div className="border-r border-black p-3">
                      {SELLER.bank && (
                        <>
                          <p className="font-bold">Bank Details:</p>
                          <p className="mt-1">{SELLER.bank}</p>
                        </>
                      )}
                    </div>
                    <div className="flex h-24 flex-col justify-between p-3 text-right">
                      <p className="font-bold">For {SELLER.name}</p>
                      <p>Authorised Signatory</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#E5DCE5] p-4 sm:flex-row">
                <button
                  onClick={() => downloadInvoicePDF(selectedInvoice)}
                  className="flex flex-1 items-center justify-center gap-2 border border-[#D7C4DB] px-4 py-3 text-sm font-medium text-[#76577D] hover:bg-[#F8F5F2]"
                >
                  <Download size={16} />
                  Download PDF
                </button>

                {balance > 0 && (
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
        );
      })()}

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