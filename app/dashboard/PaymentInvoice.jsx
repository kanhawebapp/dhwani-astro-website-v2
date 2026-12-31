"use client";

import Image from "next/image";
import React from "react";

const PaymentInvoice = React.forwardRef(({ data }, ref) => {
  const money = (value) => {
    const num = Number(value || 0);
    return num.toFixed(2);
  };
const formatDate = (value) => {
  if (!value) return "-";

  try {
    let date;

    if (value instanceof Date) {
      date = value;
    } else if (typeof value === "number") {
      // Unix seconds or milliseconds
      date = new Date(
        value < 1e12 ? value * 1000 : value
      );
    } else if (typeof value === "string") {
      const trimmed = value.trim();

      if (!trimmed) return "-";

      // Numeric timestamp string
      if (/^\d+$/.test(trimmed)) {
        const timestamp = Number(trimmed);
        date = new Date(
          timestamp < 1e12 ? timestamp * 1000 : timestamp
        );
      } else {
        date = new Date(trimmed);
      }
    } else {
      return "-";
    }

    if (isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "-";
  }
};
  const numberToWords = (num) => {
    if (!num || Number(num) === 0) return "Zero Rupees Only";

    const ones = [
      "",
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
      "Nine",
      "Ten",
      "Eleven",
      "Twelve",
      "Thirteen",
      "Fourteen",
      "Fifteen",
      "Sixteen",
      "Seventeen",
      "Eighteen",
      "Nineteen",
    ];

    const tens = [
      "",
      "",
      "Twenty",
      "Thirty",
      "Forty",
      "Fifty",
      "Sixty",
      "Seventy",
      "Eighty",
      "Ninety",
    ];

    const convert = (n) => {
      if (n < 20) return ones[n];

      if (n < 100) {
        return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
      }

      if (n < 1000) {
        return (
          ones[Math.floor(n / 100)] +
          " Hundred" +
          (n % 100 ? " " + convert(n % 100) : "")
        );
      }

      return "";
    };

    const convertIndian = (n) => {
      if (n === 0) return "";

      let result = "";

      const crore = Math.floor(n / 10000000);
      n %= 10000000;

      const lakh = Math.floor(n / 100000);
      n %= 100000;

      const thousand = Math.floor(n / 1000);
      n %= 1000;

      const hundred = n;

      if (crore) result += convert(crore) + " Crore ";
      if (lakh) result += convert(lakh) + " Lakh ";
      if (thousand) result += convert(thousand) + " Thousand ";
      if (hundred) result += convert(hundred);

      return result.trim();
    };

    const amount = Number(num);
    const rupees = Math.floor(amount);
    const paise = Math.round((amount - rupees) * 100);

    let result = convertIndian(rupees) + " Rupees";

    if (paise > 0) {
      result += " and " + convert(paise) + " Paise";
    }

    return result + " Only";
  };
  return (
    <>
    <style jsx global>{`
  @page {
    size: A4 portrait;
    margin: 0;
  }

  @media print {
    html,
    body {
      width: 210mm;
      height: 297mm;
      margin: 0 !important;
      padding: 0 !important;
      background: white;
    }

    body {
      display: block;
    }

    .invoice-page {
      width: 210mm !important;
      height: 297mm !important;
      min-height: 0 !important;
      max-height: 297mm !important;
      margin: 0 !important;
      padding: 7mm 9mm !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      page-break-after: avoid !important;
      break-after: avoid !important;
      font-size: 10px !important;
      zoom: 0.90;
    }

    .invoice-page table {
      width: 100%;
      font-size: 9px;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .invoice-page tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }
      .invoice-page {
  overflow: visible !important;
}

.invoice-header {
  overflow: visible !important;
  align-items: start;
}

.invoice-header > div {
  min-height: 100px;
  overflow: visible !important;
}
  }
`}</style>
      <div
        ref={ref}
       className="invoice-page mx-auto box-border w-[210mm] min-h-[297mm] bg-white text-black px-[8mm] py-[7mm] text-[11px]"
        style={{
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div className="flex items-start justify-between">
  <div className="w-[32%] pt-2">
<div
  style={{
    width: "32%",
    paddingTop: "8px",
    height: "auto",
    minHeight: "100px",
    overflow: "visible",
    display: "flex",
    alignItems: "flex-start",
  }}
>
  <Image
    src="/ds-img/logo.webp"
    alt="Dhwani Astro Logo"
    width={150}
    height={100}
    priority
    unoptimized
    style={{
      display: "block",
      width: "130px",
      height: "auto",
      maxWidth: "100%",
      objectFit: "contain",
      objectPosition: "left top",
    }}
  />
</div>
</div>
          <div className="w-[68%] text-right">
            <h1 className="text-[18px] font-bold">Payment Invoice</h1>

            <p className="text-[11px] mt-1">(Original for recipient)</p>

            <p className="font-bold mt-3">DHWANI ASTRO</p>

            <p>Supplier GSTIN: {data.supplierGSTIN || "-"}</p>

            <p>Website: {data.website || "-"}</p>

            <p>E-mail: {data.email || "-"}</p>

            <address className="mt-1 leading-5">
              Address - {data.supplierAddress || "-"}
            </address>
          </div>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-8">
          <div>
            <p className="font-bold mb-2">Customer Address :</p>

            <p>{data.userName || "-"}</p>

            <p>
              {data.city || "-"}
              {data.state ? `,${data.state}` : ""}
              {data.pincode ? `${data.pincode}` : ""}
            </p>

            <p>{data.country || "India"}</p>

            <div className="mt-4">
              <p className="font-bold">Place of Supply :</p>

              <p>{data.placeOfSupply || data.state || ""}</p>
            </div>
          </div>

          <div className="text-right">
            <p>
              <span className="font-bold">Transaction Id :</span>{" "}
              {data.transactionId || "-"}
            </p>

            <p className="mt-2">
              <span className="font-bold">Payment Id :</span>{" "}
              {data.paymentOrderId || data.razorpayOrderId || "-"}
            </p>

            <p className="mt-2">
              <span className="font-bold">Invoice No :</span>{" "}
              {data.invoiceNo || "-"}
            </p>

            <p className="mt-2">
              <span className="font-bold">Date :</span>{" "}
              {formatDate(data.createdAt)}
            </p>
          </div>
        </div>

        {/* =========================================================
          MAIN PAYMENT TABLE
      ========================================================= */}

        <div className="mt-[35px]">
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr className="font-bold text-center">
                <th rowSpan="2" className="border border-black px-2 py-2">
                  Description
                </th>

                <th rowSpan="2" className="border border-black px-2 py-2">
                  Total
                </th>

                <th rowSpan="2" className="border border-black px-2 py-2">
                  Discount
                </th>

                <th rowSpan="2" className="border border-black px-2 py-2">
                  Taxable
                  <br />
                  Value
                </th>

                <th colSpan="2" className="border border-black px-2 py-1">
                  SGST
                </th>

                <th colSpan="2" className="border border-black px-2 py-1">
                  CGST
                </th>

                <th colSpan="2" className="border border-black px-2 py-1">
                  IGST
                </th>
              </tr>

              <tr className="font-bold text-center">
                <th className="border border-black px-2 py-1">Rate</th>

                <th className="border border-black px-2 py-1">Amount</th>

                <th className="border border-black px-2 py-1">Rate</th>

                <th className="border border-black px-2 py-1">Amount</th>

                <th className="border border-black px-2 py-1">Rate</th>

                <th className="border border-black px-2 py-1">Amount</th>
              </tr>
            </thead>

            <tbody>
              {/* Item */}
              <tr>
                <td className="border border-black px-2 py-2">
                  {data.rechargePackName
                    ? "Wallet Recharge"
                    : data.serviceName || "Dhwani Astro Services"}
                </td>

                <td className="border border-black px-2 py-2 text-right">
                  ₹{money(data.amount)}
                </td>

                <td className="border border-black px-2 py-2 text-right">
                  ₹{money(data.discount)}
                </td>

                <td className="border border-black px-2 py-2 text-right">
                  ₹{money(data.taxableAmount)}
                </td>

                <td className="border border-black px-2 py-2 text-center">
                  {data.sgstRate || 0}%
                </td>

                <td className="border border-black px-2 py-2 text-right">
                  ₹{money(data.sgst)}
                </td>

                <td className="border border-black px-2 py-2 text-center">
                  {data.cgstRate || 0}%
                </td>

                <td className="border border-black px-2 py-2 text-right">
                  ₹{money(data.cgst)}
                </td>

                <td className="border border-black px-2 py-2 text-center">
                  {data.igstRate || data.gstRate || 0}%
                </td>

                <td className="border border-black px-2 py-2 text-right">
                  ₹{money(data.igst || data.totalTax)}
                </td>
              </tr>

              {/* Total */}
              <tr className="font-bold">
                <td
                  colSpan="4"
                  className="border border-black px-2 py-1 text-right"
                >
                  Total
                </td>

                <td
                  colSpan="2"
                  className="border border-black px-2 py-1 text-right"
                >
                  ₹{money(data.sgst)}
                </td>

                <td
                  colSpan="2"
                  className="border border-black px-2 py-1 text-right"
                >
                  ₹{money(data.cgst)}
                </td>

                <td
                  colSpan="2"
                  className="border border-black px-2 py-1 text-right"
                >
                  ₹{money(data.igst || data.totalTax)}
                </td>
              </tr>

              {/* Total Tax */}
              <tr className="font-bold">
                <td
                  colSpan="8"
                  className="border border-black px-2 py-1 text-right"
                >
                  Total Tax
                </td>

                <td
                  colSpan="2"
                  className="border border-black px-2 py-1 text-right"
                >
                  INR {money(data.totalTax)}
                </td>
              </tr>

              {/* Total Amount */}
              <tr className="font-bold">
                <td
                  colSpan="8"
                  className="border border-black px-2 py-1 text-right"
                >
                  Total amount
                </td>

                <td
                  colSpan="2"
                  className="border border-black px-2 py-1 text-right"
                >
                  INR {money(data.totalAmount || data.amount)}
                </td>
              </tr>

              {/* Amount in words */}
              <tr className="font-bold">
                <td
                  colSpan="8"
                  className="border border-black px-2 py-1 text-right"
                >
                  Total amount (in words)
                </td>

                <td
                  colSpan="2"
                  className="border border-black px-2 py-1 text-right"
                >
                  {numberToWords(data.totalAmount ?? data.amount ?? 0)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-1">
          <p className="font-bold mb-1">Other details:</p>

          <div className="grid grid-cols-[220px_20px_1fr] leading-6">
            <span>HSN/SAC</span>
            <span>:</span>
            <span>{data.hsnSac || "999799"}</span>

            <span>Whether tax is payable on reverse charge basis</span>
            <span>:</span>
            <span>{data.reverseCharge === true ? "Yes" : "No"}</span>

            <span>PAN Number</span>
            <span>:</span>
            <span>{data.panNumber || "-"}</span>
          </div>
        </div>

        <div className="mt-[30px] text-[11px]">
          This is a computer generated invoice, No signatures required
        </div>
      </div>
    </>
  );
});

PaymentInvoice.displayName = "PaymentInvoice";

export default PaymentInvoice;
