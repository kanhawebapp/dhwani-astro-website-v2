"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useRouter } from "next/navigation";

import { GET_SERVICE, UPDATE_BOOKING_ASTROLOGER } from "@/app/graphql/gqlQuery";
import Healdetail from "./Healdetail";
import Image from "next/image";
import CustomButton from "@/components/Custom/CustomButton";
import Forminp from "@/components/Homepagecomp/Consultations/Concompo/Forminp";
import HealingGuidanceModal from "@/components/navbarcomp/HealingGuidanceModal";
import Selectastro from "../Selectastro";
import toast from "react-hot-toast";
import { useAuth } from "@/app/context/authContext";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://dhwaniastro.com";

const INITIAL_FORM_DATA = {
  name: "",
  dob: "",
  tob: "",
  pob: "",
  mail: "",
  num: "",
  gender: "",
  txt: "",
};

const Heal = ({ categorySlug, serviceSlug }) => {
  const router = useRouter();
const { user, authLoading } = useAuth();

const userId = user?.id;
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showAstrologerModal, setShowAstrologerModal] = useState(false);
  const [createdBookingId, setCreatedBookingId] = useState(null);

  const [formDat, setformDat] = useState(INITIAL_FORM_DATA);
  const [quantity, setQuantity] = useState(1);

  const [showHealingModal, setShowHealingModal] = useState(false);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);

  const { data, loading, error } = useQuery(GET_SERVICE, {
    variables: {
      slug: serviceSlug,
    },
    skip: !serviceSlug,
  });

  const service = data?.getService;

  const serviceImage = service?.image
    ? service.image.startsWith("http")
      ? service.image
      : `${BASE_URL}${service.image}`
    : "/placeholder.webp";

  const startingPrice = Number(service?.price) || 0;
  const totalPrice = startingPrice * quantity;

  // Healing guidance modal timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowHealingModal(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  // Body scroll lock for all modals
  useEffect(() => {
    const isAnyModalOpen =
      showHealingModal ||
      showEnquiryForm ||
      showBookingModal ||
      showAstrologerModal;

    if (!isAnyModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowHealingModal(false);
        setShowEnquiryForm(false);
        setShowBookingModal(false);
        setShowAstrologerModal(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [
    showHealingModal,
    showEnquiryForm,
    showBookingModal,
    showAstrologerModal,
  ]);

  const handleHealingModalClose = () => {
    setShowHealingModal(false);
  };

  const handleHealingContinue = () => {
    setShowHealingModal(false);
    setShowEnquiryForm(true);
  };

  const handleEnquiryClose = () => {
    setShowEnquiryForm(false);
  };

  const handleBooking = () => {
    setShowBookingModal(true);
  };

  const handleCloseBooking = () => {
    setShowBookingModal(false);
  };

  const handleBookingCreated = (newBookingId) => {
    console.log("Booking created:", newBookingId);

    if (!newBookingId) {
      toast.error("Unable to create booking. Please try again.");
      return;
    }

    setCreatedBookingId(newBookingId);

    setShowBookingModal(false);
    setShowAstrologerModal(true);
  };

  const [updateBookingAstrologer, { loading: updatingAstrologer }] =
    useMutation(UPDATE_BOOKING_ASTROLOGER);

  const handleAstrologerSelect = async (mapping) => {
    console.log("Selected mapping:", mapping);
    console.log("Created booking ID:", createdBookingId);

    const astrologerId = mapping?.astrologer?.id;

    // Validate booking ID
    if (!createdBookingId) {
      toast.error("Booking ID is missing.");
      return;
    }

    // Validate astrologer ID
    if (!astrologerId) {
      toast.error("Astrologer information is missing.");
      return;
    }

    try {
      const { data } = await updateBookingAstrologer({
        variables: {
          bookingId: createdBookingId,
          astrologerId: astrologerId,
        },
      });

      const updatedBooking = data?.updateBookingAstrologer;

      if (!updatedBooking?.id) {
        toast.error("Unable to assign astrologer.");
        return;
      }

      toast.success("Astrologer assigned successfully!");

      // Close astrologer selection modal
      setShowAstrologerModal(false);

      // Navigate to payment using the original booking ID
      router.push(`/buy-services/payment-options/${createdBookingId}`);
    } catch (err) {
      console.error("Update astrologer error:", err);

      toast.error(
        err?.graphQLErrors?.[0]?.message ||
          err?.message ||
          "Unable to select astrologer. Please try again.",
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        Loading service details...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="flex min-h-[300px] items-center justify-center px-4 text-center text-red-600"
        role="alert"
      >
        Unable to load this astrology service. Please try again later.
      </div>
    );
  }

  // Not found
  if (!service) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        Astrology service not found.
      </div>
    );
  }

  // Inactive service
  if (!service.isActive) {
    return (
      <div className="flex min-h-[300px] items-center justify-center px-4 text-center">
        <p className="text-lg font-semibold text-gray-600">
          This service is currently unavailable.
        </p>
      </div>
    );
  }

  const serviceName = service.name || "Astrology Service";

  return (
    <>
      <main
        className="flex w-full flex-col items-center gap-10 px-2 py-5 sm:px-4"
        aria-label={`${serviceName} astrology service`}
      >
        <HealingGuidanceModal
          isOpen={showHealingModal}
          onClose={handleHealingModalClose}
          onContinue={handleHealingContinue}
        />

        {/* Free Enquiry Form */}
        {showEnquiryForm && (
          <div
            className="fixed inset-0 z-[100000] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-md sm:p-6"
            onClick={handleEnquiryClose}
          >
            <div
              className="relative my-auto w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Forminp
                mode="enquiry"
                formDat={formDat}
                setformDat={setformDat}
                onClose={handleEnquiryClose}
                pagedata={service}
                onBookingCreated={handleBookingCreated}
              />
            </div>
          </div>
        )}

        <article className="flex w-[93%] max-w-7xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:w-[85%] md:flex-row">
          {/* IMAGE */}
          <div className="flex items-center justify-center p-4 md:w-1/2">
            <Image
              className="h-73 w-full rounded-2xl bg-center object-cover"
              src={serviceImage}
              alt="service image"
              width={800}
              height={500}
              priority
              unoptimized
            />
          </div>

          {/* BASIC DETAILS */}
          <div className="flex w-full flex-col justify-center px-4 py-5 sm:px-8 md:w-1/2">
            <Healdetail sp={startingPrice} data={service} quantity={quantity} />

            {/* Quantity Counter + Book Now */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
              {/* Quantity Counter */}
              <div className="flex items-center gap-3 rounded-full border border-purple-200 bg-purple-50 px-3 py-2 shadow-sm">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-bold text-purple-700 shadow transition hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                <span className="min-w-[24px] text-center text-base font-bold text-purple-800">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => setQuantity((prev) => prev + 1)}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-700 text-lg font-bold text-white shadow transition hover:bg-purple-800"
                >
                  +
                </button>
              </div>

              {/* Book Now */}
              <CustomButton
                aria-label={`Book ${serviceName} for ${quantity} sessions`}
                variant="gcircle"
                onClick={handleBooking}
                className="rounded-full bg-green-500 px-6 py-2 text-sm shadow-xl duration-300 hover:scale-105 hover:bg-green-600 sm:text-base"
              >
                Book Now
              </CustomButton>
            </div>
          </div>
        </article>

        <div className="w-[93%] max-w-7xl space-y-8 sm:w-[85%]">
          {/* DETAILS */}
          {service.details && (
            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-md sm:p-7">
              <h2 className="mb-3 text-xl font-bold text-purple-700">
                About This Service
              </h2>

              <p className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base">
                {service.details}
              </p>
            </section>
          )}

          {/* LONG TEXT */}
          {service.longText && (
            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-md sm:p-7">
              <h2 className="mb-3 text-xl font-bold text-purple-700">
                More About This Service
              </h2>

              <p className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base">
                {service.longText}
              </p>
            </section>
          )}

          {/* HIGHLIGHTS & BENEFITS */}
          {(service.highlights?.length > 0 || service.benefits?.length > 0) && (
            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-md sm:p-7">
              <h2 className="mb-4 text-xl font-bold text-purple-700">
                Service Highlights & Key Benefits
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                {service.highlights?.map((highlight, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl bg-purple-50 p-3"
                  >
                    <span className="text-purple-600">✦</span>
                    <p className="text-sm text-gray-700">{highlight}</p>
                  </div>
                ))}

                {service.benefits?.map((benefit, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-purple-100 bg-purple-50/60 p-3"
                  >
                    <h3 className="text-sm font-semibold text-purple-700">
                      {benefit.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-gray-600 sm:text-sm">
                      {benefit.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* HOW IT WORKS */}
          {service.howItWorks?.length > 0 && (
            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-md sm:p-7">
              <h2 className="mb-5 text-xl font-bold text-purple-700">
                How It Works
              </h2>

              <div className="space-y-4">
                {service.howItWorks.map((step, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-600 text-sm font-bold text-white">
                      {index + 1}
                    </div>

                    <p className="pt-1 text-sm leading-6 text-gray-700">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FAQ */}
          {service.faqs?.length > 0 && (
            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-md sm:p-7">
              <h2 className="mb-5 text-xl font-bold text-purple-700">
                Frequently Asked Questions
              </h2>

              <div className="space-y-4">
                {service.faqs.map((faq, index) => (
                  <details
                    key={index}
                    className="group rounded-xl border border-gray-200 p-4"
                  >
                    <summary className="cursor-pointer list-none font-semibold text-gray-800">
                      <div className="flex items-center justify-between gap-3">
                        <span>{faq.question}</span>

                        <span className="text-xl text-purple-600 transition-transform group-open:rotate-45">
                          +
                        </span>
                      </div>
                    </summary>

                    <p className="mt-3 text-sm leading-6 text-gray-600">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* TESTIMONIALS */}
          {service.testimonials?.length > 0 && (
            <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-md sm:p-7">
              <h2 className="mb-5 text-xl font-bold text-purple-700">
                Client Testimonials
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                {service.testimonials.map((testimonial, index) => (
                  <div key={index} className="rounded-xl bg-purple-50 p-5">
                    <p className="text-lg text-purple-500">“</p>

                    <p className="text-sm leading-6 text-gray-700">
                      {testimonial.content}
                    </p>

                    {testimonial.clientName && (
                      <p className="mt-4 font-semibold text-purple-700">
                        — {testimonial.clientName}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

   {/* BOOKING FORM MODAL */}
{showBookingModal && (
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-[#160d25]/60 px-3 py-5 backdrop-blur-md sm:px-5"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) {
        handleCloseBooking();
      }
    }}
    role="dialog"
    aria-modal="true"
    aria-label="Book astrology service"
  >
    <div className="relative my-auto w-full max-w-4xl">
      <div className="relative max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl">
       <Forminp
    userId={userId}
    mode="booking"
    formDat={formDat}
    setformDat={setformDat}
    pagedata={service}
    onClose={handleCloseBooking}
    onBookingCreated={handleBookingCreated}
  />
      </div>
    </div>
  </div>
)}

  {/* ASTROLOGER SELECTION MODAL */}
<Selectastro
  open={showAstrologerModal}
  bookingId={createdBookingId}
  astrologers={service?.astrologerMappings || []}
  onClose={() => setShowAstrologerModal(false)}
  onSelect={handleAstrologerSelect}
/>
    </>
  );
};

export default Heal;
