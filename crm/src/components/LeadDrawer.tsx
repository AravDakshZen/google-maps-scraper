"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Globe,
  MessageSquare,
  Phone,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { buildWhatsAppLink } from "@/lib/phone";
import { Activity, Lead, LeadStage, OutreachLog, PitchTemplate } from "@/lib/types";

const STAGES: Array<{ id: LeadStage; label: string }> = [
  { id: "scraped", label: "Scraped" },
  { id: "qualified", label: "Qualified" },
  { id: "outreach_sent", label: "Outreach Sent" },
  { id: "replied", label: "Replied / Demo" },
  { id: "proposal_sent", label: "Proposal Sent" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
];

export function renderTemplateText(tpl: string, lead: Lead): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const demoUrl = `${origin}/demo/${lead._id}`;
  return tpl
    .replace(/\{\{business_name\}\}/g, lead.title || "there")
    .replace(/\{\{category\}\}/g, lead.category || "business")
    .replace(/\{\{area\}\}/g, lead.area || "Ambattur")
    .replace(/\{\{rating\}\}/g, String(lead.reviewRating || "4.5"))
    .replace(/\{\{review_count\}\}/g, String(lead.reviewCount || "several"))
    .replace(/\{\{demo_url\}\}/g, demoUrl);
}

export function LeadDrawer({
  leadId,
  onClose,
  onUpdated,
}: {
  leadId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
}) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [logs, setLogs] = useState<OutreachLog[]>([]);
  const [templates, setTemplates] = useState<PitchTemplate[]>([]);
  const [notes, setNotes] = useState("");
  const [dealValue, setDealValue] = useState(15000);
  const [assignedTo, setAssignedTo] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState("");

  async function load() {
    if (!leadId) return;
    const [dRes, tRes] = await Promise.all([
      fetch(`/api/leads/${leadId}`),
      fetch(`/api/templates`),
    ]);
    if (dRes.ok) {
      const data = await dRes.json();
      setLead(data.lead);
      setActivities(data.activities || []);
      setLogs(data.outreachLogs || []);
      setNotes(data.lead?.notes || "");
      setDealValue(data.lead?.dealValue || 15000);
      setAssignedTo(data.lead?.assignedTo || "");
      if (tRes.ok) {
        const td = await tRes.json();
        setTemplates(td.items || []);
        const waTpl = (td.items || []).find((t: PitchTemplate) => t.channel === "whatsapp");
        if (waTpl && data.lead) {
          setMessage(renderTemplateText(waTpl.body, data.lead));
        }
      }
    }
  }

  useEffect(() => {
    setBanner("");
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId]);

  if (!leadId) return null;

  async function savePatch(patch: Record<string, unknown>) {
    if (!leadId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        await load();
        onUpdated?.();
        setBanner("Saved to MongoDB.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function logOutreach(channel: "whatsapp" | "call" | "email", status: string) {
    if (!lead) return;
    setBusy(true);
    try {
      const res = await fetch("/api/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead._id,
          channel,
          status,
          message: message || `${channel} outreach`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner(data.error || "Outreach blocked");
      } else {
        setBanner(`Logged ${channel} (${status})`);
        await load();
        onUpdated?.();
      }
    } finally {
      setBusy(false);
    }
  }

  async function auditNow() {
    if (!lead) return;
    setBusy(true);
    try {
      await fetch("/api/leads/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [lead._id] }),
      });
      await load();
      onUpdated?.();
      setBanner("Website audit completed.");
    } finally {
      setBusy(false);
    }
  }

  async function convertToClient() {
    if (!lead) return;
    setBusy(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead._id,
          packageValue: dealValue,
          accountManager: assignedTo || "Aravind (Admin)",
        }),
      });
      if (res.ok) {
        setBanner("Converted lead to Client in MongoDB!");
        await load();
        onUpdated?.();
      }
    } finally {
      setBusy(false);
    }
  }

  const waUrl = lead ? buildWhatsAppLink(lead.normalizedPhone || lead.phone, message) : "";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[#E2E0DC] bg-[#F8F7F5] text-[#1F1E1C] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E2E0DC] bg-white px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-[#1A1917]">{lead?.title || "Loading..."}</h2>
              {lead && (
                <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-xs font-semibold text-[#5B5CE6]">
                  Score {lead.score}/100
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#6E6B66]">
              {lead?.category} • {lead?.area}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6E6B66] hover:bg-[#EFEEEC] hover:text-[#1A1917]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {banner && (
          <div className="border-b border-[#BBF7D0] bg-[#DCFCE7] px-6 py-2 text-xs font-medium text-[#166534]">
            {banner}
          </div>
        )}

        {lead && (
          <div className="flex-1 space-y-4 overflow-y-auto p-6 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E0DC] bg-white p-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#7A7670]">
                  Phone / WhatsApp
                </div>
                <div className="mt-0.5 font-medium text-[#1A1917]">
                  {lead.normalizedPhone || lead.phone || "No phone"}
                  {lead.whatsappReady && (
                    <span className="ml-2 rounded bg-[#DCFCE7] px-1.5 py-0.5 text-[10px] font-semibold text-[#166534]">
                      WA READY
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#7A7670]">
                  Website Status
                </div>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="font-medium capitalize text-[#5B5CE6]">
                    {lead.websiteStatus.replace("_", " ")}
                  </span>
                  {lead.website && (
                    <button
                      onClick={auditNow}
                      disabled={busy}
                      className="rounded border border-[#DCDAD5] px-2 py-0.5 text-[11px] font-medium text-[#363330] hover:bg-[#F2F1EE]"
                    >
                      AUDIT URL
                    </button>
                  )}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#7A7670]">
                  Address
                </div>
                <div className="mt-0.5 text-xs text-[#3F3D39]">{lead.address}</div>
              </div>
              {lead.emails?.length > 0 && (
                <div className="col-span-2">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#7A7670]">
                    Emails
                  </div>
                  <div className="mt-0.5 text-xs text-[#5B5CE6]">{lead.emails.join(", ")}</div>
                </div>
              )}
              <div className="col-span-2 flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/demo/${lead._id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B5CE6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#4B4CD6]"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Open Live Demo Website
                </Link>
                {lead.link && (
                  <a
                    href={lead.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-xs text-[#363330] hover:bg-[#F2F1EE]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Google Maps
                  </a>
                )}
                {lead.website && (
                  <a
                    href={lead.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-xs text-[#363330] hover:bg-[#F2F1EE]"
                  >
                    <Globe className="h-3.5 w-3.5" /> Visit Website
                  </a>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#E2E0DC] bg-white p-4">
              <div>
                <label className="text-[11px] font-medium text-[#6E6B66]">Pipeline Stage</label>
                <select
                  value={lead.stage}
                  onChange={(e) => savePatch({ stage: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-2.5 py-1.5 text-xs text-[#1A1917]"
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#6E6B66]">Deal Value (₹)</label>
                <input
                  type="number"
                  value={dealValue}
                  onChange={(e) => setDealValue(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-2.5 py-1.5 text-xs text-[#1A1917]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#6E6B66]">Assigned Rep</label>
                <input
                  type="text"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  placeholder="Rep name"
                  className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-2.5 py-1.5 text-xs text-[#1A1917]"
                />
              </div>
              <div className="col-span-3">
                <label className="text-[11px] font-medium text-[#6E6B66]">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Owner name, requirements, objections..."
                  className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-3 py-2 text-xs text-[#1A1917]"
                />
              </div>
              <div className="col-span-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => savePatch({ notes, dealValue, assignedTo })}
                    disabled={busy}
                    className="rounded-lg bg-[#363330] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#242220]"
                  >
                    Save CRM Details
                  </button>
                  <button
                    onClick={() => savePatch({ dnd: !lead.dnd })}
                    disabled={busy}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${
                      lead.dnd
                        ? "bg-rose-100 text-rose-700 ring-1 ring-rose-300"
                        : "border border-[#DCDAD5] text-[#5C5954] hover:bg-[#F2F1EE]"
                    }`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {lead.dnd ? "On DND (Unblock)" : "Mark DND"}
                  </button>
                </div>
                {!lead.clientId ? (
                  <button
                    onClick={convertToClient}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15803D]"
                  >
                    <Briefcase className="h-3.5 w-3.5" /> Convert to Client
                  </button>
                ) : (
                  <Link
                    href="/clients"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Active Client
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#E2E0DC] bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6B66]">
                  Quick Outreach + Demo Pitch
                </h3>
                <select
                  onChange={(e) => {
                    const tpl = templates.find((t) => t._id === e.target.value);
                    if (tpl && lead) setMessage(renderTemplateText(tpl.body, lead));
                  }}
                  className="rounded border border-[#DCDAD5] bg-[#F8F7F5] px-2 py-1 text-xs text-[#1A1917]"
                >
                  <option value="">Switch template...</option>
                  {templates.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.channel})
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] p-3 text-xs text-[#1A1917]"
              />
              <div className="flex flex-wrap gap-2">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => void logOutreach("whatsapp", "sent")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15803D]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Open WhatsApp & Log
                  </a>
                )}
                {lead.normalizedPhone && (
                  <a
                    href={`tel:${lead.normalizedPhone}`}
                    onClick={() => void logOutreach("call", "completed")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#242220]"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call & Log
                  </a>
                )}
                <button
                  onClick={() => logOutreach("whatsapp", "replied")}
                  disabled={busy}
                  className="rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-3 py-1.5 text-xs font-medium text-[#5B5CE6] hover:bg-[#EEF0FF]"
                >
                  Mark Replied / Interested
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E0DC] bg-white p-4">
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6E6B66]">
                Activity & Outreach Timeline ({activities.length + logs.length})
              </h3>
              <div className="space-y-2 text-xs">
                {activities.length === 0 && logs.length === 0 && (
                  <p className="text-[#7A7670]">No activity logged yet.</p>
                )}
                {activities.map((a) => (
                  <div
                    key={a._id}
                    className="flex items-start justify-between border-b border-[#EFEEEC] pb-2"
                  >
                    <div>
                      <span className="font-medium text-[#1A1917]">{a.summary}</span>
                      <div className="text-[11px] text-[#7A7670]">by {a.actor}</div>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#7A7670]">
                      {new Date(a.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
