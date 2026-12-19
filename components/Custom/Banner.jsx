import { print } from "graphql";
import { GET_BANNERS } from "@/app/graphql/gqlQuery";
import BannerCarousel from "./BannerCarousel";

const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL;
const BASE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || ""
).replace(/\/$/, "");

async function getBanners() {
  if (!GRAPHQL_URL) {
    throw new Error("GRAPHQL_URL is not configured");
  }

  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: print(GET_BANNERS),
      variables: { language: "en" },
    }),
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`Banner API failed: ${response.status}`);
  }

  const result = await response.json();

  if (result.errors?.length) {
    throw new Error("Banner GraphQL request failed");
  }

  return result.data?.getBanners?.data ?? [];
}

export default async function Banner() {
  let banners = [];

  try {
    banners = await getBanners();
  } catch (error) {
    console.error("Banner fetch failed:", error);
  }

  const desktop = banners.filter(
    (banner) => banner.bannerType === "DESKTOP"
  );

  const mobile = banners.filter(
    (banner) => banner.bannerType === "MOBILE"
  );

  const slides = Array.from(
    { length: Math.max(desktop.length, mobile.length) },
    (_, index) => {
      const desktopBanner = desktop[index];
      const mobileBanner = mobile[index];

      const getImageUrl = (path) =>
        path
          ? `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`
          : null;

      return {
        id: desktopBanner?.id ?? mobileBanner?.id ?? index,

        heading:
          desktopBanner?.heading ??
          mobileBanner?.heading ??
          "Banner",

        desktopImage: getImageUrl(desktopBanner?.imageUrl),
        mobileImage: getImageUrl(mobileBanner?.imageUrl),

        bannerlink:
          desktopBanner?.bannerlink ||
          mobileBanner?.bannerlink ||
          null,
      };
    }
  ).filter((slide) => slide.desktopImage || slide.mobileImage);

  if (!slides.length) return null;

  return <BannerCarousel slides={slides} />;
}