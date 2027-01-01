export type WeaknessCode =
  | "no_website"
  | "stale_reviews"
  | "missing_photos"
  | "incomplete_category"
  | "low_rating"
  | "few_reviews";

export const WEAKNESS_LABELS: Record<WeaknessCode, string> = {
  no_website: "No website listed",
  stale_reviews: "No recent reviews in 6+ months",
  missing_photos: "Missing profile photos",
  incomplete_category: "Incomplete business category",
  low_rating: "Rating below 4.0",
  few_reviews: "Fewer than 10 reviews",
};

export interface QualifiableLead {
  website?: string;
  reviewRating?: number;
  reviewCount?: number;
  category?: string;
  thumbnail?: string;
  openHours?: string;
  descriptions?: string;
}

export function detectLeadWeaknesses(lead: QualifiableLead): WeaknessCode[] {
  const weaknesses: WeaknessCode[] = [];
  const website = String(lead.website || "").trim();
  if (!website) weaknesses.push("no_website");

  const rating = Number(lead.reviewRating ?? 0);
  if (!Number.isFinite(rating) || rating < 4.0) weaknesses.push("low_rating");

  const reviewCount = Number(lead.reviewCount ?? 0);
  if (!Number.isFinite(reviewCount) || reviewCount < 10) weaknesses.push("few_reviews");

  const cat = String(lead.category || "").trim().toLowerCase();
  if (!cat || ["general", "business", "establishment", "unknown"].includes(cat)) {
    weaknesses.push("incomplete_category");
  }

  if (!String(lead.thumbnail || "").trim()) {
    weaknesses.push("missing_photos");
  }

  return Array.from(new Set(weaknesses));
}

export function summarizeWeaknesses(weaknesses: WeaknessCode[]): string {
  return weaknesses.map((code) => WEAKNESS_LABELS[code] || code.replace(/_/g, " ")).join("; ");
}

export function isProspectLead(lead: QualifiableLead & { descriptions?: string }): boolean {
  const desc = String(lead.descriptions || "").toLowerCase();
  if (desc.includes("permanently closed")) return false;
  return detectLeadWeaknesses(lead).length > 0;
}
