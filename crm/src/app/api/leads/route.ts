import { NextRequest, NextResponse } from "next/server";
import { escapeCsvCell, logActivity, serializeDocs, toObjectId } from "@/lib/api-helpers";
import { classifyWebsiteStatic, computeLeadScore } from "@/lib/audit";
import { ensureAmbatturSeeded } from "@/lib/csv-import";
import { getDb } from "@/lib/mongodb";
import { analyzePhone } from "@/lib/phone";
import { Lead, LeadStage } from "@/lib/types";

export const dynamic = "force-dynamic";

function buildLeadFilter(sp: URLSearchParams): Record<string, unknown> {
  const filter: Record<string, unknown> = {};
  const q = (sp.get("q") || "").trim();
  const websiteStatus = (sp.get("websiteStatus") || "").trim();
  const noWebsiteOnly = sp.get("noWebsiteOnly") === "true";
  const opportunityOnly = sp.get("opportunityOnly") === "true";
  const hasPhone = sp.get("hasPhone") === "true";
  const whatsappReady = sp.get("whatsappReady") === "true";
  const category = (sp.get("category") || "").trim();
  const area = (sp.get("area") || "").trim();
  const stage = (sp.get("stage") || "").trim();
  const assignedTo = (sp.get("assignedTo") || "").trim();
  const minScore = parseInt(sp.get("minScore") || "0", 10);
  const excludeDnd = sp.get("excludeDnd") === "true";

  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { address: rx }, { phone: rx }, { category: rx }];
  }

  if (noWebsiteOnly) {
    filter.websiteStatus = "none";
  } else if (opportunityOnly) {
    filter.websiteStatus = { $in: ["none", "social_only", "broken"] };
  } else if (websiteStatus && websiteStatus !== "all") {
    filter.websiteStatus = websiteStatus;
  }

  if (whatsappReady) {
    filter.whatsappReady = true;
  } else if (hasPhone) {
    filter.normalizedPhone = { $ne: "" };
  }

  if (category && category !== "all") {
    filter.category = category;
  }

  if (area && area !== "all") {
    if (area === "estate_only") {
      filter.address = /ambattur industrial estate|sidco|600058/i;
    } else {
      filter.area = new RegExp(area.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
  }

  if (stage && stage !== "all") {
    filter.stage = stage;
  }

  if (assignedTo && assignedTo !== "all") {
    filter.assignedTo = assignedTo === "unassigned" ? "" : assignedTo;
  }

  if (minScore > 0) {
    filter.score = { $gte: minScore };
  }

  if (excludeDnd) {
    filter.dnd = { $ne: true };
  }

  return filter;
}

export async function GET(req: NextRequest) {
  try {
    await ensureAmbatturSeeded();
    const db = await getDb();
    const col = db.collection<Lead>("leads");
    const sp = req.nextUrl.searchParams;
    const filter = buildLeadFilter(sp);

    if (sp.get("format") === "csv") {
      const rows = await col.find(filter).sort({ score: -1, reviewCount: -1 }).toArray();
      const headers = [
        "title",
        "category",
        "website_status",
        "website",
        "phone",
        "whatsapp_ready",
        "address",
        "area",
        "score",
        "stage",
        "review_rating",
        "review_count",
        "emails",
        "assigned_to",
        "link",
      ];
      const lines = [headers.join(",")];
      for (const r of rows) {
        lines.push(
          [
            r.title,
            r.category,
            r.websiteStatus,
            r.website,
            r.normalizedPhone || r.phone,
            r.whatsappReady ? "yes" : "no",
            r.address,
            r.area,
            r.score,
            r.stage,
            r.reviewRating,
            r.reviewCount,
            (r.emails || []).join("; "),
            r.assignedTo,
            r.link,
          ]
            .map(escapeCsvCell)
            .join(",")
        );
      }
      return new NextResponse("\uFEFF" + lines.join("\n"), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="crm-leads-export.csv"',
        },
      });
    }

    const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
    const limit = Math.min(200, Math.max(1, parseInt(sp.get("limit") || "50", 10)));
    const sortBy = sp.get("sort") || "score";
    const sortSpec: Record<string, 1 | -1> =
      sortBy === "reviews"
        ? { reviewCount: -1, score: -1 }
        : sortBy === "recent"
          ? { updatedAt: -1 }
          : { score: -1, reviewCount: -1 };

    const [items, total, topCategories] = await Promise.all([
      col
        .find(filter)
        .sort(sortSpec)
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      col.countDocuments(filter),
      col
        .aggregate<{ _id: string; count: number }>([
          { $match: { category: { $ne: "" } } },
          { $group: { _id: "$category", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 40 },
        ])
        .toArray(),
    ]);

    return NextResponse.json({
      items: serializeDocs(items),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categories: topCategories.map((c) => ({ name: c._id, count: c.count })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load leads" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = (body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Business title is required" }, { status: 400 });
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const phoneInfo = analyzePhone(body.phone);
    const website = (body.website || "").trim();
    const websiteStatus = classifyWebsiteStatic(website);
    const category = (body.category || "Business").trim();
    const address = (body.address || "").trim();
    const dedupKey = `manual:${title.toLowerCase()}|${address.toLowerCase()}|${Date.now()}`;

    const lead: Lead = {
      placeId: "",
      cid: "",
      dedupKey,
      title,
      category,
      address,
      area: (body.area || "Ambattur Industrial Estate").trim(),
      phone: (body.phone || "").trim(),
      normalizedPhone: phoneInfo.normalized,
      isMobile: phoneInfo.isMobile,
      whatsappReady: phoneInfo.whatsappReady,
      website,
      websiteStatus,
      emails: Array.isArray(body.emails) ? body.emails : [],
      socialLinks: [],
      reviewCount: Number(body.reviewCount) || 0,
      reviewRating: Number(body.reviewRating) || 0,
      latitude: body.latitude ? Number(body.latitude) : null,
      longitude: body.longitude ? Number(body.longitude) : null,
      link: (body.link || "").trim(),
      openHours: "",
      thumbnail: "",
      descriptions: (body.descriptions || "").trim(),
      score: computeLeadScore({
        websiteStatus,
        hasPhone: Boolean(phoneInfo.normalized),
        isMobile: phoneInfo.isMobile,
        reviewCount: Number(body.reviewCount) || 0,
        reviewRating: Number(body.reviewRating) || 0,
        category,
      }),
      stage: (body.stage as LeadStage) || "qualified",
      dealValue: Number(body.dealValue) || 15000,
      assignedTo: (body.assignedTo || "").trim(),
      tags: Array.isArray(body.tags) ? body.tags : ["manual"],
      notes: (body.notes || "").trim(),
      dnd: false,
      createdAt: now,
      updatedAt: now,
    };

    const res = await db.collection<Lead>("leads").insertOne(lead);
    const id = String(res.insertedId);
    await logActivity({
      leadId: id,
      type: "lead.created",
      summary: `Created lead "${title}" manually`,
      actor: "User",
    });

    return NextResponse.json({ _id: id, ...lead }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create lead" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
    const objectIds = ids.map(toObjectId).filter((x): x is NonNullable<typeof x> => x !== null);
    if (objectIds.length === 0) {
      return NextResponse.json({ error: "No valid lead IDs provided" }, { status: 400 });
    }

    const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (body.stage) update.stage = body.stage;
    if (typeof body.assignedTo === "string") update.assignedTo = body.assignedTo;
    if (typeof body.dnd === "boolean") update.dnd = body.dnd;
    if (typeof body.dealValue === "number") update.dealValue = body.dealValue;

    const db = await getDb();
    const res = await db
      .collection("leads")
      .updateMany({ _id: { $in: objectIds } }, { $set: update });

    return NextResponse.json({ matched: res.matchedCount, modified: res.modifiedCount });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bulk update failed" },
      { status: 500 }
    );
  }
}
