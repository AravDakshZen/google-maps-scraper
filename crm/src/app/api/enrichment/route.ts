import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { EnrichmentJob } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const leads = db.collection("leads");

    const [
      totalLeads,
      withEmail,
      withPhone,
      auditedCount,
      uncheckedCount,
      noWebsiteCount,
      jobs,
    ] = await Promise.all([
      leads.countDocuments({}),
      leads.countDocuments({ emails: { $exists: true, $not: { $size: 0 } } }),
      leads.countDocuments({ normalizedPhone: { $ne: "" } }),
      leads.countDocuments({ websiteStatus: { $in: ["live", "broken", "social_only", "none"] } }),
      leads.countDocuments({ websiteStatus: "unchecked" }),
      leads.countDocuments({ websiteStatus: "none" }),
      db.collection<EnrichmentJob>("enrichment_jobs").find({}).sort({ createdAt: -1 }).limit(30).toArray(),
    ]);

    return NextResponse.json({
      stats: {
        totalLeads,
        withEmail,
        missingEmails: Math.max(0, totalLeads - withEmail),
        withPhone,
        auditedCount,
        uncheckedCount,
        noWebsiteCount,
      },
      jobs: serializeDocs(jobs),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load enrichment data" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = await getDb();
    const now = new Date().toISOString();

    const job: EnrichmentJob = {
      name: String(body.name || "Weekly Ambattur audit & email refresh").trim(),
      objectType: body.objectType === "Companies" ? "Companies" : "Contacts",
      enrichmentType: body.enrichmentType === "job_changes" ? "job_changes" : "missing_emails",
      waterfall: Boolean(body.waterfall),
      filters: String(body.filters || ""),
      frequency:
        body.frequency === "Daily" || body.frequency === "Monthly"
          ? body.frequency
          : "Weekly",
      recordLimit: Math.min(6000, Math.max(10, Number(body.recordLimit) || 100)),
      active: true,
      creditsPerRun: body.enrichmentType === "missing_emails" ? 1 : 0,
      createdBy: String(body.createdBy || "Nizhal Admin"),
      createdAt: now,
      updatedAt: now,
    };

    const res = await db.collection<EnrichmentJob>("enrichment_jobs").insertOne(job);
    return NextResponse.json({ job: { _id: String(res.insertedId), ...job } }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create enrichment job" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const oid = toObjectId(String(body.id || ""));
  if (!oid) return NextResponse.json({ error: "Invalid job ID" }, { status: 400 });
  const db = await getDb();
  await db.collection<EnrichmentJob>("enrichment_jobs").updateOne(
    { _id: oid as never },
    { $set: { active: Boolean(body.active), updatedAt: new Date().toISOString() } }
  );
  return NextResponse.json({ ok: true });
}
