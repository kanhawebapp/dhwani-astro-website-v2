"use client";

import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { REPORT_CONFIG } from "./reportConfig";
import PdfReportForm from "./PdfReportForm";
import MatchMakingReportForm from "./MatchMakingReportForm";

const GET_KUNDALI_PRODUCTS = gql`
  query GetKundaliProducts {
    getKundaliProducts {
      data {
        id
        name
        code
        category
        description
        image
        price
        isActive
      }
      totalCount
    }
  }
`;

export default function PdfReportPage({ code }) {
  const reportCode = String(code || "").toUpperCase();

  const { data, loading, error } = useQuery(GET_KUNDALI_PRODUCTS, {
    fetchPolicy: "cache-and-network",
  });

  if (loading && !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
          <p className="mt-4 text-sm text-gray-500">
            Loading your report...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800">
            Unable to load report
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Please try again later.
          </p>
        </div>
      </div>
    );
  }

  const products = data?.getKundaliProducts?.data || [];

  const product = products.find(
    (item) => item.code?.toUpperCase() === reportCode && item.isActive,
  );

  const config = REPORT_CONFIG[reportCode];

  if (!product || !config) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl">📄</div>

          <h1 className="mt-4 text-2xl font-bold text-gray-800">
            Report Not Found
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            This report is currently unavailable.
          </p>
        </div>
      </div>
    );
  }

 if (reportCode === "MATCHMAKING") {
  return (
    <MatchMakingReportForm
      report={config}
      product={product}
    />
  );
}

return (
  <PdfReportForm
    report={config}
    product={product}
  />
);
}