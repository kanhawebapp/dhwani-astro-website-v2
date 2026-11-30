
"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import toast from "react-hot-toast";

import {
  CREATE_SERVICE_BOOKING,
  CREATE_HEALING_ENQUIRY,
} from "@/app/graphql/gqlQuery";

export default function Forminp({
  formDat,
  setformDat,
  onClose,
  pagedata,
  mode = "booking",
  onBookingCreated,
}) {
  const [errors, setErrors] = useState({});

  const [createBooking, { loading: bookingLoading }] = useMutation(
    CREATE_SERVICE_BOOKING
  );

  const [createEnquiry, { loading: enquiryLoading }] = useMutation(
    CREATE_HEALING_ENQUIRY
  );

  const loading = mode === "enquiry" ? enquiryLoading : bookingLoading;

  const fields = {
    name: formDat?.name || "",
    dob: formDat?.dob || "",
    pob: formDat?.pob || "",
    num: formDat?.num || "",
    gender: formDat?.gender || "",
    txt: formDat?.txt || "",
  };

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setformDat((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // VALIDATE FORM
  const validateForm = () => {
    const newErrors = {};

    if (!fields.name.trim()) {
      newErrors.name = "Please enter your name";
    } else if (!/^[a-zA-Z\s.'-]{2,60}$/.test(fields.name.trim())) {
      newErrors.name = "Enter a valid name";
    }

    if (!fields.dob) {
      newErrors.dob = "Date of birth is required";
    } else if (new Date(fields.dob) > new Date()) {
      newErrors.dob = "Date of birth cannot be in the future";
    }

    if (!fields.num.trim()) {
      newErrors.num = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(fields.num.trim())) {
      newErrors.num = "Enter a valid 10-digit mobile number";
    }

    if (!fields.gender) {
      newErrors.gender = "Please select your gender";
    }

    // Booking-only validation
    if (mode === "booking") {
      if (!fields.pob.trim()) {
        newErrors.pob = "Place of birth is required";
      }

      if (!fields.txt.trim()) {
        newErrors.txt = "Please describe your concern";
      } else if (fields.txt.trim().length < 10) {
        newErrors.txt = "Please enter at least 10 characters";
      } else if (fields.txt.trim().length > 1000) {
        newErrors.txt = "Maximum 1000 characters allowed";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // SUBMIT FORM
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!validateForm()) {
      toast.error("Please correct the highlighted fields");
      return;
    }

    try {
      // ==========================================
      // FREE ENQUIRY FLOW
      // ==========================================
      if (mode === "enquiry") {
        const { data } = await createEnquiry({
          variables: {
            input: {
              name: fields.name.trim(),
              phone: fields.num.trim(),
              dob: fields.dob,
              gender: fields.gender,
              tag: "ENQUIRY",
            },
          },
        });

        const enquiry = data?.createHealingEnquiry;

        if (!enquiry?.id) {
          throw new Error("Unable to submit your enquiry");
        }

        toast.success("Your free guidance enquiry has been submitted!");

        onClose?.();

        return;
      }

      // ==========================================
      // PAID BOOKING FLOW
      // ==========================================

      if (!pagedata?.id) {
        toast.error("Service information is missing");
        return;
      }

      const { data } = await createBooking({
        variables: {
          input: {
            serviceId: pagedata.id,
            name: fields.name.trim(),
            phone: fields.num.trim(),
            dob: fields.dob,
            pob: fields.pob.trim(),
            gender: fields.gender,
            concern: fields.txt.trim(),
          },
        },
      });

      const booking = data?.createServiceBooking;

      if (!booking?.id) {
        throw new Error("Unable to save your details");
      }

      toast.success("Your details have been submitted successfully!");

      // Notify parent component.
      // Heal.jsx will close booking modal and open Selectastro.
      onBookingCreated?.(booking.id);

    } catch (error) {
      console.error("Form submission error:", error);

      toast.error(
        error?.graphQLErrors?.[0]?.message ||
          error?.message ||
          "Something went wrong. Please try again."
      );
    }
  };

  const inputClass =
    "w-full rounded-xl border border-purple-100 bg-white/60 px-4 py-3 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-purple-500 focus:bg-white/90 focus:ring-2 focus:ring-purple-200";

  const labelClass = "mb-1.5 block text-sm font-semibold text-gray-700";

  const renderError = (field) =>
    errors[field] ? (
      <p className="mt-1 text-xs text-red-500">{errors[field]}</p>
    ) : null;

  return (
    <div className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-white/70 bg-white/90 p-5 shadow-2xl shadow-purple-900/10 backdrop-blur-2xl sm:p-8">

      {/* BACKGROUND EFFECTS */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-purple-300/30 blur-[90px]" />

      <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-amber-200/30 blur-[90px]" />

      <div className="relative z-10">

        {/* HEADER */}
        <div className="mb-6 flex items-start justify-between border-b border-purple-100 pb-5">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-1 w-8 rounded-full bg-amber-500" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-purple-700">
                Dhwani Astro
              </span>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Your Basic Details
            </h2>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close form"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-purple-100 bg-white/70 text-gray-500 transition hover:bg-purple-100 hover:text-purple-700"
            >
              ✕
            </button>
          )}
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">

            {/* NAME */}
            <div>
              <label className={labelClass}>
                Full Name <span className="text-red-500">*</span>
              </label>

              <input
                name="name"
                type="text"
                value={fields.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                maxLength={60}
                className={`${inputClass} ${
                  errors.name ? "border-red-400" : ""
                }`}
              />

              {renderError("name")}
            </div>

            {/* DOB */}
            <div>
              <label className={labelClass}>
                Date of Birth <span className="text-red-500">*</span>
              </label>

              <input
                name="dob"
                type="date"
                value={fields.dob}
                max={new Date().toLocaleDateString("en-CA")}
                onChange={handleChange}
                className={`${inputClass} ${
                  errors.dob ? "border-red-400" : ""
                }`}
              />

              {renderError("dob")}
            </div>

            {/* POB - BOOKING ONLY */}
            {mode === "booking" && (
              <div>
                <label className={labelClass}>
                  Place of Birth <span className="text-red-500">*</span>
                </label>

                <input
                  name="pob"
                  type="text"
                  value={fields.pob}
                  onChange={handleChange}
                  placeholder="City, State, Country"
                  maxLength={150}
                  className={`${inputClass} ${
                    errors.pob ? "border-red-400" : ""
                  }`}
                />

                {renderError("pob")}
              </div>
            )}

            {/* PHONE */}
            <div>
              <label className={labelClass}>
                Mobile Number <span className="text-red-500">*</span>
              </label>

              <div className="flex gap-2">
                <div className="flex items-center rounded-xl border border-purple-100 bg-purple-50 px-4 text-sm font-semibold text-purple-800">
                  +91
                </div>

                <input
                  name="num"
                  type="tel"
                  inputMode="numeric"
                  value={fields.num}
                  onChange={(e) =>
                    handleChange({
                      target: {
                        name: "num",
                        value: e.target.value.replace(/\D/g, "").slice(0, 10),
                      },
                    })
                  }
                  placeholder="10-digit mobile number"
                  className={`${inputClass} ${
                    errors.num ? "border-red-400" : ""
                  }`}
                />
              </div>

              {renderError("num")}
            </div>

            {/* GENDER */}
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Gender <span className="text-red-500">*</span>
              </label>

              <div className="flex flex-wrap gap-3">
                {["Male", "Female", "Others"].map((gender) => (
                  <label
                    key={gender}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-5 py-3 text-sm transition ${
                      fields.gender === gender
                        ? "border-purple-500 bg-purple-50 text-purple-800"
                        : "border-purple-100 bg-white/60 text-gray-600 hover:border-purple-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={gender}
                      checked={fields.gender === gender}
                      onChange={handleChange}
                      className="accent-purple-700"
                    />

                    {gender}
                  </label>
                ))}
              </div>

              {renderError("gender")}
            </div>

            {/* CONCERN - BOOKING ONLY */}
            {mode === "booking" && (
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Your Concern <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="txt"
                  value={fields.txt}
                  onChange={handleChange}
                  rows={4}
                  maxLength={1000}
                  placeholder="Please describe what you would like guidance on..."
                  className={`${inputClass} resize-none ${
                    errors.txt ? "border-red-400" : ""
                  }`}
                />

                <div className="mt-1 flex justify-between">
                  {renderError("txt")}

                  <span className="ml-auto text-xs text-gray-400">
                    {fields.txt.length}/1000
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* SUBMIT BUTTON */}
          <div className="mt-8">
            <button
              type="submit"
              disabled={loading}
              className="group mx-auto flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-800 via-purple-700 to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-purple-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple-900/30 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Submitting...
                </>
              ) : (
                <>
                  {mode === "enquiry"
                    ? "Submit Enquiry"
                    : "Continue to Select Astrologer"}

                  <span className="text-amber-300 transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs text-gray-500">
              Your details will be securely submitted for your consultation.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
