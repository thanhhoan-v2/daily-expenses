import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Daily Expenses",
    short_name: "Expenses",
    start_url: "/",
    display: "standalone",
    background_color: "#e6e6e6",
    theme_color: "#e6e6e6",
  };
}
