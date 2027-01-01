"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, Plus, Save, Trash2 } from "lucide-react";
import { CrmSettings, TeamMember } from "@/lib/types";

function SettingsContent() {
  const sp = useSearchParams();
  const [tab, setTab] = useState<"general" | "team" | "usage" | "billing">(
    (sp.get("tab") as "general" | "team" | "usage" | "billing") || "general"
  );
  const [settings, setSettings] = useState<CrmSettings>({
    key: "global",
    dailyWhatsappLimit: 60,
    dailyEmailLimit: 100,
    dailyCallTarget: 40,
    minDelaySeconds: 20,
    webhookUrl: "",
    webhookEvents: ["lead.won", "lead.replied"],
    companyName: "Nizhal Web Studio",
    companyPhone: "+91 98400 00000",
    companyEmail: "hello@nizhalstudio.in",
    defaultGstPercent: 18,
  });
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [saved, setSaved] = useState(false);

  // Add Team Member Form
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState<TeamMember["role"]>("sales");
  const [memberTarget, setMemberTarget] = useState(30);

  const load = () => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setSettings(d.settings);
        if (d?.collectionCounts) setCounts(d.collectionCounts);
      })
      .catch(() => {});

    fetch("/api/team")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setTeam(d.items))
      .catch(() => {});
  };

  useEffect(() => {
    const t = sp.get("tab");
    if (t === "usage" || t === "billing" || t === "team" || t === "general") setTab(t);
  }, [sp]);

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: memberName.trim(),
        role: memberRole,
        dailyTarget: memberTarget,
      }),
    });
    setMemberName("");
    load();
  };

  const removeMember = async (id: string) => {
    await fetch(`/api/team?id=${id}`, { method: "DELETE" });
    load();
  };

  const downloadBackup = async () => {
    const res = await fetch("/api/settings", { method: "POST" });
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nizhal-crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="mx-auto max-w-[920px]">
        <div className="flex items-center justify-between">
          <h1 className="text-[17px] font-semibold tracking-tight">Admin Settings</h1>
          {saved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF9F2] px-2.5 py-0.5 text-xs font-medium text-[#178A52]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved to MongoDB
            </span>
          )}
        </div>

        <div className="mt-3 flex gap-4 border-b border-[#E6E6E3] text-xs">
          {(
            [
              { id: "general", label: "General & Limits" },
              { id: "team", label: "Users & Team" },
              { id: "usage", label: "Credits & MongoDB Usage" },
              { id: "billing", label: "Plans & Backup" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`border-b-2 pb-2 font-medium ${
                tab === t.id
                  ? "border-[#18181B] text-[#18181B]"
                  : "border-transparent text-[#787873]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "general" && (
          <form onSubmit={save} className="apollo-card mt-4 p-5 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#52524E]">Agency Name</label>
                <input
                  value={settings.companyName}
                  onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Agency Email</label>
                <input
                  value={settings.companyEmail}
                  onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Daily WhatsApp Limit</label>
                <input
                  type="number"
                  value={settings.dailyWhatsappLimit}
                  onChange={(e) =>
                    setSettings({ ...settings, dailyWhatsappLimit: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Daily Email Limit</label>
                <input
                  type="number"
                  value={settings.dailyEmailLimit}
                  onChange={(e) =>
                    setSettings({ ...settings, dailyEmailLimit: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-1.5"
                />
              </div>
            </div>

            <button
              type="submit"
              className="apollo-btn-lime inline-flex items-center gap-1.5 rounded-md px-4 py-1.5"
            >
              <Save className="h-3.5 w-3.5" /> Save Settings
            </button>
          </form>
        )}

        {tab === "team" && (
          <div className="mt-4 space-y-4">
            <form onSubmit={addMember} className="apollo-card flex flex-wrap gap-2 p-3.5 text-xs">
              <input
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Team member name..."
                className="flex-1 min-w-[180px] rounded border border-[#D4D4CF] px-3 py-1.5"
              />
              <select
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value as TeamMember["role"])}
                className="rounded border border-[#D4D4CF] bg-white px-2.5 py-1.5"
              >
                <option value="sales">Sales</option>
                <option value="caller">Caller</option>
                <option value="developer">Developer</option>
                <option value="admin">Admin</option>
              </select>
              <input
                type="number"
                value={memberTarget}
                onChange={(e) => setMemberTarget(Number(e.target.value))}
                className="w-24 rounded border border-[#D4D4CF] px-2.5 py-1.5"
              />
              <button
                type="submit"
                className="apollo-btn-lime inline-flex items-center gap-1 rounded px-3.5 py-1.5"
              >
                <Plus className="h-3.5 w-3.5" /> Add Member
              </button>
            </form>

            <div className="apollo-card divide-y divide-[#EFEFED] text-xs">
              {team.length === 0 ? (
                <div className="p-6 text-center text-[#787873]">No team members added yet.</div>
              ) : (
                team.map((m) => (
                  <div key={m._id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <div className="font-semibold">{m.name}</div>
                      <div className="text-[11px] text-[#787873]">
                        {m.role} · {m.territory}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#EFEFEC] px-2 py-0.5 text-[11px]">
                        Target: {m.dailyTarget}/day
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMember(m._id!)}
                        className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "usage" && (
          <div className="apollo-card mt-4 p-4">
            <div className="text-[13px] font-semibold mb-3">MongoDB Collection Counts</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {Object.entries(counts).map(([k, v]) => (
                <div key={k} className="rounded-lg border border-[#EFEFED] bg-[#FBFBF9] p-3">
                  <div className="text-[11px] text-[#787873]">{k}</div>
                  <div className="mt-1 text-lg font-semibold apollo-tabular">
                    {v.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "billing" && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="apollo-card p-5">
              <div className="text-[11px] uppercase tracking-wider text-[#787873]">
                Current Workspace
              </div>
              <div className="mt-1 text-lg font-semibold">Nizhal Self-Hosted Unlimited</div>
              <p className="mt-1 text-[#52524E]">
                Direct MongoDB storage + local Go Google Maps scraper engine + unlimited CSV exports.
              </p>
              <button
                type="button"
                onClick={downloadBackup}
                className="apollo-btn-lime mt-4 inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 font-medium"
              >
                <Download className="h-3.5 w-3.5" /> Download Full MongoDB JSON Backup
              </button>
            </div>
            <div className="apollo-card p-5">
              <div className="text-[11px] uppercase tracking-wider text-[#787873]">
                Agency Billing Info
              </div>
              <div className="mt-2 font-semibold">{settings.companyName}</div>
              <div className="text-[#52524E]">{settings.companyEmail}</div>
              <div className="mt-1 text-[#787873]">GST Rate: {settings.defaultGstPercent}%</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-[#787873]">Loading settings...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
