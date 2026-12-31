"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CustomInput from "@/components/Custom/CustomInput";
import Select from "react-select";
import LocationSelector from "@/app/common/LocationSelector";
import CustomButton from "@/components/Custom/CustomButton";
import { useMutation } from "@apollo/client/react";
import { gql } from "@apollo/client";
export const CREATE_KUNDALI_BOOKING = gql`
  mutation CreateKundaliBooking($input: CreateKundaliBookingInput!) {
    createKundaliBooking(input: $input) {
      id
      userId
      kundaliProductId
      name
      gender
      dob
      tob
      pob
      latitude
      longitude
      timezone
      language
      productName
      productCode
      reportYear
      amount
      paymentStatus
      reportStatus
      canDownload
      createdAt
      updatedAt
    }
  }
`;
const CURRENT_YEAR = new Date().getFullYear();

const DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}));

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
].map((month, index) => ({
  value: String(index + 1),
  label: month,
}));

const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1960 + 1 },
  (_, i) => ({
    value: String(CURRENT_YEAR - i),
    label: String(CURRENT_YEAR - i),
  }),
);

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => ({
  value: String(i).padStart(2, "0"),
  label: String(i).padStart(2, "0"),
}));

const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => ({
  value: String(i).padStart(2, "0"),
  label: String(i).padStart(2, "0"),
}));

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];

const CHART_OPTIONS = [
  { value: "north_indian", label: "North Indian" },
  { value: "south_indian", label: "South Indian" },
  { value: "east_indian", label: "East Indian" },
];

const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
];

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 40,
    borderRadius: 40,
    border: state.isFocused
      ? "1px solid rgba(147, 51, 234, 0.55)"
      : "1px solid rgba(255,255,255,0.75)",
    background: "rgba(255,255,255,0.58)",
    backdropFilter: "blur(14px)",
    boxShadow: state.isFocused
      ? "0 0 0 4px rgba(147,51,234,0.10)"
      : "inset 0 1px 3px rgba(255,255,255,.9), 0 8px 20px rgba(88,45,120,.06)",
    cursor: "pointer",
    transition: "all .25s ease",
    "&:hover": {
      borderColor: "rgba(147,51,234,.45)",
    },
  }),

  menuList: (base) => ({
    ...base,
    maxHeight: 260,
    padding: 6,
  }),

  menu: (base) => ({
    ...base,
    borderRadius: 16,
    overflow: "hidden",
    background: "rgba(255,255,255,.96)",
    zIndex: 999999,
  }),

  placeholder: (base) => ({
    ...base,
    color: "#8b7b96",
  }),

  singleValue: (base) => ({
    ...base,
    color: "#34253d",
    fontWeight: 500,
  }),

  input: (base) => ({
    ...base,
    color: "#34253d",
  }),

  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#9333ea"
      : state.isFocused
        ? "#f3e8ff"
        : "#fff",
    color: state.isSelected ? "#fff" : "#34253d",
    cursor: "pointer",
    borderRadius: 10,
    margin: "2px 0",
    padding: "10px 12px",
  }),

  menuPortal: (base) => ({
    ...base,
    zIndex: 999999,
  }),

  indicatorSeparator: () => ({
    display: "none",
  }),

  dropdownIndicator: (base) => ({
    ...base,
    color: "#9333ea",
  }),
};

const formatBirthPlace = (value) =>
  String(value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part && !/^(undefined|null)$/i.test(part))
    .join(", ");

const formatTimezone = (value) => {
  if (value == null || String(value).trim() === "") {
    throw new Error("Timezone is required");
  }
  const text = String(value).trim();
  if (/^[+-](?:0[0-9]|1[0-3]):[0-5][0-9]$|^[+-]14:00$/.test(text)) {
    return text;
  }
  const offset = Number(text);
  if (!Number.isFinite(offset) || Math.abs(offset) > 14) {
    throw new Error("Invalid timezone");
  }
  const totalMinutes = Math.round(Math.abs(offset) * 60);
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const minutes = String(totalMinutes % 60).padStart(2, "0");
  return `${offset < 0 ? "-" : "+"}${hours}:${minutes}`;
};

const DEFAULT_REPORT = {
  code: "",
  chartStyle: "north_indian",
  badge: "Personalized Kundali Report",
  heading: "Discover Your Cosmic Blueprint",
  formHeading: "Enter Your Birth Details",
  formDescription:
    "Fill in your birth details to generate your personalized report.",
  buttonText: "Review Details",
  modalHeading: "Review Your Details",
  showChartStyle: true,
  showLanguage: true,
};

export default function PdfReportForm({ report, product }) {
  const router = useRouter();
  const reportConfig = { ...DEFAULT_REPORT, ...(report || {}) };
  const productConfig = product || {};

  const isVarshaphal = ["VR", "VARSHAPHAL", "VARSHAPHAL_REPORT"].includes(
    String(productConfig.code || reportConfig.code || "")
      .trim()
      .toUpperCase(),
  );

  const [formData, setFormData] = useState({
    name: "",
    day: "",
    month: "",
    year: "",
    hour: "",
    min: "",
    gender: "",
    birthplace: "",
    lat: "",
    lon: "",
    tzone: 5.5,
  });

  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const [reportOptions, setReportOptions] = useState({
    chartStyle: reportConfig.chartStyle || "north_indian",
    language: "en",
    varshaphalYear: String(CURRENT_YEAR),
  });
  const [createKundaliBooking, { loading: isBookingLoading }] = useMutation(
    CREATE_KUNDALI_BOOKING,
  );
  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleChange = (e) => {
    updateField(e.target.name, e.target.value);
  };

  const handleLocationSelect = (data) => {
    if (!data) return;

    setFormData((prev) => ({
      ...prev,
      birthplace: formatBirthPlace(
        [data.city, data.state, data.country].join(", "),
      ),
      lat:
        data.latitude == null || data.latitude === ""
          ? ""
          : Number(data.latitude),
      lon:
        data.longitude == null || data.longitude === ""
          ? ""
          : Number(data.longitude),
      tzone: 5.5,
    }));
  };

  const handleReportOptionChange = (field, value) => {
    setReportOptions((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.day ||
      !formData.month ||
      !formData.year ||
      formData.hour === "" ||
      formData.min === "" ||
      !formData.gender ||
      !formData.birthplace ||
      formData.lat === "" ||
      formData.lon === ""
    ) {
      alert("Please fill in all birth details.");
      return;
    }

    setIsReviewOpen(true);
  };

  const handleContinueToPayment = async () => {
    try {
      if (!productConfig?.id) {
        throw new Error("Please select Kundali product");
      }

      let reportYear = null;

      if (isVarshaphal) {
        if (!reportOptions.varshaphalYear) {
          throw new Error("Please select report year");
        }

        reportYear = Number(reportOptions.varshaphalYear);

        if (
          !Number.isInteger(reportYear) ||
          reportYear < 1900 ||
          reportYear > 2100
        ) {
          throw new Error("Invalid report year");
        }
      }

      const dob = `${formData.year}-${String(formData.month).padStart(2, "0")}-${String(formData.day).padStart(2, "0")}`;

      const birthDate = new Date(`${dob}T00:00:00Z`);

      if (
        !Number.isFinite(birthDate.getTime()) ||
        birthDate.toISOString().slice(0, 10) !== dob ||
        dob > new Date().toISOString().slice(0, 10)
      ) {
        throw new Error("Invalid date of birth");
      }

      const tob = `${String(formData.hour).padStart(2, "0")}:${String(
        formData.min,
      ).padStart(2, "0")}`;

      const input = {
        kundaliProductId: productConfig.id,
        name: formData.name.trim(),
        gender: formData.gender || null,
        dob,
        tob,
        pob: formatBirthPlace(formData.birthplace),
        latitude: Number(formData.lat),
        longitude: Number(formData.lon),
        timezone: formatTimezone(formData.tzone),
        language: reportOptions.language || "en",
        reportYear,
      };

      if (
        !input.pob ||
        formData.lat === "" ||
        formData.lon === "" ||
        !Number.isFinite(input.latitude) ||
        Math.abs(input.latitude) > 90 ||
        !Number.isFinite(input.longitude) ||
        Math.abs(input.longitude) > 180
      ) {
        throw new Error("Please select a valid birth location");
      }

      // CREATE BOOKING
      const { data } = await createKundaliBooking({
        variables: {
          input,
        },
      });

      const booking = data?.createKundaliBooking;

      if (!booking?.id) {
        throw new Error("Failed to create Kundali booking");
      }

      console.log("Booking ID:", booking.id);
      console.log("Product Code:", booking.productCode);
      console.log("Report Year:", booking.reportYear);
      console.log("Amount:", booking.amount);

      setIsReviewOpen(false);

      // REDIRECT TO PAYMENT PAGE
      router.push(`/buy-kundali/payment-options/${booking.id}`);
    } catch (error) {
      console.error("Create Kundali Booking Error:", error);

      alert(
        error?.message || "Something went wrong while creating your booking.",
      );
    }
  };

  const monthName =
    MONTH_OPTIONS.find((item) => item.value === formData.month)?.label || "";

  const birthDate =
    formData.day && formData.month && formData.year
      ? `${formData.day} ${monthName}, ${formData.year}`
      : "";

  const birthTime =
    formData.hour !== "" && formData.min !== ""
      ? `${formData.hour}:${formData.min}`
      : "";

  const varshaphalYearOptions = Array.from({ length: 6 }, (_, index) => {
    const year = CURRENT_YEAR + index;
    const startMonth = monthName || "January";

    return {
      value: String(year),
      label: `${startMonth} ${year} - ${startMonth} ${year + 1}`,
    };
  });

  return (
    <section className="relative w-full overflow-hidden bg-white text-[#24152d]">
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="absolute right-[-120px] top-40 h-96 w-96 rounded-full bg-yellow-200/45 blur-3xl" />
        <div className="absolute left-[40%] top-[45%] h-72 w-72 rounded-full bg-purple-200/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <div className="relative overflow-hidden rounded-[30px] border border-white/70 bg-gradient-to-br from-pink-100/85 via-white/75 to-yellow-100/90 shadow-[0_25px_70px_rgba(80,40,100,.12)] backdrop-blur-xl">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-purple-300/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-yellow-300/25 blur-3xl" />

          <div className="relative grid items-center gap-10 px-5 py-8 sm:px-10 lg:grid-cols-2 lg:px-14 lg:py-14">
            {/* LEFT CONTENT */}
            <div className="relative z-10">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-200/70 bg-white/60 px-4 py-2 text-xs font-semibold text-purple-700 shadow-sm backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-purple-500" />
                {reportConfig.badge}
              </div>

              <h1 className="max-w-[650px] text-2xl font-bold leading-tight tracking-tight text-[#2b1735] sm:text-4xl">
                {reportConfig.heading}
              </h1>

              <div className="mt-5 h-1 w-24 rounded-full bg-gradient-to-r from-purple-800 via-pink-800 to-yellow-400" />

              {/* DESCRIPTION FROM GRAPHQL API */}
              <p className="mt-6 max-w-[600px] text-base leading-7 text-[#66576d] sm:text-lg">
                {productConfig.description ||
                  `Discover your personalized ${productConfig.name || "Kundali Report"} based on your birth details and planetary positions.`}
              </p>

              <p className="mt-4 max-w-[570px] text-sm leading-6 text-[#7b6d82]">
                Enter your birth details to generate your personalized
                astrological report.
              </p>

              <div className="mt-8 grid max-w-[620px] grid-cols-3 overflow-hidden rounded-2xl border border-white/70 bg-white/45 shadow-sm backdrop-blur-xl">
                <div className="px-3 py-4 text-center sm:px-5">
                  <div className="text-xl font-bold text-purple-700 sm:text-2xl">
                    {isVarshaphal ? "12" : "12"}
                  </div>
                  <div className="mt-1 text-[10px] text-[#75677c] sm:text-xs">
                    {isVarshaphal ? "Months" : "Houses"}
                  </div>
                </div>

                <div className="border-x border-purple-200/50 px-3 py-4 text-center sm:px-5">
                  <div className="text-xl font-bold text-purple-700 sm:text-2xl">
                    {isVarshaphal ? "1 Year" : "Life"}
                  </div>
                  <div className="mt-1 text-[10px] text-[#75677c] sm:text-xs">
                    {isVarshaphal ? "Forecast" : "Analysis"}
                  </div>
                </div>

                <div className="px-3 py-4 text-center sm:px-5">
                  <div className="text-xl font-bold text-purple-700 sm:text-2xl">
                    PDF
                  </div>
                  <div className="mt-1 text-[10px] text-[#75677c] sm:text-xs">
                    Detailed Report
                  </div>
                </div>
              </div>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/70 px-5 py-3 shadow-sm">
                <span className="text-sm text-gray-600">Report Price</span>
                <span className="text-lg font-bold text-purple-700">
                  ₹{Number(productConfig.price || 0).toFixed(0)}
                </span>
              </div>
            </div>

            {/* RIGHT FORM */}
            <div className="relative z-10">
              <div className="absolute inset-4 rounded-[32px] bg-purple-400/30 blur-2xl" />

              <div className="relative overflow-visible rounded-[30px] border-2 border-purple-200 bg-white/45 p-5 shadow-[0_25px_70px_rgba(74,38,95,.16)] backdrop-blur-2xl sm:p-7">
                <div className="relative mb-5 text-center">
                  <h2 className="text-lg font-bold text-[#3a1b4b] sm:text-xl">
                    {reportConfig.formHeading}
                  </h2>

                  <p className="mt-2 text-xs text-[#817187]">
                    {reportConfig.formDescription}
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="relative z-20 flex flex-col gap-5"
                >
                  {/* NAME */}
                  <div className="space-y-2">
                    <label className="ml-1 text-sm font-semibold text-[#38243f]">
                      Name
                    </label>

                    <CustomInput
                      name="name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="rounded-2xl border border-white/80 bg-white/60 px-4 py-2 text-[#38243f] shadow-sm backdrop-blur-md outline-none transition-all placeholder:text-[#9a8da0] focus:border-purple-300 focus:ring-4 focus:ring-purple-300/15"
                    />
                  </div>

                  {/* GENDER */}
                  <div className="space-y-2">
                    <label className="ml-1 text-sm font-semibold text-[#38243f]">
                      Gender
                    </label>

                    <Select
                      options={GENDER_OPTIONS}
                      placeholder="Select Gender"
                      styles={selectStyles}
                      menuPortalTarget={
                        typeof window !== "undefined" ? document.body : null
                      }
                      menuPosition="fixed"
                      value={GENDER_OPTIONS.find(
                        (x) => x.value === formData.gender,
                      )}
                      onChange={(option) =>
                        updateField("gender", option?.value || "")
                      }
                    />
                  </div>

                  {/* DATE OF BIRTH */}
                  <div className="space-y-2">
                    <label className="ml-1 text-sm font-semibold text-[#38243f]">
                      Date of Birth
                    </label>

                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                      <Select
                        options={DAY_OPTIONS}
                        placeholder="Day"
                        styles={selectStyles}
                        menuPortalTarget={
                          typeof window !== "undefined" ? document.body : null
                        }
                        menuPosition="fixed"
                        value={DAY_OPTIONS.find(
                          (x) => x.value === formData.day,
                        )}
                        onChange={(option) =>
                          updateField("day", option?.value || "")
                        }
                      />

                      <Select
                        options={MONTH_OPTIONS}
                        placeholder="Month"
                        styles={selectStyles}
                        menuPortalTarget={
                          typeof window !== "undefined" ? document.body : null
                        }
                        menuPosition="fixed"
                        value={MONTH_OPTIONS.find(
                          (x) => x.value === formData.month,
                        )}
                        onChange={(option) =>
                          updateField("month", option?.value || "")
                        }
                      />

                      <Select
                        options={YEAR_OPTIONS}
                        placeholder="Year"
                        styles={selectStyles}
                        menuPortalTarget={
                          typeof window !== "undefined" ? document.body : null
                        }
                        menuPosition="fixed"
                        value={YEAR_OPTIONS.find(
                          (x) => x.value === formData.year,
                        )}
                        onChange={(option) =>
                          updateField("year", option?.value || "")
                        }
                      />
                    </div>
                  </div>

                  {/* TIME OF BIRTH */}
                  <div className="space-y-2">
                    <label className="ml-1 text-sm font-semibold text-[#38243f]">
                      Time of Birth
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <Select
                        options={HOUR_OPTIONS}
                        placeholder="🕐 Hour"
                        styles={selectStyles}
                        menuPortalTarget={
                          typeof window !== "undefined" ? document.body : null
                        }
                        menuPosition="fixed"
                        value={HOUR_OPTIONS.find(
                          (x) => x.value === formData.hour,
                        )}
                        onChange={(option) =>
                          updateField("hour", option?.value || "")
                        }
                      />

                      <Select
                        options={MINUTE_OPTIONS}
                        placeholder="🕑 Minute"
                        styles={selectStyles}
                        menuPortalTarget={
                          typeof window !== "undefined" ? document.body : null
                        }
                        menuPosition="fixed"
                        value={MINUTE_OPTIONS.find(
                          (x) => x.value === formData.min,
                        )}
                        onChange={(option) =>
                          updateField("min", option?.value || "")
                        }
                      />
                    </div>
                  </div>

                  {/* BIRTH PLACE */}
                  <div className="relative z-[100] space-y-2">
                    <label className="ml-1 text-sm font-semibold text-[#38243f]">
                      Birth Place
                    </label>

                    <div className="relative z-[100] rounded-2xl border border-white/80 bg-white/55 shadow-sm backdrop-blur-md">
                      <LocationSelector
                        placeholder="Search your birth place"
                        onSelect={handleLocationSelect}
                      />
                    </div>
                  </div>

                  <CustomButton
                    type="submit"
                    className="group relative mt-2 w-full cursor-pointer overflow-hidden rounded-full border border-white/50 bg-linear-to-r from-purple-600 via-purple-500 to-pink-500 px-6 py-4 text-sm font-bold tracking-wide text-white shadow-[0_14px_30px_rgba(126,34,206,.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(126,34,206,.32)] active:translate-y-0"
                  >
                    <span className="relative">{reportConfig.buttonText}</span>
                  </CustomButton>

                  <p className="text-center text-[11px] text-[#8a7a91]">
                    ✦ Your personalized {productConfig.name || "Kundali Report"}
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* REVIEW MODAL */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5">
          <div className="relative max-h-[92vh] w-full max-w-[950px] overflow-y-auto rounded-2xl bg-white shadow-2xl sm:rounded-[28px]">
            {/* HEADER */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 sm:px-8">
              <div>
                <h2 className="text-sm font-bold text-[#354052] sm:text-xl">
                  {reportConfig.modalHeading}
                </h2>

                <p className="mt-1 text-xs text-purple-600">
                  {productConfig.name || "Kundali Report"} · ₹
                  {Number(productConfig.price || 0).toFixed(0)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600 transition hover:bg-gray-200"
              >
                &times;
              </button>
            </div>

            <div className="space-y-6 px-4 py-6 sm:px-7 sm:py-6">
              {/* USER DETAILS */}
              <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
                <div>
                  <div className="relative rounded-xl bg-gradient-to-br from-purple-200 via-yellow-100 to-indigo-200 p-5 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setIsReviewOpen(false)}
                      className="absolute right-3 top-3 rounded-full bg-purple-500 px-3 py-1.5 text-[10px] font-bold text-white underline hover:bg-purple-600"
                    >
                      EDIT
                    </button>

                    <h3 className="mb-3 pr-16 text-sm font-bold text-gray-800">
                      {formData.name}
                    </h3>

                    <div className="space-y-3 text-xs font-semibold text-gray-700 sm:text-sm">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                        <span>{birthDate}</span>
                        <span>{birthTime}</span>
                      </div>

                      <div className="flex items-start gap-2">
                        <span>📍</span>
                        <span>{formData.birthplace}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span>👤</span>
                        <span className="capitalize">{formData.gender}</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-gray-500">
                    Please verify your birth details before continuing.
                  </p>
                </div>

                {/* REPORT OPTIONS */}
                <div className="space-y-6">
                  {reportConfig.showChartStyle && (
                    <div>
                      <h3 className="mb-4 text-lg font-bold text-[#354052]">
                        Select Chart Type
                      </h3>

                      <div className="flex flex-wrap gap-3">
                        {CHART_OPTIONS.map((chart) => {
                          const selected =
                            reportOptions.chartStyle === chart.value;

                          return (
                            <button
                              key={chart.value}
                              type="button"
                              onClick={() =>
                                handleReportOptionChange(
                                  "chartStyle",
                                  chart.value,
                                )
                              }
                              className={`rounded-xl border p-3 text-xs font-semibold transition ${
                                selected
                                  ? "border-purple-500 bg-purple-50 text-purple-700"
                                  : "border-gray-200 bg-white text-gray-600 hover:border-purple-300"
                              }`}
                            >
                              {chart.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {reportConfig.showLanguage && (
                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#354052]">
                        Report Language
                      </label>

                      <Select
                        options={LANGUAGE_OPTIONS}
                        value={LANGUAGE_OPTIONS.find(
                          (item) => item.value === reportOptions.language,
                        )}
                        onChange={(option) =>
                          handleReportOptionChange(
                            "language",
                            option?.value || "en",
                          )
                        }
                        styles={selectStyles}
                        menuPortalTarget={
                          typeof window !== "undefined" ? document.body : null
                        }
                        menuPosition="fixed"
                        isSearchable={false}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* VARSHAPHAL YEAR - VR ONLY */}
              {isVarshaphal && (
                <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-4">
                  <label className="mb-3 block text-sm font-bold text-[#354052]">
                    Select Varshaphal Year
                  </label>

                  <Select
                    options={varshaphalYearOptions}
                    value={varshaphalYearOptions.find(
                      (item) => item.value === reportOptions.varshaphalYear,
                    )}
                    onChange={(option) =>
                      handleReportOptionChange(
                        "varshaphalYear",
                        option?.value || String(CURRENT_YEAR),
                      )
                    }
                    styles={selectStyles}
                    menuPortalTarget={
                      typeof window !== "undefined" ? document.body : null
                    }
                    menuPosition="fixed"
                    isSearchable={false}
                  />

                  <p className="mt-3 text-xs leading-5 text-gray-600">
                    Select the year carefully. The Varshaphal report will cover
                    your birth month of the selected year to the corresponding
                    month of the following year.
                  </p>
                </div>
              )}

              {/* PRICE */}
              <div className="flex items-center justify-between rounded-xl border border-purple-100 bg-purple-50 p-4">
                <span className="text-sm font-semibold text-gray-700">
                  {productConfig.name || "Kundali Report"}
                </span>

                <span className="text-xl font-bold text-purple-700">
                  ₹{Number(productConfig.price || 0).toFixed(0)}
                </span>
              </div>

              {/* CONTINUE */}
              <div className="border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={handleContinueToPayment}
                  disabled={isBookingLoading}
                  className="w-full rounded-full bg-gradient-to-r from-purple-700 via-purple-600 to-pink-500 px-6 py-4 text-sm font-bold tracking-wide text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isBookingLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Creating Booking...
                    </span>
                  ) : (
                    "CONTINUE TO PAYMENT"
                  )}
                </button>

                <p className="mt-3 text-center text-xs text-gray-500">
                  Review your report preferences before proceeding.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
