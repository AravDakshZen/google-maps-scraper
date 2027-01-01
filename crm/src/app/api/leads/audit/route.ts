import { NextRequest, NextResponse } from "next/server";
import { logActivity, toObjectId } from "@/lib/api-helpers";
import { auditWebsiteLive, computeLeadScore } from "@/lib/audit";
import { getDb } from "@/lib/mongodb";
import { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const db = await getDb();
    const leadsCol = db.collection<Lead>("leads");

    let targets: Lead[] = [];
    if (Array.isArray(body.ids) && body.ids.length > 0) {
      const oids = body.ids
        .map(toObjectId)
        .filter((x: unknown): x is NonNullable<typeof x> => x !== null);
      targets = await leadsCol.find({ _id: { $in: oids as never } }).toArray();
    } else {
      const limit = Math.min(30, Math.max(1, Number(body.limit) || 15));
      targets = await leadsCol
        .find({ websiteStatus: "unchecked", website: { $ne: "" } })
        .sort({ reviewCount: -1 })
        .limit(limit)
        .toArray();
    }

    const results: Array<{
      id: string;
      title: string;
      website: string;
      websiteStatus: string;
      score: number;
      reason?: string;
    }> = [];

    for (const lead of targets) {
      const audit = await auditWebsiteLive(lead.website);
      const newScore = computeLeadScore({
        websiteStatus: audit.status,
        hasPhone: Boolean(lead.normalizedPhone),
        isMobile: lead.isMobile,
        reviewCount: lead.reviewCount,
        reviewRating: lead.reviewRating,
        category: lead.category,
      });

      // Optionally extract any mailto: email from live homepage
      let discoveredEmails = lead.emails || [];
      if (audit.status === "live" && lead.website) {
        try {
          const url = lead.website.startsWith("http")
            ? lead.website
            : `https://${lead.website}`;
          const resp = await fetch(url, { signal: AbortSignal.timeout(4000) });
          const html = await resp.text();
          const emailMatches =
            html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
          const clean = emailMatches
            .map((e) => e.toLowerCase())
            .filter((e) => !e.endsWith(".png") && !e.endsWith(".jpg") && !e.includes("example.com"));
          discoveredEmails = Array.from(new Set([...discoveredEmails, ...clean])).slice(0, 5);
        } catch {
          // ignore email fetch error
        }
      }

      const idStr = String(lead._id);
      await leadsCol.updateOne(
        { _id: lead._id as never },
        {
          $set: {
            websiteStatus: audit.status,
            auditDetails: audit.details,
            emails: discoveredEmails,
            score: newScore,
            updatedAt: new Date().toISOString(),
          },
        }
      );

      await logActivity({
        leadId: idStr,
        type: "lead.audited",
        summary: `Audited website -> ${audit.status} (${audit.details.reason || ""})`,
        actor: "Auditor",
      });

      results.push({
        id: idStr,
        title: lead.title,
        website: lead.website,
        websiteStatus: audit.status,
        score: newScore,
        reason: audit.details.reason,
      });
    }

    return NextResponse.json({ auditedCount: results.length, results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Audit failed" },
      { status: 500 }
    );
  }
}
