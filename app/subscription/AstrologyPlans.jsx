
"use client";

import { useEffect, useState } from "react";

const cardColors = [
  "bg-[#E8DDFB]/75",
  "bg-[#DDF1FF]/75",
  "bg-[#F0E2FF]/80",
  "bg-[#DDF5ED]/80",
  "bg-[#FCE8D9]/80",
  "bg-[#DDE5FF]/80",
  "bg-[#F8E3F1]/80",
];

const planIcons = ["∞", "ॐ", "✧", "✦", "☼", "❋", "♛"];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN").format(Number(price || 0));

const formatDuration = (days) => {
  if (!days) return "N/A";

  if (days === 1) return "1 Day";
  if (days === 7) return "7 Days";
  if (days === 30) return "1 Month";
  if (days === 90) return "3 Months";
  if (days === 180) return "6 Months";
  if (days === 270) return "9 Months";
  if (days === 365) return "12 Months";

  return `${days} Days`;
};

const getConsultations = (plan) => {
  if (plan.unlimitedSessions) {
    return "Unlimited sessions";
  }

  const count = plan.sessionsPerPeriod ?? 0;

  if (plan.quotaPeriod === "MONTHLY") {
    return `${count} sessions / month`;
  }

  return `${count} sessions`;
};

const getSessionDuration = (plan) => {
  return `${plan.maxMinutesPerSession || 0} minutes per consultation`;
};

const getTotalMinutes = (plan) => {
  if (plan.unlimitedSessions) {
    return "Unlimited session requests";
  }

  const total =
    Number(plan.sessionsPerPeriod || 0) *
    Number(plan.maxMinutesPerSession || 0);

  return `${total} minutes ${
    plan.quotaPeriod === "MONTHLY"
      ? "per month"
      : "total"
  }`;
};

const getActiveDetails = (plan) =>
  [...(plan.details || [])]
    .filter((detail) => detail.isActive !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder);

export default function AstrologyPlans({
  plans = [],
  onSelectPlan,
  loading = false,
  error = null,
}) {
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [showFullDetails, setShowFullDetails] = useState(false);

  // Select popular plan by default, otherwise first plan.
  useEffect(() => {
    if (!plans.length) {
      setSelectedPlanId(null);
      return;
    }

    const selectedStillExists = plans.some(
      (plan) => plan.id === selectedPlanId
    );

    if (!selectedStillExists) {
      const popularPlan = plans.find(
        (plan) => plan.isPopular
      );

      setSelectedPlanId(
        popularPlan?.id || plans[0].id
      );
    }
  }, [plans, selectedPlanId]);

  const selectedPlan = plans.find(
    (plan) => plan.id === selectedPlanId
  );

  const handleSelectPlan = (plan) => {
    setSelectedPlanId(plan.id);
    setShowFullDetails(true);
    onSelectPlan?.(plan);
  };

  if (loading && !plans.length) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="h-10 w-10 mx-auto rounded-full border-4 border-violet-200 border-t-violet-700 animate-spin" />
          <p className="mt-4 text-sm text-violet-900/60">
            Loading subscription plans...
          </p>
        </div>
      </div>
    );
  }

  if (error && !plans.length) {
    return (
      <div className="min-h-[400px] flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-[#261747]">
            Unable to load plans
          </h2>
          <p className="mt-2 text-sm text-red-500">
            {error}
          </p>
        </div>
      </div>
    );
  }

  if (!plans.length) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <p className="text-violet-900/60">
          No subscription plans are currently available.
        </p>
      </div>
    );
  }

  return (
    <main className="relative w-full overflow-hidden text-[#211638]">

      {/* JOURNEY SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">

        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#261747] sm:text-3xl">
            A Membership for Every Journey
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-violet-900/65 sm:text-base">
            As your journey deepens, unlock more personalized
            guidance and exclusive astrology benefits with Dhwani Astro.
          </p>
        </div>

        <div className="relative mt-14 grid grid-cols-2 gap-8 md:grid-cols-4">

          <div className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-linear-to-r from-violet-300/20 via-violet-500/60 to-indigo-300/20 md:block" />

          {plans.slice(0, 4).map((plan, index) => (
            <div key={plan.id} className="relative text-center">

              <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-white/55 text-2xl text-violet-700 shadow-[0_8px_30px_rgba(91,55,160,0.12)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/80">
                {planIcons[index % planIcons.length]}
              </div>

              <h3 className="mt-3 font-bold text-[#2e1c50]">
                {plan.name}
              </h3>

              <p className="mt-1 text-xs text-violet-900/60">
                {formatDuration(plan.validityDays)}
              </p>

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
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#261747]">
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

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {plans.map((plan, index) => {
            const isSelected = selectedPlanId === plan.id;

            const duration = formatDuration(plan.validityDays);

            return (
              <article
                key={plan.id}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border p-5 backdrop-blur-2xl transition-all duration-300 hover:-translate-y-2 ${
                  cardColors[index % cardColors.length]
                } ${
                  isSelected
                    ? "border-violet-500 shadow-[0_20px_60px_rgba(91,55,160,0.22)] ring-2 ring-violet-500/60"
                    : "border-white/60 shadow-[0_10px_35px_rgba(91,55,160,0.08)] hover:shadow-[0_20px_45px_rgba(91,55,160,0.16)]"
                }`}
              >

                {/* CARD GLOW */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-violet-400/10 blur-3xl transition group-hover:bg-violet-400/20" />

                {plan.isPopular && (
                  <span className="absolute right-4 top-4 rounded-full bg-linear-to-r from-violet-700 to-indigo-600 px-3 py-1.5 text-[9px] font-bold tracking-wider text-white shadow-lg shadow-violet-500/20">
                    MOST POPULAR
                  </span>
                )}

                {/* PLAN HEADER */}
                <div className="relative flex items-center gap-3">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-violet-200/70 bg-linear-to-r from-purple-400 via-purple-300 to-indigo-400 text-white shadow-inner">
                    {planIcons[index % planIcons.length]}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-[#2b1a4a]">
                      {plan.name}
                    </h3>

                    <p className="mt-0.5 text-xs font-semibold text-violet-900/55">
                      {duration}
                    </p>
                  </div>

                </div>

                {/* BADGE */}
                {plan.badge && (
                  <span className="relative mt-4 w-fit rounded-full border border-violet-200/70 bg-linear-to-r from-purple-500 via-purple-400 to-indigo-500 px-3 py-1 text-[9px] font-extrabold tracking-[0.16em] text-white">
                    {plan.badge}
                  </span>
                )}

                {/* DESCRIPTION */}
                <p className="relative mt-3 min-h-10 text-xs leading-5 text-violet-950/60">
                  {plan.description || "Explore this astrology membership plan."}
                </p>

                {/* PRICE */}
                <div className="relative mt-3 flex items-baseline gap-1">

                  <span className="text-3xl font-extrabold tracking-tight text-[#281745]">
                    {plan.currency === "INR" ? "₹" : `${plan.currency} `}
                    {formatPrice(plan.price)}
                  </span>

                  <span className="text-xs font-semibold text-violet-900/50">
                    / {duration.toLowerCase()}
                  </span>

                </div>

                {/* CONSULTATION SUMMARY */}
                <div className="relative mt-3 rounded-2xl border border-violet-200/80 bg-linear-to-br from-violet-100/80 to-indigo-100/60 p-3">

                  <div className="flex items-center gap-2">
                    <span className="text-lg text-violet-700">◷</span>

                    <strong className="text-sm text-violet-950">
                      {getConsultations(plan)}
                    </strong>
                  </div>

                  <p className="mt-1 pl-7 text-xs font-semibold text-violet-900/60">
                    {getSessionDuration(plan)}
                  </p>

                </div>

                {/* FEATURES */}
                <ul className="relative mt-6 flex-1 space-y-3">

                  <li className="flex items-start gap-2.5 text-xs leading-5 text-violet-950/70">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-200 text-[10px] font-bold text-violet-800">
                      ✓
                    </span>
                    {getTotalMinutes(plan)}
                  </li>

                  {(plan.allowedServices || []).map((service) => (
                    <li
                      key={service}
                      className="flex items-start gap-2.5 text-xs leading-5 text-violet-950/70"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-200 text-[10px] font-bold text-violet-800">
                        ✓
                      </span>
                      {service} consultations
                    </li>
                  ))}

                  {getActiveDetails(plan)
                    .slice(0, 3)
                    .map((detail) => (
                      <li
                        key={detail.id}
                        className="flex items-start gap-2.5 text-xs leading-5 text-violet-950/70"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-200 text-[10px] font-bold text-violet-800">
                          ✓
                        </span>
                        {detail.title}
                      </li>
                    ))}

                </ul>

                {/* SELECT BUTTON */}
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
                  className="relative mt-4 cursor-pointer text-xs font-semibold text-violet-700 underline decoration-violet-300 underline-offset-4 transition hover:text-indigo-800"
                >
                  View full details
                </button>

              </article>
            );
          })}

        </div>
      </section>

      {/* SELECTED PLAN DETAILS */}
      {selectedPlan && (
        <section
          id="plan-benefits"
          className="relative scroll-mt-8 border-y border-white/50 bg-white/15 px-4 py-16 backdrop-blur-sm sm:px-6 lg:px-10"
        >

          <div className="mx-auto max-w-7xl">

            {/* HEADER */}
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

            {/* SUMMARY CARDS */}
            <div className="mt-9 grid gap-5 md:grid-cols-3">

              {[
                {
                  icon: "◷",
                  label: "Plan validity",
                  value: formatDuration(selectedPlan.validityDays),
                },
                {
                  icon: "☏",
                  label: "Consultation entitlement",
                  value: getConsultations(selectedPlan),
                  sub: getTotalMinutes(selectedPlan),
                },
                {
                  icon: "ॐ",
                  label: "Membership price",
                  value: `${selectedPlan.currency === "INR" ? "₹" : `${selectedPlan.currency} `}${formatPrice(selectedPlan.price)}`,
                  sub: "Membership payment",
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
                    <p className="mt-2 text-xs text-violet-900/55">
                      {item.sub}
                    </p>
                  )}

                </div>
              ))}

            </div>

            {/* FULL DETAILS */}
            {showFullDetails && (

              <div className="mt-7 grid gap-8 rounded-3xl border border-white/70 bg-white/55 p-6 shadow-[0_15px_50px_rgba(91,55,160,0.1)] backdrop-blur-2xl sm:p-8 lg:grid-cols-2">

                {/* BENEFITS */}
                <div>

                  <span className="text-xs font-bold uppercase tracking-[0.15em] text-violet-700">
                    Membership Benefits
                  </span>

                  <h3 className="mt-2 text-xl font-extrabold text-[#281745]">
                    What&apos;s included in this plan?
                  </h3>

                  <ul className="mt-6 space-y-4">

                    {(selectedPlan.allowedServices || []).map((service) => (
                      <li
                        key={service}
                        className="flex items-start gap-3 text-sm leading-6 text-violet-950/75"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-violet-100 text-xs font-bold text-violet-800">
                          ✓
                        </span>
                        {service} consultations
                      </li>
                    ))}

                    {getActiveDetails(selectedPlan).map((detail) => (
                      <li
                        key={detail.id}
                        className="flex items-start gap-3 text-sm leading-6 text-violet-950/75"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-violet-100 text-xs font-bold text-violet-800">
                          ✓
                        </span>

                        <div>
                          <p className="font-semibold">
                            {detail.title}
                          </p>

                          {detail.description && (
                            <p className="mt-1 text-xs text-violet-900/60">
                              {detail.description}
                            </p>
                          )}
                        </div>

                      </li>
                    ))}

                    {!selectedPlan.allowedServices?.length &&
                      !getActiveDetails(selectedPlan).length && (
                        <li className="text-sm text-violet-900/60">
                          No additional benefits have been configured.
                        </li>
                      )}

                  </ul>

                </div>

                {/* CONSULTATION DETAILS */}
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
                      <span>{formatDuration(selectedPlan.validityDays)}</span>
                    </p>

                    <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                      <strong>Sessions:</strong>
                      <span>{getConsultations(selectedPlan)}</span>
                    </p>

                    <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                      <strong>Session duration:</strong>
                      <span>{getSessionDuration(selectedPlan)}</span>
                    </p>

                    <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                      <strong>Consultation mode:</strong>
                      <span>
                        {(selectedPlan.allowedServices || []).join(" / ") || "N/A"}
                      </span>
                    </p>

                    <p className="flex justify-between gap-4 border-b border-violet-200/60 pb-3">
                      <strong>Quota period:</strong>
                      <span>{selectedPlan.quotaPeriod}</span>
                    </p>

                    <p className="flex justify-between gap-4">
                      <strong>Plan code:</strong>
                      <span className="text-right">
                        {selectedPlan.code}
                      </span>
                    </p>

                  </div>

                  <div className="mt-6 rounded-2xl border border-violet-200/60 bg-violet-100/50 p-4 text-xs leading-6 text-violet-900/70">
                    Consultations are subject to the plan&apos;s
                    session limits and participating astrologer
                    availability. Membership validity and quota
                    are governed by the applicable plan terms.
                  </div>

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
                    {selectedPlan.name} — {selectedPlan.currency === "INR" ? "₹" : `${selectedPlan.currency} `}
                    {formatPrice(selectedPlan.price)}
                  </h3>

                  <p className="mt-2 text-sm text-white/65">
                    {formatDuration(selectedPlan.validityDays)} of personalized astrology guidance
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
      )}

      {/* DISCLAIMER */}
      <section className="relative mx-auto max-w-7xl px-4 py-9 text-center sm:px-6">

        <p className="mx-auto max-w-4xl text-xs leading-6 text-violet-900/55">
          Astrology consultations and remedies are provided for guidance
          and spiritual purposes. Membership benefits, consultation limits,
          eligibility and validity are subject to the applicable plan terms.
        </p>

      </section>

    </main>
  );
}
