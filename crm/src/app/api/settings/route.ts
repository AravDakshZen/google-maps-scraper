import { NextRequest, NextResponse } from "next/server";
import { serializeDoc } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { CrmSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const settings = await db.collection<CrmSettings>("settings").findOne({ key: "global" });

  const collectionNames = [
    "leads",
    "outreach_logs",
    "sequences",
    "sequence_enrollments",
    "templates",
    "tasks",
    "proposals",
    "clients",
    "team_members",
    "scrape_jobs",
    "activities",
  ];
  const counts: Record<string, number> = {};
  await Promise.all(
    collectionNames.map(async (name) => {
      counts[name] = await db.collection(name).countDocuments({});
    })
  );

  return NextResponse.json({
    settings: serializeDoc(settings),
    dbName: db.databaseName,
    collectionCounts: counts,
  });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const db = await getDb();
  const update: Partial<CrmSettings> = {
    dailyWhatsappLimit: Number(body.dailyWhatsappLimit) || 60,
    dailyEmailLimit: Number(body.dailyEmailLimit) || 100,
    dailyCallTarget: Number(body.dailyCallTarget) || 40,
    minDelaySeconds: Number(body.minDelaySeconds) || 20,
    webhookUrl: String(body.webhookUrl || "").trim(),
    webhookEvents: Array.isArray(body.webhookEvents)
      ? body.webhookEvents
      : ["lead.won", "lead.replied", "proposal.approved", "renewal.due"],
    companyName: String(body.companyName || "Nizhal Web Studio"),
    companyPhone: String(body.companyPhone || ""),
    companyEmail: String(body.companyEmail || ""),
    defaultGstPercent: Number(body.defaultGstPercent ?? 18),
  };

  await db
    .collection("settings")
    .updateOne({ key: "global" }, { $set: update }, { upsert: true });

  return NextResponse.json({ ok: true, settings: update });
}

export async function POST() {
  const db = await getDb();
  const cols = [
    "leads",
    "outreach_logs",
    "sequences",
    "sequence_enrollments",
    "templates",
    "tasks",
    "proposals",
    "clients",
    "team_members",
    "scrape_jobs",
    "settings",
  ];
  const backup: Record<string, unknown[]> = {};
  for (const c of cols) {
    backup[c] = await db.collection(c).find({}).toArray();
  }

  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="nizhal-crm-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
