import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export interface SavedSearchDoc {
  _id?: string;
  name: string;
  kind: "saved" | "recent";
  filters: Record<string, string | boolean | number>;
  createdAt: string;
}

export async function GET() {
  const db = await getDb();
  const col = db.collection<SavedSearchDoc>("saved_searches");
  if ((await col.countDocuments()) === 0) {
    const now = new Date().toISOString();
    await col.insertMany([
      {
        name: "Ambattur Estate 600058 · No Website",
        kind: "saved",
        filters: { area: "estate_only", noWebsiteOnly: true },
        createdAt: now,
      },
      {
        name: "WhatsApp Ready High-Opportunity",
        kind: "recent",
        filters: { noWebsiteOnly: true, whatsappReady: true },
        createdAt: now,
      },
    ]);
  }
  const items = await col.find({}).sort({ createdAt: -1 }).limit(30).toArray();
  return NextResponse.json({ items: serializeDocs(items) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

  const db = await getDb();
  const doc: SavedSearchDoc = {
    name,
    kind: body.kind === "recent" ? "recent" : "saved",
    filters: body.filters || {},
    createdAt: new Date().toISOString(),
  };
  const res = await db.collection<SavedSearchDoc>("saved_searches").insertOne(doc);
  return NextResponse.json({ item: { _id: String(res.insertedId), ...doc } }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const oid = toObjectId(req.nextUrl.searchParams.get("id") || "");
  if (!oid) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  const db = await getDb();
  await db.collection("saved_searches").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: true });
}
