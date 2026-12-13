import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Compass,
  Inbox,
  LineChart,
  Loader2,
  LockKeyhole,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BusinessHeader } from "@/components/business/BusinessHeader";
import { FounderWorkspace } from "@/components/business/FounderWorkspace";
import { FundingCard } from "@/components/business/FundingCard";
import {
  ContactFounderDialog,
  FundingDetailDialog,
  InvestorProfileDialog,
  ListProjectDialog,
} from "@/components/business/FundingDialogs";
import { IntroductionsView, InvestorSummary } from "@/components/business/InvestorWorkspace";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  businessKeys,
  FUNDING_CATEGORIES,
  FUNDING_STAGES,
  fetchFounderWorkspace,
  fetchFundingInterests,
  fetchFundingProjects,
  fetchInvestorProfile,
  formatMoney,
  setFundingSaved,
  type BusinessView,
  type FundingProject,
  type OwnFundingProject,
} from "@/lib/business";

interface BusinessSearch {
  q: string;
  category: string;
  stage: string;
  view: BusinessView;
}

const views: Array<{ id: BusinessView; label: string; icon: typeof Compass }> = [
  { id: "discover", label: "Discover", icon: Compass },
  { id: "watchlist", label: "Watchlist", icon: Bookmark },
  { id: "introductions", label: "Introductions", icon: Inbox },
  { id: "founder", label: "My raise", icon: TrendingUp },
];

export function BusinessPage({ search }: { search: BusinessSearch }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, profile, loading: authLoading } = useAuth();
  const [selected, setSelected] = useState<FundingProject | null>(null);
  const [contacting, setContacting] = useState<FundingProject | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [editing, setEditing] = useState<OwnFundingProject | null>(null);
  const [investorOpen, setInvestorOpen] = useState(false);
  const [savingId, setSavingId] = useState("");

  const opportunities = useQuery({
    queryKey: businessKeys.opportunities(search.q, search.category, search.stage),
    queryFn: () => fetchFundingProjects(search),
    staleTime: 20_000,
  });
  const founder = useQuery({
    queryKey: businessKeys.founder(user?.id),
    queryFn: fetchFounderWorkspace,
    enabled: Boolean(user),
  });
  const investor = useQuery({
    queryKey: businessKeys.investor(user?.id),
    queryFn: fetchInvestorProfile,
    enabled: Boolean(user),
  });
  const introductions = useQuery({
    queryKey: businessKeys.introductions(user?.id),
    queryFn: fetchFundingInterests,
    enabled: Boolean(user),
  });

  const projects = useMemo(() => opportunities.data ?? [], [opportunities.data]);
  const visible =
    search.view === "watchlist" ? projects.filter((project) => project.saved) : projects;
  const savedCount = projects.filter((project) => project.saved).length;
  const capitalSought = projects.reduce((sum, project) => sum + project.funding_goal_usd, 0);
  const priorityCount = projects.filter((project) => project.is_priority).length;
  const introCount = introductions.data?.length ?? 0;

  const updateSearch = (patch: Partial<BusinessSearch>) => {
    void navigate({
      to: "/business",
      search: (previous) => ({ ...previous, ...patch }),
      replace: true,
    });
  };

  const requireAccount = (mode: "signin" | "signup" = "signin") => {
    void navigate({ to: "/auth", search: { mode, account: "business" } });
  };

  const openListing = (listing: OwnFundingProject | null = null) => {
    if (!user) {
      requireAccount("signup");
      return;
    }
    setEditing(listing);
    setListOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: ({ project, saved }: { project: FundingProject; saved: boolean }) =>
      setFundingSaved(project, saved, user?.id ?? ""),
    onMutate: ({ project }) => setSavingId(project.id),
    onSuccess: (_, { saved }) => {
      toast.success(saved ? "Added to your watchlist" : "Removed from your watchlist");
      void queryClient.invalidateQueries({ queryKey: ["business", "opportunities"] });
      setSelected((current) => (current ? { ...current, saved } : current));
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Could not update watchlist"),
    onSettled: () => setSavingId(""),
  });

  const toggleSave = (project: FundingProject) => {
    if (!user) {
      requireAccount();
      return;
    }
    saveMutation.mutate({ project, saved: !project.saved });
  };

  const openContact = (project: FundingProject) => {
    if (!user) {
      requireAccount();
      return;
    }
    setSelected(null);
    setContacting(project);
  };

  const changeView = (view: BusinessView) => {
    if (!user && view !== "discover") {
      requireAccount();
      return;
    }
    updateSearch({ view });
  };

  const clearFilters = () => updateSearch({ q: "", category: "", stage: "" });
  const hasFilters = Boolean(search.q || search.category || search.stage);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BusinessHeader onListProject={() => openListing()} />

      <main>
        {search.view === "discover" && (
          <section className="business-hero">
            <div className="business-hero-grid" aria-hidden="true" />
            <div className="business-hero-glow" aria-hidden="true" />
            <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.12fr_0.88fr] lg:px-12 lg:py-24">
              <div>
                <span className="business-hero-badge">
                  <Sparkles className="size-3.5" /> Codzer Business <span /> Early access
                </span>
                <h1 className="mt-7 max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                  Back the products
                  <br />
                  <span className="text-gradient">building what’s next.</span>
                </h1>
                <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                  Discover ambitious products, meet the people behind them, and start meaningful
                  investment conversations — without the cold outreach.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button
                    size="lg"
                    className="rounded-xl px-6"
                    onClick={() =>
                      document.getElementById("deal-flow")?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    Explore opportunities <ArrowRight />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-xl bg-card/60 px-6"
                    onClick={() => openListing()}
                  >
                    Raise on Codzer <ArrowUpRight />
                  </Button>
                </div>
                <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-primary" />
                    Real products, direct founders
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <LockKeyhole className="size-4 text-primary" />
                    Private introductions
                  </span>
                </div>
              </div>

              <div className="business-deal-preview">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <span className="inline-flex items-center gap-2 text-xs font-medium">
                    <LineChart className="size-4 text-primary" />
                    Live deal flow
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-success" />
                    Open now
                  </span>
                </div>
                <div className="p-5 sm:p-6">
                  <p className="business-eyebrow">VISIBLE OPPORTUNITIES</p>
                  <div className="mt-3 flex items-end justify-between gap-4">
                    <p className="text-4xl font-semibold tracking-tight">
                      {opportunities.isLoading ? "—" : projects.length}
                    </p>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-medium text-primary">
                      {priorityCount} priority
                    </span>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-border bg-background/60 p-4">
                      <CircleDollarSign className="size-4 text-primary" />
                      <p className="mt-3 text-xl font-semibold">{formatMoney(capitalSought)}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        Combined funding goals
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-background/60 p-4">
                      <Users className="size-4 text-primary" />
                      <p className="mt-3 text-xl font-semibold">
                        {new Set(projects.map((project) => project.founder_id)).size}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">Founders to meet</p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-3 rounded-xl bg-secondary/50 p-4">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">Priority partner deals</span>
                      <span className="font-medium">First in discovery</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-primary transition-[width]"
                        style={{
                          width: `${projects.length ? (priorityCount / projects.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">Free Discovery</span>
                      <span className="font-medium">One new pick daily</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur-xl">
          <nav
            aria-label="Business workspace"
            className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-4 sm:px-8 lg:px-12"
          >
            {views.map((view) => {
              const count =
                view.id === "watchlist"
                  ? savedCount
                  : view.id === "introductions"
                    ? introCount
                    : null;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => changeView(view.id)}
                  aria-current={search.view === view.id ? "page" : undefined}
                  className={`business-tab ${search.view === view.id ? "business-tab-active" : ""}`}
                >
                  <view.icon className="size-4" />
                  {view.label}
                  {count !== null && count > 0 && <span>{count}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
          {search.view !== "discover" && (
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="business-eyebrow">YOUR BUSINESS WORKSPACE</span>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                  {views.find((view) => view.id === search.view)?.label}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {search.view === "watchlist"
                    ? "The opportunities you chose to keep close."
                    : search.view === "introductions"
                      ? "Every investment conversation, sent and received."
                      : "Your listings, visibility and investor relationships."}
                </p>
              </div>
              {search.view === "founder" && (
                <Button onClick={() => openListing()}>
                  <Plus />
                  New funding listing
                </Button>
              )}
            </div>
          )}

          {user && search.view !== "founder" && (
            <div className="mb-8">
              <InvestorSummary />
            </div>
          )}

          {(search.view === "discover" || search.view === "watchlist") && (
            <section
              id="deal-flow"
              className="grid scroll-mt-32 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]"
            >
              <aside className="space-y-5 lg:sticky lg:top-36 lg:self-start">
                <div>
                  <p className="business-section-label">FILTER DEAL FLOW</p>
                  <label className="relative mt-3 block">
                    <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                    <input
                      value={search.q}
                      onChange={(event) =>
                        updateSearch({ q: event.target.value, view: "discover" })
                      }
                      placeholder="Search companies…"
                      aria-label="Search funding opportunities"
                      className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-9 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    {search.q && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => updateSearch({ q: "" })}
                        className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </label>
                </div>
                <FilterGroup
                  label="Category"
                  value={search.category}
                  options={FUNDING_CATEGORIES}
                  onChange={(category) => updateSearch({ category, view: "discover" })}
                />
                <FilterGroup
                  label="Stage"
                  value={search.stage}
                  options={FUNDING_STAGES}
                  onChange={(stage) => updateSearch({ stage, view: "discover" })}
                />
                {hasFilters && (
                  <Button variant="ghost" size="sm" className="w-full" onClick={clearFilters}>
                    <X />
                    Clear all filters
                  </Button>
                )}

                {user ? (
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-4 text-primary" />
                      <p className="text-xs font-semibold">Investor profile</p>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-muted-foreground">
                      {investor.data
                        ? `${investor.data.firm_name || profile?.display_name || "Your firm"} · ${formatMoney(investor.data.ticket_min_usd)}–${formatMoney(investor.data.ticket_max_usd)} tickets`
                        : "Set your thesis and ticket size to make your workspace yours."}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4 w-full"
                      onClick={() => setInvestorOpen(true)}
                    >
                      {investor.data ? "Edit investment thesis" : "Complete investor profile"}
                      <ChevronRight />
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                    <BriefcaseBusiness className="size-5 text-primary" />
                    <p className="mt-3 text-sm font-semibold">Invest with context</p>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      Create a business account to save deals and contact founders directly.
                    </p>
                    <Button
                      size="sm"
                      className="mt-4 w-full"
                      onClick={() => requireAccount("signup")}
                    >
                      Create business account
                    </Button>
                  </div>
                )}
              </aside>

              <div className="min-w-0">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="business-eyebrow">
                      {search.view === "watchlist" ? "YOUR SHORTLIST" : "CURATED OPPORTUNITIES"}
                    </span>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                      {search.view === "watchlist"
                        ? "Worth a closer look"
                        : "Meet the next generation"}
                    </h2>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {visible.length} {visible.length === 1 ? "opportunity" : "opportunities"}
                  </p>
                </div>

                {opportunities.isLoading || authLoading ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {[0, 1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="h-[350px] animate-pulse rounded-2xl border border-border bg-card"
                      />
                    ))}
                  </div>
                ) : opportunities.isError ? (
                  <div className="business-empty">
                    <LineChart />
                    <h3>Deal flow is temporarily unavailable</h3>
                    <p>We could not load the latest opportunities. Your filters are still here.</p>
                    <Button className="mt-5" onClick={() => void opportunities.refetch()}>
                      Try again
                    </Button>
                  </div>
                ) : visible.length === 0 ? (
                  <EmptyOpportunities
                    watchlist={search.view === "watchlist"}
                    filtered={hasFilters}
                    onClear={clearFilters}
                    onBrowse={() => updateSearch({ view: "discover" })}
                    onList={() => openListing()}
                  />
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {visible.map((project, index) => (
                      <FundingCard
                        key={project.id}
                        project={project}
                        featured={index === 0 && search.view === "discover" && !hasFilters}
                        onOpen={() => setSelected(project)}
                        onToggleSave={() => toggleSave(project)}
                        saving={savingId === project.id}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {search.view === "introductions" && user && <IntroductionsView userId={user.id} />}
          {search.view === "founder" &&
            user &&
            (founder.isLoading ? (
              <div className="flex justify-center py-24">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : founder.isError ? (
              <div className="business-empty">
                <TrendingUp />
                <h3>Could not load your raise</h3>
                <p>Your listings are safe. Please try loading this workspace again.</p>
                <Button className="mt-5" onClick={() => void founder.refetch()}>
                  Try again
                </Button>
              </div>
            ) : (
              <FounderWorkspace
                userId={user.id}
                listings={founder.data?.listings ?? []}
                projects={founder.data?.projects ?? []}
                subscription={founder.data?.subscription ?? null}
                onAdd={() => openListing()}
                onEdit={(listing) => openListing(listing)}
              />
            ))}
        </div>

        <section className="border-t border-border bg-card/50">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
            <div className="flex max-w-2xl gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <p className="text-xs leading-5 text-muted-foreground">
                Codzer facilitates introductions, not financial transactions. Listings are
                founder-provided and are not endorsements or investment advice. Always perform
                independent diligence.
              </p>
            </div>
            <div className="flex gap-5 text-xs text-muted-foreground">
              <Link to="/terms" className="hover:text-foreground">
                Terms
              </Link>
              <Link to="/privacy" className="hover:text-foreground">
                Privacy
              </Link>
              <Link to="/about" className="hover:text-foreground">
                About
              </Link>
            </div>
          </div>
        </section>
      </main>

      <FundingDetailDialog
        project={selected}
        userId={user?.id}
        onClose={() => setSelected(null)}
        onContact={openContact}
        onToggleSave={toggleSave}
      />
      <ContactFounderDialog
        project={contacting}
        email={user?.email ?? ""}
        onClose={() => setContacting(null)}
        onSent={(conversationId) => {
          setContacting(null);
          void navigate({ to: "/messages", search: { c: conversationId } });
        }}
      />
      <ListProjectDialog
        open={listOpen}
        onClose={() => {
          setListOpen(false);
          setEditing(null);
        }}
        projects={founder.data?.projects ?? []}
        initial={editing}
      />
      <InvestorProfileDialog
        open={investorOpen}
        onClose={() => setInvestorOpen(false)}
        profile={investor.data ?? null}
        userId={user?.id}
      />
    </div>
  );
}

function FilterGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: ReadonlyArray<readonly [string, string]>;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="business-section-label">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1 lg:flex-col lg:items-stretch">
        <button
          type="button"
          onClick={() => onChange("")}
          className={`business-filter ${value === "" ? "business-filter-active" : ""}`}
        >
          All {label === "Category" ? "categories" : "stages"}
        </button>
        {options.map(([id, optionLabel]) => (
          <button
            type="button"
            key={id}
            onClick={() => onChange(value === id ? "" : id)}
            className={`business-filter ${value === id ? "business-filter-active" : ""}`}
          >
            {optionLabel}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function EmptyOpportunities({
  watchlist,
  filtered,
  onClear,
  onBrowse,
  onList,
}: {
  watchlist: boolean;
  filtered: boolean;
  onClear: () => void;
  onBrowse: () => void;
  onList: () => void;
}) {
  if (watchlist)
    return (
      <div className="business-empty">
        <Bookmark />
        <h3>Your watchlist is ready for its first idea</h3>
        <p>
          Save an opportunity to keep it here, including free discoveries outside today’s rotation.
        </p>
        <Button className="mt-5" onClick={onBrowse}>
          Explore opportunities <ArrowRight />
        </Button>
      </div>
    );
  if (filtered)
    return (
      <div className="business-empty">
        <Target />
        <h3>No exact matches — yet</h3>
        <p>Try a broader search or clear your filters to see the full curated deal flow.</p>
        <Button className="mt-5" variant="outline" onClick={onClear}>
          Clear filters
        </Button>
      </div>
    );
  return (
    <div className="business-empty business-empty-launch">
      <Compass />
      <span className="business-eyebrow mt-4">THE FIRST DEAL STARTS HERE</span>
      <h3>The marketplace is open for founding companies</h3>
      <p>
        No public funding listings match this view yet. Be the first founder to present a real
        Codzer product, or check back for the next daily discovery.
      </p>
      <Button className="mt-5" onClick={onList}>
        List your project <ArrowUpRight />
      </Button>
    </div>
  );
}
