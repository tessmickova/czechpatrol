import type { MetadataRoute } from "next";
import { jeStranka, WEB } from "@/config/web";
import { incidenty } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const stranky = ["", "/udalosti", "/tyden", "/vypadky-uradu", "/typy-utoku", "/vesmir", "/vyvoj", "/metodika", "/opravy", "/transparentnost", "/pro-odborniky", "/zdroje", "/o-projektu", "/podporit", "/odber", "/upozorneni", "/letaky", "/zkusenosti", "/izs", "/soukromi", "/podminky"].filter((x) => jeStranka(x || "/"));
  return [
    ...stranky.map((s) => ({
      url: `${WEB.url}${s}/`,
      lastModified: new Date(),
      changeFrequency: (s === "" ? "hourly" : "daily") as "hourly" | "daily",
      priority: s === "" ? 1 : 0.7,
    })),
    ...incidenty().filter((i) => i.slug !== "nenalezeno").map((i) => ({
      url: `${WEB.url}/incident/${i.slug}/`,
      lastModified: new Date(i.aktualizovano),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
