"use client";

import React, { useEffect, useState } from "react";
import { Mail, Plus, Send, X } from "lucide-react";
import { OutreachLog, PitchTemplate } from "@/lib/types";

export default function AdminEmailsPage() {
  const [logs, setLogs] = useState<OutreachLog[]>([]);
  const [templates, setTemplates] = useState<PitchTemplate[]>([]);
  const [tab, setTab] = useState<"sent" | "templates">("templates");
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<"whatsapp" | "email" | "call">("email");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const load = () => {
    fetch("/api/outreach")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setLogs(d.items))
      .catch(() => {});
    fetch("/api/templates")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setTemplates(d.items))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const createTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !body.trim()) return;
    await fetch("/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, channel, subject, body }),
    });
    setModalOpen(false);
    setName("");
    setSubject("");
    setBody("");
    load();
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Emails &amp; Templates</h1>
          <p className="text-[12px] text-[#787873]">
            Outreach history and reusable WhatsApp / Email pitch templates stored in MongoDB
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-md bg-white p-1 border border-[#E6E6E3] text-xs">
            <button
              type="button"
              onClick={() => setTab("templates")}
              className={`rounded px-3 py-1 font-medium ${
                tab === "templates" ? "bg-[#EBF212]" : "text-[#52524E]"
              }`}
            >
              Templates ({templates.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("sent")}
              className={`rounded px-3 py-1 font-medium ${
                tab === "sent" ? "bg-[#EBF212]" : "text-[#52524E]"
              }`}
            >
              Sent Logs ({logs.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="apollo-btn-lime inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> New Template
          </button>
        </div>
      </div>

      {tab === "templates" ? (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {templates.map((t) => (
            <div key={t._id} className="apollo-card p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <Mail className="h-3.5 w-3.5 text-[#52524E]" />
                  {t.name}
                </span>
                <span className="rounded-full bg-[#EFEFEC] px-2 py-0.5 text-[10.5px] uppercase font-medium">
                  {t.channel}
                </span>
              </div>
              {t.subject && (
                <div className="mt-2 text-[11.5px] font-medium text-[#52524E]">
                  Subject: {t.subject}
                </div>
              )}
              <pre className="mt-2 whitespace-pre-wrap rounded-md bg-[#F7F7F6] p-3 font-sans text-[11.5px] leading-relaxed text-[#52524E]">
                {t.body}
              </pre>
            </div>
          ))}
        </div>
      ) : (
        <div className="apollo-card mt-4 divide-y divide-[#EFEFED]">
          {logs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#787873]">
              <Send className="mx-auto h-5 w-5 text-[#787873]" />
              <div className="mt-2">No outreach logs sent yet.</div>
            </div>
          ) : (
            logs.map((l) => (
              <div key={l._id} className="flex items-center justify-between px-4 py-3 text-xs">
                <div>
                  <div className="font-semibold">{l.leadTitle}</div>
                  <div className="text-[11px] text-[#787873]">{l.message.slice(0, 140)}</div>
                </div>
                <span className="rounded bg-[#EFEFEC] px-2 py-0.5 text-[10.5px] uppercase">
                  {l.channel} · {l.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={createTemplate}
            className="w-full max-w-[440px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl text-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">New Outreach Template</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#787873]" />
              </button>
            </div>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Template name"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
            />
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as typeof channel)}
              className="w-full rounded border border-[#D4D4CF] bg-white px-3 py-1.5"
            >
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
              <option value="call">Call Script</option>
            </select>
            {channel === "email" && (
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject line"
                className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
              />
            )}
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Use {{business_name}}, {{area}}, {{demo_url}}..."
              className="w-full rounded border border-[#D4D4CF] p-2.5"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="apollo-btn-outline rounded px-3 py-1.5"
              >
                Cancel
              </button>
              <button type="submit" className="apollo-btn-lime rounded px-3.5 py-1.5">
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
