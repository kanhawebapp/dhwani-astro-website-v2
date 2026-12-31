"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import CustomButton from "../Custom/CustomButton";
import toast from "react-hot-toast";
import AlertLoading from "@/app/common/AlertLoading";
import AstrologerPrice from "@/app/common/AstrologerPrice";
import { useLanguage } from "../../app/context/LangContext";
import RecentRequestPopup from "../Custom/RecentRequestPopUp";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

function AstroCCard({ mode = "chat", data = [], loading }) {
  const { messages: t } = useLanguage();
  const router = useRouter();
  const [alert, setAlert] = useState(false);

  // =====================================
  const [showRecentPopup, setShowRecentPopup] = useState(false);

  const [selectedAstroData, setSelectedAstroData] = useState(null);

  const openRecentPopup = ({ astroId, mode, astrologer }) => {
    setSelectedAstroData({
      astroId,
      mode,
      astrologer,
    });

    setShowRecentPopup(true);
  };

  const handleClick = ({ id, mode, price, astro }) => {
    const goToRequest = () => {
      if (!mode) return;

      openRecentPopup({
        astroId: id,
        mode,
        astrologer: astro,
      });
    };
    goToRequest();
  };

  const astrologeroffline = () => {
    toast.error(
      "Astrologer selected by you is offline now so please choose another astrologer.",
    );
  };

  const astrologerprofile = (id) => {
    setAlert(true);
    setTimeout(() => {
      setAlert(false);
      router.push(`/astrologerprofile/${id}`);
    }, 1500);
  };

  const buttonLabel =
    mode === "call" ? `${t?.astrocard?.call}` : `${t?.astrocard?.chat}`;

  const getAstroStatus = (astro) => {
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

  const sortedAstrologers = React.useMemo(() => {
    if (!Array.isArray(data)) return [];

    const getPriority = (astro) => {
      const rank = Number(astro?.rank ?? 0);

      const serviceActive =
        mode === "chat" ? astro?.isChatActive : astro?.isCallActive;

      // 1. Online + Ranked
      if (astro?.isOnline && serviceActive && rank > 0) {
        return 1;
      }

      // 2. Online + No Rank
      if (astro?.isOnline && serviceActive && rank === 0) {
        return 2;
      }

      // 3. Online + Unavailable
      if (astro?.isOnline && !serviceActive) {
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

      // Ranked astrologers: Rank 1, 2, 3...
      if (priorityA === 1) {
        return Number(a?.rank ?? 0) - Number(b?.rank ?? 0);
      }

      return 0;
    });
  }, [data, mode]);

  const skillStyles = [
    "border-purple-300 bg-purple-50 text-purple-700",
    "border-blue-300 bg-blue-50 text-blue-600",
    "border-indigo-300 bg-indigo-50 text-indigo-700",
  ];

  return (
    <section className="relative flex flex-col items-center w-full p-2 sm:px-5 sm:py-2">
      <section className="chatastro-cards-main items-center flex-wrap gap-2 sm:gap-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4 justify-around w-full lg:w-[95%]">
        {sortedAstrologers.map((astro) => {
          const status = getAstroStatus(astro);
          return (
            <div key={astro?.id} className="overflow-hidden ">
              <div className="relative w-full   bg-center bg-cover  shadow-lg h-44 md:h-51 sm:p-1 back-astro-image">
                <div className="relative h-full md:h-full p-2 overflow-hidden flex rounded-xl justify-center items-center text-white 	bg-linear-to-r from-purple-100 via-indigo-100 to-purple-100">
                  {!astro?.tags ? (
                    <></>
                  ) : (
                    <div className="celeb-tag absolute -top-1 -left-5.75 z-20">
                      <span className="bg-[#ffd70a] p-1 font-semibold text-[10px] text-black rounded-b-2xl w-30 inline-block text-center  px-6">
                        {astro?.tags}
                      </span>
                    </div>
                  )}

                  <div className="flex  items-start justify-between w-full gap-5 sm:gap-2 astro-image-price-box md:flex-row md:gap-3">
                    <div className="w-[30%] md:w-[32%] flex flex-col items-center justify-between pt-5 astro-image-name place-self-center gap-3 sm:gap-8">
                      {/* Responsive Astrologer Image */}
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
                          alt="Astro Image"
                          onClick={() => astrologerprofile(astro?.id)}
                        />
                      </div>

                      {/* Astrologer Price */}
                      <div className="flex items-center space-x-2 justify-around w-full">
                        <AstrologerPrice mode={mode} astro={astro} />
                      </div>
                    </div>
                    <div className="w-[70%] md:w-[68%] flex flex-col items-start justify-start md:p-1 gap-2 rounded-lg astrologer-price-skill from-violet-200 to-purple-200">
                      <div className="flex flex-col items-start md:gap-0.8 gap-1 astro-name-exp">
                        <h2
                          onClick={() => astrologerprofile(astro?.id)}
                          className="text-sm sm:text-[17px] font-semibold cursor-pointer text-black  sm:text-[18px]"
                        >
                          {astro?.displayName}
                        </h2>
                        {(() => {
                          const status = getAstroStatus(astro);

                          return (
                            <div className="flex  top-1 right-2 items-center gap-1">
                              <span
                                className={`sm:w-2 sm:h-2 h-2 w-2  rounded-full ${status.color}`}
                              />
                              <span className="text-[9px] sm:text-[11px] text-black ">
                                {status.status}
                              </span>
                            </div>
                          );
                        })()}
                        <div className="flex w-44 flex-nowrap gap-1.5 overflow-hidden">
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

                        <div className="flex items-center gap-1 lang-bar">
                          <p className="text-start overflow-hidden bg-purple-200 border font-semibold border-purple-300 rounded-full px-2 py-0.5 text-[11px] text-gray-500 whitespace-nowrap text-ellipsis">
                            {astro?.languages?.slice(0, 2)?.join(", ")}
                          </p>
                          <p className="text-[10px] text-gray-500 border font-semibold border-purple-300 bg-purple-200 rounded-full  md:py-0.5 px-2 w-fit">
                            Exp: {astro.experience} Yrs
                          </p>
                        </div>

                        <div className="flex  items-center justify-center gap-1 ">
                          <p className="text-[10px] flex items-center  font-semibold text-purple-700 border border-purple-300 rounded-lg md:py-1 px-1 w-fit  gap-1">
                            {astro.rating?.toFixed?.(1) ?? "0.00"}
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
                          <p className="text-[10px] font-semibold text-gray-500 border border-purple-300 rounded-lg md:py-1 px-1 w-fit flex items-center gap-2">
                            {(Number(astro?.totalSessions) || 0) + 425} + Orders
                          </p>
                        </div>
                      </div>

                      {/* <div className="flex items-center justify-center w-full gap-2 py-2 md:mt-1 astrologer-price-box"></div> */}
                      <div className=" space-x-4 flex items-center justify-center w-[80%]">
                        <CustomButton
                          aria-label={`Select Astrologer ${astro.displayName}`}
                          variant="green"
                          disabled={status.disabled}
                          className={`!text-white flex items-center gap-1 cursor-pointer ${
                            status.color === "bg-red-500"
                              ? "!bg-red-500"
                              : status.color === "bg-gray-400"
                                ? "!bg-gray-400"
                                : status.color === "bg-yellow-500"
                                  ? "!bg-yellow-500"
                                  : "!bg-green-500 cursor-pointer"
                          } ${
                            status.disabled
                              ? "opacity-50 cursor-not-allowed"
                              : "hover:scale-104"
                          }`}
                          onClick={() => {
                            if (!status.canConnect) {
                              if (!astro?.isOnline) {
                                astrologeroffline();
                              } else {
                                toast.error(
                                  mode === "chat"
                                    ? "Chat service is currently unavailable."
                                    : "Call service is currently unavailable.",
                                );
                              }
                              return;
                            }

                            handleClick({
                              id: astro?.id,
                              mode,
                              price: astro?.price,
                              astro,
                            });
                          }}
                        >
                          <svg width={16} height={16} viewBox="0 0 640 640">
                            <path
                              fill="#fff"
                              d="M576 304C576 436.5 461.4 544 320 544C282.9 544 247.7 536.6 215.9 523.3L97.5 574.1C88.1 578.1 77.3 575.8 70.4 568.3C63.5 560.8 62 549.8 66.8 540.8L115.6 448.6C83.2 408.3 64 358.3 64 304C64 171.5 178.6 64 320 64C461.4 64 576 171.5 576 304z"
                            />
                          </svg>
                          <h5 className="text-white">{buttonLabel}</h5>
                        </CustomButton>
                      </div>

                      <div className=" md:hidden flex space-x-4 justify-around w-[80%]"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {loading && (
        <div className="flex items-center justify-center h-64" role="status">
          <svg
            aria-hidden="true"
            className="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-yellow-400"
            viewBox="0 0 100 101"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
              fill="currentColor"
            />
            <path
              d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
              fill="currentFill"
            />
          </svg>
          <span className="sr-only">Loading...</span>
        </div>
      )}

      <AlertLoading show={alert} title="Please Wait.." />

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

export default React.memo(AstroCCard);
