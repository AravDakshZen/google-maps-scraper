import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { LeadList } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const col = db.collection<LeadList>("lead_lists");
    const count = await col.countDocuments({});
    if (count === 0) {
      const now = new Date().toISOString();
      await col.insertMany([
        {
          name: "Ambattur No-Website Manufacturers",
          type: "people",
          leadIds: [],
          createdBy: "Nizhal Team",
          createdAt: now,
          updatedAt: now,
        },
        {
          name: "Estate 600058 WhatsApp Priority",
          type: "people",
          leadIds: [],
          createdBy: "Nizhal Team",
          createdAt: now,
          updatedAt: now,
        },
      ]);
    }
    const items = await col.find({}).sort({ updatedAt: -1 }).toArray();
    return NextResponse.json({ items: serializeDocs(items) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load lists" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = await getDb();
    const now = new Date().toISOString();

    if (body.action === "add_leads" && body.listId && Array.isArray(body.leadIds)) {
      const oid = toObjectId(String(body.listId));
      if (!oid) return NextResponse.json({ error: "Invalid listId" }, { status: 400 });
      const ids = body.leadIds.map(String);
      await db.collection<LeadList>("lead_lists").updateOne(
        { _id: oid as never },
        {
          $addToSet: { leadIds: { $each: ids } },
          $set: { updatedAt: now },
        }
      );
      return NextResponse.json({ ok: true, added: ids.length });
    }

    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "List name is required" }, { status: 400 });
    }
    const doc: LeadList = {
      name,
      type: body.type === "companies" ? "companies" : "people",
      leadIds: Array.isArray(body.leadIds) ? body.leadIds.map(String) : [],
      createdBy: String(body.createdBy || "Nizhal Admin"),
      createdAt: now,
      updatedAt: now,
    };
    const res = await db.collection<LeadList>("lead_lists").insertOne(doc);
    return NextResponse.json({ item: { _id: String(res.insertedId), ...doc } }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create list" },
      { status: 500 }
    );
  }
}
