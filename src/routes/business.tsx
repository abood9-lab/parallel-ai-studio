import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BusinessPage } from "@/components/business/BusinessPage";

const businessSearchSchema = z.object({
  q: z.string().max(100).catch("").default(""),
  category: z.string().max(40).catch("").default(""),
  stage: z.string().max(40).catch("").default(""),
  view: z
    .enum(["discover", "watchlist", "introductions", "founder"])
    .catch("discover")
    .default("discover"),
});

export const Route = createFileRoute("/business")({
  validateSearch: businessSearchSchema,
  head: () => ({
    meta: [
      { title: "Codzer Business — Discover products worth backing" },
      {
        name: "description",
        content:
          "Discover investment opportunities built on Codzer, meet founders directly, or present your own product to investors.",
      },
      { property: "og:title", content: "Codzer Business — Where builders meet believers" },
      {
        property: "og:description",
        content:
          "A curated funding marketplace for products built on Codzer, with direct and private founder introductions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BusinessRoute,
});

function BusinessRoute() {
  const search = Route.useSearch();
  return <BusinessPage search={search} />;
}
