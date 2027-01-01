import { NextRequest, NextResponse } from "next/server";
import { logActivity, serializeDoc, serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { triggerWebhook } from "@/lib/webhooks";
import { Client, ClientRenewal, Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const db = await getDb();
  const id = req.nextUrl.searchParams.get("id");
  if (id) {
    const oid = toObjectId(id);
    if (!oid) return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });
    const client = await db.collection<Client>("clients").findOne({ _id: oid as never });
    if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item: serializeDoc(client) });
  }

  const items = await db
    .collection<Client>("clients")
    .find({})
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
  return NextResponse.json({ items: serializeDocs(items) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = await getDb();
    const now = new Date().toISOString();

    let lead: Lead | null = null;
    if (body.leadId) {
      const leadOid = toObjectId(String(body.leadId));
      if (leadOid) {
        lead = await db.collection<Lead>("leads").findOne({ _id: leadOid as never });
      }
    }

    const businessName = String(body.businessName || lead?.title || "").trim();
    if (!businessName) {
      return NextResponse.json({ error: "Business name is required" }, { status: 400 });
    }

    const packageValue = Number(body.packageValue ?? lead?.dealValue ?? 15000);
    const advancePaid = Number(body.advancePaid ?? 0);
    const oneYearFromNow = new Date(Date.now() + 365 * 86400 * 1000).toISOString().slice(0, 10);

    const domainName = String(body.domainName || "").trim();
    const defaultRenewals: ClientRenewal[] = Array.isArray(body.renewals)
      ? body.renewals
      : [
          {
            _id: `ren-${Date.now()}-1`,
            type: "domain",
            provider: String(body.registrar || "GoDaddy / Cloudflare"),
            itemName: domainName || `${businessName.toLowerCase().replace(/[^a-z0-9]/g, "")}.in`,
            expiresAt: oneYearFromNow,
            amount: 1200,
            autoRemind: true,
          },
          {
            _id: `ren-${Date.now()}-2`,
            type: "hosting",
            provider: String(body.hostingProvider || "Vercel / Hostinger"),
            itemName: "Web Hosting & SSL",
            expiresAt: oneYearFromNow,
            amount: 3500,
            autoRemind: true,
          },
        ];

    const doc: Client = {
      leadId: lead ? String(lead._id) : body.leadId ? String(body.leadId) : undefined,
      businessName,
      contactPerson: String(body.contactPerson || "Owner"),
      phone: String(body.phone || lead?.normalizedPhone || lead?.phone || ""),
      email: String(body.email || lead?.emails?.[0] || ""),
      address: String(body.address || lead?.address || ""),
      category: String(body.category || lead?.category || ""),
      gstin: String(body.gstin || ""),
      domainName,
      registrar: String(body.registrar || ""),
      hostingProvider: String(body.hostingProvider || ""),
      credentialNotes: String(body.credentialNotes || ""),
      projectScope: String(body.projectScope || "Business Website + Google Maps Optimization"),
      packageValue,
      advancePaid,
      balanceDue: Math.max(0, packageValue - advancePaid),
      monthlyRetainer: Number(body.monthlyRetainer || 0),
      assignedDeveloper: String(body.assignedDeveloper || "Web Dev 1"),
      accountManager: String(body.accountManager || lead?.assignedTo || "Aravind (Admin)"),
      projectStatus: body.projectStatus || "onboarding",
      milestones: Array.isArray(body.milestones)
        ? body.milestones
        : [
            { title: "Brand Assets & Content Collection", status: "in_progress" },
            { title: "Domain & Hosting Setup", status: "pending" },
            { title: "UI Design & Development", status: "pending" },
            { title: "Client Review & Revisions", status: "pending" },
            { title: "Go-Live & Google Maps Link Update", status: "pending" },
          ],
      renewals: defaultRenewals,
      notes: String(body.notes || lead?.notes || ""),
      createdAt: now,
      updatedAt: now,
    };

    const res = await db.collection<Client>("clients").insertOne(doc);
    const clientId = String(res.insertedId);

    if (lead?._id) {
      await db.collection("leads").updateOne(
        { _id: lead._id as never },
        {
          $set: {
            stage: "won",
            clientId,
            dealValue: packageValue,
            updatedAt: now,
          },
        }
      );
      await db
        .collection("sequence_enrollments")
        .updateMany(
          { leadId: String(lead._id), status: "active" },
          { $set: { status: "paused", updatedAt: now } }
        );
      await logActivity({
        leadId: String(lead._id),
        clientId,
        type: "client.converted",
        summary: `Converted lead to Client (${businessName}) — ₹${packageValue.toLocaleString("en-IN")}`,
        actor: doc.accountManager,
      });
    }

    void triggerWebhook("lead.won", {
      clientId,
      businessName,
      packageValue,
      phone: doc.phone,
    });

    return NextResponse.json({ _id: clientId, ...doc }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create client" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const oid = toObjectId(String(body.id || ""));
    if (!oid) return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });

    const db = await getDb();
    const existing = await db.collection<Client>("clients").findOne({ _id: oid as never });
    if (!existing) return NextResponse.json({ error: "Client not found" }, { status: 404 });

    const now = new Date().toISOString();
    const update: Record<string, unknown> = { updatedAt: now };

    const directFields = [
      "contactPerson",
      "phone",
      "email",
      "address",
      "gstin",
      "domainName",
      "registrar",
      "hostingProvider",
      "credentialNotes",
      "projectScope",
      "assignedDeveloper",
      "accountManager",
      "projectStatus",
      "milestones",
      "renewals",
      "notes",
      "monthlyRetainer",
    ];
    for (const k of directFields) {
      if (body[k] !== undefined) update[k] = body[k];
    }

    if (body.packageValue !== undefined || body.advancePaid !== undefined) {
      const pkg = Number(body.packageValue ?? existing.packageValue);
      const adv = Number(body.advancePaid ?? existing.advancePaid);
      update.packageValue = pkg;
      update.advancePaid = adv;
      update.balanceDue = Math.max(0, pkg - adv);
    }

    // Extend a specific renewal by +1 year
    if (body.extendRenewalId) {
      const updatedRenewals = (existing.renewals || []).map((r) => {
        if (r._id !== body.extendRenewalId) return r;
        const base = new Date(r.expiresAt);
        const target = Number.isNaN(base.getTime()) ? new Date() : base;
        target.setFullYear(target.getFullYear() + 1);
        return { ...r, expiresAt: target.toISOString().slice(0, 10) };
      });
      update.renewals = updatedRenewals;
    }

    // Add new renewal
    if (body.addRenewal) {
      const nr: ClientRenewal = {
        _id: `ren-${Date.now()}`,
        type: body.addRenewal.type || "domain",
        provider: String(body.addRenewal.provider || ""),
        itemName: String(body.addRenewal.itemName || "Renewal Item"),
        expiresAt: String(body.addRenewal.expiresAt || new Date().toISOString().slice(0, 10)),
        amount: Number(body.addRenewal.amount) || 0,
        autoRemind: true,
      };
      update.renewals = [...(existing.renewals || []), nr];
    }

    await db.collection("clients").updateOne({ _id: oid as never }, { $set: update });
    const updated = await db.collection<Client>("clients").findOne({ _id: oid as never });
    return NextResponse.json({ item: serializeDoc(updated) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update client" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const oid = toObjectId(req.nextUrl.searchParams.get("id") || "");
  if (!oid) return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });
  const db = await getDb();
  await db.collection("clients").deleteOne({ _id: oid as never });
  return NextResponse.json({ deleted: true });
}
