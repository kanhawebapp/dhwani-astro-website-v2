
"use client";

import { useQuery } from "@apollo/client/react";
import AstrologyPlans from "./AstrologyPlans";
import { GET_SUBSCRIPTION_PLANS } from "../graphql/gqlQuery";


export default function SubscriptionClient() {
  const {
    data,
    loading,
    error,
  } = useQuery(GET_SUBSCRIPTION_PLANS, {
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });

  const response = data?.getSubscriptionPlans;

  const plans = (response?.data || [])
    .filter((plan) => plan.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const handleSelectPlan = (plan) => {
    console.log("Selected Plan:", plan);

    // Existing checkout / plan selection logic
    // Use plan.id, plan.code, plan.price etc.
  };

  return (
    <AstrologyPlans
      plans={plans}
      loading={loading}
      error={error?.message || (
        response?.success === false
          ? response?.message
          : null
      )}
      onSelectPlan={handleSelectPlan}
    />
  );
}
