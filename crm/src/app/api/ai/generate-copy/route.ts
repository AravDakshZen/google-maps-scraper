import { NextRequest, NextResponse } from "next/server";
import { toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { detectLeadWeaknesses, summarizeWeaknesses } from "@/lib/qualification";
import { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const leadId = String(body.leadId || "");
    const offer = String(
      body.offer || "a fast mobile-ready business website with WhatsApp quote capture"
    ).trim();
    const cta = String(
      body.cta || "Would you like me to share the 1-page sample preview I prepared?"
    ).trim();

    let lead: Lead | null = null;
    if (leadId) {
      const oid = toObjectId(leadId);
      if (oid) {
        const db = await getDb();
        lead = await db.collection<Lead>("leads").findOne({ _id: oid as never });
      }
    }

    const businessName = lead?.title || String(body.businessName || "your business");
    const area = lead?.area || String(body.area || "India");
    const weaknesses = lead
      ? detectLeadWeaknesses(lead)
      : (["no_website"] as ReturnType<typeof detectLeadWeaknesses>);
    const gapSummary =
      summarizeWeaknesses(weaknesses) || "an opportunity to strengthen your Google Maps presence";

    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (groqKey) {
      const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
          temperature: 0.5,
          max_tokens: 220,
          messages: [
            {
              role: "system",
              content:
                "Write a concise, natural 2-sentence B2B outreach message referencing the exact Google Business Profile gap. No subject, no signature, no fluff.",
            },
            {
              role: "user",
              content: JSON.stringify({
                business_name: businessName,
                city: area,
                weaknesses: gapSummary,
                offer,
                cta,
              }),
            },
          ],
        }),
        signal: AbortSignal.timeout(12000),
      });

      if (resp.ok) {
        const data = await resp.json();
        const copy = String(data?.choices?.[0]?.message?.content || "").trim();
        if (copy) {
          return NextResponse.json({
            copy,
            weaknesses,
            gapSummary,
            provider: "groq",
          });
        }
      }
    }

    // Deterministic contextual fallback when GROQ_API_KEY is not configured
    const copy = `Hi ${businessName} team — I noticed your Google Maps profile in ${area} (${gapSummary.toLowerCase()}) and put together ${offer} tailored for your customers. ${cta}`;
    return NextResponse.json({
      copy,
      weaknesses,
      gapSummary,
      provider: "nizhal-contextual",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate outreach copy" },
      { status: 500 }
    );
  }
}
