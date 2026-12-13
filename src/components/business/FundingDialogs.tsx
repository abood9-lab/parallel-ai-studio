import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Building2,
  Check,
  FileText,
  Globe2,
  Loader2,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserAvatar } from "@/components/community/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  businessKeys,
  categoryLabel,
  FUNDING_CATEGORIES,
  FUNDING_STAGES,
  formatMoney,
  fundingFormSchema,
  INVESTOR_TYPES,
  investorProfileSchema,
  saveInvestorProfile,
  sendFundingInterest,
  stageLabel,
  submitFundingProject,
  type FundingFormValues,
  type FundingProject,
  type InvestorProfile,
  type InvestorProfileValues,
  type OwnFundingProject,
  type PublicProjectOption,
} from "@/lib/business";

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/10";
const areaClass =
  "mt-1.5 w-full resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-6 outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/10";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-xs font-medium text-foreground">
      {label}
      {children}
      {hint && (
        <span className="mt-1 block text-[10px] font-normal text-muted-foreground">{hint}</span>
      )}
    </label>
  );
}

export function FundingDetailDialog({
  project,
  userId,
  onClose,
  onContact,
  onToggleSave,
}: {
  project: FundingProject | null;
  userId: string | undefined;
  onClose: () => void;
  onContact: (project: FundingProject) => void;
  onToggleSave: (project: FundingProject) => void;
}) {
  if (!project) return null;
  const own = project.founder_id === userId;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="business-dialog max-h-[92dvh] max-w-3xl overflow-y-auto p-0">
        <div className="business-detail-hero px-6 pb-6 pt-8 sm:px-8">
          <div className="flex items-start gap-4 pr-8">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 font-mono font-semibold text-primary">
              {project.title.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {project.is_priority && (
                  <span className="business-priority">
                    <Sparkles className="size-3" />
                    Priority partner
                  </span>
                )}
                {project.is_daily_pick && <span className="business-daily">Daily discovery</span>}
              </div>
              <DialogTitle dir="auto" className="mt-2 text-2xl sm:text-3xl">
                {project.title}
              </DialogTitle>
              <DialogDescription className="mt-2">
                {categoryLabel(project.category)} · {stageLabel(project.stage)}
              </DialogDescription>
            </div>
          </div>
          <p dir="auto" className="mt-6 max-w-2xl text-base font-medium leading-7">
            {project.tagline}
          </p>
        </div>
        <div className="px-6 pb-7 sm:px-8">
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border">
            {[
              ["Funding goal", formatMoney(project.funding_goal_usd, false)],
              ["Equity offered", `${project.equity_offered}%`],
              ["Introductions", String(project.interest_count)],
            ].map(([label, value]) => (
              <div key={label} className="bg-card p-4">
                <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1.5 text-lg font-semibold sm:text-xl">{value}</dd>
              </div>
            ))}
          </dl>
          <section className="mt-7">
            <h3 className="business-section-label">The opportunity</h3>
            <p
              dir="auto"
              className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground"
            >
              {project.description}
            </p>
          </section>
          {project.traction && (
            <section className="mt-6 rounded-xl border border-border bg-secondary/40 p-4">
              <h3 className="business-section-label">Traction & milestones</h3>
              <p
                dir="auto"
                className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground"
              >
                {project.traction}
              </p>
            </section>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-3 rounded-xl border border-border p-4">
            <UserAvatar
              name={project.founder_name || project.founder_username}
              photoUrl={project.founder_photo_url}
              className="size-11 rounded-full text-sm"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Founder</p>
              <Link
                to="/u/$username"
                params={{ username: project.founder_username }}
                className="mt-1 block truncate text-sm font-medium hover:text-primary"
              >
                {project.founder_name || project.founder_username}
              </Link>
            </div>
            {project.website_url && (
              <Button asChild size="sm" variant="outline">
                <a href={project.website_url} target="_blank" rel="noreferrer">
                  <Globe2 />
                  Website
                </a>
              </Button>
            )}
            {project.deck_url && (
              <Button asChild size="sm" variant="outline">
                <a href={project.deck_url} target="_blank" rel="noreferrer">
                  <FileText />
                  Deck
                </a>
              </Button>
            )}
          </div>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-[10px] leading-4 text-muted-foreground">
              Codzer facilitates introductions. Perform your own diligence; nothing here is
              investment advice.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onToggleSave(project)}>
                <Bookmark className={project.saved ? "fill-current" : ""} />
                {project.saved ? "Saved" : "Watchlist"}
              </Button>
              {!own && (
                <Button onClick={() => onContact(project)} disabled={project.already_contacted}>
                  {project.already_contacted ? (
                    <>
                      <Check />
                      Introduction sent
                    </>
                  ) : (
                    <>
                      <MessageSquare />
                      Contact founder
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ContactFounderDialog({
  project,
  email,
  onClose,
  onSent,
}: {
  project: FundingProject | null;
  email: string;
  onClose: () => void;
  onSent: (conversationId: string) => void;
}) {
  const queryClient = useQueryClient();
  const [contactEmail, setContactEmail] = useState(email);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    setContactEmail(email);
    setAmount("");
    setMessage("");
  }, [email, project?.id]);
  const mutation = useMutation({
    mutationFn: () =>
      sendFundingInterest({
        listingId: project?.id ?? "",
        contactEmail,
        proposedAmountUsd: amount ? Number(amount) : null,
        message,
      }),
    onSuccess: (conversationId) => {
      toast.success("Introduction sent — a private conversation is ready");
      void queryClient.invalidateQueries({ queryKey: ["business"] });
      onSent(conversationId);
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Could not send introduction"),
  });
  if (!project) return null;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate();
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="business-dialog max-h-[92dvh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Send className="size-5" />
          </span>
          <DialogTitle className="text-xl">Introduce yourself to {project.title}</DialogTitle>
          <DialogDescription>
            Your note and contact details go privately to the founder, with a direct conversation
            opened in Messages.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contact email">
              <input
                type="email"
                required
                maxLength={320}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Indicative amount (USD)" hint="Optional — not a binding commitment">
              <input
                type="number"
                min={1}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="25,000"
                className={fieldClass}
              />
            </Field>
          </div>
          <Field
            label="Your investment introduction"
            hint={`${message.length}/2,000 · minimum 40 characters`}
          >
            <textarea
              required
              minLength={40}
              maxLength={2000}
              rows={7}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your investment focus, why this company fits your thesis, and the next step you would like to suggest…"
              className={areaClass}
            />
          </Field>
          <div className="flex gap-2 rounded-lg bg-secondary/60 p-3 text-[11px] leading-5 text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            Only you and the founder can read this introduction. Be clear, specific and respectful.
          </div>
          <Button type="submit" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? <Loader2 className="animate-spin" /> : <ArrowRight />}Send
            introduction & open conversation
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const emptyFunding: FundingFormValues = {
  projectId: "",
  tagline: "",
  description: "",
  category: "ai",
  stage: "mvp",
  fundingGoalUsd: 50000,
  equityOffered: 10,
  traction: "",
  websiteUrl: "",
  deckUrl: "",
};

export function ListProjectDialog({
  open,
  onClose,
  projects,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  projects: PublicProjectOption[];
  initial: OwnFundingProject | null;
}) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<FundingFormValues>(emptyFunding);
  const [formError, setFormError] = useState("");
  useEffect(() => {
    if (!open) return;
    setFormError("");
    setValues(
      initial
        ? {
            projectId: initial.project_id,
            tagline: initial.tagline,
            description: initial.description,
            category: initial.category,
            stage: initial.stage,
            fundingGoalUsd: initial.funding_goal_usd,
            equityOffered: Number(initial.equity_offered),
            traction: initial.traction,
            websiteUrl: initial.website_url,
            deckUrl: initial.deck_url,
          }
        : { ...emptyFunding, projectId: projects[0]?.id ?? "" },
    );
  }, [open, initial, projects]);
  const mutation = useMutation({
    mutationFn: () => submitFundingProject(values),
    onSuccess: () => {
      toast.success(
        initial ? "Funding listing updated" : "Your project is now listed for investors",
      );
      void queryClient.invalidateQueries({ queryKey: ["business"] });
      onClose();
    },
    onError: (error) =>
      setFormError(error instanceof Error ? error.message : "Could not publish your project"),
  });
  const set = <K extends keyof FundingFormValues>(key: K, value: FundingFormValues[K]) =>
    setValues((old) => ({ ...old, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = fundingFormSchema.safeParse(values);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "Check the form");
      return;
    }
    setFormError("");
    mutation.mutate();
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent className="business-dialog max-h-[94dvh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <span className="business-eyebrow">FOUNDER SUBMISSION</span>
          <DialogTitle className="text-2xl">
            {initial ? "Refine your investment listing" : "Put your project in front of investors"}
          </DialogTitle>
          <DialogDescription>
            Only public projects you own can be listed. Your code remains private unless the project
            itself is public.
          </DialogDescription>
        </DialogHeader>
        {projects.length === 0 && !initial ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center">
            <Globe2 className="mx-auto size-7 text-primary" />
            <h3 className="mt-4 font-semibold">Publish a project first</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Build your product in Codzer, then make the project public from your workspace so
              investors can discover it.
            </p>
            <Button asChild className="mt-5">
              <Link to="/chat" search={{}}>
                Open the builder <ArrowUpRight />
              </Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <Field label="Project">
              <select
                value={values.projectId}
                disabled={Boolean(initial)}
                onChange={(e) => set("projectId", e.target.value)}
                className={fieldClass}
              >
                <option value="" disabled>
                  Select a public project
                </option>
                {initial && !projects.some((p) => p.id === initial.project_id) && (
                  <option value={initial.project_id}>
                    {initial.project_id} (currently private)
                  </option>
                )}
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="One-line investment proposition">
              <input
                required
                maxLength={160}
                value={values.tagline}
                onChange={(e) => set("tagline", e.target.value)}
                placeholder="The operating system for independent clinics"
                className={fieldClass}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <select
                  value={values.category}
                  onChange={(e) => set("category", e.target.value)}
                  className={fieldClass}
                >
                  {FUNDING_CATEGORIES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Company stage">
                <select
                  value={values.stage}
                  onChange={(e) => set("stage", e.target.value)}
                  className={fieldClass}
                >
                  {FUNDING_STAGES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Funding goal (USD)">
                <input
                  type="number"
                  required
                  min={1000}
                  max={100000000}
                  step={1000}
                  value={values.fundingGoalUsd}
                  onChange={(e) => set("fundingGoalUsd", Number(e.target.value))}
                  className={fieldClass}
                />
              </Field>
              <Field label="Equity offered (%)">
                <input
                  type="number"
                  required
                  min={0.01}
                  max={100}
                  step={0.01}
                  value={values.equityOffered}
                  onChange={(e) => set("equityOffered", Number(e.target.value))}
                  className={fieldClass}
                />
              </Field>
            </div>
            <Field
              label="The opportunity"
              hint="Problem, solution, business model and why your team can win"
            >
              <textarea
                required
                minLength={40}
                maxLength={2500}
                rows={6}
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
                className={areaClass}
                placeholder="Describe the problem, your product and the market opportunity…"
              />
            </Field>
            <Field
              label="Traction & milestones"
              hint="Optional — users, revenue, pilots, retention or partnerships"
            >
              <textarea
                maxLength={1200}
                rows={3}
                value={values.traction}
                onChange={(e) => set("traction", e.target.value)}
                className={areaClass}
                placeholder="Example: 1,200 active users, $8k MRR, 7% monthly growth…"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Website" hint="Optional HTTPS link">
                <input
                  type="url"
                  value={values.websiteUrl}
                  onChange={(e) => set("websiteUrl", e.target.value)}
                  placeholder="https://yourproduct.com"
                  className={fieldClass}
                />
              </Field>
              <Field label="Investor deck" hint="Optional HTTPS link">
                <input
                  type="url"
                  value={values.deckUrl}
                  onChange={(e) => set("deckUrl", e.target.value)}
                  placeholder="https://…"
                  className={fieldClass}
                />
              </Field>
            </div>
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-[11px] leading-5 text-muted-foreground">
              <Sparkles className="mr-1.5 inline size-3.5 text-primary" />
              Paid plans receive priority placement. Free listings rotate through one Discovery slot
              each UTC day; saved listings stay accessible in your watchlist.
            </div>
            {formError && (
              <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
                {formError}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" /> : <ArrowUpRight />}
              {initial ? "Save investment listing" : "Publish to Codzer Business"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

const emptyInvestor: InvestorProfileValues = {
  firmName: "",
  investorType: "angel",
  ticketMinUsd: 1000,
  ticketMaxUsd: 25000,
  focusAreas: [],
  bio: "",
  linkedinUrl: "",
};

export function InvestorProfileDialog({
  open,
  onClose,
  profile,
  userId,
}: {
  open: boolean;
  onClose: () => void;
  profile: InvestorProfile | null;
  userId: string | undefined;
}) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<InvestorProfileValues>(emptyInvestor);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!open) return;
    setValues(
      profile
        ? {
            firmName: profile.firm_name,
            investorType: profile.investor_type,
            ticketMinUsd: profile.ticket_min_usd,
            ticketMaxUsd: profile.ticket_max_usd,
            focusAreas: profile.focus_areas,
            bio: profile.bio,
            linkedinUrl: profile.linkedin_url,
          }
        : emptyInvestor,
    );
    setError("");
  }, [open, profile]);
  const mutation = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Sign in again to save your profile");
      await saveInvestorProfile(userId, values);
    },
    onSuccess: () => {
      toast.success("Investor profile saved");
      void queryClient.invalidateQueries({ queryKey: ["business"] });
      onClose();
    },
    onError: (err) => setError(err instanceof Error ? err.message : "Could not save your profile"),
  });
  const toggleFocus = (area: string) =>
    setValues((old) => ({
      ...old,
      focusAreas: old.focusAreas.includes(area)
        ? old.focusAreas.filter((x) => x !== area)
        : [...old.focusAreas, area],
    }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = investorProfileSchema.safeParse(values);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check your profile");
      return;
    }
    mutation.mutate();
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent className="business-dialog max-h-[92dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="size-5" />
          </span>
          <DialogTitle className="text-xl">Your investor identity</DialogTitle>
          <DialogDescription>
            Set your thesis and ticket size so your workspace reflects how you invest.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Firm or investing name">
              <input
                value={values.firmName}
                onChange={(e) => setValues((v) => ({ ...v, firmName: e.target.value }))}
                maxLength={120}
                placeholder="Independent angel"
                className={fieldClass}
              />
            </Field>
            <Field label="Investor type">
              <select
                value={values.investorType}
                onChange={(e) => setValues((v) => ({ ...v, investorType: e.target.value }))}
                className={fieldClass}
              >
                {INVESTOR_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Minimum ticket (USD)">
              <input
                type="number"
                min={0}
                step={1000}
                value={values.ticketMinUsd}
                onChange={(e) => setValues((v) => ({ ...v, ticketMinUsd: Number(e.target.value) }))}
                className={fieldClass}
              />
            </Field>
            <Field label="Maximum ticket (USD)">
              <input
                type="number"
                min={0}
                step={1000}
                value={values.ticketMaxUsd}
                onChange={(e) => setValues((v) => ({ ...v, ticketMaxUsd: Number(e.target.value) }))}
                className={fieldClass}
              />
            </Field>
          </div>
          <fieldset>
            <legend className="text-xs font-medium">Investment focus</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {FUNDING_CATEGORIES.map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={values.focusAreas.includes(value)}
                  onClick={() => toggleFocus(value)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${values.focusAreas.includes(value) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <Field label="Investment thesis">
            <textarea
              rows={4}
              maxLength={1200}
              value={values.bio}
              onChange={(e) => setValues((v) => ({ ...v, bio: e.target.value }))}
              placeholder="Stages, markets and founders you like to support…"
              className={areaClass}
            />
          </Field>
          <Field label="LinkedIn or firm website">
            <input
              type="url"
              value={values.linkedinUrl}
              onChange={(e) => setValues((v) => ({ ...v, linkedinUrl: e.target.value }))}
              placeholder="https://…"
              className={fieldClass}
            />
          </Field>
          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={mutation.isPending || !userId}>
            {mutation.isPending ? <Loader2 className="animate-spin" /> : <Check />}Save investor
            profile
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
