"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import React, { useState } from "react";
import toast from "react-hot-toast";
import AlertLoading from "@/app/common/AlertLoading";
import AstrologerPrice from "@/app/common/AstrologerPrice";
import { useLanguage } from "@/app/context/LangContext";
import CustomButton from "@/components/Custom/CustomButton";
import RecentRequestPopup from "@/components/Custom/RecentRequestPopUp";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

function AstroUnlimitedCard({ data = [], loading }) {
  const { messages: t } = useLanguage();
  const router = useRouter();

  const [alert, setAlert] = useState(false);
  const [showRecentPopup, setShowRecentPopup] = useState(false);
  const [selectedAstroData, setSelectedAstroData] = useState(null);

  // Open recent request popup for selected service
  const openRecentPopup = ({ astroId, mode, astrologer }) => {
    setSelectedAstroData({
      astroId,
      mode,
      astrologer,
    });

    setShowRecentPopup(true);
  };

  const handleClick = ({ id, mode, astro }) => {
    if (!mode) return;

    openRecentPopup({
      astroId: id,
      mode,
      astrologer: astro,
    });
  };

  // Separate status for chat and call
  const getAstroStatus = (astro, mode) => {
    const serviceActive =
      mode === "chat" ? astro?.isChatActive : astro?.isCallActive;

    if (!astro?.isOnline) {
      return {
        status: "Offline",
        color: "bg-red-500",
        canConnect: false,
        disabled: true,
      };
    }

    if (!serviceActive) {
      return {
        status: "Unavailable",
        color: "bg-gray-400",
        canConnect: false,
        disabled: true,
      };
    }

    if (astro?.isBusy) {
      return {
        status: "Busy",
        color: "bg-yellow-500",
        canConnect: true,
        disabled: false,
      };
    }

    return {
      status: "Online",
      color: "bg-green-500",
      canConnect: true,
      disabled: false,
    };
  };

  const astrologeroffline = () => {
    toast.error(
      "Astrologer selected by you is offline now so please choose another astrologer."
    );
  };

  const astrologerprofile = (id) => {
    setAlert(true);

    setTimeout(() => {
      setAlert(false);
      router.push(`/astrologerprofile/${id}`);
    }, 1500);
  };

  // Handle chat/call button click independently
  const handleServiceClick = (astro, mode) => {
    const status = getAstroStatus(astro, mode);

    if (!status.canConnect) {
      if (!astro?.isOnline) {
        astrologeroffline();
      } else {
        toast.error(
          mode === "chat"
            ? "Chat service is currently unavailable."
            : "Call service is currently unavailable."
        );
      }

      return;
    }

    handleClick({
      id: astro?.id,
      mode,
      astro,
    });
  };

  // Sort astrologers based on online status and rank
  const sortedAstrologers = React.useMemo(() => {
    if (!Array.isArray(data)) return [];

    const getPriority = (astro) => {
      const rank = Number(astro?.rank ?? 0);

      const hasActiveService =
        astro?.isChatActive || astro?.isCallActive;

      // 1. Online + Ranked + At least one active service
      if (astro?.isOnline && hasActiveService && rank > 0) {
        return 1;
      }

      // 2. Online + No Rank + At least one active service
      if (astro?.isOnline && hasActiveService && rank === 0) {
        return 2;
      }

      // 3. Online but both services unavailable
      if (astro?.isOnline && !hasActiveService) {
        return 3;
      }

      // 4. Offline
      return 4;
    };

    return [...data].sort((a, b) => {
      const priorityA = getPriority(a);
      const priorityB = getPriority(b);

      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      if (priorityA === 1) {
        return Number(a?.rank ?? 0) - Number(b?.rank ?? 0);
      }

      return 0;
    });
  }, [data]);

  const skillStyles = [
    "border-purple-300 bg-purple-50 text-purple-700",
    "border-blue-300 bg-blue-50 text-blue-600",
    "border-indigo-300 bg-indigo-50 text-indigo-700",
  ];

  // Reusable service button
  const ServiceButton = ({ astro, mode }) => {
    const status = getAstroStatus(astro, mode);

    const buttonLabel =
      mode === "chat"
        ? t?.astrocard?.chat || "Chat"
        : t?.astrocard?.call || "Call";

    const buttonColor =
      status.color === "bg-red-500"
        ? "!bg-red-500"
        : status.color === "bg-gray-400"
          ? "!bg-gray-400"
          : status.color === "bg-yellow-500"
            ? "!bg-yellow-500"
            : "!bg-green-500";

    return (
      <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
        <CustomButton
          aria-label={`${buttonLabel} with ${astro?.displayName}`}
          variant="green"
          disabled={status.disabled}
          className={`!text-white !w-full !px-2 flex items-center justify-center gap-1 ${buttonColor} ${
            status.disabled
              ? "opacity-50 cursor-not-allowed"
              : "hover:scale-105 cursor-pointer"
          }`}
          onClick={() => handleServiceClick(astro, mode)}
        >
          {mode === "chat" ? (
            <svg width={16} height={16} viewBox="0 0 640 640">
              <path
                fill="#fff"
                d="M576 304C576 436.5 461.4 544 320 544C282.9 544 247.7 536.6 215.9 523.3L97.5 574.1C88.1 578.1 77.3 575.8 70.4 568.3C63.5 560.8 62 549.8 66.8 540.8L115.6 448.6C83.2 408.3 64 358.3 64 304C64 171.5 178.6 64 320 64C461.4 64 576 171.5 576 304z"
              />
            </svg>
          ) : (
            <svg width={16} height={16} viewBox="0 0 640 640">
              <path
                fill="#fff"
                d="M224.2 89C216.3 70.1 195.7 60.1 175.1 65.3L95.1 85.3C77.5 89.7 64 105.1 64 123.2C64 374.4 267.6 578 518.8 578C536.9 578 552.3 564.5 556.7 546.9L576.7 466.9C581.9 446.3 571.9 425.7 553 417.8L465 381.8C448.5 375.1 429.5 379.9 418.4 393.7L382.4 437.7C319.9 408.2 269.8 358.1 240.3 295.6L284.3 259.6C298.1 248.5 302.9 229.5 296.2 213L260.2 125z"
              />
            </svg>
          )}

          <span className="text-white text-xs sm:text-sm">
            {buttonLabel}
          </span>
        </CustomButton>

        <div className="flex items-center gap-1">
          <span
            className={`w-1.5 h-1.5 rounded-full ${status.color}`}
          />
          <span className="text-[9px] sm:text-[10px] text-gray-600">
            {status.status}
          </span>
        </div>
      </div>
    );
  };

  return (
    <section className="relative flex flex-col items-center w-full p-2 sm:px-5 sm:py-2">
      <section className="chatastro-cards-main items-center flex-wrap gap-2 sm:gap-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3 justify-around w-full lg:w-[95%]">
        {sortedAstrologers.map((astro) => {
          return (
            <div key={astro?.id} className="overflow-hidden w-full">
              <div className="relative w-full bg-center bg-cover shadow-lg h-48 md:h-52 sm:p-1 back-astro-image">
                <div className="relative h-full p-2 overflow-hidden flex rounded-xl justify-center items-center text-white bg-linear-to-r from-purple-100 via-indigo-100 to-purple-100">
                  {astro?.tags && (
                    <div className="celeb-tag absolute -top-1 -left-5.75 z-20">
                      <span className="bg-[#ffd70a] p-1 font-semibold text-[10px] text-black rounded-b-2xl w-30 inline-block text-center px-6">
                        {astro?.tags}
                      </span>
                    </div>
                  )}

                  <div className="flex items-start justify-between w-full gap-3 astro-image-price-box">
                    {/* Profile image and price */}
                    <div className="w-[30%] md:w-[32%] flex flex-col items-center justify-between pt-5 astro-image-name place-self-center gap-3">
                      <div className="relative w-[clamp(5rem,11vw,6rem)] aspect-square shrink-0">
                        <Image
                          src={
                            astro?.profilePic
                              ? `${BASE_URL}${astro.profilePic}`
                              : "/man.png"
                          }
                          className="object-contain cursor-pointer border border-purple-200 shadow-md w-full h-full [clip-path:circle(50%)]"
                          width={300}
                          height={300}
                          sizes="(max-width: 640px) 80px, (max-width: 1024px) 110px, 160px"
                          loading="lazy"
                          alt="Astrologer Image"
                          onClick={() => astrologerprofile(astro?.id)}
                        />
                      </div>

                      {/* Both service prices */}
                      <div className="flex flex-col items-center gap-1 w-full">
                        <div className="text-xl text-purple-700 font-bold">
                          {astro.price}
                        </div>
                    

                
                      </div>
                    </div>

                    {/* Astrologer details */}
                    <div className="w-[70%] md:w-[68%] flex flex-col items-start justify-start md:p-1 gap-2 rounded-lg astrologer-price-skill from-violet-200 to-purple-200">
                      <div className="flex flex-col items-start gap-1 astro-name-exp w-full">
                        <h2
                          onClick={() => astrologerprofile(astro?.id)}
                          className="text-sm sm:text-[17px] font-semibold cursor-pointer text-black"
                        >
                          {astro?.displayName}
                        </h2>

                        {/* Overall online status */}
                        <div className="flex items-center gap-1">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              astro?.isOnline
                                ? "bg-green-500"
                                : "bg-red-500"
                            }`}
                          />
                          <span className="text-[9px] sm:text-[11px] text-black">
                            {astro?.isOnline ? "Online" : "Offline"}
                          </span>
                        </div>

                        {/* Skills */}
                        <div className="flex w-full flex-nowrap gap-1.5 overflow-hidden">
                          {astro?.skills?.slice(0, 3).map((skill, index) => (
                            <span
                              key={index}
                              className={`min-w-0 shrink-0 text-[10px] rounded-full font-semibold border px-2 py-1 ${
                                skillStyles[index % skillStyles.length]
                              } ${index === 2 ? "flex-1 truncate" : ""}`}
                              title={skill}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        {/* Languages and experience */}
                        <div className="flex items-center gap-1 lang-bar">
                          <p className="text-start overflow-hidden bg-purple-200 border font-semibold border-purple-300 rounded-full px-2 py-0.5 text-[11px] text-gray-500 whitespace-nowrap text-ellipsis">
                            {astro?.languages?.slice(0, 2)?.join(", ")}
                          </p>

                          <p className="text-[10px] text-gray-500 border font-semibold border-purple-300 bg-purple-200 rounded-full py-0.5 px-2 w-fit whitespace-nowrap">
                            Exp: {astro?.experience || 0} Yrs
                          </p>
                        </div>

                        {/* Rating and orders */}
                        <div className="flex items-center justify-center gap-1">
                          <p className="text-[10px] flex items-center font-semibold text-purple-700 border border-purple-300 rounded-lg py-1 px-1 w-fit gap-1">
                            {astro?.rating?.toFixed?.(1) ?? "0.00"}

                            <svg
                              width={13}
                              height={13}
                              fill="#51158C"
                              viewBox="0 0 640 640"
                            >
                              <path
                                fill="rgb(30, 48, 80)"
                                d="M341.5 45.1C337.4 37.1 329.1 32 320.1 32C311.1 32 302.8 37.1 298.7 45.1L225.1 189.3L65.2 214.7C56.3 216.1 48.9 222.4 46.1 231C43.3 239.6 45.6 249 51.9 255.4L166.3 369.9L141.1 529.8C139.7 538.7 143.4 547.7 150.7 553C158 558.3 167.6 559.1 175.7 555L320.1 481.6L464.4 555C472.4 559.1 482.1 558.3 489.4 553C496.7 547.7 500.4 538.8 499 529.8L473.7 369.9L588.1 255.4C594.5 249 596.7 239.6 593.9 231C591.1 222.4 583.8 216.1 574.8 214.7L415 189.3L341.5 45.1z"
                              />
                            </svg>
                          </p>

                          <p className="text-[10px] font-semibold text-gray-500 border border-purple-300 rounded-lg py-1 px-1 w-fit whitespace-nowrap">
                            {(Number(astro?.totalSessions) || 0) + 425} +
                            Orders
                          </p>
                        </div>
                      </div>

                      {/* Chat and Call buttons */}
                      <div className="flex items-start justify-between gap-2 w-full mt-auto">
                        <ServiceButton astro={astro} mode="chat" />
                        <ServiceButton astro={astro} mode="call" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center h-64" role="status">
          <svg
            aria-hidden="true"
            className="inline w-8 h-8 text-gray-200 animate-spin fill-yellow-400"
            viewBox="0 0 100 101"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082ZM9.08144 50.5908C9.08144 73.1891 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9187 73.1891 90.9187 50.5908C90.9187 27.9926 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9926 9.08144 50.5908Z"
              fill="currentColor"
            />
          </svg>

          <span className="sr-only">Loading...</span>
        </div>
      )}

      {/* Profile loading */}
      <AlertLoading show={alert} title="Please Wait.." />

      {/* Recent request popup */}
      <RecentRequestPopup
        show={showRecentPopup}
        onClose={() => setShowRecentPopup(false)}
        astroId={selectedAstroData?.astroId}
        mode={selectedAstroData?.mode}
        astrologer={selectedAstroData?.astrologer}
      />
    </section>
  );
}

export default React.memo(AstroUnlimitedCard);