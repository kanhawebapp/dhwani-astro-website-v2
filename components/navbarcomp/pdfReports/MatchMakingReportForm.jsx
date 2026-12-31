
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Select from "react-select";
import CustomInput from "@/components/Custom/CustomInput";
import LocationSelector from "@/app/common/LocationSelector";
import CustomButton from "@/components/Custom/CustomButton";
import { CREATE_KUNDALI_BOOKING } from "./PdfReportForm";
import { useMutation } from "@apollo/client/react";

const CURRENT_YEAR = new Date().getFullYear();

const DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}));

const MONTH_OPTIONS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
].map((month, i) => ({
  value: String(i + 1),
  label: month,
}));

const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1900 + 1 },
  (_, i) => ({
    value: String(CURRENT_YEAR - i),
    label: String(CURRENT_YEAR - i),
  })
);

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => ({
  value: String(i).padStart(2, "0"),
  label: String(i).padStart(2, "0"),
}));

const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => ({
  value: String(i).padStart(2, "0"),
  label: String(i).padStart(2, "0"),
}));

const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
];

const CHART_OPTIONS = [
  { value: "NORTH_INDIAN", label: "North Indian" },
  { value: "SOUTH_INDIAN", label: "South Indian" },
  { value: "EAST_INDIAN", label: "East Indian" },
];

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 42,
    borderRadius: 14,
    border: state.isFocused
      ? "1px solid #9333ea"
      : "1px solid #e9d5ff",
    background: "#ffffff",
    boxShadow: "none",
    cursor: "pointer",
    "&:hover": {
      borderColor: "#9333ea",
    },
  }),

  menuPortal: (base) => ({
    ...base,
    zIndex: 999999,
  }),

  menu: (base) => ({
    ...base,
    borderRadius: 12,
    overflow: "hidden",
    zIndex: 999999,
  }),

  option: (base, state) => ({
    ...base,
    cursor: "pointer",
    backgroundColor: state.isSelected
      ? "#9333ea"
      : state.isFocused
        ? "#f3e8ff"
        : "#fff",
    color: state.isSelected ? "#fff" : "#34253d",
  }),

  indicatorSeparator: () => ({
    display: "none",
  }),
};

const createInitialPartner = () => ({
  firstName: "",
  lastName: "",
  day: "",
  month: "",
  year: "",
  hour: "",
  minute: "",
  birthplace: "",
  latitude: "",
  longitude: "",
  timezone: 5.5,
});

const formatPlace = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .join(", ");


const formatTimezone = (value) => {
  const totalMinutes = Math.round(Number(value) * 60);

  const sign = totalMinutes >= 0 ? "+" : "-";
  const absoluteMinutes = Math.abs(totalMinutes);

  const hours = Math.floor(absoluteMinutes / 60);
  const minutes = absoluteMinutes % 60;

  return `${sign}${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}`;
};

const createMatchMakingPayload = ({
  male,
  female,
  options,
}) => {
  return {
    // Male details
    m_first_name: male.firstName.trim(),
    m_last_name: male.lastName.trim(),
    m_day: Number(male.day),
    m_month: Number(male.month),
    m_year: Number(male.year),
    m_hour: Number(male.hour),
    m_minute: Number(male.minute),
    m_latitude: Number(male.latitude),
    m_longitude: Number(male.longitude),
    m_timezone: Number(male.timezone),
    m_place: formatPlace(male.birthplace),

    // Female details
    f_first_name: female.firstName.trim(),
    f_last_name: female.lastName.trim(),
    f_day: Number(female.day),
    f_month: Number(female.month),
    f_year: Number(female.year),
    f_hour: Number(female.hour),
    f_minute: Number(female.minute),
    f_latitude: Number(female.latitude),
    f_longitude: Number(female.longitude),
    f_timezone: Number(female.timezone),
    f_place: formatPlace(female.birthplace),

    // Report preferences
    language: options.language,
    ashtakoot: Boolean(options.ashtakoot),
    dashakoot: Boolean(options.dashakoot),
    papasamyam: Boolean(options.papasamyam),
    chart_style: options.chart_style,

  };
};
const validatePartner = (partner, person = "") => {
  const requiredFields = [
    "firstName",
    "lastName",
    "day",
    "month",
    "year",
    "hour",
    "minute",
    "birthplace",
    "latitude",
    "longitude",
    "timezone",
  ];

  for (const field of requiredFields) {
    if (
      partner[field] === "" ||
      partner[field] === null ||
      partner[field] === undefined
    ) {
      throw new Error(
        `Please complete all ${person} birth details.`
      );
    }
  }

  const dob = `${partner.year}-${String(partner.month).padStart(
    2,
    "0"
  )}-${String(partner.day).padStart(2, "0")}`;

  const date = new Date(`${dob}T00:00:00Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dob ||
    dob > new Date().toISOString().slice(0, 10)
  ) {
    throw new Error("Please enter a valid date of birth.");
  }

  const latitude = Number(partner.latitude);
  const longitude = Number(partner.longitude);
  const timezone = Number(partner.timezone);

  if (
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    !Number.isFinite(longitude) ||
    Math.abs(longitude) > 180 ||
    !Number.isFinite(timezone) ||
    Math.abs(timezone) > 14
  ) {
    throw new Error("Invalid birth location or timezone.");
  }

  return {
    dob,
    tob: `${String(partner.hour).padStart(2, "0")}:${String(
      partner.minute
    ).padStart(2, "0")}`,
    latitude,
    longitude,
    timezone: formatTimezone(timezone),
    pob: formatPlace(partner.birthplace),
    name: `${partner.firstName.trim()} ${partner.lastName.trim()}`.trim(),
  };
};

// Create payload according to CreateKundaliBookingInput.
const createBookingPayload = (partner, productId) => {
  if (!productId) {
    throw new Error("Kundali product ID is missing.");
  }

  const details = validatePartner(partner, "male");

  return {
    kundaliProductId: productId,
    name: details.name,
    dob: details.dob,
    tob: details.tob,
    pob: details.pob,
    latitude: details.latitude,
    longitude: details.longitude,
    timezone: details.timezone,
  };
};

function PartnerCard({
  title,
  subtitle,
  partner,
  onChange,
  onLocationSelect,
  theme,
}) {
  const update = (field, value) => {
    onChange({
      ...partner,
      [field]: value,
    });
  };

  const selectProps = {
    styles: selectStyles,
    menuPortalTarget:
      typeof document !== "undefined" ? document.body : null,
    menuPosition: "fixed",
    isSearchable: true,
  };

  const FieldLabel = ({ children }) => (
    <label className="mb-2 block text-sm font-semibold text-[#38243f]">
      {children}
    </label>
  );

  return (
    <div
      className={`overflow-visible rounded-[24px] border ${theme.border} bg-white/90 p-5 shadow-[0_12px_35px_rgba(80,40,100,.07)] sm:p-7`}
    >
      <div className="mb-7 flex items-center gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${theme.iconBg} text-2xl`}
        >
          {theme.icon}
        </div>

        <div>
          <h3 className="text-xl font-bold text-[#321b40]">
            {title}
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {/* FIRST NAME AND LAST NAME */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel>First Name *</FieldLabel>
            <CustomInput
              value={partner.firstName}
              placeholder="First name"
              onChange={(e) =>
                update("firstName", e.target.value)
              }
            />
          </div>

          <div>
            <FieldLabel>Last Name *</FieldLabel>
            <CustomInput
              value={partner.lastName}
              placeholder="Last name"
              onChange={(e) =>
                update("lastName", e.target.value)
              }
            />
          </div>
        </div>

        {/* DATE OF BIRTH */}

        <div>
          <FieldLabel>Date of Birth *</FieldLabel>

          <div className="grid grid-cols-3 gap-2">
            <Select
              {...selectProps}
              options={DAY_OPTIONS}
              placeholder="Day"
              value={DAY_OPTIONS.find(
                (x) => x.value === partner.day
              )}
              onChange={(x) =>
                update("day", x?.value || "")
              }
            />

            <Select
              {...selectProps}
              options={MONTH_OPTIONS}
              placeholder="Month"
              value={MONTH_OPTIONS.find(
                (x) => x.value === partner.month
              )}
              onChange={(x) =>
                update("month", x?.value || "")
              }
            />

            <Select
              {...selectProps}
              options={YEAR_OPTIONS}
              placeholder="Year"
              value={YEAR_OPTIONS.find(
                (x) => x.value === partner.year
              )}
              onChange={(x) =>
                update("year", x?.value || "")
              }
            />
          </div>
        </div>

        {/* TIME OF BIRTH */}

        <div>
          <FieldLabel>Time of Birth *</FieldLabel>

          <div className="grid grid-cols-2 gap-3">
            <Select
              {...selectProps}
              options={HOUR_OPTIONS}
              placeholder="Hour"
              value={HOUR_OPTIONS.find(
                (x) => x.value === partner.hour
              )}
              onChange={(x) =>
                update("hour", x?.value || "")
              }
            />

            <Select
              {...selectProps}
              options={MINUTE_OPTIONS}
              placeholder="Minute"
              value={MINUTE_OPTIONS.find(
                (x) => x.value === partner.minute
              )}
              onChange={(x) =>
                update("minute", x?.value || "")
              }
            />
          </div>
        </div>

        {/* BIRTH PLACE */}

        <div className="relative z-30">
          <FieldLabel>Birth Place *</FieldLabel>

          <div className="relative z-30 rounded-xl border border-purple-100 bg-white">
            <LocationSelector
              placeholder="Search birth city"
              onSelect={onLocationSelect}
            />
          </div>

          {partner.birthplace && (
            <p className="mt-2 text-xs text-purple-700">
              📍 {partner.birthplace}
            </p>
          )}
        </div>

        {/* COORDINATES */}

        <div className="grid grid-cols-3 gap-2">
          <div>
            <FieldLabel>Latitude</FieldLabel>
            <input
              type="number"
              step="any"
              value={partner.latitude}
              readOnly
              placeholder="Latitude"
              className="w-full rounded-xl border border-purple-100 bg-purple-50/60 px-3 py-3 text-xs text-gray-600 outline-none"
            />
          </div>

          <div>
            <FieldLabel>Longitude</FieldLabel>
            <input
              type="number"
              step="any"
              value={partner.longitude}
              readOnly
              placeholder="Longitude"
              className="w-full rounded-xl border border-purple-100 bg-purple-50/60 px-3 py-3 text-xs text-gray-600 outline-none"
            />
          </div>

          <div>
            <FieldLabel>Timezone</FieldLabel>
            <input
              type="number"
              step="0.25"
              value={partner.timezone}
              onChange={(e) =>
                update("timezone", e.target.value)
              }
              className="w-full rounded-xl border border-purple-100 bg-white px-3 py-3 text-xs text-gray-700 outline-none focus:border-purple-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MatchMakingReportForm({
  report,
  product,
  onContinueToPayment,
}) {
  const router = useRouter();

  const [male, setMale] = useState(createInitialPartner);
  const [female, setFemale] = useState(createInitialPartner);

  const [createKundaliBooking, { loading: isBookingLoading }] =
    useMutation(CREATE_KUNDALI_BOOKING);

  const [options, setOptions] = useState({
    language: "en",
    chart_style: "NORTH_INDIAN",
    ashtakoot: true,
    dashakoot: true,
    papasamyam: true,
  });

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateOption = (field, value) => {
    setOptions((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // LOCATION HANDLER

  const updateLocation = (setter) => (data) => {
    if (!data) return;

    setter((prev) => ({
      ...prev,
      birthplace: formatPlace(
        [data.city, data.state, data.country].join(", ")
      ),
      latitude:
        data.latitude == null ? "" : Number(data.latitude),
      longitude:
        data.longitude == null ? "" : Number(data.longitude),
      timezone:
        data.timezone != null
          ? Number(data.timezone)
          : prev.timezone,
    }));
  };

  // FORM VALIDATION

  const handleSubmit = (e) => {
    e.preventDefault();

    try {
      validatePartner(male, "male");
      validatePartner(female, "female");

      setIsReviewOpen(true);
    } catch (error) {
      alert(error.message);
    }
  };

  // CREATE BOOKING AND NAVIGATE TO PAYMENT

  const handleContinue = async () => {
    try {
      setIsSubmitting(true);

      // Only male details go to the booking API.
      // First and last name are combined only for this payload.

      const payload = createBookingPayload(male, product?.id);

      console.log("CREATE KUNDALI BOOKING PAYLOAD:", payload);

      const { data } = await createKundaliBooking({
        variables: {
          input: payload,
        },
      });

      const booking = data?.createKundaliBooking;

      if (!booking?.id) {
        throw new Error(
          "Failed to create Match Making booking."
        );
      }


// Create API-compatible Match Making payload
const matchMakingDetails = createMatchMakingPayload({
  male,
  female,
  options,
});

// Save payload against booking ID
sessionStorage.setItem(
  `matchMakingDetails_${booking.id}`,
  JSON.stringify(matchMakingDetails)
);

console.log(
  "MATCH MAKING API PAYLOAD:",
  matchMakingDetails
);

setIsReviewOpen(false);

if (onContinueToPayment) {
  onContinueToPayment(booking.id);
} else {
  router.push(
    `/buy-kundali/payment-options/${booking.id}`
  );
}
    } catch (error) {
      console.error("Match Making Booking Error:", error);

      alert(
        error?.message ||
          "Something went wrong while creating Match Making booking."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const price = Number(product?.price || 0);

  return (
    <section className="relative min-h-screen overflow-hidden bg-white text-[#24152d]">
      {/* BACKGROUND */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="absolute right-[-100px] top-40 h-96 w-96 rounded-full bg-yellow-200/40 blur-3xl" />
        <div className="absolute left-[40%] top-[50%] h-80 w-80 rounded-full bg-purple-200/30 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1450px] px-4 py-10 sm:px-6 lg:px-10">
        {/* PAGE HEADER */}

        <div className="mx-auto mb-10 max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-5 py-2 text-xs font-bold text-purple-700">
            💜 {report?.badge || "Compatibility & Marriage Astrology"}
          </span>

          <h1 className="mt-5 text-3xl font-bold leading-tight text-[#321b40] sm:text-4xl lg:text-5xl">
            {report?.heading || "Personalized Kundli Match Making Report"}
          </h1>

          <div className="mx-auto mt-5 h-1 w-24 rounded-full bg-gradient-to-r from-purple-700 via-pink-500 to-yellow-400" />

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
            {product?.description ||
              report?.formDescription ||
              "Enter the birth details of both partners to discover their astrological compatibility."}
          </p>
        </div>

        {/* PARTNER FORMS */}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
            <PartnerCard
              title="Male Details"
              subtitle="Enter the groom's birth information"
              partner={male}
              onChange={setMale}
              onLocationSelect={updateLocation(setMale)}
              theme={{
                border: "border-blue-100",
                iconBg: "bg-blue-50",
                icon: "👨",
              }}
            />

            <PartnerCard
              title="Female Details"
              subtitle="Enter the bride's birth information"
              partner={female}
              onChange={setFemale}
              onLocationSelect={updateLocation(setFemale)}
              theme={{
                border: "border-pink-100",
                iconBg: "bg-pink-50",
                icon: "👩",
              }}
            />
          </div>

          {/* REPORT OPTIONS */}

          <div className="mt-8 rounded-[24px] border border-purple-100 bg-white/90 p-5 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-[#321b40]">
              Match Making Preferences
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Select the analysis options for your compatibility report.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Report Language
                </label>

                <Select
                  options={LANGUAGE_OPTIONS}
                  value={LANGUAGE_OPTIONS.find(
                    (x) => x.value === options.language
                  )}
                  onChange={(x) =>
                    updateOption("language", x?.value || "en")
                  }
                  styles={selectStyles}
                  menuPortalTarget={
                    typeof document !== "undefined"
                      ? document.body
                      : null
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Chart Style
                </label>

                <Select
                  options={CHART_OPTIONS}
                  value={CHART_OPTIONS.find(
                    (x) => x.value === options.chart_style
                  )}
                  onChange={(x) =>
                    updateOption(
                      "chart_style",
                      x?.value || "NORTH_INDIAN"
                    )
                  }
                  styles={selectStyles}
                  menuPortalTarget={
                    typeof document !== "undefined"
                      ? document.body
                      : null
                  }
                />
              </div>
            </div>

            {/* MATCHING OPTIONS */}

            <div className="mt-7 border-t border-purple-100 pt-6">
              <h3 className="mb-4 text-sm font-bold text-[#321b40]">
                Compatibility Analysis
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  {
                    key: "ashtakoot",
                    title: "Ashtakoot Milan",
                    description: "8-point Guna Milan analysis",
                  },
                  {
                    key: "dashakoot",
                    title: "Dashakoot Milan",
                    description: "10-factor compatibility analysis",
                  },
                  {
                    key: "papasamyam",
                    title: "Papasamyam",
                    description: "Manglik and planetary compatibility",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      options[item.key]
                        ? "border-purple-400 bg-purple-50"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={options[item.key]}
                      onChange={(e) =>
                        updateOption(item.key, e.target.checked)
                      }
                      className="mt-1 h-4 w-4 accent-purple-600"
                    />

                    <span>
                      <span className="block text-sm font-bold text-gray-800">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-gray-500">
                        {item.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* PRICE AND BUTTON */}

            <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-50 to-pink-50 p-5 sm:flex-row">
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  REPORT PRICE
                </p>

                <p className="mt-1 text-3xl font-bold text-purple-700">
                  ₹{price.toFixed(0)}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {product?.name || "Match Making Report"}
                </p>
              </div>

              <CustomButton
                type="submit"
                className="w-full rounded-full bg-gradient-to-r from-purple-700 via-purple-600 to-pink-500 px-8 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 sm:w-auto"
              >
                REVIEW MATCH DETAILS →
              </CustomButton>
            </div>
          </div>
        </form>
      </div>

      {/* REVIEW MODAL */}

      {isReviewOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[24px] bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-5 sm:px-7">
              <div>
                <h2 className="text-xl font-bold text-[#321b40]">
                  Review Match Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {product?.name} · ₹{price.toFixed(0)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xl"
              >
                ×
              </button>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
              {[
                { title: "Male Details", data: male },
                { title: "Female Details", data: female },
              ].map(({ title, data }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-purple-100 bg-purple-50/50 p-5"
                >
                  <h3 className="mb-4 font-bold text-purple-800">
                    {title}
                  </h3>

                  <div className="space-y-3 text-sm">
                    <p>
                      <b>First Name:</b> {data.firstName}
                    </p>

                    <p>
                      <b>Last Name:</b> {data.lastName}
                    </p>

                    <p>
                      <b>DOB:</b> {data.day}/{data.month}/{data.year}
                    </p>

                    <p>
                      <b>Time:</b> {data.hour}:{data.minute}
                    </p>

                    <p>
                      <b>Place:</b> {data.birthplace}
                    </p>

                    <p>
                      <b>Latitude:</b> {data.latitude}
                    </p>

                    <p>
                      <b>Longitude:</b> {data.longitude}
                    </p>

                    <p>
                      <b>Timezone:</b> {data.timezone}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* SELECTED PREFERENCES */}

            <div className="mx-5 mb-5 rounded-xl bg-purple-50 p-4 sm:mx-7">
              <p className="text-sm font-bold text-purple-800">
                Selected Preferences
              </p>

              <p className="mt-2 text-xs leading-6 text-gray-600">
                Language: {options.language.toUpperCase()}
                <br />
                Chart: {options.chart_style}
                <br />
                Ashtakoot: {options.ashtakoot ? "Yes" : "No"}
                <br />
                Dashakoot: {options.dashakoot ? "Yes" : "No"}
                <br />
                Papasamyam: {options.papasamyam ? "Yes" : "No"}
              </p>
            </div>

            {/* MODAL FOOTER */}

            <div className="flex flex-col gap-3 border-t p-5 sm:flex-row sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="rounded-full border border-gray-200 px-7 py-3 text-sm font-semibold text-gray-600"
              >
                EDIT DETAILS
              </button>

              <button
                type="button"
                disabled={isSubmitting || isBookingLoading}
                onClick={handleContinue}
                className="rounded-full bg-gradient-to-r from-purple-700 to-pink-500 px-7 py-3 text-sm font-bold text-white disabled:opacity-60"
              >
                {isSubmitting || isBookingLoading
                  ? "PROCESSING..."
                  : "CONTINUE TO PAYMENT →"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
