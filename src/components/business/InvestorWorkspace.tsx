import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Pencil,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/community/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  businessKeys,
  fetchFundingInterests,
  formatMoney,
  markInterestReviewed,
  type FundingInterest,
} from "@/lib/business";
import { startConversation } from "@/lib/messages";
import { useAuth } from "@/hooks/use-auth";

export function IntroductionsView({
  userId,
  filter = "all",
}: {
  userId: string;
  filter?: "all" | "sent" | "received";
}) {
  const queryClient = useQueryClient();
  const [opening, setOpening] = useState("");
  const { data: introductions = [], isLoading } = useQuery({
    queryKey: businessKeys.introductions(userId),
    queryFn: fetchFundingInterests,
    enabled: Boolean(userId),
  });
  const review = useMutation({
    mutationFn: ({ id, reviewed }: { id: string; reviewed: boolean }) =>
      markInterestReviewed(id, reviewed),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: businessKeys.introductions(userId) }),
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Could not update introduction"),
  });
  const visible =
    filter === "all" ? introductions : introductions.filter((item) => item.direction === filter);
  const openConversation = async (item: FundingInterest) => {
    if (item.direction === "sent") return;
    setOpening(item.id);
    try {
      const id = await startConversation(item.investor_id);
      window.location.assign(`/messages?c=${encodeURIComponent(id)}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open conversation");
    } finally {
      setOpening("");
    }
  };
  if (isLoading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  if (visible.length === 0)
    return (
      <div className="business-empty">
        <Inbox />
        <h3>No introductions here yet</h3>
        <p>
          Open a funding opportunity and send a thoughtful note. Your private conversation will
          appear here and in Messages.
        </p>
      </div>
    );
  return (
    <div className="space-y-3">
      {visible.map((item) => (
        <article key={item.id} className="business-intro">
          <div className="flex flex-wrap items-start gap-3">
            <UserAvatar
              name={item.investor_name || item.investor_username}
              photoUrl={item.investor_photo_url}
              className="size-10 rounded-full text-xs"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 dir="auto" className="text-sm font-semibold">
                  {item.direction === "received"
                    ? item.investor_name || item.investor_username
                    : item.project_title}
                </h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${item.direction === "received" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}
                >
                  {item.direction === "received" ? "Received" : "Sent"}
                </span>
                {item.status === "reviewed" && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-success">
                    <CheckCircle2 className="size-3" />
                    Reviewed
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.direction === "received"
                  ? `Regarding ${item.project_title}`
                  : `To the ${item.project_title} founder`}{" "}
                ·{" "}
                {new Intl.DateTimeFormat("en", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                }).format(new Date(item.created_at))}
              </p>
            </div>
            {item.proposed_amount_usd !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                <CircleDollarSign className="size-4" />
                {formatMoney(item.proposed_amount_usd, false)}
              </span>
            )}
          </div>
          <p
            dir="auto"
            className="mt-4 whitespace-pre-wrap rounded-xl bg-secondary/50 p-4 text-sm leading-6 text-muted-foreground"
          >
            {item.message}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${item.contact_email}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <Mail className="size-3.5" />
              {item.contact_email}
            </a>
            <span className="flex-1" />
            {item.direction === "received" && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => review.mutate({ id: item.id, reviewed: item.status !== "reviewed" })}
              >
                {item.status === "reviewed" ? <Clock3 /> : <Check />}
                {item.status === "reviewed" ? "Mark new" : "Mark reviewed"}
              </Button>
            )}
            {item.direction === "received" ? (
              <Button
                size="sm"
                onClick={() => void openConversation(item)}
                disabled={opening === item.id}
              >
                {opening === item.id ? <Loader2 className="animate-spin" /> : <MessageSquare />}
                Reply in Messages
              </Button>
            ) : (
              <Button asChild size="sm" variant="secondary">
                <Link to="/messages" search={{}}>
                  <MessageSquare />
                  Open Messages
                </Link>
              </Button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export function InvestorSummary() {
  const { user, profile } = useAuth();
  const { data: introductions = [] } = useQuery({
    queryKey: businessKeys.introductions(user?.id),
    queryFn: fetchFundingInterests,
    enabled: Boolean(user),
  });
  const sent = introductions.filter((item) => item.direction === "sent").length;
  const received = introductions.filter((item) => item.direction === "received").length;
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        { label: "Introductions sent", value: sent, icon: Send },
        { label: "Received introductions", value: received, icon: Inbox },
        {
          label: "Account",
          value: profile?.account_type === "business" ? "Business" : "Builder",
          icon: ShieldCheck,
        },
      ].map((item) => (
        <div key={item.label} className="rounded-xl border border-border bg-card p-4">
          <item.icon className="size-4 text-primary" />
          <p className="mt-4 text-2xl font-semibold tracking-tight">{item.value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
