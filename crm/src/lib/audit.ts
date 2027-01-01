import { LeadAuditDetails, WebsiteStatus } from "./types";

const SOCIAL_ONLY_DOMAINS = [
  "facebook.com",
  "fb.com",
  "instagram.com",
  "wa.me",
  "whatsapp.com",
  "linktr.ee",
  "business.site",
  "justdial.com",
  "indiamart.com",
  "sulekha.com",
  "tradeindia.com",
  "youtube.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "goo.gl",
  "maps.google.com",
];

const HIGH_VALUE_CATEGORY_KEYWORDS = [
  "manufacturer",
  "industries",
  "engineering",
  "fabricator",
  "clinic",
  "hospital",
  "dental",
  "automobile",
  "exporter",
  "wholesaler",
  "supplier",
  "machinery",
  "plastic",
  "packaging",
  "logistics",
  "printing",
  "hotel",
  "restaurant",
  "jewel",
  "contractor",
];

export function classifyWebsiteStatic(website?: string | null): WebsiteStatus {
  const url = (website || "").trim().toLowerCase();
  if (!url) return "none";

  try {
    const withProto = url.startsWith("http") ? url : `https://${url}`;
    const host = new URL(withProto).hostname.replace(/^www\./, "");
    if (SOCIAL_ONLY_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))) {
      return "social_only";
    }
    return "unchecked";
  } catch {
    return "broken";
  }
}

export function computeLeadScore(input: {
  websiteStatus: WebsiteStatus;
  hasPhone: boolean;
  isMobile: boolean;
  reviewCount: number;
  reviewRating: number;
  category: string;
}): number {
  let score = 0;

  // Website opportunity (up to 45 points)
  if (input.websiteStatus === "none") score += 45;
  else if (input.websiteStatus === "social_only") score += 40;
  else if (input.websiteStatus === "broken") score += 38;
  else if (input.websiteStatus === "unchecked") score += 10;
  else score += 5;

  // Reachability (up to 25 points)
  if (input.isMobile) score += 25;
  else if (input.hasPhone) score += 15;

  // Business activity & proof of budget (up to 20 points)
  if (input.reviewCount >= 50) score += 15;
  else if (input.reviewCount >= 15) score += 12;
  else if (input.reviewCount >= 3) score += 8;
  else if (input.reviewCount >= 1) score += 4;

  if (input.reviewRating >= 4.0) score += 5;
  else if (input.reviewRating >= 3.0) score += 3;

  // Category fit (up to 10 points)
  const catLower = (input.category || "").toLowerCase();
  if (HIGH_VALUE_CATEGORY_KEYWORDS.some((kw) => catLower.includes(kw))) {
    score += 10;
  } else if (catLower) {
    score += 4;
  }

  return Math.min(100, Math.max(0, score));
}

export async function auditWebsiteLive(rawUrl: string): Promise<{
  status: WebsiteStatus;
  details: LeadAuditDetails;
}> {
  const staticClass = classifyWebsiteStatic(rawUrl);
  if (staticClass === "none" || staticClass === "social_only") {
    return {
      status: staticClass,
      details: {
        auditedAt: new Date().toISOString(),
        reason:
          staticClass === "none"
            ? "No website listed on Google Maps"
            : "Uses social/directory page instead of own website",
      },
    };
  }

  const normalizedUrl = rawUrl.trim().startsWith("http")
    ? rawUrl.trim()
    : `https://${rawUrl.trim()}`;

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(normalizedUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; NizhalAuditBot/1.0; +http://localhost:3000)",
      },
    });
    const elapsed = Date.now() - started;
    const html = await res.text().catch(() => "");
    const titleMatch = html.match(/<title[^>]*>([^<]{1,140})<\/title>/i);
    const hasViewport = /name=["']viewport["']/i.test(html);
    const finalUrl = res.url || normalizedUrl;
    const hasSsl = finalUrl.startsWith("https://");

    const isBroken = res.status >= 400 || html.trim().length < 100;
    return {
      status: isBroken ? "broken" : "live",
      details: {
        httpStatus: res.status,
        hasSsl,
        mobileFriendly: hasViewport,
        responseTimeMs: elapsed,
        pageTitle: titleMatch ? titleMatch[1].trim() : "",
        auditedAt: new Date().toISOString(),
        reason: isBroken
          ? `HTTP ${res.status} or empty/parked page`
          : hasSsl
            ? "Live HTTPS site"
            : "Live site without HTTPS",
      },
    };
  } catch (err) {
    return {
      status: "broken",
      details: {
        hasSsl: false,
        responseTimeMs: Date.now() - started,
        auditedAt: new Date().toISOString(),
        reason: err instanceof Error ? err.message : "Request failed or timed out",
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
