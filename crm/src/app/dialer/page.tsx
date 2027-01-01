"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Phone, SkipForward, Sparkles, Timer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { renderTemplateText } from "@/components/LeadDrawer";
import { buildWhatsAppLink } from "@/lib/phone";
import { Lead, PitchTemplate } from "@/lib/types";

export default function DialerPage() {
  const [queue, setQueue] = useState<Lead[]>([]);
  const [idx, setIdx] = useState(0);
  const [callScript, setCallScript] = useState("");
  const [waScript, setWaScript] = useState("");
  const [notes, setNotes] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [timerOn, setTimerOn] = useState(false);
  const [followUpDays, setFollowUpDays] = useState(2);
  const [msg, setMsg] = useState("");

  async function loadQueue() {
    const [lRes, tRes] = await Promise.all([
      fetch("/api/leads?opportunityOnly=true&whatsappReady=true&excludeDnd=true&limit=60"),
      fetch("/api/templates"),
    ]);
    if (lRes.ok) {
      const ld = await lRes.json();
      const filtered = (ld.items || []).filter(
        (l: Lead) => l.stage === "scraped" || l.stage === "qualified"
      );
      const list = filtered.length > 0 ? filtered : ld.items || [];
      setQueue(list);
      setIdx(0);
      if (tRes.ok && list[0]) {
        const td = await tRes.json();
        const tpls: PitchTemplate[] = td.items || [];
        const callT = tpls.find((t) => t.channel === "call");
        const waT = tpls.find((t) => t.channel === "whatsapp");
        if (callT) setCallScript(renderTemplateText(callT.body, list[0]));
        if (waT) setWaScript(renderTemplateText(waT.body, list[0]));
      }
    }
  }

  useEffect(() => {
    void loadQueue();
  }, []);

  useEffect(() => {
    if (!timerOn) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [timerOn]);

  const current = queue[idx];

  async function logDisposition(
    status: "interested" | "callback" | "no_answer" | "gatekeeper" | "not_interested" | "wrong_number"
  ) {
    if (!current?._id) return;
    setTimerOn(false);
    const followUpAt =
      status === "callback" || status === "interested" || status === "no_answer"
        ? new Date(Date.now() + followUpDays * 86400 * 1000).toISOString()
        : undefined;

    await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: current._id,
        channel: "call",
        status,
        durationSeconds: seconds,
        message: notes || `Call outcome: ${status}`,
        followUpAt,
        markDnd: status === "not_interested" || status === "wrong_number",
      }),
    });

    setMsg(`Logged "${status}" for ${current.title}. Advancing to next lead.`);
    setSeconds(0);
    setNotes("");
    if (idx + 1 < queue.length) {
      setIdx(idx + 1);
    } else {
      void loadQueue();
    }
  }

  return (
    <AppShell
      title="Power Dialer & Call Queue"
      subtitle={`${queue.length} high-intent mobile leads without websites queued`}
      actions={
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-3 py-1.5 font-mono text-[#5B5CE6]">
            <Timer className="h-3.5 w-3.5" /> {Math.floor(seconds / 60)}:
            {String(seconds % 60).padStart(2, "0")}
          </span>
          <button
            onClick={() => setTimerOn((v) => !v)}
            className="rounded-lg border border-[#DCDAD5] px-3 py-1.5 text-[#1F1E1C] hover:bg-[#EFEEEC]"
          >
            {timerOn ? "Pause Timer" : "Start Timer"}
          </button>
        </div>
      }
    >
      {msg && (
        <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-2 text-xs text-[#166534]">
          {msg}
        </div>
      )}

      {!current ? (
        <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-8 text-center text-sm text-[#6E6B66]">
          Queue empty! Run a scrape or clear filters in Leads Vault.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Active Lead Card */}
          <div className="space-y-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-6 lg:col-span-7">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-[#16A34A]">
                  Lead {idx + 1} of {queue.length} • Score {current.score}/100
                </div>
                <h2 className="mt-1 text-xl font-bold text-[#1A1917]">{current.title}</h2>
                <p className="text-xs text-[#6E6B66]">
                  {current.category} • {current.area} • ★ {current.reviewRating} ({current.reviewCount}{" "}
                  reviews)
                </p>
              </div>
              <button
                onClick={() => setIdx((i) => (i + 1 < queue.length ? i + 1 : 0))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCDAD5] px-3 py-1.5 text-xs text-[#3F3D39] hover:bg-[#EFEEEC]"
              >
                <SkipForward className="h-3.5 w-3.5" /> Skip
              </button>
            </div>

            <div className="rounded-lg border border-[#DCDAD5] bg-white p-4 text-xs">
              <div className="text-[#6E6B66]">Address</div>
              <div className="mt-0.5 text-[#1F1E1C]">{current.address}</div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${current.normalizedPhone}`}
                  onClick={() => setTimerOn(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Phone className="h-4 w-4" /> Dial {current.normalizedPhone}
                </a>
                <a
                  href={buildWhatsAppLink(current.normalizedPhone || current.phone, waScript)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F1E1C]"
                >
                  <MessageSquare className="h-4 w-4" /> Send WhatsApp Demo Pitch
                </a>
                <Link
                  href={`/demo/${current._id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF0FF] px-3 py-2 text-xs font-medium text-[#5B5CE6] ring-1 ring-violet-500/40"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Preview Demo Site
                </Link>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#3F3D39]">Call Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Spoke with owner Ramesh, asked for quote around ₹12k..."
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white p-3 text-xs text-[#1A1917]"
              />
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="text-[#6E6B66]">Auto follow-up in</span>
              <input
                type="number"
                min={1}
                max={30}
                value={followUpDays}
                onChange={(e) => setFollowUpDays(Number(e.target.value))}
                className="w-16 rounded border border-[#DCDAD5] bg-white px-2 py-1 text-[#1A1917]"
              />
              <span className="text-[#6E6B66]">days</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <button
                onClick={() => logDisposition("interested")}
                className="rounded-lg bg-[#363330] py-2 text-xs font-semibold text-white hover:bg-[#1F1E1C]"
              >
                Interested / Demo
              </button>
              <button
                onClick={() => logDisposition("callback")}
                className="rounded-lg bg-amber-600 py-2 text-xs font-semibold text-white hover:bg-amber-500"
              >
                Callback Requested
              </button>
              <button
                onClick={() => logDisposition("no_answer")}
                className="rounded-lg border border-[#DCDAD5] bg-[#F2F1EE] py-2 text-xs text-[#1F1E1C] hover:bg-[#E7E5E0]"
              >
                No Answer
              </button>
              <button
                onClick={() => logDisposition("gatekeeper")}
                className="rounded-lg border border-[#DCDAD5] bg-[#F2F1EE] py-2 text-xs text-[#1F1E1C] hover:bg-[#E7E5E0]"
              >
                Gatekeeper
              </button>
              <button
                onClick={() => logDisposition("not_interested")}
                className="rounded-lg border border-rose-500/30 bg-rose-50 py-2 text-xs text-rose-700 hover:bg-rose-100"
              >
                Not Interested (DND)
              </button>
              <button
                onClick={() => logDisposition("wrong_number")}
                className="rounded-lg border border-rose-500/30 bg-rose-50 py-2 text-xs text-rose-700 hover:bg-rose-100"
              >
                Wrong Number
              </button>
            </div>
          </div>

          {/* Script Panel */}
          <div className="space-y-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 lg:col-span-5">
            <h3 className="text-sm font-semibold text-[#1A1917]">Live Call Script</h3>
            <pre className="whitespace-pre-wrap rounded-lg border border-[#DCDAD5] bg-white p-4 font-sans text-xs leading-relaxed text-[#1F1E1C]">
              {callScript}
            </pre>
            <h3 className="text-sm font-semibold text-[#1A1917]">WhatsApp Follow-up Message</h3>
            <textarea
              rows={5}
              value={waScript}
              onChange={(e) => setWaScript(e.target.value)}
              className="w-full rounded-lg border border-[#DCDAD5] bg-white p-3 text-xs text-[#1F1E1C]"
            />
          </div>
        </div>
      )}
    </AppShell>
  );
}
