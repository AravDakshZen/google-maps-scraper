import { NextRequest, NextResponse } from "next/server";
import { logActivity, serializeDoc, serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { triggerWebhook } from "@/lib/webhooks";
import { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const oid = toObjectId(params.id);
  if (!oid) {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }

  const db = await getDb();
  const lead = await db.collection<Lead>("leads").findOne({ _id: oid as never });
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const [activities, outreachLogs, tasks] = await Promise.all([
    db.collection("activities").find({ leadId: params.id }).sort({ createdAt: -1 }).limit(30).toArray(),
    db.collection("outreach_logs").find({ leadId: params.id }).sort({ createdAt: -1 }).limit(30).toArray(),
    db.collection("tasks").find({ leadId: params.id }).sort({ dueAt: 1 }).limit(20).toArray(),
  ]);

  return NextResponse.json({
    lead: serializeDoc(lead),
    activities: serializeDocs(activities),
    outreachLogs: serializeDocs(outreachLogs),
    tasks: serializeDocs(tasks),
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const oid = toObjectId(params.id);
  if (!oid) {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }

  const body = await req.json();
  const db = await getDb();
  const existing = await db.collection<Lead>("leads").findOne({ _id: oid as never });
  if (!existing) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  const allowed = [
    "title",
    "category",
    "address",
    "area",
    "descriptions",
    "stage",
    "dealValue",
    "assignedTo",
    "notes",
    "tags",
    "dnd",
    "nextFollowUpAt",
    "website",
    "websiteStatus",
    "phone",
    "emails",
  ];
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }

  await db.collection("leads").updateOne({ _id: oid as never }, { $set: update });

  if (body.stage && body.stage !== existing.stage) {
    await logActivity({
      leadId: params.id,
      type: "stage.changed",
      summary: `Moved from "${existing.stage}" to "${body.stage}"`,
      actor: body.actor || "User",
    });

    if (body.stage === "replied" || body.stage === "won") {
      await db
        .collection("sequence_enrollments")
        .updateMany(
          { leadId: params.id, status: "active" },
          { $set: { status: "paused", updatedAt: new Date().toISOString() } }
        );
      void triggerWebhook(`lead.${body.stage}`, {
        leadId: params.id,
        title: existing.title,
        phone: existing.normalizedPhone || existing.phone,
        dealValue: update.dealValue ?? existing.dealValue,
      });
    }
  } else if (body.notes !== undefined && body.notes !== existing.notes) {
    await logActivity({
      leadId: params.id,
      type: "note.updated",
      summary: "Updated lead notes",
      actor: body.actor || "User",
    });
  }

  const updated = await db.collection<Lead>("leads").findOne({ _id: oid as never });
  return NextResponse.json({ lead: serializeDoc(updated) });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const oid = toObjectId(params.id);
  if (!oid) {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }
  const db = await getDb();
  const res = await db.collection("leads").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: res.deletedCount });
}
