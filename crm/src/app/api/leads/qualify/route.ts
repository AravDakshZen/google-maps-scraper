import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { detectLeadWeaknesses, isProspectLead, summarizeWeaknesses } from "@/lib/qualification";
import { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(200, Math.max(1, Number(body.limit) || 100));
    const db = await getDb();
    const leads = await db.collection<Lead>("leads").find({}).limit(limit).toArray();

    let qualifiedCount = 0;
    const bulkOps = [];

    for (const lead of leads) {
      const weaknesses = detectLeadWeaknesses(lead);
      const isProspect = isProspectLead(lead);
      if (isProspect) qualifiedCount++;

      const gapSummary = summarizeWeaknesses(weaknesses);
      const tags = Array.from(new Set([...(lead.tags || []), ...weaknesses]));
      bulkOps.push({
        updateOne: {
          filter: { _id: lead._id as never },
          update: {
            $set: {
              tags,
              notes: lead.notes || (gapSummary ? `GBP Gaps: ${gapSummary}` : ""),
              updatedAt: new Date().toISOString(),
            },
          },
        },
      });
    }

    if (bulkOps.length > 0) {
      await db.collection("leads").bulkWrite(bulkOps as never);
    }

    return NextResponse.json({
      processed: leads.length,
      qualifiedCount,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Qualification failed" },
      { status: 500 }
    );
  }
}
