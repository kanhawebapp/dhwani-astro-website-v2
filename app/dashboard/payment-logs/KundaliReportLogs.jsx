"use client";

import { useEffect, useRef, useState } from "react";
import { useApolloClient, useLazyQuery } from "@apollo/client/react";

import {
  GET_KUNDALI_REPORT_INVOICE,
  GET_KUNDALI_REPORT_PAYMENT_LOGS,
} from "@/app/graphql/gqlQuery";
import PaymentInvoice from "../PaymentInvoice";

const PAGE_LIMIT = 10;

const EMPTY_FILTERS = {
  productCode: "",
  status: "",
  startDate: "",
  endDate: "",
};

const money = (value, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
};

const formatDate = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  let date;

  if (typeof value === "number" || /^\d+$/.test(String(value))) {
    let timestamp = Number(value);

    if (timestamp < 1e12) {
      timestamp *= 1000;
    }

    date = new Date(timestamp);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusClass = (status) => {
  const value = String(status || "").toUpperCase();

  if (["SUCCESS", "PAID", "COMPLETED", "GENERATED"].includes(value)) {
    return "bg-green-100 text-green-700";
  }

  if (["FAILED", "CANCELLED", "REJECTED"].includes(value)) {
    return "bg-red-100 text-red-700";
  }

  if (["PENDING", "PROCESSING", "INITIATED"].includes(value)) {
    return "bg-yellow-100 text-yellow-700";
  }

  return "bg-gray-100 text-gray-700";
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass(
      status,
    )}`}
  >
    {status || "-"}
  </span>
);

export default function KundaliReportLogs() {
  const client = useApolloClient();

  const [page, setPage] = useState(1);
  const invoiceRef = useRef(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [invoiceData, setInvoiceData] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(null);

  const [filterError, setFilterError] = useState("");

  const [getLogs, { data, loading, error }] = useLazyQuery(
    GET_KUNDALI_REPORT_PAYMENT_LOGS,
    {
      fetchPolicy: "network-only",
      notifyOnNetworkStatusChange: true,
    },
  );

  const fetchLogs = (currentPage, currentFilters) => {
    getLogs({
      variables: {
        page: currentPage,
        limit: PAGE_LIMIT,
        productCode: currentFilters.productCode.trim() || undefined,
        status: currentFilters.status || undefined,
        startDate: currentFilters.startDate || undefined,
        endDate: currentFilters.endDate || undefined,
      },
    });
  };

  useEffect(() => {
    fetchLogs(page, appliedFilters);
  }, [page, appliedFilters]);

  const response = data?.getKudaliReportPaymentLogs;
  const logs = response?.data ?? [];
  const pagination = response?.pagination ?? {};

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFilterError("");
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();

    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate > filters.endDate
    ) {
      setFilterError("Start date cannot be later than end date.");
      return;
    }

    setFilterError("");
    setPage(1);

    setAppliedFilters({
      ...filters,
      productCode: filters.productCode.trim(),
    });
  };

  const handleResetFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
    setAppliedFilters({ ...EMPTY_FILTERS });
    setFilterError("");
    setPage(1);
  };

  const handleRefresh = () => {
    fetchLogs(page, appliedFilters);
  };

  const totalPages = pagination.totalPages ?? 0;
  const totalRecords = pagination.totalRecords ?? 0;
 
const downloadInvoice = async (row) => {
  if (!row?.id) {
    alert("Invoice download is unavailable: payment log ID is missing.");
    return;
  }

  try {
    setInvoiceLoading(row.id);

    const { data: invoiceResponse } = await client.query({
      query: GET_KUNDALI_REPORT_INVOICE,
      variables: {
        transactionId: row.id,
      },
      fetchPolicy: "network-only",
    });

    const invoice = invoiceResponse?.getKundaliReportInvoice;

    if (!invoice) {
      throw new Error("Invoice not found");
    }

    setInvoiceData(invoice);

    // Wait until invoice HTML is rendered
    await new Promise((resolve) => setTimeout(resolve, 500));

    const element = invoiceRef.current;

    if (!element) {
      throw new Error("Invoice element not found");
    }

    // Render invoice as a canvas
    const html2canvas = (await import("html2canvas")).default;
    const { jsPDF } = await import("jspdf");

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      logging: false,
      backgroundColor: "#ffffff",
      scrollX: 0,
      scrollY: 0,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    // Create exactly ONE A4 PDF page
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pageWidth = 210;
    const pageHeight = 297;

    // Preserve aspect ratio and fit canvas inside A4
    const scale = Math.min(
      pageWidth / canvas.width,
      pageHeight / canvas.height
    );

    const imageWidth = canvas.width * scale;
    const imageHeight = canvas.height * scale;

    // Center invoice on the page
    const x = (pageWidth - imageWidth) / 2;
    const y = (pageHeight - imageHeight) / 2;

    const imageData = canvas.toDataURL("image/jpeg", 0.98);

    // Add image only once: no automatic page splitting
    pdf.addImage(
      imageData,
      "JPEG",
      x,
      y,
      imageWidth,
      imageHeight,
      undefined,
      "FAST"
    );

    pdf.save(
      `Invoice-${invoice.invoiceNo || row.invoiceNo || row.id}.pdf`
    );

  } catch (err) {
    console.error("Invoice download error:", err);
    alert(err.message || "Unable to download invoice");
  } finally {
    setInvoiceLoading(null);
    setInvoiceData(null);
  }
};

  return (
    <div className="min-h-screen bg-gray-100 text-black sm:p-6">
      <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
        {/* HEADER */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Kundali Report Payment Logs
            </h1>

            <p className="mt-1 text-[10px] text-gray-500">
              Total records: {totalRecords}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* FILTERS */}
        <form
          onSubmit={handleApplyFilters}
          className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4"
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-800">
              Filter Payment Logs
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* PRODUCT CODE */}
            <div>
              <label
                htmlFor="productCode"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Product Code
              </label>

              <input
                id="productCode"
                name="productCode"
                type="text"
                value={filters.productCode}
                onChange={handleFilterChange}
                placeholder="e.g. VR, HR"
                className="w-full rounded-full border border-gray-300 bg-white px-3 py-2.5 text-sm uppercase outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            {/* PAYMENT STATUS */}
            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Payment Status
              </label>

              <select
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full rounded-full border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="FAILED">Failed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {/* START DATE */}
            <div>
              <label
                htmlFor="startDate"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Start Date
              </label>

              <input
                id="startDate"
                name="startDate"
                type="date"
                value={filters.startDate}
                max={filters.endDate || undefined}
                onChange={handleFilterChange}
                className="w-full rounded-full border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            {/* END DATE */}
            <div>
              <label
                htmlFor="endDate"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                End Date
              </label>

              <input
                id="endDate"
                name="endDate"
                type="date"
                value={filters.endDate}
                min={filters.startDate || undefined}
                onChange={handleFilterChange}
                className="w-full rounded-full border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            {/* ACTIONS */}
            <div className="flex items-end gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-full bg-purple-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-50"
              >
                Apply
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                disabled={loading}
                className="rounded-full border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
              >
                Reset
              </button>
            </div>
          </div>

          {filterError && (
            <p className="mt-3 text-sm text-red-600">{filterError}</p>
          )}

          {/* ACTIVE FILTERS */}
          {(appliedFilters.productCode ||
            appliedFilters.status ||
            appliedFilters.startDate ||
            appliedFilters.endDate) && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-gray-600">Active filters:</span>

              {appliedFilters.productCode && (
                <span className="rounded-full bg-purple-100 px-3 py-1 text-purple-700">
                  Product: {appliedFilters.productCode}
                </span>
              )}

              {appliedFilters.status && (
                <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                  Status: {appliedFilters.status}
                </span>
              )}

              {appliedFilters.startDate && (
                <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                  From: {appliedFilters.startDate}
                </span>
              )}

              {appliedFilters.endDate && (
                <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                  To: {appliedFilters.endDate}
                </span>
              )}
            </div>
          )}
        </form>

        {/* API ERRORS */}
        {response?.success === false && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {response.message || "Unable to fetch Kundali report logs."}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error.message}
          </div>
        )}

        {/* TABLE */}
        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading Kundali report logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
            <p className="font-medium">No Kundali report logs found.</p>
            <p className="mt-1 text-sm">
              Try changing the selected filters or resetting them.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1500px] rounded-2xl text-left text-sm">
              <thead className="bg-purple-100 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Total Paid</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3">Generated At</th>
                  <th className="px-4 py-3">Invoice</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {logs.map((row) => (
                  <tr
                    key={row.id}
                    className="text-xs transition hover:bg-gray-50"
                  >
                    {/* DATE */}

                    {/* CUSTOMER */}
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">
                        {row.name || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        {row.gender || "-"}
                      </p>
                    </td>

                    {/* PRODUCT */}
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">
                        {row.productName || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-purple-600">
                        {row.productCode || "-"}
                      </p>

                      {row.reportYear && (
                        <p className="mt-1 text-[10px] text-gray-500">
                          Year: {row.reportYear}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        title={row.bookingId || ""}
                        className="block max-w-[130px] truncate font-medium text-gray-700"
                      >
                        {row.bookingId.slice(0, 8) || "-"}
                        {/* {row.platform || "-"} */}
                      </span>
                    </td>

                    {/* AMOUNT */}
                    <td className="whitespace-nowrap px-4 py-3">
                      {money(row.amount, row.currency)}
                    </td>

                    {/* PAYABLE */}
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">
                      {money(row.payableAmount, row.currency)}
                    </td>

                    {/* PAYMENT STATUS */}
                    <td className="px-4 py-3">
                      <StatusBadge status={row.paymentStatus || row.status} />
                    </td>

                    {/* GENERATED AT */}
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDate(row.generatedAt)}
                    </td>

                    <td className="px-4 py-3">
                      {/* {row.invoiceNo.slice(0,12) || "-"} */}

                      <button
                        type="button"
                        onClick={() => downloadInvoice(row)}
                        disabled={invoiceLoading !== null}
                        title="Download invoice PDF"
                        aria-label={`Download invoice ${row.invoiceNo || ""}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 transition hover:bg-gray-200 disabled:opacity-50"
                      >
                        {invoiceLoading === row.id ? (
                          <span className="text-xs">...</span>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <path d="m7 10 5 5 5-5" />
                            <path d="M12 15V3" />
                          </svg>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            Showing {logs.length ? (page - 1) * PAGE_LIMIT + 1 : 0}–
            {Math.min((page - 1) * PAGE_LIMIT + logs.length, totalRecords)} of{" "}
            {totalRecords} records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage(1)}
              className="rounded-lg border border-gray-200 px-3 py-1 text-xs disabled:opacity-40"
            >
              {"<<"}
            </button>

            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-gray-200 px-3 py-1 text-xs disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-2 text-xs">
              Page {pagination.currentPage ?? page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={loading || page >= totalPages || !totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-gray-200 px-3 py-1 text-xs disabled:opacity-40"
            >
              Next
            </button>

            <button
              type="button"
              disabled={loading || page >= totalPages || !totalPages}
              onClick={() => setPage(totalPages)}
              className="rounded-lg border border-gray-200 px-3 py-1 text-xs disabled:opacity-40"
            >
              {">>"}
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-10000px",
            top: 0,
            width: "210mm",
            background: "#ffffff",
          }}
        >
          {invoiceData && (
            <PaymentInvoice ref={invoiceRef} data={invoiceData} />
          )}
        </div>
      </div>
    </div>
  );
}
