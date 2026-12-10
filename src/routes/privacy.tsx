import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/home/InformationPage";
export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — Codzer" },
      {
        name: "description",
        content: "Draft information about account, project and AI processing data in Codzer.",
      },
      { property: "og:title", content: "Privacy — Codzer" },
      { property: "og:description", content: "Read Codzer's draft privacy information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <InformationPage
      draft
      eyebrow="PRIVACY / DRAFT"
      title="Your work. Your trust."
      intro="This draft outlines the kinds of information involved when you use the studio. The owner must review and finalize this notice."
      sections={[
        [
          "Account and workspace information",
          "Using an account involves information such as your email and profile details. Conversations, project files and attachments may be stored to provide your workspace and project history.",
        ],
        [
          "AI and connected services",
          "Prompts and relevant project context are sent to the AI provider used for a request. Connected tools may process information needed to perform the action you request. Avoid putting sensitive personal information into prompts or source files.",
        ],
        [
          "Public content",
          "Content you choose to share publicly, such as profile information, community posts and public projects, may be visible to others. Review your content before publishing it.",
        ],
        [
          "Payments",
          "Plan payments use Solana. Blockchain transactions are public and can remain accessible independently of your Codzer account.",
        ],
        [
          "Finalizing this notice",
          "Before publication, the owner needs to confirm the privacy contact, retention and deletion process, service-provider list, any analytics or cookies, and the rights and requirements that apply in the regions served.",
        ],
      ]}
    />
  ),
});
