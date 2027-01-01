"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Pause, Play, Plus, Send, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { buildWhatsAppLink } from "@/lib/phone";
import { OutreachLog, PitchTemplate, Sequence, SequenceEnrollment } from "@/lib/types";

export default function OutreachPage() {
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [enrollments, setEnrollments] = useState<SequenceEnrollment[]>([]);
  const [templates, setTemplates] = useState<PitchTemplate[]>([]);
  const [logs, setLogs] = useState<OutreachLog[]>([]);
  const [todayStats, setTodayStats] = useState({
    whatsappToday: 0,
    emailToday: 0,
    callsToday: 0,
    dailyWhatsappLimit: 60,
    dailyEmailLimit: 100,
    dailyCallTarget: 40,
  });

  // New template state
  const [tplName, setTplName] = useState("");
  const [tplChannel, setTplChannel] = useState<"whatsapp" | "email" | "call">("whatsapp");
  const [tplBody, setTplBody] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const [sRes, tRes, oRes] = await Promise.all([
      fetch("/api/sequences"),
      fetch("/api/templates"),
      fetch("/api/outreach?limit=50"),
    ]);
    if (sRes.ok) {
      const sd = await sRes.json();
      setSequences(sd.sequences || []);
      setEnrollments(sd.enrollments || []);
    }
    if (tRes.ok) {
      const td = await tRes.json();
      setTemplates(td.items || []);
    }
    if (oRes.ok) {
      const od = await oRes.json();
      setLogs(od.logs || []);
      if (od.todayStats) setTodayStats(od.todayStats);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createTemplate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: tplName, channel: tplChannel, body: tplBody }),
    });
    if (res.ok) {
      setTplName("");
      setTplBody("");
      setMsg("Saved pitch template to MongoDB.");
      void load();
    }
  }

  async function deleteTemplate(id: string) {
    await fetch(`/api/templates?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    void load();
  }

  async function toggleEnrollment(enr: SequenceEnrollment) {
    await fetch("/api/sequences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "set_enrollment_status",
        enrollmentId: enr._id,
        status: enr.status === "active" ? "paused" : "active",
      }),
    });
    void load();
  }

  async function executeStep(enr: SequenceEnrollment) {
    const seq = sequences.find((s) => s._id === enr.sequenceId);
    const step = seq?.steps[(enr.currentStep || 1) - 1];
    const channel = step?.channel || "whatsapp";
    const res = await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: enr.leadId,
        enrollmentId: enr._id,
        sequenceId: enr.sequenceId,
        channel,
        status: "sent",
        message: step ? `Sequence Step ${step.stepNumber}: ${step.title}` : "Sequence step executed",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not log step");
    } else {
      setMsg(`Executed Step ${enr.currentStep} for ${enr.leadTitle}`);
      void load();
    }
  }

  return (
    <AppShell
      title="Outreach, Sequences & Pitch Templates"
      subtitle="Multi-channel follow-up cadences, daily throttle safety limits, and reusable pitch templates"
    >
      {msg && (
        <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-2 text-xs text-[#166534]">
          {msg}
        </div>
      )}

      {/* Daily Throttle Meters */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-4 text-xs">
          <div className="flex justify-between text-[#6E6B66]">
            <span>WhatsApp Throttle Today</span>
            <span className="text-[#166534]">
              {todayStats.whatsappToday} / {todayStats.dailyWhatsappLimit}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E7E5E0]">
            <div
              className="h-full bg-emerald-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((todayStats.whatsappToday / Math.max(1, todayStats.dailyWhatsappLimit)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-4 text-xs">
          <div className="flex justify-between text-[#6E6B66]">
            <span>Calls Logged Today</span>
            <span className="text-[#5B5CE6]">
              {todayStats.callsToday} / {todayStats.dailyCallTarget}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E7E5E0]">
            <div
              className="h-full bg-cyan-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((todayStats.callsToday / Math.max(1, todayStats.dailyCallTarget)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-4 text-xs">
          <div className="flex justify-between text-[#6E6B66]">
            <span>Emails Logged Today</span>
            <span className="text-[#5B5CE6]">
              {todayStats.emailToday} / {todayStats.dailyEmailLimit}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E7E5E0]">
            <div
              className="h-full bg-violet-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((todayStats.emailToday / Math.max(1, todayStats.dailyEmailLimit)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Active Sequences & Enrollments */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-3 text-sm font-semibold text-[#1A1917]">Outreach Sequences</h2>
            <div className="space-y-3">
              {sequences.map((s) => (
                <div
                  key={s._id}
                  className="rounded-lg border border-[#DCDAD5] bg-white p-3 text-xs"
                >
                  <div className="font-semibold text-[#166534]">{s.name}</div>
                  <p className="mt-0.5 text-[#6E6B66]">{s.description}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {s.steps.map((st) => (
                      <span
                        key={st.stepNumber}
                        className="rounded border border-[#DCDAD5] bg-white px-2 py-1 text-[11px] text-[#1F1E1C]"
                      >
                        Day {st.dayOffset}: {st.channel.toUpperCase()} — {st.title}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-3 text-sm font-semibold text-[#1A1917]">
              Enrolled Leads Queue ({enrollments.length})
            </h2>
            {enrollments.length === 0 ? (
              <p className="text-xs text-[#7A7670]">
                Select leads in the Leads Vault and click &ldquo;Enroll in Sequence&rdquo; to queue them here.
              </p>
            ) : (
              <div className="space-y-2">
                {enrollments.map((enr) => {
                  const wa = buildWhatsAppLink(
                    enr.leadPhone,
                    `Hi ${enr.leadTitle}, following up regarding a website for your business!`
                  );
                  return (
                    <div
                      key={enr._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#1A1917]">{enr.leadTitle}</div>
                        <div className="text-[11px] text-[#6E6B66]">
                          {enr.sequenceName} • Step {enr.currentStep} • {enr.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {wa && enr.status === "active" && (
                          <a
                            href={wa}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => void executeStep(enr)}
                            className="inline-flex items-center gap-1 rounded bg-[#363330] px-2.5 py-1 text-[11px] font-medium text-white"
                          >
                            <MessageSquare className="h-3 w-3" /> Send Step
                          </a>
                        )}
                        {enr.status === "active" && (
                          <button
                            onClick={() => executeStep(enr)}
                            className="inline-flex items-center gap-1 rounded border border-cyan-500/40 px-2 py-1 text-[11px] text-[#5B5CE6]"
                          >
                            <Send className="h-3 w-3" /> Mark Sent
                          </button>
                        )}
                        <button
                          onClick={() => toggleEnrollment(enr)}
                          className="rounded border border-[#DCDAD5] p-1 text-[#3F3D39]"
                        >
                          {enr.status === "active" ? (
                            <Pause className="h-3.5 w-3.5" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Templates & Activity */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={createTemplate}
            className="space-y-3 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 text-xs"
          >
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1A1917]">
              <Plus className="h-4 w-4 text-[#16A34A]" /> Pitch Templates
            </h2>
            <p className="text-[11px] text-[#6E6B66]">
              Variables: <code>{"{{business_name}}"}</code>, <code>{"{{category}}"}</code>,{" "}
              <code>{"{{area}}"}</code>, <code>{"{{rating}}"}</code>,{" "}
              <code>{"{{review_count}}"}</code>, <code>{"{{demo_url}}"}</code>
            </p>
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Template name"
                className="col-span-2 rounded border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-[#1A1917]"
              />
              <select
                value={tplChannel}
                onChange={(e) => setTplChannel(e.target.value as "whatsapp" | "email" | "call")}
                className="rounded border border-[#DCDAD5] bg-white px-2 py-1.5 text-[#1A1917]"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="call">Call Script</option>
                <option value="email">Email</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              placeholder="Write pitch message..."
              className="w-full rounded border border-[#DCDAD5] bg-white p-2.5 text-[#1A1917]"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#363330] px-3 py-1.5 font-semibold text-white hover:bg-[#1F1E1C]"
            >
              Save Template
            </button>

            <div className="space-y-2 border-t border-[#E2E0DC] pt-3">
              {templates.map((t) => (
                <div
                  key={t._id}
                  className="flex items-start justify-between rounded border border-[#DCDAD5] bg-white p-2.5"
                >
                  <div>
                    <div className="font-semibold text-[#1F1E1C]">
                      {t.name}{" "}
                      <span className="ml-1 rounded bg-[#E7E5E0] px-1.5 py-0.5 text-[10px] uppercase text-[#5B5CE6]">
                        {t.channel}
                      </span>
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11px] text-[#6E6B66]">{t.body}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => t._id && deleteTemplate(t._id)}
                    className="p-1 text-[#7A7670] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </form>

          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-3 text-sm font-semibold text-[#1A1917]">Recent Outreach Logs</h2>
            <div className="max-h-72 space-y-2 overflow-y-auto text-xs">
              {logs.length === 0 && (
                <p className="text-[#7A7670]">No outreach logged yet.</p>
              )}
              {logs.map((l) => (
                <div
                  key={l._id}
                  className="flex items-start justify-between border-b border-[#1a2133] pb-2"
                >
                  <div>
                    <div className="font-medium text-[#1A1917]">{l.leadTitle}</div>
                    <div className="text-[11px] text-[#6E6B66]">
                      {l.channel.toUpperCase()} • {l.status} • {l.message.slice(0, 70)}
                    </div>
                  </div>
                  <span className="text-[10px] text-[#7A7670]">
                    {new Date(l.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
