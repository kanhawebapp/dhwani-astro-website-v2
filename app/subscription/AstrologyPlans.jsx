"use client";

import { useState } from "react";

const plans = [
  {
    id: "unlimited",
    name: "Dhwani Unlimited",
    subtitle: "Your day, your divine guidance",
    duration: "24 Hours",
    price: 299,
    badge: "UNLIMITED ACCESS",
    icon: "∞",
    consultations: "Unlimited requests",
    sessionDuration: "10 minutes per consultation",
    totalMinutes: "One active consultation at a time",
    description:
      "Connect with eligible astrologers throughout your membership validity and get guidance whenever you need it.",
    features: [
      "Unlimited consultation requests",
      "Up to 10 minutes per consultation",
      "Chat and call access",
      "Access to eligible astrologers",
      "Personalized basic remedy",
      "One active consultation at a time",
    ],
    benefits: [
      "Unlimited consultation requests during 24-hour validity",
      "10-minute limit per consultation",
      "Personalized basic remedy",
      "Access to participating astrologers",
      "Chat and call consultation options",
    ],
    note: "Unlimited requests do not mean unlimited continuous call duration. Each consultation is limited to 10 minutes. Only one active consultation is allowed at a time. Fair-use conditions apply.",
    popular: false,
    featured: true,
    cardBackground: "bg-[#E8DDFB]/75",
  },
  {
    id: "sadhak",
    name: "Sadhak",
    subtitle: "Begin your spiritual journey",
    duration: "7 Days",
    price: 499,
    oldPrice: null,
    badge: "STARTER PLAN",
    icon: "ॐ",
    consultations: "3 sessions",
    sessionDuration: "10 minutes each",
    totalMinutes: "30 minutes total",
    description:
      "A focused weekly plan for guidance, remedies and spiritual direction.",
    features: [
      "3 astrologer consultations",
      "10 minutes per session",
      "Personalized remedy",
      "Lucky day and lucky colour",
      "Basic mantra guidance",
      "Access to eligible astrologers",
    ],
    benefits: [
      "Personalized remedy",
      "Lucky day and colour",
      "Mantra recommendation",
      "Basic Shubh Muhurat guidance",
    ],
    popular: false,
    cardBackground: "bg-[#DDF1FF]/75",
  },
  {
    id: "jyotish",
    name: "Jyotish",
    subtitle: "Your monthly cosmic companion",
    duration: "1 Month",
    price: 2999,
    oldPrice: null,
    badge: "MOST POPULAR",
    icon: "✧",
    consultations: "20 sessions",
    sessionDuration: "15 minutes each",
    totalMinutes: "300 minutes per month",
    description:
      "Stay connected with expert astrologers and receive regular guidance for your life decisions.",
    features: [
      "20 astrologer consultations",
      "15 minutes per session",
      "Personalized remedies",
      "Lucky day and lucky stone",
      "Mantra recommendations",
      "Shubh Muhurat guidance",
      "Monthly astrology guidance",
    ],
    benefits: [
      "Personalized remedies based on your Kundali",
      "Lucky day, colour and gemstone guidance",
      "Mantra and spiritual practices",
      "Shubh Muhurat recommendations",
      "Monthly planetary guidance",
    ],
    popular: true,
    cardBackground: "bg-[#F0E2FF]/80",
  },
  {
    id: "nakshatra",
    name: "Nakshatra",
    subtitle: "Three months of divine guidance",
    duration: "3 Months",
    price: 7999,
    oldPrice: null,
    badge: "GROWTH PLAN",
    icon: "✦",
    consultations: "20 sessions / month",
    sessionDuration: "15 minutes each",
    totalMinutes: "300 minutes per month",
    description:
      "Build consistency with ongoing consultations and personalized astrological insights.",
    features: [
      "20 consultations every month",
      "15 minutes per session",
      "Monthly personalized remedies",
      "Lucky day and gemstone guidance",
      "Mantra recommendations",
      "Shubh Muhurat guidance",
      "Quarterly Kundali review",
    ],
    benefits: [
      "Monthly remedy recommendations",
      "Lucky day and lucky stone",
      "Mantra and spiritual guidance",
      "Shubh Muhurat recommendations",
      "Quarterly planetary review",
    ],
    popular: false,
    cardBackground: "bg-[#DDF5ED]/80",
  },
  {
    id: "graha",
    name: "Graha",
    subtitle: "A deeper connection with astrology",
    duration: "6 Months",
    price: 13999,
    oldPrice: null,
    badge: "HALF YEARLY",
    icon: "☼",
    consultations: "20 sessions / month",
    sessionDuration: "15 minutes each",
    totalMinutes: "300 minutes per month",
    description:
      "A long-term astrology membership for continuous support and deeper chart analysis.",
    features: [
      "20 consultations every month",
      "15 minutes per session",
      "Monthly personalized remedies",
      "Lucky day and gemstone guidance",
      "Mantra recommendations",
      "Shubh Muhurat guidance",
      "Quarterly Kundali review",
      "Priority consultation booking",
    ],
    benefits: [
      "Personalized remedies and upayas",
      "Lucky day, gemstone and mantra",
      "Shubh Muhurat recommendations",
      "Monthly planetary updates",
      "Quarterly Kundali review",
      "Priority booking access",
    ],
    popular: false,
    cardBackground: "bg-[#FCE8D9]/80",
  },
  {
    id: "divya",
    name: "Divya",
    subtitle: "Your extended spiritual companion",
    duration: "9 Months",
    price: 18999,
    oldPrice: null,
    badge: "PREMIUM PLAN",
    icon: "❋",
    consultations: "20 sessions / month",
    sessionDuration: "15 minutes each",
    totalMinutes: "300 minutes per month",
    description:
      "Extended personal guidance with regular consultations and deeper astrological insights.",
    features: [
      "20 consultations every month",
      "15 minutes per session",
      "Personalized remedies",
      "Lucky day and gemstone guidance",
      "Mantra and Shubh Muhurat",
      "Monthly planetary updates",
      "Quarterly Kundali review",
      "Priority consultation booking",
    ],
    benefits: [
      "Monthly personalized remedies",
      "Lucky day and gemstone guidance",
      "Mantra and spiritual practices",
      "Shubh Muhurat recommendations",
      "Quarterly Kundali review",
      "Priority booking access",
    ],
    popular: false,
    cardBackground: "bg-[#DDE5FF]/80",
  },
  {
    id: "mahajyoti",
    name: "MahaJyoti",
    subtitle: "The ultimate astrology membership",
    duration: "12 Months",
    price: 23999,
    oldPrice: null,
    badge: "ULTIMATE ACCESS",
    icon: "♛",
    consultations: "20 sessions / month",
    sessionDuration: "15 minutes each",
    totalMinutes: "300 minutes per month",
    description:
      "A complete year of personalized astrological guidance, remedies and premium access.",
    features: [
      "20 consultations every month",
      "15 minutes per session",
      "Personalized remedies",
      "Lucky day and gemstone guidance",
      "Mantra and Shubh Muhurat",
      "Monthly planetary updates",
      "Quarterly Kundali review",
      "Priority consultation booking",
      "Exclusive member benefits",
    ],
    benefits: [
      "Monthly personalized remedies",
      "Lucky day, colour and gemstone guidance",
      "Mantra and spiritual practices",
      "Shubh Muhurat recommendations",
      "Quarterly Kundali review",
      "Priority astrologer booking",
      "Exclusive membership benefits",
    ],
    popular: false,
    cardBackground: "bg-[#F8E3F1]/80",
  },
];

const formatPrice = (price) => new Intl.NumberFormat("en-IN").format(price);

export default function AstrologyPlans({ onSelectPlan, astrologers = [] }) {
  const [selectedPlanId, setSelectedPlanId] = useState("jyotish");
  const [showFullDetails, setShowFullDetails] = useState(false);

  const selectedPlan =
    plans.find((plan) => plan.id === selectedPlanId) || plans[2];

  const handleSelectPlan = (plan) => {
    setSelectedPlanId(plan.id);
    setShowFullDetails(true);
    onSelectPlan?.(plan);
  };

  const visibleAstrologers = astrologers.slice(0, 6);

  return (
    <main className="relative w-full overflow-hidden  text-[#211638]">
      {/* BACKGROUND DECORATIONS */}
      {/* <div className="pointer-events-none absolute -left-32 top-40 h-96 w-96 rounded-full bg-purple-400/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 top-[35%] h-96 w-96 rounded-full bg-indigo-400/20 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-20 left-1/3 h-80 w-80 rounded-full bg-violet-300/20 blur-[100px]" /> */}

      {/* JOURNEY SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#261747] sm:text-3xl lg:text-3xl">
            A Membership for Every Journey
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-violet-900/65 sm:text-base">
            As your journey deepens, unlock more personalized guidance and
            exclusive astrology benefits with Dhwani Astro.
          </p>
        </div>

        <div className="relative mt-14 grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-linear-to-r from-violet-300/20 via-violet-500/60 to-indigo-300/20 md:block" />

          {[
            ["☀", "Nitya", "Daily guidance"],
            ["✦", "Sadhak", "Weekly growth"],
            ["ॐ", "Jyotish", "Monthly guidance"],
            ["♛", "MahaJyoti", "Year-round access"],
          ].map(([icon, title, description]) => (
            <div key={title} className="relative text-center">
              <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-white/55 text-2xl text-violet-700 shadow-[0_8px_30px_rgba(91,55,160,0.12)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/80 hover:shadow-[0_12px_35px_rgba(91,55,160,0.2)]">
                {icon}
              </div>

              <h3 className="mt-3 font-bold text-[#2e1c50]">{title}</h3>

              <p className="mt-1 text-xs text-violet-900/60">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING SECTION */}
      <section
        id="astrology-plans"
        className="relative mx-auto max-w-7xl scroll-mt-8 px-4 pb-20 sm:px-6 lg:px-10"
      >
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#261747] sm:text-2xl">
              Find Your Cosmic Plan
            </h2>

            <p className="mt-1 text-xs text-violet-900/65 sm:text-sm">
              Transparent pricing. Personalized guidance. Meaningful benefits.
            </p>
          </div>

          <p className="text-xs font-medium text-violet-900/60">
            Select a plan to explore all its benefits.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;

            return (
              <article
                className={`group relative flex flex-col overflow-hidden rounded-3xl border p-5 backdrop-blur-2xl transition-all duration-300 hover:-translate-y-2 ${
                  plan.cardBackground
                } ${
                  isSelected
                    ? "border-violet-500 shadow-[0_20px_60px_rgba(91,55,160,0.22)] ring-2 ring-violet-500/60"
                    : "border-white/60 shadow-[0_10px_35px_rgba(91,55,160,0.08)] hover:shadow-[0_20px_45px_rgba(91,55,160,0.16)]"
                }`}
              >
                {/* CARD GLOW */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-violet-400/10 blur-3xl transition group-hover:bg-violet-400/20" />

                {plan.popular && (
                  <span className="absolute right-4 top-4 rounded-full bg-linear-to-r from-violet-700 to-indigo-600 px-3 py-1.5 text-[9px] font-bold tracking-wider text-white shadow-lg shadow-violet-500/20">
                    MOST POPULAR
                  </span>
                )}

                <div className="relative flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-violet-200/70 bg-linear-to-r from-purple-400 via-purple-300 to-indigo-400 text-white shadow-inner">
                    {plan.icon}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-[#2b1a4a]">
                      {plan.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-violet-900/55">
                      {plan.duration}
                    </p>
                  </div>
                </div>

                <span className="relative mt-4 w-fit rounded-full border border-violet-200/70 bg-linear-to-r from-purple-500 via-purple-400 to-indigo-500  px-3 py-1 text-[9px] font-extrabold tracking-[0.16em] text-white">
                  {plan.badge}
                </span>

                <p className="relative mt-3 min-h-10 text-xs leading-5 text-violet-950/60">
                  {plan.subtitle}
                </p>

                <div className="relative mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tracking-tight text-[#281745]">
                    ₹{formatPrice(plan.price)}
                  </span>

                  <span className="text-xs font-semibold text-violet-900/50">
                    / {plan.duration.toLowerCase()}
                  </span>
                </div>

                <div className="relative mt-3 rounded-2xl border border-violet-200/80 bg-linear-to-br from-violet-100/80 to-indigo-100/60 p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg text-violet-700">◷</span>
                    <strong className="text-sm text-violet-950">
                      {plan.consultations}
                    </strong>
                  </div>

                  <p className="mt-1 pl-7 text-xs font-semibold text-violet-900/60">
                    {plan.sessionDuration}
                  </p>
                </div>

                <ul className="relative mt-6 flex-1 space-y-3">
                  {plan.features.slice(0, 4).map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs leading-5 text-violet-950/70"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-200 text-[10px] font-bold text-violet-800">
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  className={`relative mt-7 w-full rounded-full cursor-pointer px-4 py-3.5 text-sm font-bold transition-all duration-300 ${
                    isSelected
                      ? "bg-linear-to-r from-violet-700 to-indigo-600 text-white shadow-lg shadow-violet-500/25 hover:from-violet-800 hover:to-indigo-700"
                      : "border border-violet-300/70 bg-white/60 text-violet-800 hover:border-violet-500 hover:bg-violet-100/80"
                  }`}
                >
                  {isSelected ? "Selected Plan ✓" : `Explore ${plan.name}`}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlanId(plan.id);
                    setShowFullDetails(true);
                  }}
                  className="relative cursor-pointer mt-4 text-xs font-semibold text-violet-700 underline decoration-violet-300 underline-offset-4 transition hover:text-indigo-800"
                >
                  View full details
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* SELECTED PLAN DETAILS */}
      <section
        id="plan-benefits"
        className="relative scroll-mt-8 border-y border-white/50 bg-white/15 px-4 py-16 backdrop-blur-sm sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <span className="inline-flex rounded-full border border-violet-300/60 bg-white/45 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-800 backdrop-blur-xl">
                Membership Details
              </span>

              <h2 className="mt-4 text-3xl font-extrabold text-[#281745]">
                Explore {selectedPlan.name}
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-violet-950/65">
                {selectedPlan.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowFullDetails((prev) => !prev)}
              className="w-fit rounded-full border border-violet-300/70 bg-white/50 px-6 py-3 text-sm font-bold text-violet-800 shadow-sm backdrop-blur-xl transition hover:border-violet-500 hover:bg-white/80"
            >
              {showFullDetails ? "Show less ↑" : "Read full details ↓"}
            </button>
          </div>

          {/* PLAN SUMMARY CARDS */}
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: "◷",
                label: "Plan validity",
                value: selectedPlan.duration,
              },
              {
                icon: "☏",
                label: "Consultation entitlement",
                value: selectedPlan.consultations,
                sub: selectedPlan.totalMinutes,
              },
              {
                icon: "ॐ",
                label: "Membership price",
                value: `₹${formatPrice(selectedPlan.price)}`,
                sub: "One-time payment, no automatic renewal",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="group rounded-3xl border border-white/70 bg-white/50 p-6 shadow-[0_10px_35px_rgba(91,55,160,0.08)] backdrop-blur-2xl transition hover:-translate-y-1 hover:bg-white/75 hover:shadow-[0_15px_40px_rgba(91,55,160,0.14)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-100 to-indigo-100 text-2xl text-violet-700 shadow-inner">
                  {item.icon}
                </div>

                <p className="mt-5 text-xs font-medium text-violet-900/55">
                  {item.label}
                </p>

                <h3 className="mt-2 text-xl font-extrabold text-[#281745]">
                  {item.value}
                </h3>

                {item.sub && (
                  <p className="mt-2 text-xs text-violet-900/55">{item.sub}</p>
                )}
              </div>
            ))}
          </div>

          {/* FULL DETAILS */}
          {showFullDetails && (
            <div className="mt-7 grid gap-8 rounded-3xl border border-white/70 bg-white/55 p-6 shadow-[0_15px_50px_rgba(91,55,160,0.1)] backdrop-blur-2xl sm:p-8 lg:grid-cols-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-violet-700">
                  Membership Benefits
                </span>

                <h3 className="mt-2 text-xl font-extrabold text-[#281745]">
                  What&apos;s included in this plan?
                </h3>

                <ul className="mt-6 space-y-4">
                  {selectedPlan.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 text-sm leading-6 text-violet-950/75"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-violet-100 text-xs font-bold text-violet-800">
                        ✓
                      </span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-violet-700">
                  Consultation Information
                </span>

                <h3 className="mt-2 text-xl font-extrabold text-[#281745]">
                  Consultation details
                </h3>

                <div className="mt-6 space-y-4 text-sm text-violet-950/70">
                  <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                    <strong>Validity:</strong>
                    <span>{selectedPlan.duration}</span>
                  </p>

                  <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                    <strong>Sessions:</strong>
                    <span>{selectedPlan.consultations}</span>
                  </p>

                  <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                    <strong>Session duration:</strong>
                    <span>{selectedPlan.sessionDuration}</span>
                  </p>

                  <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                    <strong>Consultation mode:</strong>
                    <span>Chat / Call</span>
                  </p>

                  <p className="flex justify-between gap-4">
                    <strong>Astrologers:</strong>
                    <span className="text-right">Eligible astrologers</span>
                  </p>
                </div>

                <div className="mt-6 rounded-2xl border border-violet-200/60 bg-violet-100/50 p-4 text-xs leading-6 text-violet-900/70">
                  Consultations are subject to the plan&apos;s session limits
                  and participating astrologer availability. Unused credits,
                  rollover and expiry are governed by the membership terms.
                </div>

                {visibleAstrologers.length > 0 && (
                  <div className="mt-7">
                    <h4 className="font-bold text-[#281745]">
                      Included astrologers
                    </h4>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {visibleAstrologers.map((astrologer) => (
                        <div
                          key={astrologer.id}
                          className="flex items-center gap-2 rounded-full border border-violet-200/70 bg-white/60 py-1.5 pl-1.5 pr-4 shadow-sm backdrop-blur-lg transition hover:bg-white"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-violet-200 to-indigo-200 text-xs font-bold text-violet-800">
                            {astrologer.name?.charAt(0) || "A"}
                          </div>

                          <span className="text-xs font-semibold text-violet-950">
                            {astrologer.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SELECTED PLAN CTA */}
          <div className="relative mt-9 overflow-hidden rounded-3xl border border-violet-400/20 bg-linear-to-r from-[#30205a] via-[#493078] to-[#34245f] p-7 text-white shadow-[0_20px_60px_rgba(55,35,105,0.25)] sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-indigo-300/20 blur-3xl" />

            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
                  Your selected membership
                </p>

                <h3 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  {selectedPlan.name} — ₹{formatPrice(selectedPlan.price)}
                </h3>

                <p className="mt-2 text-sm text-white/65">
                  {selectedPlan.duration} of personalized astrology guidance
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan?.(selectedPlan)}
                className="w-full rounded-full bg-white px-8 py-4 text-sm font-extrabold text-violet-800 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-violet-50 sm:w-auto"
              >
                Continue with {selectedPlan.name} →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* DISCLAIMER */}
      <section className="relative mx-auto max-w-7xl px-4 py-9 text-center sm:px-6">
        <p className="mx-auto max-w-4xl text-xs leading-6 text-violet-900/55">
          Astrology consultations and remedies are provided for guidance and
          spiritual purposes. Membership benefits, consultation limits,
          eligibility and validity are subject to the applicable plan terms.
        </p>
      </section>
    </main>
  );
}
