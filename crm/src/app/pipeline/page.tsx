"use client";

import { useEffect, useState } from "react";
import { Briefcase, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LeadDrawer } from "@/components/LeadDrawer";
import { Lead, LeadStage } from "@/lib/types";

const COLUMNS: Array<{ id: LeadStage; title: string; accent: string }> = [
  { id: "qualified", title: "Qualified", accent: "border-cyan-500/40" },
  { id: "outreach_sent", title: "Outreach Sent", accent: "border-blue-500/40" },
  { id: "replied", title: "Replied / Demo", accent: "border-amber-500/40" },
  { id: "proposal_sent", title: "Proposal Sent", accent: "border-violet-500/40" },
  { id: "won", title: "Won", accent: "border-emerald-500/40" },
  { id: "lost", title: "Lost", accent: "border-rose-500/40" },
];

export default function PipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/leads?limit=200&sort=recent");
    if (res.ok) {
      const data = await res.json();
      setLeads(data.items || []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function moveStage(id: string, stage: LeadStage) {
    setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, stage } : l)));
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
  }

  async function convert(lead: Lead) {
    await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: lead._id, packageValue: lead.dealValue || 15000 }),
    });
    void load();
  }

  return (
    <AppShell
      title="Visual Kanban Deal Pipeline"
      subtitle="Drag cards across stages or click a card to log outreach, quotes, and convert to Client"
      actions={
        <button
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDAD5] px-3 py-1.5 text-xs text-[#1F1E1C] hover:bg-[#EFEEEC]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      }
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const items = leads.filter((l) => l.stage === col.id);
          const totalVal = items.reduce((s, l) => s + (l.dealValue || 15000), 0);
          return (
            <div
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId) {
                  void moveStage(draggedId, col.id);
                  setDraggedId(null);
                }
              }}
              className={`flex w-72 shrink-0 flex-col rounded-xl border bg-[#F8F7F5] ${col.accent}`}
            >
              <div className="border-b border-[#E2E0DC] px-4 py-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1A1917]">
                  <span>{col.title}</span>
                  <span className="rounded-full bg-[#E7E5E0] px-2 py-0.5 text-[11px] text-[#3F3D39]">
                    {items.length}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#16A34A]">
                  ₹{totalVal.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="max-h-[70vh] flex-1 space-y-2.5 overflow-y-auto p-3">
                {items.length === 0 && (
                  <div className="rounded-lg border border-dashed border-[#DCDAD5] p-4 text-center text-[11px] text-[#7A7670]">
                    Drop leads here
                  </div>
                )}
                {items.map((l) => (
                  <div
                    key={l._id}
                    draggable
                    onDragStart={() => setDraggedId(l._id || null)}
                    className="cursor-grab rounded-lg border border-[#DCDAD5] bg-white p-3 text-xs hover:border-emerald-500/40"
                  >
                    <button
                      onClick={() => setActiveLeadId(l._id || null)}
                      className="text-left font-semibold text-[#1A1917] hover:text-[#166534]"
                    >
                      {l.title}
                    </button>
                    <div className="mt-0.5 text-[11px] text-[#6E6B66]">
                      {l.category} • {l.area}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-[#166534]">
                        ₹{(l.dealValue || 15000).toLocaleString("en-IN")}
                      </span>
                      <span className="text-[#6E6B66]">{l.normalizedPhone || "No phone"}</span>
                    </div>
                    {col.id !== "won" && !l.clientId && (
                      <button
                        onClick={() => convert(l)}
                        className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded border border-[#BBF7D0] bg-[#DCFCE7] py-1 text-[11px] text-[#166534] hover:bg-[#DCFCE7]"
                      >
                        <Briefcase className="h-3 w-3" /> Mark Won & Onboard
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <LeadDrawer
        leadId={activeLeadId}
        onClose={() => setActiveLeadId(null)}
        onUpdated={load}
      />
    </AppShell>
  );
}
