"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, FileText, Plus, X } from "lucide-react";
import { Lead, Proposal } from "@/lib/types";

const STAGES = [
  { id: "qualified", label: "Qualified" },
  { id: "outreach_sent", label: "Outreach Sent" },
  { id: "replied", label: "Replied" },
  { id: "proposal_sent", label: "Proposal Sent" },
  { id: "won", label: "Won" },
];

export default function AdminDealsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [proposalModal, setProposalModal] = useState(false);
  const [bizName, setBizName] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState(15000);

  const load = () => {
    fetch("/api/leads?limit=150")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setLeads(d.items))
      .catch(() => {});
    fetch("/api/proposals")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setProposals(d.items))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const moveStage = async (leadId: string, nextStage: string) => {
    await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: nextStage }),
    });
    load();
  };

  const createProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim()) return;
    await fetch("/api/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName: bizName.trim(),
        contactPhone: phone.trim(),
        gstPercent: 18,
        items: [
          {
            name: "Business Website + Google Maps Optimization",
            description: "Responsive multi-page site, WhatsApp inquiry form & SEO",
            qty: 1,
            unitPrice: Number(amount) || 15000,
          },
        ],
      }),
    });
    setProposalModal(false);
    setBizName("");
    setPhone("");
    load();
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Deals &amp; Proposals</h1>
          <p className="text-[12px] text-[#787873]">
            Move Ambattur deals across stages and generate GST invoices in MongoDB
          </p>
        </div>
        <button
          type="button"
          onClick={() => setProposalModal(true)}
          className="apollo-btn-lime inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" /> New GST Proposal
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        {STAGES.map((st) => {
          const stageLeads = leads.filter((l) => l.stage === st.id);
          return (
            <div key={st.id} className="apollo-card p-3">
              <div className="flex items-center justify-between border-b border-[#EFEFED] pb-2 text-xs font-semibold">
                <span>{st.label}</span>
                <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[10.5px] apollo-tabular">
                  {stageLeads.length}
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                {stageLeads.slice(0, 8).map((l) => (
                  <div
                    key={l._id}
                    className="rounded-md border border-[#EFEFED] bg-[#FBFBF9] p-2.5 text-xs"
                  >
                    <Link href={`/admin/people/${l._id}`} className="font-medium truncate block hover:underline">
                      {l.title}
                    </Link>
                    <div className="mt-0.5 text-[11px] text-[#787873] truncate">
                      ₹{(l.dealValue || 15000).toLocaleString()} · {l.area}
                    </div>
                    <select
                      value={l.stage}
                      onChange={(e) => moveStage(l._id!, e.target.value)}
                      className="mt-1.5 w-full rounded border border-[#E6E6E3] bg-white px-1.5 py-0.5 text-[10.5px]"
                    >
                      {STAGES.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          Move: {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
                {stageLeads.length === 0 && (
                  <div className="py-4 text-center text-[11px] text-[#787873]">
                    <Briefcase className="mx-auto h-4 w-4 mb-1 opacity-50" />
                    No deals
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="apollo-card mt-4 p-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold">
          <FileText className="h-4 w-4 text-[#52524E]" /> GST Proposals ({proposals.length})
        </div>
        {proposals.length === 0 ? (
          <p className="mt-2 text-xs text-[#787873]">No proposals issued yet.</p>
        ) : (
          <div className="mt-2 divide-y divide-[#EFEFED] text-xs">
            {proposals.map((p) => (
              <div key={p._id} className="flex items-center justify-between py-2.5">
                <Link href={`/proposals/${p._id}`} className="font-medium underline">
                  {p.proposalNumber} · {p.businessName}
                </Link>
                <span className="apollo-tabular font-semibold">
                  ₹{(p.totalAmount || 0).toLocaleString()} ({p.status})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {proposalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={createProposal}
            className="w-full max-w-[400px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl text-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Create GST Proposal</h2>
              <button type="button" onClick={() => setProposalModal(false)}>
                <X className="h-4 w-4 text-[#787873]" />
              </button>
            </div>
            <input
              required
              value={bizName}
              onChange={(e) => setBizName(e.target.value)}
              placeholder="Client business name"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Client phone (+91...)"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
            />
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="Base package amount (₹)"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProposalModal(false)}
                className="apollo-btn-outline rounded px-3 py-1.5"
              >
                Cancel
              </button>
              <button type="submit" className="apollo-btn-lime rounded px-3.5 py-1.5">
                Create Proposal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
