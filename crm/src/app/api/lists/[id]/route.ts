import { NextRequest, NextResponse } from "next/server";
import { serializeDoc, serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { Lead, LeadList } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const oid = toObjectId(params.id);
  if (!oid) return NextResponse.json({ error: "Invalid list ID" }, { status: 400 });

  const db = await getDb();
  const list = await db.collection<LeadList>("lead_lists").findOne({ _id: oid as never });
  if (!list) return NextResponse.json({ error: "List not found" }, { status: 404 });

  const oids = (list.leadIds || [])
    .map(toObjectId)
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const leads =
    oids.length > 0
      ? await db.collection<Lead>("leads").find({ _id: { $in: oids as never } }).toArray()
      : [];

  return NextResponse.json({
    list: serializeDoc(list),
    leads: serializeDocs(leads),
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const oid = toObjectId(params.id);
  if (!oid) return NextResponse.json({ error: "Invalid list ID" }, { status: 400 });

  const body = await req.json();
  const db = await getDb();
  const now = new Date().toISOString();

  if (Array.isArray(body.addLeadIds)) {
    await db.collection<LeadList>("lead_lists").updateOne(
      { _id: oid as never },
      {
        $addToSet: { leadIds: { $each: body.addLeadIds.map(String) } },
        $set: { updatedAt: now },
      }
    );
  }
  if (Array.isArray(body.removeLeadIds)) {
    await db.collection<LeadList>("lead_lists").updateOne(
      { _id: oid as never },
      {
        $pull: { leadIds: { $in: body.removeLeadIds.map(String) } } as never,
        $set: { updatedAt: now },
      }
    );
  }
  if (body.name) {
    await db.collection<LeadList>("lead_lists").updateOne(
      { _id: oid as never },
      { $set: { name: String(body.name).trim(), updatedAt: now } }
    );
  }

  const updated = await db.collection<LeadList>("lead_lists").findOne({ _id: oid as never });
  return NextResponse.json({ list: serializeDoc(updated) });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const oid = toObjectId(params.id);
  if (!oid) return NextResponse.json({ error: "Invalid list ID" }, { status: 400 });
  const db = await getDb();
  await db.collection("lead_lists").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: true });
}
