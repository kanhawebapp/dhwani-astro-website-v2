"use client";

import React from "react";

export default function Healdetail({ data, sp, quantity = 1 }) {
  const serviceName = data?.name || "Astrology Service";

  const totalPrice = (Number(sp) || 0) * quantity;

  return (
    <div
      className="flex flex-col gap-3"
      itemScope
      itemType="https://schema.org/Service"
    >
      {/* Service Name */}
      <h1
        className="text-center text-xl font-bold text-purple-700 sm:text-3xl"
        itemProp="name"
      >
        {serviceName}
      </h1>

      {/* Price */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-purple-600 sm:text-xl">
          Price: ₹{Number(sp) || 0}
        </span>

        <span className="text-xs text-gray-500">
          × {quantity} {quantity === 1 ? "Session" : "Sessions"}
        </span>

        <span className="rounded-full bg-purple-100 px-4 py-1.5 text-sm font-bold text-purple-800 sm:text-lg">
          Total: ₹{totalPrice.toLocaleString("en-IN")}
        </span>
      </div>

      {/* Description */}
      {data?.description && (
        <p
          className="text-xs leading-6 text-gray-600 sm:text-base"
          itemProp="description"
        >
          {data.description}
        </p>
      )}

      {/* Service Information */}
      {(data.duration ||
        data.mode ||
        data.bestFor ||
        data.practitioner) && (
        <section className="rounded-2xl bg-white p-5 shadow sm:p-4">
          <h2 className="mb-2 text-md font-semibold text-purple-700">
            Service Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: "Duration", value: data.duration },
              { label: "Mode", value: data.mode },
              { label: "Best For", value: data.bestFor },
              {
                label: "Practitioner",
                value: data.practitioner,
              },
            ]
              .filter((item) => item.value)
              .map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-purple-50 p-4"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-purple-500">
                    {item.label}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {item.value}
                  </p>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}