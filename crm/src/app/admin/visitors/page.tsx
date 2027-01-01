"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Globe, Plus, X } from "lucide-react";
import { Client } from "@/lib/types";

export default function AdminVisitorsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [domainName, setDomainName] = useState("");
  const [phone, setPhone] = useState("");
  const [packageValue, setPackageValue] = useState(18000);

  const load = () => {
    fetch("/api/clients")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setClients(d.items))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const addClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim()) return;
    await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName: businessName.trim(),
        domainName: domainName.trim(),
        phone: phone.trim(),
        packageValue: Number(packageValue) || 18000,
        projectStatus: "live",
      }),
    });
    setModalOpen(false);
    setBusinessName("");
    setDomainName("");
    setPhone("");
    load();
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">
            Website visitors &amp; Hosted Client Sites
          </h1>
          <p className="text-[12px] text-[#787873]">
            Manage hosted client domains &amp; jump into Ambattur sample demos
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/people?noWebsiteOnly=true"
            className="apollo-btn-outline rounded-md px-3 py-1.5 text-xs"
          >
            Preview Lead Demos
          </Link>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="apollo-btn-lime inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Client Site
          </button>
        </div>
      </div>

      <div className="apollo-card mt-4 p-5">
        {clients.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFEFEC]">
              <Eye className="h-5 w-5 text-[#52524E]" />
            </div>
            <div className="mt-3 text-[13px] font-semibold">No hosted client websites yet</div>
            <p className="mt-1 text-xs text-[#787873]">
              Click &ldquo;Add Client Site&rdquo; to track active client domains and retainers.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EFEFED] text-xs">
            {clients.map((c) => (
              <div key={c._id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-semibold">{c.businessName}</div>
                  <div className="text-[11px] text-[#787873]">
                    {c.domainName || "Custom domain pending"} · ₹
                    {(c.packageValue || 0).toLocaleString()}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded bg-[#EEF9F2] px-2 py-0.5 text-[#178A52]">
                  <Globe className="h-3 w-3" /> {c.projectStatus}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={addClient}
            className="w-full max-w-[400px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl text-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Add Hosted Client</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#787873]" />
              </button>
            </div>
            <input
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Business Name"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
            />
            <input
              value={domainName}
              onChange={(e) => setDomainName(e.target.value)}
              placeholder="Domain (e.g. ambatturcnc.in)"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone (+91...)"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
            />
            <input
              type="number"
              value={packageValue}
              onChange={(e) => setPackageValue(Number(e.target.value))}
              placeholder="Package Value (₹)"
              className="w-full rounded border border-[#D4D4CF] px-3 py-1.5"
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
                Save Client
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
