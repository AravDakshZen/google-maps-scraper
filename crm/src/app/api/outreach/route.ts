import { NextRequest, NextResponse } from "next/server";
import { logActivity, serializeDocs, toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { triggerWebhook } from "@/lib/webhooks";
import { CrmSettings, Lead, OutreachChannel, OutreachLog, Sequence, SequenceEnrollment } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const limit = Math.min(200, Number(req.nextUrl.searchParams.get("limit") || "100"));
    const channel = req.nextUrl.searchParams.get("channel") || "all";

    const filter: Record<string, unknown> = {};
    if (channel !== "all") filter.channel = channel;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayIso = startOfDay.toISOString();

    const [logs, settings, whatsappToday, emailToday, callsToday] = await Promise.all([
      db.collection<OutreachLog>("outreach_logs").find(filter).sort({ createdAt: -1 }).limit(limit).toArray(),
      db.collection<CrmSettings>("settings").findOne({ key: "global" }),
      db.collection("outreach_logs").countDocuments({ channel: "whatsapp", createdAt: { $gte: todayIso } }),
      db.collection("outreach_logs").countDocuments({ channel: "email", createdAt: { $gte: todayIso } }),
      db.collection("outreach_logs").countDocuments({ channel: "call", createdAt: { $gte: todayIso } }),
    ]);

    return NextResponse.json({
      logs: serializeDocs(logs),
      todayStats: {
        whatsappToday,
        emailToday,
        callsToday,
        dailyWhatsappLimit: settings?.dailyWhatsappLimit ?? 60,
        dailyEmailLimit: settings?.dailyEmailLimit ?? 100,
        dailyCallTarget: settings?.dailyCallTarget ?? 40,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch outreach logs" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const leadId = String(body.leadId || "");
    const oid = toObjectId(leadId);
    if (!oid) {
      return NextResponse.json({ error: "Valid leadId is required" }, { status: 400 });
    }

    const db = await getDb();
    const lead = await db.collection<Lead>("leads").findOne({ _id: oid as never });
    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    if (lead.dnd && !body.overrideDnd) {
      return NextResponse.json(
        { error: "This lead is on the DND / Opt-out list." },
        { status: 409 }
      );
    }

    const channel = (body.channel || "whatsapp") as OutreachChannel;
    const settings = await db.collection<CrmSettings>("settings").findOne({ key: "global" });
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayIso = startOfDay.toISOString();

    if (channel === "whatsapp" && settings?.dailyWhatsappLimit) {
      const sentToday = await db.collection("outreach_logs").countDocuments({
        channel: "whatsapp",
        createdAt: { $gte: todayIso },
      });
      if (sentToday >= settings.dailyWhatsappLimit && !body.overrideThrottle) {
        return NextResponse.json(
          {
            error: `Daily WhatsApp throttle limit reached (${sentToday}/${settings.dailyWhatsappLimit}). Increase in Settings if needed.`,
          },
          { status: 429 }
        );
      }
    }

    const now = new Date().toISOString();
    const status = body.status || "sent";
    const logEntry: OutreachLog = {
      leadId,
      leadTitle: lead.title,
      channel,
      direction: body.direction || "outbound",
      status,
      message: String(body.message || ""),
      durationSeconds: body.durationSeconds ? Number(body.durationSeconds) : undefined,
      templateId: body.templateId ? String(body.templateId) : undefined,
      sequenceId: body.sequenceId ? String(body.sequenceId) : undefined,
      createdBy: String(body.createdBy || lead.assignedTo || "User"),
      createdAt: now,
    };

    const insertRes = await db.collection<OutreachLog>("outreach_logs").insertOne(logEntry);

    // Determine next stage automatically
    let nextStage = lead.stage;
    if (status === "interested" || status === "replied") {
      nextStage = "replied";
    } else if (status === "not_interested") {
      nextStage = "lost";
    } else if (lead.stage === "scraped" || lead.stage === "qualified") {
      nextStage = "outreach_sent";
    }

    const leadUpdate: Record<string, unknown> = {
      lastContactedAt: now,
      stage: nextStage,
      updatedAt: now,
    };
    if (body.nextFollowUpAt) {
      leadUpdate.nextFollowUpAt = String(body.nextFollowUpAt);
    }
    if (status === "not_interested" && body.markDnd) {
      leadUpdate.dnd = true;
    }

    await db.collection("leads").updateOne({ _id: oid as never }, { $set: leadUpdate });

    await logActivity({
      leadId,
      type: `outreach.${channel}`,
      summary: `${channel.toUpperCase()} (${status}): ${logEntry.message.slice(0, 100)}`,
      actor: logEntry.createdBy,
    });

    if (body.followUpAt) {
      await db.collection("tasks").insertOne({
        leadId,
        title: body.followUpTitle || `Follow up with ${lead.title}`,
        relatedName: lead.title,
        type: channel,
        dueAt: String(body.followUpAt),
        priority: status === "interested" || status === "callback" ? "high" : "medium",
        assignedTo: lead.assignedTo || logEntry.createdBy,
        completed: false,
        notes: logEntry.message.slice(0, 140),
        createdAt: now,
      });
    }

    // Advance enrollment if part of a sequence
    if (body.enrollmentId) {
      const eOid = toObjectId(String(body.enrollmentId));
      if (eOid) {
        const enr = await db
          .collection<SequenceEnrollment>("sequence_enrollments")
          .findOne({ _id: eOid as never });
        if (enr) {
          const seqOid = toObjectId(enr.sequenceId);
          const seq = seqOid
            ? await db.collection<Sequence>("sequences").findOne({ _id: seqOid as never })
            : null;
          if (status === "replied" || status === "interested" || status === "not_interested") {
            await db
              .collection("sequence_enrollments")
              .updateOne({ _id: eOid as never }, { $set: { status: "paused", updatedAt: now } });
          } else if (seq && enr.currentStep < seq.steps.length) {
            const nextStepIndex = enr.currentStep; // 0-based for stepNumber currentStep + 1
            const nextStep = seq.steps[nextStepIndex];
            const prevDay = seq.steps[nextStepIndex - 1]?.dayOffset ?? 0;
            const deltaDays = Math.max(1, (nextStep?.dayOffset ?? prevDay + 2) - prevDay);
            const nextRun = new Date(Date.now() + deltaDays * 86400 * 1000).toISOString();
            await db.collection("sequence_enrollments").updateOne(
              { _id: eOid as never },
              {
                $set: {
                  currentStep: enr.currentStep + 1,
                  nextRunAt: nextRun,
                  updatedAt: now,
                },
              }
            );
          } else {
            await db
              .collection("sequence_enrollments")
              .updateOne({ _id: eOid as never }, { $set: { status: "completed", updatedAt: now } });
          }
        }
      }
    }

    if (nextStage === "replied") {
      void triggerWebhook("lead.replied", {
        leadId,
        title: lead.title,
        phone: lead.normalizedPhone || lead.phone,
        channel,
      });
    }

    return NextResponse.json({ _id: String(insertRes.insertedId), ...logEntry }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to log outreach" },
      { status: 500 }
    );
  }
}
