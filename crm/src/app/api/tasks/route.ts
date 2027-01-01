import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { CrmTask } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await getDb();
  const status = req.nextUrl.searchParams.get("status") || "open";
  const filter: Record<string, unknown> = {};
  if (status === "open") filter.completed = false;
  else if (status === "done") filter.completed = true;

  const items = await db
    .collection<CrmTask>("tasks")
    .find(filter)
    .sort({ completed: 1, dueAt: 1 })
    .limit(200)
    .toArray();
  return NextResponse.json({ items: serializeDocs(items) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Task title is required" }, { status: 400 });

  const task: CrmTask = {
    leadId: body.leadId ? String(body.leadId) : undefined,
    clientId: body.clientId ? String(body.clientId) : undefined,
    title,
    relatedName: String(body.relatedName || ""),
    type: body.type || "call",
    dueAt: String(body.dueAt || new Date().toISOString()),
    priority: body.priority || "medium",
    assignedTo: String(body.assignedTo || "User"),
    completed: false,
    notes: body.notes ? String(body.notes) : "",
    createdAt: new Date().toISOString(),
  };

  const db = await getDb();
  const res = await db.collection<CrmTask>("tasks").insertOne(task);
  return NextResponse.json({ _id: String(res.insertedId), ...task }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const oid = toObjectId(String(body.id || ""));
  if (!oid) return NextResponse.json({ error: "Invalid task ID" }, { status: 400 });

  const db = await getDb();
  await db.collection("tasks").updateOne(
    { _id: oid as never },
    { $set: { completed: Boolean(body.completed) } }
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const oid = toObjectId(req.nextUrl.searchParams.get("id") || "");
  if (!oid) return NextResponse.json({ error: "Invalid task ID" }, { status: 400 });
  const db = await getDb();
  await db.collection("tasks").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: true });
}
