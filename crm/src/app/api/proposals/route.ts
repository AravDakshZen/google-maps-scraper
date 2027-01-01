import { NextRequest, NextResponse } from "next/server";
import { logActivity, serializeDoc, serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { triggerWebhook } from "@/lib/webhooks";
import { Proposal, ProposalItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await getDb();
  const id = req.nextUrl.searchParams.get("id");
  if (id) {
    const oid = toObjectId(id);
    if (!oid) return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
    const item = await db.collection<Proposal>("proposals").findOne({ _id: oid as never });
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item: serializeDoc(item) });
  }

  const items = await db
    .collection<Proposal>("proposals")
    .find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
  return NextResponse.json({ items: serializeDocs(items) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessName = String(body.businessName || "").trim();
    if (!businessName) {
      return NextResponse.json({ error: "Business name is required" }, { status: 400 });
    }

    const items: ProposalItem[] = Array.isArray(body.items)
      ? body.items.map((it: Record<string, unknown>) => ({
          name: String(it.name || "Service"),
          description: String(it.description || ""),
          qty: Math.max(1, Number(it.qty) || 1),
          unitPrice: Math.max(0, Number(it.unitPrice) || 0),
        }))
      : [];

    const subtotal = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
    const gstPercent = Number(body.gstPercent ?? 18);
    const gstAmount = Math.round((subtotal * gstPercent) / 100);
    const totalAmount = subtotal + gstAmount;
    const now = new Date().toISOString();

    const db = await getDb();
    const count = await db.collection("proposals").countDocuments();
    const proposalNumber = `NZ-${new Date().getFullYear()}-${String(count + 101).padStart(4, "0")}`;

    const doc: Proposal = {
      proposalNumber,
      leadId: body.leadId ? String(body.leadId) : undefined,
      clientId: body.clientId ? String(body.clientId) : undefined,
      businessName,
      contactPhone: String(body.contactPhone || ""),
      contactEmail: String(body.contactEmail || ""),
      address: String(body.address || ""),
      items,
      gstPercent,
      subtotal,
      gstAmount,
      totalAmount,
      advancePaid: Number(body.advancePaid) || 0,
      status: body.status || "sent",
      validUntil:
        String(body.validUntil || "") ||
        new Date(Date.now() + 14 * 86400 * 1000).toISOString().slice(0, 10),
      notes: String(body.notes || "50% advance to kick off design & domain registration; 50% on go-live."),
      createdAt: now,
      updatedAt: now,
    };

    const res = await db.collection<Proposal>("proposals").insertOne(doc);

    if (doc.leadId) {
      const leadOid = toObjectId(doc.leadId);
      if (leadOid) {
        await db.collection("leads").updateOne(
          { _id: leadOid as never },
          {
            $set: {
              stage: "proposal_sent",
              dealValue: totalAmount,
              updatedAt: now,
            },
          }
        );
      }
      await logActivity({
        leadId: doc.leadId,
        type: "proposal.created",
        summary: `Created proposal ${proposalNumber} for ₹${totalAmount.toLocaleString("en-IN")}`,
        actor: "User",
      });
    }

    return NextResponse.json({ _id: String(res.insertedId), ...doc }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create proposal" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const oid = toObjectId(String(body.id || ""));
  if (!oid) return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });

  const db = await getDb();
  const existing = await db.collection<Proposal>("proposals").findOne({ _id: oid as never });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  if (body.status) update.status = body.status;
  if (body.advancePaid !== undefined) update.advancePaid = Number(body.advancePaid) || 0;

  await db.collection("proposals").updateOne({ _id: oid as never }, { $set: update });

  if (body.status === "approved" || body.status === "paid") {
    void triggerWebhook("proposal.approved", {
      proposalId: String(oid),
      proposalNumber: existing.proposalNumber,
      businessName: existing.businessName,
      totalAmount: existing.totalAmount,
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const oid = toObjectId(req.nextUrl.searchParams.get("id") || "");
  if (!oid) return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
  const db = await getDb();
  await db.collection("proposals").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: true });
}
