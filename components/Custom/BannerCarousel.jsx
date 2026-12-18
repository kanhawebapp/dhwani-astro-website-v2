
"use client";

import { getImageProps } from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function BannerCarousel({ slides = [] }) {
  if (!slides.length) return null;

  return (
    <section
      className="w-full overflow-hidden slider-banner-home"
      aria-label="Featured banners"
    >
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        slidesPerView={1}
        spaceBetween={0}
        loop={slides.length > 1}
        pagination={{ clickable: true }}
        navigation={slides.length > 1}
        autoplay={
          slides.length > 1
            ? {
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        className="w-full"
      >
        {slides.map((slide, index) => {
          const desktopImage =
            slide.desktopImage || slide.mobileImage;

          if (!desktopImage) return null;

          const isFirstSlide = index === 0;

          const desktopProps = getImageProps({
            src: desktopImage,
            alt: slide.heading || "Featured banner",
            width: 1600,
            height: 600,
            sizes: "100vw",
            quality: 75,
            loading: isFirstSlide ? "eager" : "lazy",
            fetchPriority: isFirstSlide ? "high" : "auto",
          });

          const mobileProps = slide.mobileImage
            ? getImageProps({
                src: slide.mobileImage,
                alt: slide.heading || "Featured banner",
                width: 768,
                height: 432,
                sizes: "100vw",
                quality: 75,
                loading: isFirstSlide ? "eager" : "lazy",
                fetchPriority: isFirstSlide ? "high" : "auto",
              })
            : null;

          return (
            <SwiperSlide key={slide.id || index}>
              <div
                className="
                  relative w-full overflow-hidden
                  aspect-[7/2]
                  max-md:aspect-[16/9]
                  bg-[#fff5f2]
                "
              >
                {/* Preload only the first slide's appropriate image */}
                {isFirstSlide && (
                  <>
                    {mobileProps && (
                      <link
                        rel="preload"
                        as="image"
                        href={mobileProps.props.src}
                        imageSrcSet={mobileProps.props.srcSet}
                        imageSizes="100vw"
                        media="(max-width: 767px)"
                        fetchPriority="high"
                      />
                    )}

                    <link
                      rel="preload"
                      as="image"
                      href={desktopProps.props.src}
                      imageSrcSet={desktopProps.props.srcSet}
                      imageSizes="100vw"
                      media="(min-width: 768px)"
                      fetchPriority="high"
                    />
                  </>
                )}

                <a
                  href={slide.bannerlink || undefined}
                  target={
                    slide.bannerlink ? "_blank" : undefined
                  }
                  rel={
                    slide.bannerlink
                      ? "noopener noreferrer"
                      : undefined
                  }
                  aria-label={`Open ${slide.heading || "banner"}`}
                  className={
                    slide.bannerlink
                      ? "absolute inset-0 z-10 block cursor-pointer"
                      : "absolute inset-0 block"
                  }
                  onClick={(event) => {
                    if (!slide.bannerlink) {
                      event.preventDefault();
                    }
                  }}
                >
                  <picture className="absolute inset-0 block h-full w-full">
                    {mobileProps && (
                      <source
                        media="(max-width: 767px)"
                        srcSet={mobileProps.props.srcSet}
                        sizes="100vw"
                      />
                    )}

                    <img
                      {...desktopProps.props}
                      alt={slide.heading || "Featured banner"}
                      className="
                        absolute inset-0
                        block h-full w-full
                        object-cover object-center
                      "
                      decoding="async"
                    />
                  </picture>
                </a>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
