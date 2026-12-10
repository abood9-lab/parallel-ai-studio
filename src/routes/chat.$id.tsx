import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/ChatWorkspace";

export const Route = createFileRoute("/chat/$id")({
  head: () => ({
    meta: [
      { title: "Conversation — Codzer" },
      { name: "description", content: "Continue your AI coding session in Codzer." },
      { property: "og:title", content: "Conversation — Codzer" },
      { property: "og:description", content: "Continue your AI coding session in Codzer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatDetailPage,
});

function ChatDetailPage() {
  const { id } = Route.useParams();
  return <ChatWorkspace chatId={id} />;
}
