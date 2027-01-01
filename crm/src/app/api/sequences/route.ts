import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { Lead, Sequence, SequenceEnrollment } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const [sequences, enrollments] = await Promise.all([
      db.collection<Sequence>("sequences").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection<SequenceEnrollment>("sequence_enrollments").find({}).sort({ nextRunAt: 1 }).limit(200).toArray(),
    ]);

    return NextResponse.json({
      sequences: serializeDocs(sequences),
      enrollments: serializeDocs(enrollments),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load sequences" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = await getDb();
    const now = new Date().toISOString();

    // Action 1: Enroll leads into an existing sequence
    if (body.action === "enroll") {
      const seqOid = toObjectId(String(body.sequenceId || ""));
      if (!seqOid) {
        return NextResponse.json({ error: "Invalid sequenceId" }, { status: 400 });
      }
      const seq = await db.collection<Sequence>("sequences").findOne({ _id: seqOid as never });
      if (!seq) {
        return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
      }

      const leadIds: string[] = Array.isArray(body.leadIds) ? body.leadIds : [];
      const oids = leadIds.map(toObjectId).filter((x): x is NonNullable<typeof x> => x !== null);
      const leads = await db
        .collection<Lead>("leads")
        .find({ _id: { $in: oids as never }, dnd: { $ne: true } })
        .toArray();

      let enrolled = 0;
      for (const lead of leads) {
        const lId = String(lead._id);
        const already = await db.collection("sequence_enrollments").findOne({
          sequenceId: String(seq._id),
          leadId: lId,
          status: "active",
        });
        if (already) continue;

        await db.collection<SequenceEnrollment>("sequence_enrollments").insertOne({
          sequenceId: String(seq._id),
          sequenceName: seq.name,
          leadId: lId,
          leadTitle: lead.title,
          leadPhone: lead.normalizedPhone || lead.phone,
          currentStep: 1,
          status: "active",
          nextRunAt: now,
          createdAt: now,
          updatedAt: now,
        });
        enrolled++;
      }

      return NextResponse.json({ enrolled }, { status: 201 });
    }

    // Action 2: Pause / Resume enrollment
    if (body.action === "set_enrollment_status") {
      const eOid = toObjectId(String(body.enrollmentId || ""));
      if (!eOid) {
        return NextResponse.json({ error: "Invalid enrollmentId" }, { status: 400 });
      }
      await db.collection("sequence_enrollments").updateOne(
        { _id: eOid as never },
        { $set: { status: body.status || "paused", updatedAt: now } }
      );
      return NextResponse.json({ ok: true });
    }

    // Action 3: Create a new sequence
    const name = String(body.name || "").trim();
    if (!name || !Array.isArray(body.steps) || body.steps.length === 0) {
      return NextResponse.json(
        { error: "Sequence name and at least one step are required" },
        { status: 400 }
      );
    }

    const seq: Sequence = {
      name,
      description: String(body.description || "").trim(),
      active: true,
      steps: body.steps.map((s: Record<string, unknown>, idx: number) => ({
        stepNumber: idx + 1,
        dayOffset: Number(s.dayOffset) || 0,
        channel: (s.channel as Sequence["steps"][0]["channel"]) || "whatsapp",
        templateId: String(s.templateId || ""),
        title: String(s.title || `Step ${idx + 1}`),
        instruction: String(s.instruction || ""),
      })),
      createdAt: now,
    };

    const res = await db.collection<Sequence>("sequences").insertOne(seq);
    return NextResponse.json({ _id: String(res.insertedId), ...seq }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sequence operation failed" },
      { status: 500 }
    );
  }
}
