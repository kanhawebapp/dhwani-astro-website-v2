"use client";

import Image from "next/image";

export default function HealingGuidanceModal({
  isOpen,
  onClose,
  onContinue,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-3 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-1 animate-[healingPopup_0.4s_ease-out]"
      >
        {/* Cancel */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white text-2xl text-gray-600 shadow-md transition hover:bg-red-50 hover:text-red-500"
        >
          &times;
        </button>

        {/* Image */}
        {/* <div className="relative h-48 sm:h-64 md:h-full md:min-h-[420px]">
          <Image
            src="/images/healing-guidance.webp"
            alt="Spiritual Healing"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div> */}

        {/* Content */}
        <div className="flex flex-col justify-center p-5 sm:p-8">
          <div className="mb-4 text-3xl">✨</div>

          <h2 className="text-xl font-bold text-[#7024b5] sm:text-2xl">
            Confused About Which Healing You Need?
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-600 sm:text-base">
            If you are unsure about which healing is right for you,
            or what can bring peace to your mind, don't worry.
          </p>

          <div className="my-4 h-px bg-purple-100" />

          <h3 className="text-lg font-bold text-[#7024b5]">
            समझ नहीं आ रहा कि आपको कौन-सी हीलिंग चाहिए?
          </h3>

          <p className="mt-2 text-sm leading-7 text-gray-600">
            अगर आप इस बात को लेकर उलझन में हैं कि आपके लिए कौन-सी
            हीलिंग सही रहेगी और आपके मन को शांति कैसे मिलेगी,
            तो चिंता न करें।
          </p>

          <p className="mt-3 text-sm font-semibold leading-6 text-gray-700">
            You can connect with our expert healer for a FREE enquiry
            and get personal guidance.
          </p>

          <p className="mt-2 text-sm font-semibold leading-6 text-gray-700">
            आप हमारे अनुभवी हीलर से निःशुल्क पूछताछ कर सकते हैं
            और अपनी समस्या के अनुसार फ्री गाइडेंस ले सकते हैं।
          </p>

          {/* Continue */}
          <button
            type="button"
            onClick={onContinue}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-[#7024b5] to-[#9b55d0] px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            Continue for Free Guidance →
          </button>

          <p className="mt-3 text-center text-xs text-gray-400">
            Free Initial Guidance • No Obligation
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes healingPopup {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}