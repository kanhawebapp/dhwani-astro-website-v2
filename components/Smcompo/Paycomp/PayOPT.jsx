"use client";

import Image from "next/image";
import Script from "next/script";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useMutation } from "@apollo/client/react";
import { gql } from "@apollo/client";
import { downloadPdf } from "@/utils/downloadPdf";
import { CREATE_HEALING_ORDER } from "@/app/graphql/gqlQuery";

const CREATE_ORDER = gql`
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      success
      orderId
      amount
      currency
    }
  }
`;

export const CREATE_PUJA_ORDER = gql`
  mutation CreatePujaOrder($input: CreatePujaOrderInput!) {
    createPujaOrder(input: $input) {
      success
      message
      orderId
      amount
      currency
      bookingId
      pujaTitle
      totalAmount
    }
  }
`;

export const CREATE_DOWNLOAD_REPORT_ORDER = gql`
  mutation CreateDownloadReportOrder($input: CreateDownloadReportOrderInput!) {
    createDownloadReportOrder(input: $input) {
      success
      message
      orderId
      paymentOrderId
      currency
      bookingId
      kundaliProductId
      productName
      productCode
      reportYear
      couponId
      couponCode
      totalAmount
      discount
      cashback
      discountedPrice
      gstRate
      gstAmount
      payableAmount
      amount
      razorpayKeyId
    }
  }
`;
export const DOWNLOAD_KUNDALI_REPORT = gql`
  mutation DownloadKundaliReport($bookingId: ID!) {
    downloadKundaliReport(bookingId: $bookingId) {
      success
      message
      bookingId
      productName
      productCode
      reportYear
      paymentStatus
      reportStatus
      pdfUrl
      downloadCount
      generatedAt
    }
  }
`;
export const DOWNLOAD_MATCHMAKING_REPORT = gql`
  mutation DownloadMatchmakingReport(
    $bookingId: ID!
    $payload: MatchmakingReportInput!
  ) {
    downloadMatchmakingReport(bookingId: $bookingId, payload: $payload) {
      success
      message
      bookingId
      productName
      productCode
      reportYear
      paymentStatus
      reportStatus
      pdfUrl
      downloadCount
      generatedAt
    }
  }
`;
export default function PayOPT({
  type,
  amount,
  oriamount,
  coupon_code,
  coupon_id,
  couponprice,
  coupon_type,
  cashback,
  packid,
  bookingId,
  pujaName,
}) {
  const [geoInfo, setGeoInfo] = useState({
    ip: "",
    city: "",
    state: "",
    country: "",
  });
  const [downloadKundaliReport] = useMutation(DOWNLOAD_KUNDALI_REPORT);
  const [loading, setLoading] = useState(false);
  const [user, setUserData] = useState(null);

  const route = useRouter();

  useEffect(() => {
    const getGeo = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();

        setGeoInfo({
          ip: data.ip || "",
          city: data.city || "",
          state: data.region || "",
          country: data.country_name || "",
        });
      } catch (err) {
        console.error("Geo fetch failed", err);
      }
    };

    getGeo();
  }, []);
  const [downloadMatchmakingReport] = useMutation(DOWNLOAD_MATCHMAKING_REPORT);
  const [createOrder] = useMutation(CREATE_ORDER);
  const [createHealingOrder] = useMutation(CREATE_HEALING_ORDER);
  const [createPujaOrder] = useMutation(CREATE_PUJA_ORDER);

  const [createDownloadReportOrder] = useMutation(CREATE_DOWNLOAD_REPORT_ORDER);

  const payAmount = Number(oriamount || 0);

  const handleCheckout = async () => {
    try {
      setLoading(true);
      let order;
      let razorpayOrderId;
      let razorpayAmount;
      let razorpayKey;
      let currentProductCode = "";
      if (typeof window === "undefined") {
        throw new Error("Browser window not available");
      }
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK is not loaded yet. Please try again.");
      }

      if (type === "RECHARGE") {
        const result = await createOrder({
          variables: {
            input: {
              rechargePackId: packid,
              coupan_code: coupon_code || "",
            },
          },
        });
        order = result?.data?.createOrder;
        razorpayOrderId = order?.orderId;
        razorpayAmount = Number(order?.amount || 0);
        razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      } else if (type === "PUJA") {
        if (!bookingId) {
          throw new Error("Booking ID is required");
        }
        const result = await createPujaOrder({
          variables: {
            input: {
              bookingId,
              couponCode: coupon_code || "",
            },
          },
        });
        order = result?.data?.createPujaOrder;
        razorpayOrderId = order?.orderId;
        razorpayAmount = Number(order?.amount || 0);
        razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      } else if (type === "SERVICE") {
        if (!bookingId) {
          throw new Error("Booking ID is required");
        }
        const result = await createHealingOrder({
          variables: {
            input: {
              bookingId,
              amount: payAmount,
              couponCode: coupon_code || "",
            },
          },
        });
        order = result?.data?.createHealingOrder;
        razorpayOrderId = order?.orderId;
        razorpayAmount = Number(order?.amount || 0);
        razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      } else if (type === "KUNDALI") {
        if (!bookingId) {
          throw new Error("Kundali booking ID is required");
        }

        const result = await createDownloadReportOrder({
          variables: {
            input: {
              bookingId,
              couponCode: coupon_code || "",
            },
          },
        });

        order = result?.data?.createDownloadReportOrder;

        if (!order?.success) {
          throw new Error(
            order?.message || "Unable to create Kundali report order",
          );
        }

        // Get product code directly from API response
        currentProductCode = order?.productCode || "";

        console.log("Kundali Product Code:", currentProductCode);

        razorpayOrderId = order?.orderId;
        razorpayAmount = Number(order?.amount || 0);

        razorpayKey =
          order?.razorpayKeyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      } else {
        throw new Error(`Unsupported payment type: ${type}`);
      }

      if (!order?.success) {
        throw new Error(order?.message || "Error creating order");
      }
      if (!razorpayOrderId) {
        throw new Error("Payment order ID not received from server");
      }
      if (!razorpayOrderId.startsWith("order_")) {
        throw new Error("Invalid Razorpay order ID received from server");
      }
      if (!Number.isSafeInteger(razorpayAmount) || razorpayAmount <= 0) {
        throw new Error("Invalid payment amount received from server");
      }
      if (!razorpayKey) {
        throw new Error("Razorpay key is missing");
      }

      let notes = {};
      if (type === "RECHARGE") {
        notes = {
          userId: user?.id || "",
          rechargePackId: packid,
          couponId: coupon_id || "",
          couponCode: coupon_code || "",
          couponType: coupon_type || "",
          originalAmount: Number(oriamount || 0),
          discount: Number(couponprice || 0),
          cashback: Number(cashback || 0),
          finalAmount: razorpayAmount / 100,
          ipAddress: geoInfo.ip,
          state: geoInfo.state,
          city: geoInfo.city,
          country: geoInfo.country,
          platform: "WEB",
        };
      } else if (type === "KUNDALI") {
        notes = {
          ipAddress: geoInfo.ip || "",
          state: geoInfo.state || "",
          city: geoInfo.city || "",
          country: geoInfo.country || "",
          platform: "WEB",
        };
      } else {
        notes = {
          userId: user?.id || "",
          bookingId,
          couponId: coupon_id || "",
          couponCode: coupon_code || "",
          couponType: coupon_type || "",
          discount: Number(couponprice || 0),
          cashback: Number(cashback || 0),
          originalAmount: Number(oriamount || 0),
          finalAmount: razorpayAmount / 100,
          ipAddress: geoInfo.ip,
          state: geoInfo.state,
          city: geoInfo.city,
          country: geoInfo.country,
          platform: "WEB",
        };
      }

      const notesCount = Object.keys(notes).length;
      // console.log("Payment Type:", type);
      // console.log("Razorpay Order ID:", razorpayOrderId);
      // console.log("Razorpay Amount:", razorpayAmount);
      // console.log("Frontend Razorpay Notes Count:", notesCount);
      if (notesCount > 15) {
        throw new Error("Invalid notes: Razorpay allows a maximum of 15 notes");
      }

      let description = "Healing Service";
      if (type === "RECHARGE") {
        description = "Wallet Recharge";
      } else if (type === "PUJA") {
        description = `Puja Booking - ${order?.pujaTitle || pujaName || ""}`;
      } else if (type === "KUNDALI") {
        description = order?.reportYear
          ? `Kundali PDF Report - ${order.productName} - ${order.reportYear}`
          : `Kundali PDF Report - ${order?.productName || ""}`;
      }

      const options = {
        key: razorpayKey,
        amount: razorpayAmount,
        currency: order.currency || "INR",
        order_id: razorpayOrderId,
        name: "Dhwani Astro LLP",
        description,
        prefill: {
          name: "",
          email: "",
          contact: "",
        },
        notes,

        handler: async function (response) {
          try {
            setLoading(true);

            if (type === "KUNDALI") {
              toast.success("Payment successful! Generating your report...");

              let result;
              let report;

              // MATCHMAKING report
              if (currentProductCode === "MATCHMAKING") {
                console.log("Generating Match Making Report");

                const storedData = sessionStorage.getItem(
                  `matchMakingDetails_${bookingId}`,
                );

                if (!storedData) {
                  throw new Error(
                    "Match Making form details not found in sessionStorage.",
                  );
                }

                const matchMakingPayload = JSON.parse(storedData);

                result = await downloadMatchmakingReport({
                  variables: {
                    bookingId,
                    payload: matchMakingPayload,
                  },
                });

                report = result?.data?.downloadMatchmakingReport;
              } else {
                // All other Kundali reports
                console.log("Generating Normal Kundali Report");

                result = await downloadKundaliReport({
                  variables: {
                    bookingId,
                  },
                });

                report = result?.data?.downloadKundaliReport;
              }

              console.log("Kundali Report Response:", report);

              if (!report?.success) {
                throw new Error(
                  report?.message || "Unable to generate Kundali report",
                );
              }

              if (!report?.pdfUrl) {
                throw new Error("PDF URL not received from server");
              }

              // Generate filename
              const fileName = `${report.productName || "Kundali"}${
                report.reportYear ? `-${report.reportYear}` : ""
              }.pdf`.replace(/\s+/g, "-");

              // Download generated PDF
              await downloadPdf(report.pdfUrl, fileName);

              // Remove stored Match Making details after successful download
              if (currentProductCode === "MATCHMAKING") {
                sessionStorage.removeItem(`matchMakingDetails_${bookingId}`);
              }

              toast.success("Your Kundali PDF is ready!");

              route.push("/");
            } else {
              toast.success("Payment Successful");
              route.push("/");
            }
          } catch (error) {
            console.error("Payment / Report Error:", error);

            toast.error(
              error?.message ||
                "Payment successful, but report download failed.",
            );
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast.error("Payment Cancelled");
          },
        },
        theme: {
          color: "#fff49e",
        },
      };

      const razor = new window.Razorpay(options);

      razor.on("payment.failed", function (response) {
        console.error("Razorpay Payment Failed:", response.error);
        toast.error(
          response.error?.description || "Payment failed. Please try again.",
        );
      });

      razor.open();
    } catch (error) {
      console.error("Checkout Error:", error);
      setLoading(false);
      toast.error(error?.message || "Payment failed");
    }
  };

  return (
    <div className="col-span-2">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <h3 className="mb-4 text-base font-bold text-center sm:text-lg">
        Payment Options
      </h3>

      {loading && (
        <div className="text-center text-purple-600 font-semibold mb-3">
          Processing payment...
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          {
            name: "Paytm",
            icon: "/prblm/pa-1.png",
          },
          {
            name: "Freecharge",
            icon: "/prblm/pa-2.png",
          },
          {
            name: "MobiKwik",
            icon: "/prblm/pa-4n.png",
          },
          {
            name: "Credit/Debit Card",
            icon: "/prblm/pc-a.png",
          },
          {
            name: "Net Banking",
            icon: "/prblm/pa-5.png",
          },
          {
            name: "Rupay UPI",
            icon: "/prblm/pa-6.png",
          },
          {
            name: "GooglePay",
            icon: "/prblm/pg-a.png",
          },
          {
            name: "PhonePay",
            icon: "/prblm/ph-a.png",
          },
          {
            name: "Bhim UPI",
            icon: "/prblm/bh-a.png",
          },
        ].map((method, idx) => (
          <button
            type="button"
            aria-label={`Pay with ${method.name}`}
            disabled={loading}
            onClick={handleCheckout}
            key={idx}
            className="bg-[linear-gradient(to_right,#a65ed677_54%,#ba38cb67_100%)] cursor-pointer rounded-lg p-2 flex flex-col gap-1 items-center hover:scale-105 transition-transform shadow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Image
              src={method.icon}
              alt={method.name}
              width={100}
              height={100}
              className="sm:h-8 sm:w-10.5 h-5.7 w-7"
            />

            <span className="text-xs font-semibold text-center text-white sn:font-bold">
              {method.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
