"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Plus, Printer, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Lead, Proposal, ProposalItem } from "@/lib/types";

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadId, setLeadId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [address, setAddress] = useState("");
  const [gstPercent, setGstPercent] = useState(18);
  const [items, setItems] = useState<ProposalItem[]>([
    {
      name: "5-Page Mobile-Responsive Business Website",
      description: "Custom design, product/services catalog, WhatsApp inquiry & Google Map embed",
      qty: 1,
      unitPrice: 12000,
    },
    {
      name: "Domain (.in/.com) + Cloud Hosting + SSL (1 Year)",
      description: "Includes business email forwarding & speed optimization",
      qty: 1,
      unitPrice: 3500,
    },
  ]);

  async function load() {
    const [pRes, lRes] = await Promise.all([
      fetch("/api/proposals"),
      fetch("/api/leads?opportunityOnly=true&limit=60"),
    ]);
    if (pRes.ok) {
      const pd = await pRes.json();
      setProposals(pd.items || []);
    }
    if (lRes.ok) {
      const ld = await lRes.json();
      setLeads(ld.items || []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function pickLead(id: string) {
    setLeadId(id);
    const l = leads.find((x) => x._id === id);
    if (l) {
      setBusinessName(l.title);
      setContactPhone(l.normalizedPhone || l.phone || "");
      setContactEmail(l.emails?.[0] || "");
      setAddress(l.address || "");
    }
  }

  async function createProposal(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: leadId || undefined,
        businessName,
        contactPhone,
        contactEmail,
        address,
        gstPercent,
        items,
      }),
    });
    if (res.ok) {
      setBusinessName("");
      setLeadId("");
      void load();
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch("/api/proposals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    void load();
  }

  async function remove(id: string) {
    await fetch(`/api/proposals?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    void load();
  }

  const subtotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const total = subtotal + Math.round((subtotal * gstPercent) / 100);

  return (
    <AppShell
      title="Proposals, Quotes & Invoices"
      subtitle="Generate itemized GST quotes linked to leads and print or save as PDF"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={createProposal}
          className="space-y-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 text-xs lg:col-span-5"
        >
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1A1917]">
            <Plus className="h-4 w-4 text-[#16A34A]" /> New Quote / Proposal
          </h2>

          <div>
            <label className="text-[#6E6B66]">Auto-fill from Lead (Optional)</label>
            <select
              value={leadId}
              onChange={(e) => pickLead(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-[#1A1917]"
            >
              <option value="">Select a lead...</option>
              {leads.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.title} ({l.area})
                </option>
              ))}
            </select>
          </div>

          <input
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Business Name"
            className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Phone"
              className="rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
            <input
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Email"
              className="rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
          </div>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Billing Address"
            className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />

          <div className="space-y-2 border-t border-[#E2E0DC] pt-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#3F3D39]">Line Items</span>
              <button
                type="button"
                onClick={() =>
                  setItems([...items, { name: "Add-on Service", description: "", qty: 1, unitPrice: 2500 }])
                }
                className="text-[#5B5CE6] hover:underline"
              >
                + Add Line Item
              </button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 rounded bg-white p-2">
                <input
                  value={it.name}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...it, name: e.target.value };
                    setItems(next);
                  }}
                  className="col-span-6 rounded border border-[#DCDAD5] bg-[#F8F7F5] px-2 py-1 text-[#1A1917]"
                />
                <input
                  type="number"
                  min={1}
                  value={it.qty}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...it, qty: Number(e.target.value) };
                    setItems(next);
                  }}
                  className="col-span-2 rounded border border-[#DCDAD5] bg-[#F8F7F5] px-2 py-1 text-[#1A1917]"
                />
                <input
                  type="number"
                  value={it.unitPrice}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...it, unitPrice: Number(e.target.value) };
                    setItems(next);
                  }}
                  className="col-span-4 rounded border border-[#DCDAD5] bg-[#F8F7F5] px-2 py-1 text-[#1A1917]"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E0DC] pt-3">
            <label className="flex items-center gap-2 text-[#3F3D39]">
              <span>GST %</span>
              <input
                type="number"
                value={gstPercent}
                onChange={(e) => setGstPercent(Number(e.target.value))}
                className="w-16 rounded border border-[#DCDAD5] bg-white px-2 py-1 text-[#1A1917]"
              />
            </label>
            <div className="text-right">
              <div className="text-[11px] text-[#6E6B66]">
                Subtotal: ₹{subtotal.toLocaleString("en-IN")}
              </div>
              <div className="text-base font-bold text-[#166534]">
                Total: ₹{total.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#363330] py-2 font-semibold text-white hover:bg-[#1F1E1C]"
          >
            Create Proposal in MongoDB
          </button>
        </form>

        {/* Proposals List */}
        <div className="space-y-3 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 lg:col-span-7">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1A1917]">
            <FileText className="h-4 w-4 text-[#5B5CE6]" /> Saved Proposals ({proposals.length})
          </h2>
          {proposals.length === 0 ? (
            <p className="text-xs text-[#7A7670]">No proposals created yet.</p>
          ) : (
            proposals.map((p) => (
              <div
                key={p._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DCDAD5] bg-white p-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-[#1A1917]">
                    {p.proposalNumber} — {p.businessName}
                  </div>
                  <div className="text-[11px] text-[#6E6B66]">
                    Total: ₹{p.totalAmount.toLocaleString("en-IN")} • Valid until {p.validUntil}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={p.status}
                    onChange={(e) => p._id && updateStatus(p._id, e.target.value)}
                    className="rounded border border-[#DCDAD5] bg-[#F8F7F5] px-2 py-1 text-[11px] text-[#1F1E1C]"
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="approved">Approved</option>
                    <option value="paid">Paid</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <Link
                    href={`/proposals/${p._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded bg-[#EEF0FF] px-2.5 py-1 text-[11px] text-[#5B5CE6] hover:bg-[#5B5CE6]/35"
                  >
                    <Printer className="h-3 w-3" /> Print / PDF
                  </Link>
                  <button
                    onClick={() => p._id && remove(p._id)}
                    className="p-1 text-[#7A7670] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
