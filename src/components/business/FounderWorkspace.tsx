import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CirclePause,
  CirclePlay,
  Eye,
  Inbox,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  businessKeys,
  categoryLabel,
  formatMoney,
  hasPaidPriority,
  setFundingStatus,
  stageLabel,
  type OwnFundingProject,
  type PublicProjectOption,
} from "@/lib/business";
import { IntroductionsView } from "@/components/business/InvestorWorkspace";

export function FounderWorkspace({
  userId,
  listings,
  projects,
  subscription,
  onAdd,
  onEdit,
}: {
  userId: string;
  listings: OwnFundingProject[];
  projects: PublicProjectOption[];
  subscription: { plan: string; expires_at: string | null } | null;
  onAdd: () => void;
  onEdit: (listing: OwnFundingProject) => void;
}) {
  const queryClient = useQueryClient();
  const status = useMutation({
    mutationFn: ({ id, next }: { id: string; next: "seeking" | "closed" }) =>
      setFundingStatus(id, next),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["business"] });
      toast.success("Listing status updated");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Could not update listing"),
  });
  const paid = hasPaidPriority(subscription);
  return (
    <div className="space-y-8">
      <div className="business-founder-banner">
        <div>
          <span className="business-eyebrow">FOUNDER WORKSPACE</span>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">Your raise, in one place.</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Manage your investment narrative, review introductions and continue each conversation
            privately.
          </p>
        </div>
        <Button onClick={onAdd}>
          <Plus />
          List another project
        </Button>
      </div>
      <div
        className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${paid ? "border-primary/25 bg-primary/5" : "border-border bg-card"}`}
      >
        <Sparkles className="size-5 shrink-0 text-primary" />
        <div className="flex-1">
          <p className="text-sm font-medium">
            {paid ? `${subscription?.plan} priority is active` : "Free Discovery rotation"}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {paid
              ? "Your active listings receive priority placement in investor discovery."
              : "One free listing rotates into Discovery each UTC day. Upgrade for priority placement across your active listings."}
          </p>
        </div>
        {!paid && (
          <Button asChild size="sm" variant="outline">
            <Link to="/pricing">
              View plans <ArrowUpRight />
            </Link>
          </Button>
        )}
      </div>
      {listings.length === 0 ? (
        <div className="business-empty">
          <Plus />
          <h3>Your next raise starts here</h3>
          <p>
            Select one of your {projects.length} public{" "}
            {projects.length === 1 ? "project" : "projects"}, add the investment details, and
            publish a professional opportunity.
          </p>
          <Button onClick={onAdd} className="mt-5">
            Create funding listing
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <article key={listing.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{categoryLabel(listing.category)}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${listing.status === "seeking" ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground"}`}
                    >
                      {listing.status === "seeking" ? "Accepting introductions" : "Closed"}
                    </span>
                  </div>
                  <p dir="auto" className="mt-2 text-sm font-medium">
                    {listing.tagline}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {stageLabel(listing.stage)} · {formatMoney(listing.funding_goal_usd)} for{" "}
                    {Number(listing.equity_offered)}% equity
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => onEdit(listing)}>
                    <Pencil />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={status.isPending}
                    onClick={() =>
                      status.mutate({
                        id: listing.id,
                        next: listing.status === "seeking" ? "closed" : "seeking",
                      })
                    }
                  >
                    {status.isPending ? (
                      <Loader2 className="animate-spin" />
                    ) : listing.status === "seeking" ? (
                      <CirclePause />
                    ) : (
                      <CirclePlay />
                    )}
                    {listing.status === "seeking" ? "Pause" : "Reopen"}
                  </Button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <Button asChild size="sm" variant="secondary">
                  <Link to="/project/$projectId" params={{ projectId: listing.project_id }}>
                    <Eye />
                    View public project
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Inbox className="size-4 text-primary" />
          <h2 className="text-base font-semibold">Investor introductions</h2>
        </div>
        <IntroductionsView userId={userId} filter="received" />
      </section>
    </div>
  );
}
