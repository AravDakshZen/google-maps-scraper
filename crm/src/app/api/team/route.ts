import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { TeamMember } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const [members, leadCounts, outreachCounts] = await Promise.all([
    db.collection<TeamMember>("team_members").find({}).sort({ createdAt: 1 }).toArray(),
    db
      .collection("leads")
      .aggregate<{ _id: string; total: number; won: number }>([
        {
          $group: {
            _id: "$assignedTo",
            total: { $sum: 1 },
            won: { $sum: { $cond: [{ $eq: ["$stage", "won"] }, 1, 0] } },
          },
        },
      ])
      .toArray(),
    db
      .collection("outreach_logs")
      .aggregate<{ _id: string; total: number }>([
        { $group: { _id: "$createdBy", total: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const leadMap = new Map(leadCounts.map((l) => [l._id, l]));
  const outMap = new Map(outreachCounts.map((o) => [o._id, o.total]));

  const enriched = serializeDocs(members).map((m) => ({
    ...m,
    assignedLeads: leadMap.get(m.name)?.total ?? 0,
    wonDeals: leadMap.get(m.name)?.won ?? 0,
    outreachCount: outMap.get(m.name) ?? 0,
  }));

  return NextResponse.json({ items: enriched });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const doc: TeamMember = {
    name,
    role: body.role || "sales",
    email: String(body.email || ""),
    phone: String(body.phone || ""),
    territory: String(body.territory || "Ambattur Industrial Estate"),
    categories: Array.isArray(body.categories)
      ? body.categories
      : String(body.categories || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
    dailyTarget: Number(body.dailyTarget) || 30,
    active: true,
    createdAt: new Date().toISOString(),
  };

  const db = await getDb();
  const res = await db.collection<TeamMember>("team_members").insertOne(doc);
  return NextResponse.json({ _id: String(res.insertedId), ...doc }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const oid = toObjectId(req.nextUrl.searchParams.get("id") || "");
  if (!oid) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  const db = await getDb();
  await db.collection("team_members").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: true });
}
