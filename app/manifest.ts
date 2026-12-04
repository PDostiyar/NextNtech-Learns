import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NextNTech.org — free coding for kids",
    short_name: "NextNTech",
    description: "Free, non-profit coding lessons for kids in English, Dari and Pashto.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F6FB",
    theme_color: "#0E2258",
    icons: [
      { src: "/icon", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
