"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Client } from "@/lib/types";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [revealCreds, setRevealCreds] = useState<Record<string, boolean>>({});
  const [businessName, setBusinessName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [domainName, setDomainName] = useState("");
  const [gstin, setGstin] = useState("");
  const [packageValue, setPackageValue] = useState(15000);
  const [advancePaid, setAdvancePaid] = useState(7500);
  const [credentialNotes, setCredentialNotes] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/clients");
    if (res.ok) {
      const d = await res.json();
      setClients(d.items || []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createClient(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName,
        contactPerson,
        phone,
        domainName,
        gstin,
        packageValue,
        advancePaid,
        credentialNotes,
      }),
    });
    if (res.ok) {
      setShowAdd(false);
      setBusinessName("");
      setMsg("Client saved in MongoDB.");
      void load();
    }
  }

  async function updateClient(id: string, patch: Record<string, unknown>) {
    await fetch("/api/clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    setMsg("Client updated.");
    void load();
  }

  async function toggleMilestone(c: Client, index: number) {
    const next = c.milestones.map((m, i) =>
      i === index
        ? { ...m, status: m.status === "done" ? "in_progress" : "done" }
        : m
    );
    await updateClient(c._id!, { milestones: next });
  }

  return (
    <AppShell
      title="Clients, Projects & Renewals (MongoDB)"
      subtitle={`${clients.length} active clients stored in MongoDB`}
      actions={
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F1E1C]"
        >
          <Plus className="h-3.5 w-3.5" /> Add Client
        </button>
      }
    >
      {msg && (
        <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-2 text-xs text-[#166534]">
          {msg}
        </div>
      )}

      {clients.length === 0 ? (
        <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-8 text-center text-sm text-[#6E6B66]">
          No clients yet. Click &ldquo;Convert to Client&rdquo; on any lead in the Leads Vault or Pipeline, or add one manually.
        </div>
      ) : (
        <div className="space-y-4">
          {clients.map((c) => {
            const showCred = Boolean(revealCreds[c._id!]);
            return (
              <div
                key={c._id}
                className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E0DC] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-[#16A34A]" />
                      <h2 className="text-base font-bold text-[#1A1917]">{c.businessName}</h2>
                      <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] capitalize text-[#5B5CE6]">
                        {c.projectStatus}
                      </span>
                    </div>
                    <div className="mt-1 text-[#6E6B66]">
                      {c.contactPerson} • {c.phone} {c.gstin ? `• GSTIN: ${c.gstin}` : ""}
                    </div>
                    <div className="text-[11px] text-[#7A7670]">{c.address}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-right">
                      <div className="text-[#6E6B66]">Package / Paid / Due</div>
                      <div className="font-semibold text-[#1A1917]">
                        ₹{c.packageValue.toLocaleString("en-IN")} /{" "}
                        <span className="text-[#166534]">
                          ₹{c.advancePaid.toLocaleString("en-IN")}
                        </span>{" "}
                        /{" "}
                        <span className="text-amber-700">
                          ₹{c.balanceDue.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                    <select
                      value={c.projectStatus}
                      onChange={(e) => updateClient(c._id!, { projectStatus: e.target.value })}
                      className="rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1.5 text-[#1F1E1C]"
                    >
                      <option value="onboarding">Onboarding</option>
                      <option value="design">Design</option>
                      <option value="development">Development</option>
                      <option value="review">Client Review</option>
                      <option value="live">Live</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                  {/* Milestones */}
                  <div className="space-y-2 rounded-lg border border-[#DCDAD5] bg-white p-3">
                    <div className="font-semibold text-[#1F1E1C]">Deliverable Milestones</div>
                    {(c.milestones || []).map((m, idx) => (
                      <button
                        key={idx}
                        onClick={() => toggleMilestone(c, idx)}
                        className="flex w-full items-center gap-2 text-left hover:text-[#166534]"
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            m.status === "done" ? "text-[#16A34A]" : "text-slate-600"
                          }`}
                        />
                        <span
                          className={
                            m.status === "done" ? "line-through text-[#7A7670]" : "text-[#1F1E1C]"
                          }
                        >
                          {m.title}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Domain & Hosting Credentials */}
                  <div className="space-y-2 rounded-lg border border-[#DCDAD5] bg-white p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1F1E1C]">Domain & Credential Vault</span>
                      <button
                        onClick={() =>
                          setRevealCreds((p) => ({ ...p, [c._id!]: !p[c._id!] }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] text-[#5B5CE6]"
                      >
                        {showCred ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {showCred ? "Hide" : "Reveal"}
                      </button>
                    </div>
                    <div className="text-[#6E6B66]">
                      Domain: <span className="text-[#1A1917]">{c.domainName || "Not set"}</span>
                    </div>
                    <div className="text-[#6E6B66]">
                      Hosting: <span className="text-[#1A1917]">{c.hostingProvider || "Not set"}</span>
                    </div>
                    <div className="rounded border border-[#E2E0DC] bg-[#F8F7F5] p-2 font-mono text-[11px] text-[#3F3D39]">
                      {showCred
                        ? c.credentialNotes || "No credential notes saved."
                        : "•••••••••••• (click Reveal)"}
                    </div>
                  </div>

                  {/* Renewals */}
                  <div className="space-y-2 rounded-lg border border-[#DCDAD5] bg-white p-3">
                    <div className="font-semibold text-[#1F1E1C]">Domain, Hosting & AMC Renewals</div>
                    {(c.renewals || []).map((r) => {
                      const days = Math.ceil(
                        (new Date(r.expiresAt).getTime() - Date.now()) / 86400000
                      );
                      return (
                        <div
                          key={r._id}
                          className="flex items-center justify-between rounded border border-[#E2E0DC] bg-[#F8F7F5] px-2.5 py-1.5"
                        >
                          <div>
                            <div className="font-medium text-[#1A1917]">
                              {r.itemName} ({r.type})
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-[#6E6B66]">
                              {days <= 30 && <AlertTriangle className="h-3 w-3 text-amber-400" />}
                              Expires {r.expiresAt} ({days}d) • ₹{r.amount}
                            </div>
                          </div>
                          <button
                            onClick={() => updateClient(c._id!, { extendRenewalId: r._id })}
                            className="inline-flex items-center gap-1 rounded bg-[#DCFCE7] px-2 py-1 text-[11px] text-[#166534] hover:bg-[#363330]/35"
                          >
                            <RefreshCw className="h-3 w-3" /> +1 Yr
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={createClient}
            className="w-full max-w-md space-y-3 rounded-xl border border-[#DCDAD5] bg-[#F8F7F5] p-5 text-xs"
          >
            <h3 className="text-sm font-bold text-[#1A1917]">Add Client to MongoDB</h3>
            <input
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Business Name"
              className="w-full rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Contact Person"
                className="rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={domainName}
                onChange={(e) => setDomainName(e.target.value)}
                placeholder="Domain (e.g. abc.in)"
                className="rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
              <input
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="GSTIN (optional)"
                className="rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={packageValue}
                onChange={(e) => setPackageValue(Number(e.target.value))}
                placeholder="Package ₹"
                className="rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
              <input
                type="number"
                value={advancePaid}
                onChange={(e) => setAdvancePaid(Number(e.target.value))}
                placeholder="Advance Paid ₹"
                className="rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <textarea
              rows={2}
              value={credentialNotes}
              onChange={(e) => setCredentialNotes(e.target.value)}
              placeholder="Hosting/Registrar/WP credentials..."
              className="w-full rounded border border-[#DCDAD5] bg-white p-2.5 text-[#1A1917]"
            />
            <div className="flex justify-end gap-2">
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
                Save Client
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
