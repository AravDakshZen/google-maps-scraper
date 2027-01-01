"use client";

import { useEffect, useState } from "react";
import { Search, ShieldBan, Unlock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Lead } from "@/lib/types";

export default function SuppressionsPage() {
  const [dndLeads, setDndLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/leads?limit=200");
    if (res.ok) {
      const d = await res.json();
      setDndLeads((d.items || []).filter((l: Lead) => l.dnd));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function unblock(id: string) {
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dnd: false }),
    });
    setMsg("Removed from DND suppression list.");
    void load();
  }

  const filtered = dndLeads.filter(
    (l) =>
      !search ||
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      (l.normalizedPhone || l.phone).includes(search)
  );

  return (
    <AppShell
      title="DND & Suppressions"
      subtitle="Opted-out, wrong-number, and blocked businesses automatically skipped by Power Dialer and Sequences"
    >
      {msg && (
        <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-2 text-xs font-medium text-[#166534]">
          {msg}
        </div>
      )}

      <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1917]">
            <ShieldBan className="h-4 w-4 text-rose-600" /> Suppressed Contacts ({filtered.length})
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#7A7670]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter DND list..."
              className="w-full rounded-lg border border-[#DCDAD5] bg-white py-1.5 pl-8 pr-3 text-xs text-[#1A1917]"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-[#E2E0DC] bg-white p-6 text-center text-xs text-[#6E6B66]">
            No leads on the DND suppression list yet. Mark any lead as DND from Leads Vault or Power Dialer.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E0DC] overflow-hidden rounded-lg border border-[#E2E0DC] bg-white">
            {filtered.map((l) => (
              <div
                key={l._id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-[#1A1917]">{l.title}</div>
                  <div className="text-[11px] text-[#6E6B66]">
                    {l.normalizedPhone || l.phone || "No phone"} • {l.area}
                  </div>
                </div>
                <button
                  onClick={() => l._id && unblock(l._id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DCDAD5] px-2.5 py-1 text-[11px] font-medium text-[#363330] hover:bg-[#F2F1EE]"
                >
                  <Unlock className="h-3 w-3" /> Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
