"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Download,
  ExternalLink,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LeadDrawer } from "@/components/LeadDrawer";
import { buildWhatsAppLink } from "@/lib/phone";
import { Lead, Sequence, TeamMember } from "@/lib/types";

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<Array<{ name: string; count: number }>>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);

  // Filters
  const [q, setQ] = useState("");
  const [noWebsiteOnly, setNoWebsiteOnly] = useState(true);
  const [opportunityOnly, setOpportunityOnly] = useState(false);
  const [whatsappReady, setWhatsappReady] = useState(false);
  const [area, setArea] = useState("all");
  const [category, setCategory] = useState("all");
  const [stage, setStage] = useState("all");
  const [minScore, setMinScore] = useState(0);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCategory, setNewCategory] = useState("Manufacturer");
  const [newAddress, setNewAddress] = useState("Ambattur Industrial Estate, Chennai");
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);

  function buildQueryParams(forCsv = false) {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (noWebsiteOnly) sp.set("noWebsiteOnly", "true");
    if (opportunityOnly) sp.set("opportunityOnly", "true");
    if (whatsappReady) sp.set("whatsappReady", "true");
    if (area !== "all") sp.set("area", area);
    if (category !== "all") sp.set("category", category);
    if (stage !== "all") sp.set("stage", stage);
    if (minScore > 0) sp.set("minScore", String(minScore));
    if (forCsv) {
      sp.set("format", "csv");
    } else {
      sp.set("page", String(page));
      sp.set("limit", "40");
    }
    return sp.toString();
  }

  async function load() {
    const res = await fetch(`/api/leads?${buildQueryParams()}`);
    if (res.ok) {
      const data = await res.json();
      setLeads(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setCategories(data.categories || []);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, noWebsiteOnly, opportunityOnly, whatsappReady, area, category, stage, minScore]);

  useEffect(() => {
    void (async () => {
      const [sRes, tRes] = await Promise.all([fetch("/api/sequences"), fetch("/api/team")]);
      if (sRes.ok) {
        const sd = await sRes.json();
        setSequences(sd.sequences || []);
      }
      if (tRes.ok) {
        const td = await tRes.json();
        setTeam(td.items || []);
      }
    })();
  }, []);

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    if (selectedIds.length === leads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(leads.map((l) => l._id!).filter(Boolean));
    }
  }

  async function runAuditBatch() {
    setBusy(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/leads/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedIds.length > 0 ? { ids: selectedIds } : { limit: 15 }),
      });
      const data = await res.json();
      setStatusMsg(`Audited ${data.auditedCount} website(s) & recalculated lead scores.`);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function bulkUpdate(patch: Record<string, unknown>) {
    if (selectedIds.length === 0) return;
    await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, ...patch }),
    });
    setStatusMsg(`Updated ${selectedIds.length} leads.`);
    setSelectedIds([]);
    await load();
  }

  async function enrollSelected(sequenceId: string) {
    if (!sequenceId || selectedIds.length === 0) return;
    const res = await fetch("/api/sequences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "enroll", sequenceId, leadIds: selectedIds }),
    });
    const data = await res.json();
    setStatusMsg(`Enrolled ${data.enrolled} leads into outreach sequence.`);
    setSelectedIds([]);
  }

  async function addManualLead(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        phone: newPhone,
        category: newCategory,
        address: newAddress,
      }),
    });
    if (res.ok) {
      setShowAdd(false);
      setNewTitle("");
      setNewPhone("");
      setStatusMsg("Added lead to MongoDB.");
      await load();
    }
  }

  return (
    <AppShell
      title="MongoDB Master Leads Vault"
      subtitle={`${total.toLocaleString()} matching leads`}
      actions={
        <div className="flex flex-wrap gap-2">
          <button
            onClick={runAuditBatch}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-500/25"
          >
            <Zap className="h-3.5 w-3.5" />
            {selectedIds.length > 0 ? `Audit Selected (${selectedIds.length})` : "Audit Next 15 Websites"}
          </button>
          <a
            href={`/api/leads?${buildQueryParams(true)}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-3 py-1.5 text-xs text-[#1F1E1C] hover:bg-[#EFEEEC]"
          >
            <Download className="h-3.5 w-3.5" /> Export Filtered CSV
          </a>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F1E1C]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Lead
          </button>
        </div>
      }
    >
      {statusMsg && (
        <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-2.5 text-xs text-[#166534]">
          {statusMsg}
        </div>
      )}

      {/* Filter Bar */}
      <div className="mb-4 space-y-3 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#7A7670]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setPage(1);
                  void load();
                }
              }}
              placeholder="Search name, phone, address, category..."
              className="w-full rounded-lg border border-[#DCDAD5] bg-white py-1.5 pl-8 pr-3 text-xs text-[#1A1917]"
            />
          </div>
          <button
            onClick={() => {
              setPage(1);
              void load();
            }}
            className="rounded-lg bg-[#5B5CE6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#4748D4]"
          >
            Search
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-xs">
            <input
              type="checkbox"
              checked={noWebsiteOnly}
              onChange={(e) => {
                setNoWebsiteOnly(e.target.checked);
                if (e.target.checked) setOpportunityOnly(false);
                setPage(1);
              }}
            />
            <span className="text-[#166534]">No Website Only</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-xs">
            <input
              type="checkbox"
              checked={opportunityOnly}
              onChange={(e) => {
                setOpportunityOnly(e.target.checked);
                if (e.target.checked) setNoWebsiteOnly(false);
                setPage(1);
              }}
            />
            <span className="text-amber-700">No / Social / Broken Site</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-xs">
            <input
              type="checkbox"
              checked={whatsappReady}
              onChange={(e) => {
                setWhatsappReady(e.target.checked);
                setPage(1);
              }}
            />
            <span>WhatsApp Ready</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-[#1F1E1C]"
          >
            <option value="all">All Areas</option>
            <option value="estate_only">Ambattur Industrial Estate / 600058 Only</option>
            <option value="Athipet">Athipet</option>
            <option value="Mogappair">Mogappair</option>
            <option value="Padi">Padi</option>
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-[#1F1E1C]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>

          <select
            value={stage}
            onChange={(e) => {
              setStage(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-[#1F1E1C]"
          >
            <option value="all">All Stages</option>
            <option value="scraped">Scraped</option>
            <option value="qualified">Qualified</option>
            <option value="outreach_sent">Outreach Sent</option>
            <option value="replied">Replied / Demo</option>
            <option value="proposal_sent">Proposal Sent</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>

          <select
            value={minScore}
            onChange={(e) => {
              setMinScore(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-[#1F1E1C]"
          >
            <option value={0}>Any Score</option>
            <option value={70}>Hot Leads (Score 70+)</option>
            <option value={80}>Top Tier (Score 80+)</option>
          </select>
        </div>

        {/* Bulk Actions */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E0DC] pt-3 text-xs">
            <span className="font-semibold text-[#166534]">{selectedIds.length} selected:</span>
            <select
              onChange={(e) => {
                if (e.target.value) void bulkUpdate({ stage: e.target.value });
              }}
              className="rounded border border-[#DCDAD5] bg-white px-2 py-1 text-[#1F1E1C]"
            >
              <option value="">Move Stage...</option>
              <option value="qualified">Qualified</option>
              <option value="outreach_sent">Outreach Sent</option>
              <option value="replied">Replied</option>
              <option value="lost">Lost</option>
            </select>
            <select
              onChange={(e) => {
                if (e.target.value) void bulkUpdate({ assignedTo: e.target.value });
              }}
              className="rounded border border-[#DCDAD5] bg-white px-2 py-1 text-[#1F1E1C]"
            >
              <option value="">Assign Rep...</option>
              {team.map((m) => (
                <option key={m._id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
            <select
              onChange={(e) => {
                if (e.target.value) void enrollSelected(e.target.value);
              }}
              className="rounded border border-[#DCDAD5] bg-white px-2 py-1 text-[#1F1E1C]"
            >
              <option value="">Enroll in Sequence...</option>
              {sequences.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E2E0DC] bg-[#F8F7F5]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E2E0DC] bg-[#F2F1EE] text-[11px] uppercase text-[#6E6B66]">
            <tr>
              <th className="p-3">
                <button onClick={toggleSelectAll}>
                  <CheckSquare className="h-4 w-4" />
                </button>
              </th>
              <th className="p-3">Business</th>
              <th className="p-3">Category / Area</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Website</th>
              <th className="p-3">Score</th>
              <th className="p-3">Stage</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E0DC]">
            {leads.map((l) => {
              const wa = buildWhatsAppLink(
                l.normalizedPhone || l.phone,
                `Hi ${l.title}, I built a sample website preview for your business in ${l.area}: ${
                  typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
                }/demo/${l._id}`
              );
              return (
                <tr key={l._id} className="hover:bg-[#F2F1EE]">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(l._id!)}
                      onChange={() => toggleSelect(l._id!)}
                    />
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => setActiveLeadId(l._id!)}
                      className="text-left font-semibold text-[#1A1917] hover:text-[#166534]"
                    >
                      {l.title}
                    </button>
                    <div className="max-w-xs truncate text-[11px] text-[#6E6B66]">{l.address}</div>
                  </td>
                  <td className="p-3">
                    <div className="text-[#1F1E1C]">{l.category || "—"}</div>
                    <div className="text-[11px] text-[#7A7670]">{l.area}</div>
                  </td>
                  <td className="p-3">
                    <div className="font-mono text-[#1F1E1C]">{l.normalizedPhone || l.phone || "—"}</div>
                    {l.whatsappReady && (
                      <span className="rounded bg-[#DCFCE7] px-1.5 py-0.5 text-[10px] text-[#166534]">
                        WhatsApp
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        l.websiteStatus === "none"
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : l.websiteStatus === "social_only" || l.websiteStatus === "broken"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-[#E7E5E0] text-[#3F3D39]"
                      }`}
                    >
                      {l.websiteStatus}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-[#5B5CE6]">{l.score}</td>
                  <td className="p-3 capitalize text-[#3F3D39]">{l.stage.replace("_", " ")}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noreferrer"
                          title="WhatsApp with Demo Link"
                          className="rounded bg-[#DCFCE7] p-1.5 text-[#166534] hover:bg-[#363330]/40"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {l.normalizedPhone && (
                        <a
                          href={`tel:${l.normalizedPhone}`}
                          title="Call"
                          className="rounded bg-[#EEF0FF] p-1.5 text-[#5B5CE6] hover:bg-blue-600/40"
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <Link
                        href={`/demo/${l._id}`}
                        target="_blank"
                        title="Open Demo Website"
                        className="rounded bg-[#EEF0FF] p-1.5 text-[#5B5CE6] hover:bg-violet-600/40"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </Link>
                      {l.link && (
                        <a
                          href={l.link}
                          target="_blank"
                          rel="noreferrer"
                          title="Google Maps"
                          className="rounded bg-[#EFEEEC] p-1.5 text-[#3F3D39] hover:bg-slate-700/60"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between text-xs text-[#6E6B66]">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border border-[#DCDAD5] px-3 py-1 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border border-[#DCDAD5] px-3 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={addManualLead}
            className="w-full max-w-md space-y-3 rounded-xl border border-[#DCDAD5] bg-[#F8F7F5] p-5 text-xs"
          >
            <h3 className="text-sm font-bold text-[#1A1917]">Add Manual Lead</h3>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Business Name"
              className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
            <input
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="Phone (e.g. 9840012345)"
              className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category"
              className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
            <input
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Address"
              className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded border border-[#DCDAD5] px-3 py-1.5 text-[#3F3D39]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-[#363330] px-3 py-1.5 font-semibold text-white"
              >
                Save Lead
              </button>
            </div>
          </form>
        </div>
      )}

      <LeadDrawer
        leadId={activeLeadId}
        onClose={() => setActiveLeadId(null)}
        onUpdated={load}
      />
    </AppShell>
  );
}
