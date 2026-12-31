"use client";

import AstrologyPlans from "./AstrologyPlans";

export default function SubscriptionClient({ astrologers = [] }) {
  const handleSelectPlan = (plan) => {
    console.log("Selected Plan:", plan);

    // Yahan apna existing plan selection / checkout logic rakho.
  };

  return (
    <AstrologyPlans
      onSelectPlan={handleSelectPlan}
      astrologers={astrologers}
    />
  );
}