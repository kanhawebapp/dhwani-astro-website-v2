
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

const subscriptionAstrologers = [
  {
    id: 1,
    name: "Acharya Aarav",
    image: "/man.png",
    skills: ["Vedic Astrology", "Kundali"],
    languages: ["Hindi", "English"],
    experience: 12,
    rating: 4.9,
    price: 499,
    status: "Online",
    color: "from-violet-100 via-purple-50 to-indigo-100",
    accent: "bg-violet-600",
    priceBg: "bg-violet-100",
  },
  {
    id: 2,
    name: "Pandit Rahul",
    image: "/man.png",
    skills: ["Love & Relationship", "Numerology"],
    languages: ["Hindi", "English"],
    experience: 9,
    rating: 4.8,
    price: 399,
    status: "Online",
    color: "from-blue-100 via-sky-50 to-indigo-100",
    accent: "bg-blue-600",
    priceBg: "bg-blue-100",
  },
  {
    id: 3,
    name: "Acharya Vikram",
    image: "/man.png",
    skills: ["Career", "Vastu Shastra"],
    languages: ["Hindi", "Punjabi"],
    experience: 15,
    rating: 5.0,
    price: 599,
    status: "Busy",
    color: "from-fuchsia-100 via-pink-50 to-purple-100",
    accent: "bg-fuchsia-600",
    priceBg: "bg-fuchsia-100",
  },
  {
    id: 4,
    name: "Pandit Shivam",
    image: "/man.png",
    skills: ["Marriage", "Vedic Astrology"],
    languages: ["Hindi", "English"],
    experience: 11,
    rating: 4.7,
    price: 449,
    status: "Online",
    color: "from-emerald-100 via-teal-50 to-green-100",
    accent: "bg-emerald-600",
    priceBg: "bg-emerald-100",
  },
  {
    id: 5,
    name: "Acharya Dev",
    image: "/man.png",
    skills: ["Tarot Reading", "Numerology"],
    languages: ["Hindi", "English"],
    experience: 8,
    rating: 4.8,
    price: 349,
    status: "Online",
    color: "from-orange-100 via-amber-50 to-yellow-100",
    accent: "bg-orange-600",
    priceBg: "bg-orange-100",
  },
  {
    id: 6,
    name: "Pandit Mohan",
    image: "/man.png",
    skills: ["Kundali Matching", "Palmistry"],
    languages: ["Hindi", "Sanskrit"],
    experience: 18,
    rating: 4.9,
    price: 699,
    status: "Online",
    color: "from-rose-100 via-pink-50 to-red-100",
    accent: "bg-rose-600",
    priceBg: "bg-rose-100",
  },
];

export default function SubscriptionAstrologerCarousel() {
  const router = useRouter();

  const handleSubscription = (astro, mode) => {
    // Replace with your subscription purchase/request flow.
    console.log("Subscription selected:", {
      astrologerId: astro.id,
      mode,
      price: astro.price,
    });
  };

  return (
    <section className="relative w-full overflow-hidden py-10 sm:py-14">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-br from-[#F5EDFF] via-[#F8F5FF] to-[#EDEBFF]" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-3 sm:px-6">
        {/* Heading */}
        <div className="mb-3 flex flex-col items-center text-center sm:mb-10">
     

          <h2 className="text-xl font-extrabold text-[#2F1254] sm:text-2xl lg:text-2xl">
            Explore Subscription Astrologers
          </h2>

          <p className="mt-2 max-w-2xl text-xs leading-6 text-purple-800/70 sm:text-sm">
            Get unlimited chat and call consultations with our expert
            astrologers through affordable subscription plans.
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-semibold text-purple-800 shadow-sm sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Unlimited Chat
            </span>

            <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-semibold text-purple-800 shadow-sm sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-purple-500" />
              Unlimited Calls
            </span>
          </div>
        </div>

        {/* Carousel */}
        <div className="relative px-1 sm:px-5">
          <button
            aria-label="Previous astrologer"
            className="subscription-prev absolute left-0 top-1/2 z-20 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-purple-200 bg-white text-2xl text-purple-800 shadow-lg transition hover:bg-purple-100 sm:flex"
          >
            ‹
          </button>

          <button
            aria-label="Next astrologer"
            className="subscription-next absolute right-0 top-1/2 z-20 hidden h-10 w-10 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-purple-200 bg-white text-2xl text-purple-800 shadow-lg transition hover:bg-purple-100 sm:flex"
          >
            ›
          </button>

          <Swiper
            modules={[Navigation]}
            navigation={{
              prevEl: ".subscription-prev",
              nextEl: ".subscription-next",
            }}
            slidesPerView={1.5}
            spaceBetween={12}
            loop={true}
            breakpoints={{
              480: {
                slidesPerView: 2,
                spaceBetween: 15,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 18,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 20,
              },
            }}
            className="subscription-astro-swiper !pb-5"
          >
            {subscriptionAstrologers.map((astro) => (
              <SwiperSlide key={astro.id} className="!h-auto">
                <article
                  className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/80 bg-linear-to-br ${astro.color} p-3 shadow-[0_8px_30px_rgba(65,35,100,0.10)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_18px_40px_rgba(65,35,100,0.18)] sm:p-4`}
                >
                  {/* Top Badge */}
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-full border border-white/80 bg-white/70 px-2.5 py-1 text-[9px] font-extrabold tracking-wider text-purple-800">
                      PREMIUM ASTROLOGER
                    </span>

                    <span className="flex items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-[9px] font-bold text-gray-700">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          astro.status === "Online"
                            ? "bg-green-500"
                            : "bg-yellow-500"
                        }`}
                      />
                      {astro.status}
                    </span>
                  </div>

                  {/* Profile */}
                  <div className="mt-4 flex flex-col items-center text-center">
                    <div className="relative">
                      <div className="absolute -inset-1 rounded-full bg-linear-to-br from-purple-400 via-fuchsia-300 to-indigo-400 opacity-80 blur-sm" />

                      <Image
                        src={astro.image}
                        alt={astro.name}
                        width={100}
                        height={100}
                        className="relative h-[76px] w-[76px] rounded-full border-4 border-white object-cover shadow-lg sm:h-24 sm:w-24"
                      />

                      <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-yellow-400 text-xs shadow">
                        ✦
                      </span>
                    </div>

                    <h3
                      onClick={() =>
                        router.push(`/astrologerprofile/${astro.id}`)
                      }
                      className="mt-3 cursor-pointer text-sm font-extrabold text-[#2F1254] transition hover:text-purple-700 sm:text-base"
                    >
                      {astro.name}
                    </h3>

                    <p className="mt-1 line-clamp-1 text-[10px] font-medium text-purple-900/70 sm:text-xs">
                      {astro.skills.join(" • ")}
                    </p>

                    <div className="mt-2 flex items-center justify-center gap-3">
                      <span className="flex items-center gap-1 text-[10px] font-bold text-gray-800 sm:text-xs">
                        <span className="text-yellow-500">★</span>
                        {astro.rating}
                      </span>

                      <span className="h-3 w-px bg-purple-300" />

                      <span className="text-[10px] font-semibold text-gray-700 sm:text-xs">
                        {astro.experience}+ Years
                      </span>
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="mt-4 rounded-xl border border-white/70 bg-white/45 px-2 py-2 text-center">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-purple-700">
                      Languages
                    </p>
                    <p className="mt-1 truncate text-[10px] font-semibold text-gray-800 sm:text-xs">
                      {astro.languages.join(", ")}
                    </p>
                  </div>

                  {/* Subscription Pricing */}
                  <div className="mt-2 rounded-2xl border border-white/80 bg-white/75 p-3 text-center shadow-sm">
                

                    <div className="mt-1 flex items-baseline justify-center gap-1">
                      <span className="text-xl font-black text-[#2F1254] sm:text-2xl">
                        ₹{astro.price}
                      </span>
                    </div>

                    <p className="mt-1 text-[10px] font-semibold text-purple-800">
                      Unlimited Chat & Call
                    </p>

                    
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => handleSubscription(astro, "chat")}
                      className={`flex items-center justify-center gap-1.5 rounded-full ${astro.accent} px-2 py-3 text-[10px] font-bold text-white shadow-md transition hover:brightness-110 active:scale-95 sm:text-xs`}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z" />
                      </svg>
                      Chat
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSubscription(astro, "call")}
                      className="flex items-center justify-center gap-1.5 rounded-full bg-[#2F1254] px-2 py-3 text-[10px] font-bold text-white shadow-md transition hover:bg-purple-900 active:scale-95 sm:text-xs"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                      Call
                    </button>
                  </div>

                  <p className="mt-3 text-center text-[9px] font-medium text-purple-800/60">
                     One Subscription · Both Services
                  </p>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
