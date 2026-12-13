import { describe, expect, it } from "vitest";
import { fundingFormSchema, hasPaidPriority, investorProfileSchema } from "@/lib/business";

const validFunding = {
  projectId: "project-1",
  tagline: "A clear investment proposition",
  description:
    "A sufficiently detailed explanation of the product, its customers and why this team can win.",
  category: "ai",
  stage: "mvp",
  fundingGoalUsd: 250000,
  equityOffered: 8,
  traction: "Twenty active pilot customers",
  websiteUrl: "https://example.com",
  deckUrl: "",
};

describe("funding project rules", () => {
  it("accepts a complete listing with a $250,000 goal and 8% equity", () => {
    expect(fundingFormSchema.parse(validFunding)).toMatchObject({
      fundingGoalUsd: 250000,
      equityOffered: 8,
    });
  });

  it("rejects a funding goal below the $1,000 minimum", () => {
    expect(fundingFormSchema.safeParse({ ...validFunding, fundingGoalUsd: 999 }).success).toBe(
      false,
    );
  });

  it("rejects equity above 100 percent", () => {
    expect(fundingFormSchema.safeParse({ ...validFunding, equityOffered: 100.01 }).success).toBe(
      false,
    );
  });

  it("requires public links to use HTTPS", () => {
    expect(
      fundingFormSchema.safeParse({ ...validFunding, deckUrl: "http://example.com/deck" }).success,
    ).toBe(false);
  });
});

describe("funding visibility rules", () => {
  const now = new Date("2026-12-13T06:00:00.000Z");

  it("does not give priority to the Free plan", () => {
    expect(hasPaidPriority({ plan: "free", expires_at: null }, now)).toBe(false);
  });

  it("gives priority to an active $25 Pro plan", () => {
    expect(hasPaidPriority({ plan: "pro", expires_at: "2027-01-01T00:00:00.000Z" }, now)).toBe(
      true,
    );
  });

  it("removes priority when a paid plan has expired", () => {
    expect(hasPaidPriority({ plan: "starter", expires_at: "2026-12-12T23:59:59.000Z" }, now)).toBe(
      false,
    );
  });
});

describe("investor profile rules", () => {
  const profile = {
    firmName: "North Star Capital",
    investorType: "angel",
    ticketMinUsd: 5000,
    ticketMaxUsd: 50000,
    focusAreas: ["ai", "saas"],
    bio: "Early-stage software investor.",
    linkedinUrl: "",
  };

  it("accepts a $5,000–$50,000 investment ticket", () => {
    expect(investorProfileSchema.parse(profile)).toMatchObject({
      ticketMinUsd: 5000,
      ticketMaxUsd: 50000,
    });
  });

  it("rejects a maximum ticket below the minimum", () => {
    expect(investorProfileSchema.safeParse({ ...profile, ticketMaxUsd: 4999 }).success).toBe(false);
  });
});
