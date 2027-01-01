import { NextRequest, NextResponse } from "next/server";
import { logActivity, serializeDocs } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { DataIssueReport } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const leadId = req.nextUrl.searchParams.get("leadId");
  const db = await getDb();
  const filter = leadId ? { leadId } : {};
  const items = await db
    .collection<DataIssueReport>("data_feedback")
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();
  return NextResponse.json({ items: serializeDocs(items) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await getDb();
  const doc: DataIssueReport = {
    leadId: String(body.leadId || ""),
    leadTitle: String(body.leadTitle || ""),
    companyInaccurate: Boolean(body.companyInaccurate),
    correctCompany: String(body.correctCompany || ""),
    jobTitleInaccurate: Boolean(body.jobTitleInaccurate),
    correctJobTitle: String(body.correctJobTitle || ""),
    notes: String(body.notes || ""),
    createdBy: String(body.createdBy || "Nizhal Admin"),
    createdAt: new Date().toISOString(),
  };

  const res = await db.collection<DataIssueReport>("data_feedback").insertOne(doc);
  if (doc.leadId) {
    await logActivity({
      leadId: doc.leadId,
      type: "data.flagged",
      summary: "Flagged record data for review",
      actor: doc.createdBy,
    });
  }
  return NextResponse.json({ item: { _id: String(res.insertedId), ...doc } }, { status: 201 });
}
