import { ArrowUpRight, Bookmark, CalendarDays, Sparkles, Users } from "lucide-react";
import { UserAvatar } from "@/components/community/UserAvatar";
import { Button } from "@/components/ui/button";
import { categoryLabel, formatMoney, stageLabel, type FundingProject } from "@/lib/business";

export function FundingCard({
  project,
  onOpen,
  onToggleSave,
  saving,
  featured = false,
}: {
  project: FundingProject;
  onOpen: () => void;
  onToggleSave: () => void;
  saving?: boolean;
  featured?: boolean;
}) {
  const founder = project.founder_name || project.founder_username;
  return (
    <article
      className={`business-card group relative flex flex-col overflow-hidden ${featured ? "business-card-featured" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 font-mono text-sm font-semibold text-primary">
            {project.title.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 dir="auto" className="truncate text-base font-semibold tracking-tight">
                {project.title}
              </h3>
              {project.is_priority && (
                <span className="business-priority">
                  <Sparkles className="size-3" />
                  Priority
                </span>
              )}
              {project.is_daily_pick && <span className="business-daily">Daily discovery</span>}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {categoryLabel(project.category)} · {stageLabel(project.stage)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleSave}
          disabled={saving}
          aria-label={
            project.saved
              ? `Remove ${project.title} from watchlist`
              : `Save ${project.title} to watchlist`
          }
          aria-pressed={project.saved}
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${project.saved ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30 hover:text-primary"}`}
        >
          <Bookmark className={`size-4 ${project.saved ? "fill-current" : ""}`} />
        </button>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="mt-5 text-left"
        aria-label={`View ${project.title} funding details`}
      >
        <p
          dir="auto"
          className={`font-medium leading-6 text-foreground/90 ${featured ? "line-clamp-2 text-lg" : "line-clamp-2 text-sm"}`}
        >
          {project.tagline}
        </p>
        <p dir="auto" className="mt-3 line-clamp-2 text-xs leading-5 text-muted-foreground">
          {project.description}
        </p>
      </button>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border">
        <div className="bg-card p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Seeking</dt>
          <dd className="mt-1 text-lg font-semibold tracking-tight">
            {formatMoney(project.funding_goal_usd)}
          </dd>
        </div>
        <div className="bg-card p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Equity offered
          </dt>
          <dd className="mt-1 text-lg font-semibold tracking-tight">{project.equity_offered}%</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center gap-3 pt-5">
        <UserAvatar
          name={founder}
          photoUrl={project.founder_photo_url}
          className="size-8 rounded-full text-[10px]"
        />
        <div className="min-w-0 flex-1">
          <p dir="auto" className="truncate text-xs font-medium">
            {founder}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
            <CalendarDays className="size-3" />
            {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
              new Date(project.created_at),
            )}
          </p>
        </div>
        <span
          className="hidden items-center gap-1 text-[10px] text-muted-foreground sm:flex"
          title="Investor introductions"
        >
          <Users className="size-3" />
          {project.interest_count}
        </span>
        <Button onClick={onOpen} size="sm" variant="secondary" className="rounded-lg">
          View deal <ArrowUpRight />
        </Button>
      </div>
    </article>
  );
}
