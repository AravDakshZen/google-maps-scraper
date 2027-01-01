import { NextResponse } from "next/server";
import { ensureAmbatturSeeded } from "@/lib/csv-import";
import { getDb } from "@/lib/mongodb";
import { Client } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureAmbatturSeeded();
    const db = await getDb();
    const leadsCol = db.collection("leads");

    const [
      totalLeads,
      noWebsiteCount,
      socialOnlyCount,
      brokenCount,
      whatsappReadyOpportunity,
      stageAgg,
      websiteAgg,
      categoryAgg,
      areaAgg,
      totalClients,
      clients,
      openTasks,
      outreachTotal,
      outreachChannelAgg,
      proposalsAgg,
    ] = await Promise.all([
      leadsCol.countDocuments({}),
      leadsCol.countDocuments({ websiteStatus: "none" }),
      leadsCol.countDocuments({ websiteStatus: "social_only" }),
      leadsCol.countDocuments({ websiteStatus: "broken" }),
      leadsCol.countDocuments({
        websiteStatus: { $in: ["none", "social_only", "broken"] },
        whatsappReady: true,
        dnd: { $ne: true },
      }),
      leadsCol
        .aggregate<{ _id: string; count: number; value: number }>([
          { $group: { _id: "$stage", count: { $sum: 1 }, value: { $sum: "$dealValue" } } },
        ])
        .toArray(),
      leadsCol
        .aggregate<{ _id: string; count: number }>([
          { $group: { _id: "$websiteStatus", count: { $sum: 1 } } },
        ])
        .toArray(),
      leadsCol
        .aggregate<{ _id: string; total: number; noWebsite: number }>([
          { $match: { category: { $ne: "" } } },
          {
            $group: {
              _id: "$category",
              total: { $sum: 1 },
              noWebsite: {
                $sum: { $cond: [{ $in: ["$websiteStatus", ["none", "social_only", "broken"]] }, 1, 0] },
              },
            },
          },
          { $sort: { noWebsite: -1 } },
          { $limit: 12 },
        ])
        .toArray(),
      leadsCol
        .aggregate<{ _id: string; total: number; noWebsite: number }>([
          {
            $group: {
              _id: "$area",
              total: { $sum: 1 },
              noWebsite: {
                $sum: { $cond: [{ $in: ["$websiteStatus", ["none", "social_only", "broken"]] }, 1, 0] },
              },
            },
          },
          { $sort: { noWebsite: -1 } },
          { $limit: 8 },
        ])
        .toArray(),
      db.collection("clients").countDocuments({}),
      db.collection<Client>("clients").find({}).toArray(),
      db.collection("tasks").countDocuments({ completed: false }),
      db.collection("outreach_logs").countDocuments({}),
      db
        .collection("outreach_logs")
        .aggregate<{ _id: string; count: number }>([
          { $group: { _id: "$channel", count: { $sum: 1 } } },
        ])
        .toArray(),
      db
        .collection("proposals")
        .aggregate<{ _id: string; count: number; total: number }>([
          { $group: { _id: "$status", count: { $sum: 1 }, total: { $sum: "$totalAmount" } } },
        ])
        .toArray(),
    ]);

    const nowMs = Date.now();
    const upcomingRenewals: Array<{
      clientId: string;
      businessName: string;
      itemName: string;
      type: string;
      expiresAt: string;
      daysLeft: number;
      amount: number;
    }> = [];

    let totalClientRevenue = 0;
    let totalBalanceDue = 0;
    let monthlyRetainerTotal = 0;

    for (const c of clients) {
      totalClientRevenue += c.packageValue || 0;
      totalBalanceDue += c.balanceDue || 0;
      monthlyRetainerTotal += c.monthlyRetainer || 0;
      for (const r of c.renewals || []) {
        const expMs = new Date(r.expiresAt).getTime();
        if (!Number.isNaN(expMs)) {
          const daysLeft = Math.ceil((expMs - nowMs) / 86400000);
          if (daysLeft <= 45) {
            upcomingRenewals.push({
              clientId: String(c._id),
              businessName: c.businessName,
              itemName: r.itemName,
              type: r.type,
              expiresAt: r.expiresAt,
              daysLeft,
              amount: r.amount,
            });
          }
        }
      }
    }
    upcomingRenewals.sort((a, b) => a.daysLeft - b.daysLeft);

    return NextResponse.json({
      kpis: {
        totalLeads,
        noWebsiteCount,
        socialOnlyCount,
        brokenCount,
        opportunityCount: noWebsiteCount + socialOnlyCount + brokenCount,
        whatsappReadyOpportunity,
        totalClients,
        totalClientRevenue,
        totalBalanceDue,
        monthlyRetainerTotal,
        openTasks,
        outreachTotal,
      },
      stages: stageAgg.map((s) => ({ stage: s._id || "scraped", count: s.count, value: s.value })),
      websiteBreakdown: websiteAgg.map((w) => ({ status: w._id || "unchecked", count: w.count })),
      topCategories: categoryAgg.map((c) => ({
        category: c._id,
        total: c.total,
        noWebsite: c.noWebsite,
      })),
      topAreas: areaAgg.map((a) => ({
        area: a._id || "Ambattur",
        total: a.total,
        noWebsite: a.noWebsite,
      })),
      outreachByChannel: outreachChannelAgg.map((o) => ({ channel: o._id, count: o.count })),
      proposalsByStatus: proposalsAgg.map((p) => ({
        status: p._id,
        count: p.count,
        total: p.total,
      })),
      upcomingRenewals,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load analytics" },
      { status: 500 }
    );
  }
}
