import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { isPaidPlan } from "@/lib/plans";

export type BusinessView = "discover" | "watchlist" | "introductions" | "founder";
export type FundingProject =
  Database["public"]["Functions"]["list_funding_projects"]["Returns"][number];
export type FundingInterest =
  Database["public"]["Functions"]["list_funding_interests"]["Returns"][number];
export type OwnFundingProject = Database["public"]["Tables"]["funding_projects"]["Row"];
export type InvestorProfile = Database["public"]["Tables"]["investor_profiles"]["Row"];
export type PublicProjectOption = Pick<
  Database["public"]["Tables"]["projects"]["Row"],
  "id" | "name" | "description" | "updated_at"
>;

export const FUNDING_CATEGORIES = [
  ["ai", "AI & Machine Learning"],
  ["saas", "B2B SaaS"],
  ["fintech", "Fintech"],
  ["health", "Health & Bio"],
  ["education", "Education"],
  ["commerce", "Commerce"],
  ["developer_tools", "Developer Tools"],
  ["consumer", "Consumer"],
  ["other", "Other"],
] as const;

export const FUNDING_STAGES = [
  ["idea", "Idea"],
  ["mvp", "MVP"],
  ["launched", "Launched"],
  ["growth", "Growth"],
] as const;

export const INVESTOR_TYPES = [
  ["angel", "Angel investor"],
  ["vc", "Venture capital"],
  ["syndicate", "Syndicate"],
  ["corporate", "Corporate venture"],
  ["individual", "Individual investor"],
] as const;

export const fundingFormSchema = z.object({
  projectId: z.string().min(1, "Choose a project"),
  tagline: z.string().trim().min(5, "Use at least 5 characters").max(160),
  description: z
    .string()
    .trim()
    .min(40, "Tell investors a little more (at least 40 characters)")
    .max(2500),
  category: z.enum(FUNDING_CATEGORIES.map(([value]) => value) as [string, ...string[]]),
  stage: z.enum(FUNDING_STAGES.map(([value]) => value) as [string, ...string[]]),
  fundingGoalUsd: z.coerce.number().int().min(1000).max(100000000),
  equityOffered: z.coerce.number().gt(0).max(100),
  traction: z.string().trim().max(1200),
  websiteUrl: z.union([z.literal(""), z.string().url().startsWith("https://")]),
  deckUrl: z.union([z.literal(""), z.string().url().startsWith("https://")]),
});

export type FundingFormValues = z.infer<typeof fundingFormSchema>;

export const investorProfileSchema = z
  .object({
    firmName: z.string().trim().max(120),
    investorType: z.enum(INVESTOR_TYPES.map(([value]) => value) as [string, ...string[]]),
    ticketMinUsd: z.coerce.number().int().min(0),
    ticketMaxUsd: z.coerce.number().int().min(0),
    focusAreas: z.array(z.string()).max(9),
    bio: z.string().trim().max(1200),
    linkedinUrl: z.union([z.literal(""), z.string().url().startsWith("https://")]),
  })
  .refine((value) => value.ticketMaxUsd >= value.ticketMinUsd, {
    message: "Maximum ticket must be greater than or equal to minimum ticket",
    path: ["ticketMaxUsd"],
  });

export type InvestorProfileValues = z.infer<typeof investorProfileSchema>;

export const businessKeys = {
  opportunities: (search: string, category: string, stage: string) =>
    ["business", "opportunities", search, category, stage] as const,
  introductions: (userId?: string) => ["business", "introductions", userId ?? "anon"] as const,
  founder: (userId?: string) => ["business", "founder", userId ?? "anon"] as const,
  investor: (userId?: string) => ["business", "investor", userId ?? "anon"] as const,
};

export async function fetchFundingProjects(
  input: { search?: string; category?: string; stage?: string } = {},
) {
  const { data, error } = await supabase.rpc("list_funding_projects", {
    p_search: input.search?.trim().slice(0, 100) ?? "",
    p_category: input.category ?? "",
    p_stage: input.stage ?? "",
  });
  if (error) throw new Error("Could not load funding opportunities");
  return data ?? [];
}

export async function setFundingSaved(project: FundingProject, saved: boolean, userId: string) {
  const query = saved
    ? supabase.from("funding_saved").upsert({ listing_id: project.id, investor_id: userId })
    : supabase
        .from("funding_saved")
        .delete()
        .eq("listing_id", project.id)
        .eq("investor_id", userId);
  const { error } = await query;
  if (error)
    throw new Error(saved ? "Could not save this project" : "Could not remove this project");
}

export async function fetchFundingInterests() {
  const { data, error } = await supabase.rpc("list_funding_interests");
  if (error) throw new Error("Could not load investment introductions");
  return data ?? [];
}

export async function sendFundingInterest(input: {
  listingId: string;
  contactEmail: string;
  proposedAmountUsd: number | null;
  message: string;
}) {
  const message = input.message.trim();
  if (message.length < 40 || message.length > 2000)
    throw new Error("Write an introduction between 40 and 2,000 characters");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.contactEmail.trim()))
    throw new Error("Enter a valid contact email");
  if (
    input.proposedAmountUsd !== null &&
    (!Number.isInteger(input.proposedAmountUsd) || input.proposedAmountUsd <= 0)
  ) {
    throw new Error("Indicative amount must be a positive whole number");
  }
  const { data, error } = await supabase.rpc("send_funding_interest", {
    p_listing_id: input.listingId,
    p_contact_email: input.contactEmail.trim(),
    // The generated RPC input type omits null although the SQL argument explicitly accepts it.
    p_proposed_amount_usd: input.proposedAmountUsd as number,
    p_message: message,
  });
  if (error) throw new Error(error.message || "Could not send your introduction");
  if (!data) throw new Error("Could not open the conversation");
  return data;
}

export async function fetchFounderWorkspace() {
  const [
    { data: listings, error: listingsError },
    { data: projects, error: projectsError },
    { data: subscription, error: subscriptionError },
  ] = await Promise.all([
    supabase.from("funding_projects").select("*").order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id,name,description,updated_at")
      .eq("visibility", "public")
      .order("updated_at", { ascending: false })
      .limit(100),
    supabase.from("subscriptions").select("plan,expires_at").maybeSingle(),
  ]);
  if (listingsError || projectsError || subscriptionError)
    throw new Error("Could not load your founder workspace");
  return { listings: listings ?? [], projects: projects ?? [], subscription };
}

export async function submitFundingProject(values: FundingFormValues) {
  const parsed = fundingFormSchema.parse(values);
  const { data, error } = await supabase.rpc("submit_funding_project", {
    p_project_id: parsed.projectId,
    p_tagline: parsed.tagline,
    p_description: parsed.description,
    p_category: parsed.category,
    p_stage: parsed.stage,
    p_funding_goal_usd: parsed.fundingGoalUsd,
    p_equity_offered: parsed.equityOffered,
    p_traction: parsed.traction,
    p_website_url: parsed.websiteUrl,
    p_deck_url: parsed.deckUrl,
  });
  if (error) throw new Error(error.message || "Could not publish your funding project");
  return data;
}

export async function setFundingStatus(id: string, status: "seeking" | "closed") {
  const { error } = await supabase
    .from("funding_projects")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error("Could not update the listing");
}

export async function fetchInvestorProfile() {
  const { data, error } = await supabase.from("investor_profiles").select("*").maybeSingle();
  if (error) throw new Error("Could not load your investor profile");
  return data;
}

export async function saveInvestorProfile(userId: string, values: InvestorProfileValues) {
  const parsed = investorProfileSchema.parse(values);
  const { error } = await supabase.from("investor_profiles").upsert({
    user_id: userId,
    firm_name: parsed.firmName,
    investor_type: parsed.investorType,
    ticket_min_usd: parsed.ticketMinUsd,
    ticket_max_usd: parsed.ticketMaxUsd,
    focus_areas: parsed.focusAreas,
    bio: parsed.bio,
    linkedin_url: parsed.linkedinUrl,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error("Could not save your investor profile");
}

export async function markInterestReviewed(id: string, reviewed: boolean) {
  const { error } = await supabase
    .from("funding_interests")
    .update({ status: reviewed ? "reviewed" : "new" })
    .eq("id", id);
  if (error) throw new Error("Could not update this introduction");
}

export function hasPaidPriority(
  subscription: { plan: string; expires_at: string | null } | null,
  now = new Date(),
) {
  return Boolean(
    subscription &&
    isPaidPlan(subscription.plan) &&
    (!subscription.expires_at || new Date(subscription.expires_at).getTime() > now.getTime()),
  );
}

export function formatMoney(value: number, compact = true) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);
}

export function categoryLabel(value: string) {
  return FUNDING_CATEGORIES.find(([id]) => id === value)?.[1] ?? value;
}

export function stageLabel(value: string) {
  return FUNDING_STAGES.find(([id]) => id === value)?.[1] ?? value;
}
