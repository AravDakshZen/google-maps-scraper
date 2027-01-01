"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { CrmSettings, Proposal } from "@/lib/types";

export default function ProposalPrintPage({ params }: { params: { id: string } }) {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [settings, setSettings] = useState<CrmSettings | null>(null);

  useEffect(() => {
    void (async () => {
      const [pRes, sRes] = await Promise.all([
        fetch(`/api/proposals?id=${encodeURIComponent(params.id)}`),
        fetch("/api/settings"),
      ]);
      if (pRes.ok) {
        const pd = await pRes.json();
        setProposal(pd.item);
      }
      if (sRes.ok) {
        const sd = await sRes.json();
        setSettings(sd.settings);
      }
    })();
  }, [params.id]);

  if (!proposal) {
    return (
      <div className="min-h-screen bg-white p-10 text-slate-700">
        Loading proposal...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="no-print mx-auto mb-4 flex max-w-3xl justify-end">
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
        >
          <Printer className="h-4 w-4" /> Print / Save as PDF
        </button>
      </div>

      <div className="mx-auto max-w-3xl rounded-xl bg-white p-10 shadow-lg">
        <div className="flex items-start justify-between border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {settings?.companyName || "Nizhal Web Studio"}
            </h1>
            <p className="text-xs text-slate-500">
              {settings?.companyPhone} • {settings?.companyEmail}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold uppercase tracking-wider text-emerald-700">
              Project Proposal & Quote
            </div>
            <div className="text-xs text-slate-600">No: {proposal.proposalNumber}</div>
            <div className="text-xs text-slate-600">Valid until: {proposal.validUntil}</div>
          </div>
        </div>

        <div className="mt-6">
          <div className="text-xs font-semibold uppercase text-slate-500">Prepared For</div>
          <div className="mt-1 text-lg font-bold text-slate-900">{proposal.businessName}</div>
          <div className="text-sm text-slate-600">{proposal.address}</div>
          <div className="text-sm text-slate-600">
            {proposal.contactPhone} {proposal.contactEmail ? `• ${proposal.contactEmail}` : ""}
          </div>
        </div>

        <table className="mt-8 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-2">Service / Deliverable</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Unit Price</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {proposal.items.map((it, idx) => (
              <tr key={idx}>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-slate-800">{it.name}</div>
                  {it.description && (
                    <div className="text-xs text-slate-500">{it.description}</div>
                  )}
                </td>
                <td className="py-3 text-right">{it.qty}</td>
                <td className="py-3 text-right">₹{it.unitPrice.toLocaleString("en-IN")}</td>
                <td className="py-3 text-right font-medium">
                  ₹{(it.qty * it.unitPrice).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="w-64 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{proposal.subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST ({proposal.gstPercent}%)</span>
              <span>₹{proposal.gstAmount.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between border-t border-slate-300 pt-2 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>₹{proposal.totalAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-slate-50 p-4 text-xs text-slate-600">
          <strong>Terms & Notes:</strong> {proposal.notes}
        </div>
      </div>
    </div>
  );
}
