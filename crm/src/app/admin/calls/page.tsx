"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Phone, PhoneCall } from "lucide-react";
import { Lead } from "@/lib/types";

export default function AdminCallsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/leads?hasPhone=true&noWebsiteOnly=true&limit=25")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setLeads(d.items))
      .finally(() => setLoading(false));
  }, []);

  const logCall = async (lead: Lead, outcome: string) => {
    await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: lead._id,
        channel: "call",
        status: outcome,
        message: note || `Outbound call logged: ${outcome}`,
      }),
    });
    setToast(`Call logged (${outcome}) for ${lead.title}`);
    setNote("");
    setTimeout(() => setToast(""), 3000);
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Calls &amp; Dialer Queue</h1>
          <p className="text-[12px] text-[#787873]">
            One-click Ambattur no-website call queue with outcome logging to MongoDB
          </p>
        </div>
        {toast && (
          <span className="rounded-full bg-[#EEF9F2] px-3 py-1 text-xs font-medium text-[#178A52]">
            {toast}
          </span>
        )}
      </div>

      <div className="apollo-card mt-4 p-3 flex items-center gap-3 text-xs">
        <PhoneCall className="h-4 w-4 text-[#52524E]" />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Call note applied when logging disposition below..."
          className="flex-1 bg-transparent outline-none"
        />
      </div>

      <div className="apollo-card mt-4 overflow-x-auto">
        <table className="w-full text-left text-[12.5px]">
          <thead className="border-b border-[#EFEFED] text-[11px] uppercase text-[#787873]">
            <tr>
              <th className="px-4 py-2.5">Business</th>
              <th className="px-3 py-2.5">Phone</th>
              <th className="px-3 py-2.5">Area</th>
              <th className="px-3 py-2.5 text-right">Quick Call / Log Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFED]">
            {loading ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-xs text-[#787873]">
                  Loading callable leads...
                </td>
              </tr>
            ) : (
              leads.map((l) => (
                <tr key={l._id} className="hover:bg-[#FAFAFA]">
                  <td className="px-4 py-2.5 font-medium">
                    <Link href={`/admin/people/${l._id}`} className="hover:underline">
                      {l.title}
                    </Link>
                    <div className="text-[11px] text-[#787873]">{l.category}</div>
                  </td>
                  <td className="px-3 py-2.5 apollo-tabular">{l.normalizedPhone || l.phone}</td>
                  <td className="px-3 py-2.5 text-[#52524E]">{l.area}</td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {l.normalizedPhone && (
                        <>
                          <a
                            href={`tel:${l.normalizedPhone}`}
                            className="apollo-btn-lime inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px]"
                          >
                            <Phone className="h-3 w-3" /> Call
                          </a>
                          <a
                            href={`https://wa.me/${l.normalizedPhone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="apollo-btn-outline inline-flex items-center gap-1 rounded px-2 py-1 text-[11px]"
                          >
                            <MessageSquare className="h-3 w-3" /> WA
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => logCall(l, "interested")}
                        className="apollo-btn-outline rounded px-2 py-1 text-[11px]"
                      >
                        Interested
                      </button>
                      <button
                        type="button"
                        onClick={() => logCall(l, "no_answer")}
                        className="apollo-btn-outline rounded px-2 py-1 text-[11px]"
                      >
                        No Answer
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
