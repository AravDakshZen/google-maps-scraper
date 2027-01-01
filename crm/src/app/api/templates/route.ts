import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { PitchTemplate } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const templates = await db
    .collection<PitchTemplate>("templates")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
  return NextResponse.json({ items: serializeDocs(templates) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name || "").trim();
  const tplBody = String(body.body || "").trim();
  if (!name || !tplBody) {
    return NextResponse.json({ error: "Name and body are required" }, { status: 400 });
  }

  const doc: PitchTemplate = {
    name,
    channel: body.channel || "whatsapp",
    subject: body.subject ? String(body.subject) : undefined,
    body: tplBody,
    categoryHint: String(body.categoryHint || "All"),
    createdAt: new Date().toISOString(),
  };
  const db = await getDb();
  const res = await db.collection<PitchTemplate>("templates").insertOne(doc);
  return NextResponse.json({ _id: String(res.insertedId), ...doc }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  const oid = toObjectId(id);
  if (!oid) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  const db = await getDb();
  await db.collection("templates").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: true });
}
