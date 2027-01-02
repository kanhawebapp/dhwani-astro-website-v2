

"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";


import FilterBar from "@/components/Smcompo/Filter";

import {
  GET_SUBSCRIPTION_PLAN_ASTROLOGERS,
} from "@/app/graphql/gqlQuery";


import { useLanguage } from "@/app/context/LangContext";
import AstroUnlimitedCard from "./AstroUnlimitedCard";

export default function UnlimitedAstrologerList() {
  const { messages: t } = useLanguage();

  // Filters
  const [search, setSearch] = useState("");
  const [sortType, setSortType] = useState("");
  const [selectedCategory, setSelectedCategory] = useState({
    id: "all",
    name: "All",
  });


  const {
    data,
    loading,
    error,
    refetch,
  } = useQuery(GET_SUBSCRIPTION_PLAN_ASTROLOGERS, {
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });

  // Extract and flatten astrologer data
  const allAstrologers = useMemo(() => {
    const mappings =
      data?.getSubscriptionPlanAstrologers || [];

    return mappings
      .filter(
        (item) =>
          item?.plan?.code === "DHWANI_UNLIMITED" &&
          item?.astrologer &&
          !item.astrologer.isDeleted
      )
      .map((item) => ({
        ...item.astrologer,

        // Astrologer-specific subscription price
        price: Number(item.price ?? 0),
        subscriptionPrice: Number(item.price ?? 0),

        // Keep mapping and plan details available
        subscriptionMappingId: item.id,
        subscriptionPlan: item.plan,
      }));
  }, [data]);

  // Search, category filtering and sorting
  const filteredAstrologers = useMemo(() => {
    let filtered = [...allAstrologers];

    // Search filter
    const searchTerm = search.trim().toLowerCase();

    if (searchTerm) {
      filtered = filtered.filter((astro) => {
        const searchableValues = [
          astro.displayName,
          astro.name,
          astro.email,
          ...(astro.languages || []),
          ...(astro.skills || []),
          ...(astro.problems || []),
        ];

        return searchableValues.some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(searchTerm)
        );
      });
    }

    // Category filter
    if (
      selectedCategory?.id !== "all" &&
      selectedCategory?.name
    ) {
      const category = selectedCategory.name.toLowerCase();

      filtered = filtered.filter((astro) => {
        const skills = astro.skills || [];
        const problems = astro.problems || [];

        return [...skills, ...problems].some((item) =>
          String(item).toLowerCase().includes(category)
        );
      });
    }

    // Sorting
    const sortMap = {
      expHigh: (a, b) =>
        (b.experience ?? 0) - (a.experience ?? 0),

      expLow: (a, b) =>
        (a.experience ?? 0) - (b.experience ?? 0),

      priceHigh: (a, b) =>
        (b.subscriptionPrice ?? 0) -
        (a.subscriptionPrice ?? 0),

      priceLow: (a, b) =>
        (a.subscriptionPrice ?? 0) -
        (b.subscriptionPrice ?? 0),

      ratingHigh: (a, b) =>
        (b.rating ?? 0) - (a.rating ?? 0),

      ratingLow: (a, b) =>
        (a.rating ?? 0) - (b.rating ?? 0),
    };

    if (sortMap[sortType]) {
      filtered.sort(sortMap[sortType]);
    }

    return filtered;
  }, [
    allAstrologers,
    search,
    selectedCategory,
    sortType,
  ]);

  // Loading state
  if (loading && !data) {
    return (
      <section className="w-full min-h-[300px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
          <p className="text-sm text-gray-500">
            Loading unlimited astrologers...
          </p>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="w-full flex flex-col items-center justify-center py-12 gap-4">
        <p className="text-red-500 text-sm text-center">
          Failed to load astrologers: {error.message}
        </p>

        <button
          onClick={() => refetch()}
          className="rounded-lg bg-purple-600 px-5 py-2 text-white hover:bg-purple-700"
        >
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="flex w-full flex-col items-center">

     
      {/* <AstrologerModeHero mode={mode} /> */}

      {/* Filter bar */}
      <FilterBar
        title="Dhwani Unlimited Astrologers"
        searchValue={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        onSortChnage={setSortType}
        onFilter={setSelectedCategory}
        // mode={mode}
      />

      {/* Result count */}
      <div className="w-full px-4 md:px-8 mt-4 mb-2">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-gray-800">
            {filteredAstrologers.length}
          </span>{" "}
          unlimited subscription astrologers
        </p>
      </div>

      {/* Astrologer cards */}
      {filteredAstrologers.length > 0 ? (
    <AstroUnlimitedCard
  data={filteredAstrologers}
  loading={loading}
/>
      ) : (
        <div className="w-full flex flex-col items-center justify-center py-16 px-4">
          <div className="text-4xl mb-3">
            🔮
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            No Astrologers Found
          </h3>

          <p className="text-sm text-gray-500 mt-2 text-center">
            No unlimited subscription astrologers match your filters.
          </p>

          {(search || selectedCategory.id !== "all") && (
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory({
                  id: "all",
                  name: "All",
                });
                setSortType("");
              }}
              className="mt-4 rounded-lg bg-purple-600 px-5 py-2 text-sm text-white hover:bg-purple-700"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

   
      {/* <AstrologerModeDetails mode={mode} /> */}

    </section>
  );
}
