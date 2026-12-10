import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/home/InformationPage";
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Codzer" },
      {
        name: "description",
        content:
          "Meet Codzer, the AI app-building studio founded by Abdelrhman Almefleh and part of PIWAIC.",
      },
      { property: "og:title", content: "About — Codzer" },
      {
        property: "og:description",
        content: "A connected creative workspace for ideas, code and live previews.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: () => (
    <InformationPage
      eyebrow="THE STORY BEHIND THE STUDIO"
      title="A space for possibility."
      intro="Codzer brings the conversation, the code and the preview together, so you can spend more time shaping your idea."
      sections={[
        [
          "From an idea to something you can explore",
          "Describe what you want to create, refine the direction in planning mode and follow your project as it takes shape. Review the source files and the preview in one workspace.",
        ],
        [
          "Tools that work together",
          "Choose an AI provider, work with specialist agents, run commands in a connected cloud environment and manage app data through Codzer Cloud. Different projects need different tools; the studio keeps them close.",
        ],
        [
          "The people behind Codzer",
          "Codzer was founded by Abdelrhman Almefleh (عبد الرحمن المفلح) and belongs to PIWAIC.",
        ],
        [
          "A community of builders",
          "Share public projects, discover what others are making and connect with the people behind the ideas.",
        ],
      ]}
    />
  ),
});
