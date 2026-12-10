import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/home/InformationPage";
export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — Codzer" },
      { name: "description", content: "Draft usage terms for Codzer's AI app-building workspace." },
      { property: "og:title", content: "Terms — Codzer" },
      { property: "og:description", content: "Review the draft terms for using Codzer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: () => (
    <InformationPage
      draft
      eyebrow="TERMS / DRAFT"
      title="Create responsibly."
      intro="These draft terms are a starting point for the owner's review, not a finalized legal agreement."
      sections={[
        [
          "Using the studio",
          "Use Codzer only for lawful purposes. Do not use it to access accounts without permission, expose credentials or build tools intended to harm others.",
        ],
        [
          "Review AI-generated work",
          "AI-generated code and explanations can contain mistakes. You are responsible for reviewing, testing and securing a project before relying on it or making it available to others.",
        ],
        [
          "Your content and credentials",
          "Only upload content you have the right to use. Keep private service credentials out of prompts and browser-facing source files; use the secure secrets interface when connecting a service.",
        ],
        [
          "Plans and external services",
          "Review the pricing page and daily allowances before paying for a plan. Connected AI providers and development services may have their own terms and availability requirements.",
        ],
        [
          "Finalizing these terms",
          "Before publication, the owner must confirm billing and refund conditions, intellectual-property terms, liability provisions, termination procedures, legal jurisdiction and a contact method.",
        ],
      ]}
    />
  ),
});
