import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",

    name: "Smart Gate-In Operator Portal",

    short_name: "Smart Gate-In",

    description:
      "Container entry management and gate operations system.",

    start_url: "/dashboard",

    scope: "/",

    display: "standalone",

    background_color: "#f1f5f9",

    theme_color: "#155DFC",

    lang: "en",

    categories: [
      "business",
      "productivity",
      "utilities",
    ],

    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}