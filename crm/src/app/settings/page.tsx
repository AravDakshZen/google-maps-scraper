"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Database, Download, ExternalLink, Save, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CrmSettings, Proposal, TeamMember } from "@/lib/types";

type TabId = "general" | "api" | "team" | "usage" | "billing" | "quotas";

const VOLUME_STEPS = [
  { label: "3K", count: 3000, wa: 40, email: 60, calls: 25, conc: 2 },
  { label: "10K", count: 10000, wa: 60, email: 100, calls: 40, conc: 4 },
  { label: "25K", count: 25000, wa: 100, email: 200, calls: 60, conc: 4 },
  { label: "50K", count: 50000, wa: 150, email: 350, calls: 80, conc: 6 },
  { label: "100K", count: 100000, wa: 250, email: 500, calls: 100, conc: 6 },
  { label: "250K+", count: 250000, wa: 400, email: 1000, calls: 150, conc: 8 },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>("quotas");
  const [settings, setSettings] = useState<CrmSettings>({
    key: "global",
    dailyWhatsappLimit: 60,
    dailyEmailLimit: 100,
    dailyCallTarget: 40,
    minDelaySeconds: 20,
    webhookUrl: "",
    webhookEvents: ["lead.won", "lead.replied", "proposal.approved", "renewal.due"],
    companyName: "Nizhal Web Studio",
    companyPhone: "+91 98400 00000",
    companyEmail: "hello@nizhalstudio.in",
    defaultGstPercent: 18,
  });
  const [dbName, setDbName] = useState("nizhal_crm");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [sliderIdx, setSliderIdx] = useState(1);
  const [activeMode, setActiveMode] = useState<"fast_grid" | "full_enrichment">("full_enrichment");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const t = new URLSearchParams(window.location.search).get("tab") as TabId | null;
      if (t && ["general", "api", "team", "usage", "billing", "quotas"].includes(t)) {
        setTab(t);
      }
    }
    void (async () => {
      const [sRes, pRes, tRes] = await Promise.all([
        fetch("/api/settings"),
        fetch("/api/proposals"),
        fetch("/api/team"),
      ]);
      if (sRes.ok) {
        const d = await sRes.json();
        if (d.settings) setSettings(d.settings);
        setDbName(d.dbName || "nizhal_crm");
        setCounts(d.collectionCounts || {});
      }
      if (pRes.ok) {
        const pd = await pRes.json();
        setProposals(pd.items || []);
      }
      if (tRes.ok) {
        const td = await tRes.json();
        setTeam(td.items || []);
      }
    })();
  }, []);

  async function saveSettings(next: CrmSettings, notice = "Saved settings to MongoDB.") {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    if (res.ok) {
      setSettings(next);
      setMsg(notice);
    }
  }

  async function downloadBackup() {
    const res = await fetch("/api/settings", { method: "POST" });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nizhal-crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  const vol = VOLUME_STEPS[sliderIdx];

  return (
    <AppShell
      title="Account Settings"
      subtitle="Manage scraping quotas, MongoDB vault usage, billing, team, and API webhooks."
      actions={
        <Link
          href="/scraper"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#363330] hover:bg-white"
        >
          SCRAPER ENGINE <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {/* AutoSend-style Horizontal Tabs */}
      <div className="mb-6 flex flex-wrap gap-6 border-b border-[#E2E0DC] text-[13px] font-medium">
        {(
          [
            ["general", "General"],
            ["api", "API & Webhooks"],
            ["team", "Team"],
            ["usage", "Usage"],
            ["billing", "Billing & Invoices"],
            ["quotas", "Scraping Quotas"],
          ] as Array<[TabId, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 pb-2.5 transition ${
              tab === id
                ? "border-[#5B5CE6] font-semibold text-[#1A1917]"
                : "border-transparent text-[#6E6B66] hover:text-[#1A1917]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {msg && (
        <div className="mb-5 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-2.5 text-xs font-medium text-[#166534]">
          {msg}
        </div>
      )}

      {/* TAB: SCRAPING QUOTAS (AutoSend Change Plan Slider + 2-column comparison) */}
      {tab === "quotas" && (
        <div className="space-y-6">
          <p className="text-[13px] text-[#6E6B66]">
            Self-hosted with zero SaaS fees—pick the monthly scraping volume &amp; outreach throttle preset for your team.
          </p>

          <div className="mx-auto max-w-4xl space-y-6">
            <div>
              <div className="mb-3 text-center text-[13px] font-medium text-[#1A1917]">
                How many local leads do you plan to scrape &amp; outreach monthly?
              </div>
              <div className="flex justify-between text-xs font-medium text-[#6E6B66]">
                {VOLUME_STEPS.map((s, idx) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setSliderIdx(idx)}
                    className={sliderIdx === idx ? "font-bold text-[#5B5CE6]" : ""}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={VOLUME_STEPS.length - 1}
                value={sliderIdx}
                onChange={(e) => setSliderIdx(Number(e.target.value))}
                className="mt-2 w-full accent-[#5B5CE6]"
              />
            </div>

            <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] md:grid-cols-2">
              {/* Left Card: Fast Grid Mode */}
              <div className="flex flex-col justify-between border-b border-[#E2E0DC] p-6 md:border-b-0 md:border-r">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E6B66]">
                    ONLY FAST GRID SCRAPING
                  </div>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="text-4xl font-semibold text-[#1A1917]">₹0</span>
                    <div className="text-xs text-[#6E6B66]">
                      <div className="font-semibold uppercase text-[#1A1917]">LOCAL FAST MODE</div>
                      <div>{vol.count.toLocaleString()} leads/mo • Concurrency {vol.conc}</div>
                    </div>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-xs text-[#3F3D39]">
                    {[
                      ["HTTP Grid Bounding Box (-grid-bbox)", true],
                      ["Place ID & CID Deduplication", true],
                      ["Static Website & Social Detection", true],
                      ["CSV / Excel Filtered Exports", true],
                      ["Live HTTP/SSL Site Audit", false],
                      ["WhatsApp & Call Outreach Sequences", false],
                    ].map(([feat, ok]) => (
                      <li key={String(feat)} className="flex items-center gap-2">
                        {ok ? (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5B5CE6] text-white">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        ) : (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E5E3DF] text-[#9A968F]">
                            <X className="h-2.5 w-2.5" />
                          </span>
                        )}
                        <span className={ok ? "" : "line-through text-[#9A968F]"}>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => {
                    setActiveMode("fast_grid");
                    void saveSettings(
                      {
                        ...settings,
                        dailyWhatsappLimit: vol.wa,
                        dailyEmailLimit: vol.email,
                        dailyCallTarget: vol.calls,
                      },
                      `Applied Fast Grid preset (${vol.label} leads/mo, ${vol.wa} WA/day).`
                    );
                  }}
                  className="mt-8 flex w-full items-center justify-between rounded-lg bg-[#363330] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1F1E1C]"
                >
                  <span>{activeMode === "fast_grid" ? "ACTIVE PRESET" : "SELECT"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Right Card: Full Outreach + Audit + CRM */}
              <div className="flex flex-col justify-between bg-white p-6">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B5CE6]">
                    SCRAPER + AUDIT + CRM OUTREACH
                  </div>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="text-4xl font-semibold text-[#1A1917]">₹0</span>
                    <div className="text-xs text-[#6E6B66]">
                      <div className="font-semibold uppercase text-[#1A1917]">FULL STUDIO</div>
                      <div>
                        {vol.wa} WhatsApp/day • {vol.calls} Calls/day • {vol.email} Emails/day
                      </div>
                    </div>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-xs text-[#3F3D39]">
                    {[
                      "HTTP Grid Bounding Box (-grid-bbox)",
                      "Live Website, SSL & Viewport Auditor",
                      "Instant Demo Site Link Generator",
                      "Power Dialer + Multi-Step Sequences",
                      "DND Suppression & Daily Throttle Guard",
                      "MongoDB Clients, GST Quotes & Renewals",
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5B5CE6] text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => {
                    setActiveMode("full_enrichment");
                    void saveSettings(
                      {
                        ...settings,
                        dailyWhatsappLimit: vol.wa,
                        dailyEmailLimit: vol.email,
                        dailyCallTarget: vol.calls,
                      },
                      `Applied Full Studio preset (${vol.wa} WA/day, ${vol.calls} calls/day, ${vol.email} emails/day).`
                    );
                  }}
                  className="mt-8 flex w-full items-center justify-between rounded-lg bg-[#5B5CE6] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#4748D4]"
                >
                  <span>{activeMode === "full_enrichment" ? "ACTIVE PRESET" : "SELECT"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: BILLING & INVOICES (AutoSend Billing Tab 6e69027be37ca9e3) */}
      {tab === "billing" && (
        <div className="space-y-5">
          <p className="text-[13px] text-[#6E6B66]">
            Manage your agency billing profile, inspect client proposals/invoices, and jump to PDF downloads.
          </p>

          {/* Current Self-Hosted Engine Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <div>
              <div className="text-sm font-semibold text-[#1A1917]">
                Nizhal Self-Hosted Pro ({activeMode === "full_enrichment" ? "Full Studio" : "Fast Grid"})
              </div>
              <div className="mt-1 text-xs text-[#6E6B66]">
                MongoDB local vault ({(counts.leads ?? 0).toLocaleString()} leads •{" "}
                {(counts.clients ?? 0).toLocaleString()} clients) • Throttle: {settings.dailyWhatsappLimit}{" "}
                WA/day
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={downloadBackup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#363330] hover:bg-[#F2F1EE]"
              >
                BACKUP JSON <Download className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setTab("quotas")}
                className="rounded-lg bg-[#363330] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#1F1E1C]"
              >
                CHANGE QUOTA
              </button>
            </div>
          </div>

          {/* Invoice / Proposal History */}
          <div className="overflow-hidden rounded-xl border border-[#E2E0DC] bg-[#F8F7F5]">
            <div className="border-b border-[#E2E0DC] px-5 py-3.5 text-sm font-semibold text-[#1A1917]">
              Proposal &amp; Invoice History
            </div>
            {proposals.length === 0 ? (
              <div className="p-5 text-xs text-[#6E6B66]">
                No proposals/invoices created yet. Create one in{" "}
                <Link href="/proposals" className="text-[#5B5CE6] underline">
                  Proposals &amp; Quotes
                </Link>
                .
              </div>
            ) : (
              <div className="divide-y divide-[#E2E0DC] bg-white">
                {proposals.map((p) => (
                  <div
                    key={p._id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 text-xs"
                  >
                    <div className="font-medium text-[#1A1917]">
                      {p.proposalNumber} — {p.businessName}
                    </div>
                    <div className="text-[#6E6B66]">{p.createdAt.slice(0, 10)}</div>
                    <div className="font-semibold tabular-nums text-[#1A1917]">
                      INR {p.totalAmount.toLocaleString("en-IN")}
                    </div>
                    <div className="inline-flex items-center gap-1.5 font-semibold uppercase text-[#1A1917]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          p.status === "paid" || p.status === "approved"
                            ? "bg-[#22C55E]"
                            : "bg-[#F59E0B]"
                        }`}
                      />
                      {p.status}
                    </div>
                    <Link
                      href={`/proposals/${p._id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-md border border-[#DCDAD5] bg-[#F8F7F5] px-2.5 py-1 text-[11px] font-semibold uppercase text-[#363330] hover:bg-white"
                    >
                      INVOICE <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Billing Information */}
          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5]">
            <div className="flex items-center justify-between border-b border-[#E2E0DC] px-5 py-3.5">
              <span className="text-sm font-semibold text-[#1A1917]">Agency Billing Information</span>
              <button
                onClick={() => setTab("general")}
                className="rounded-md border border-[#DCDAD5] bg-white px-2.5 py-1 text-[11px] font-semibold uppercase text-[#363330] hover:bg-[#F2F1EE]"
              >
                UPDATE
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 bg-white p-5 text-xs sm:grid-cols-4">
              <div>
                <div className="text-[#7A7670]">Agency Name</div>
                <div className="mt-1 font-medium text-[#1A1917]">{settings.companyName}</div>
              </div>
              <div>
                <div className="text-[#7A7670]">Phone</div>
                <div className="mt-1 font-medium text-[#1A1917]">{settings.companyPhone}</div>
              </div>
              <div>
                <div className="text-[#7A7670]">Email</div>
                <div className="mt-1 font-medium text-[#1A1917]">{settings.companyEmail}</div>
              </div>
              <div>
                <div className="text-[#7A7670]">Default GST Rate</div>
                <div className="mt-1 font-medium text-[#1A1917]">{settings.defaultGstPercent}%</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: GENERAL */}
      {tab === "general" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveSettings(settings);
          }}
          className="max-w-3xl space-y-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-6 text-xs"
        >
          <h2 className="text-sm font-semibold text-[#1A1917]">Agency &amp; Throttle Settings</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[#6E6B66]">Agency Name</label>
              <input
                value={settings.companyName}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <div>
              <label className="text-[#6E6B66]">Default GST %</label>
              <input
                type="number"
                value={settings.defaultGstPercent}
                onChange={(e) =>
                  setSettings({ ...settings, defaultGstPercent: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <div>
              <label className="text-[#6E6B66]">Phone</label>
              <input
                value={settings.companyPhone}
                onChange={(e) => setSettings({ ...settings, companyPhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <div>
              <label className="text-[#6E6B66]">Email</label>
              <input
                value={settings.companyEmail}
                onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <div>
              <label className="text-[#6E6B66]">Daily WhatsApp Cap</label>
              <input
                type="number"
                value={settings.dailyWhatsappLimit}
                onChange={(e) =>
                  setSettings({ ...settings, dailyWhatsappLimit: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
            <div>
              <label className="text-[#6E6B66]">Daily Call Target</label>
              <input
                type="number"
                value={settings.dailyCallTarget}
                onChange={(e) =>
                  setSettings({ ...settings, dailyCallTarget: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-4 py-2 font-semibold text-white hover:bg-[#1F1E1C]"
          >
            <Save className="h-3.5 w-3.5" /> Save Changes
          </button>
        </form>
      )}

      {/* TAB: API & WEBHOOKS */}
      {tab === "api" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveSettings(settings, "Updated outgoing webhook URL in MongoDB.");
          }}
          className="max-w-3xl space-y-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-6 text-xs"
        >
          <h2 className="text-sm font-semibold text-[#1A1917]">Webhooks &amp; Local Endpoints</h2>
          <div>
            <label className="text-[#6E6B66]">Outgoing Webhook POST URL (Slack / Telegram / n8n)</label>
            <input
              value={settings.webhookUrl}
              onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
              placeholder="https://hooks.slack.com/services/..."
              className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
          </div>
          <div className="rounded-lg border border-[#E2E0DC] bg-white p-4 font-mono text-[11px] text-[#3F3D39]">
            <div>CRM REST Base: http://localhost:3000/api</div>
            <div>Go Scraper API: http://localhost:8080/api/v1/jobs</div>
            <div>Events: lead.won, lead.replied, proposal.approved, renewal.due</div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-4 py-2 font-semibold text-white hover:bg-[#1F1E1C]"
          >
            <Save className="h-3.5 w-3.5" /> Save Webhook
          </button>
        </form>
      )}

      {/* TAB: TEAM */}
      {tab === "team" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#6E6B66]">{team.length} active team members in MongoDB</span>
            <Link
              href="/team"
              className="rounded-lg bg-[#363330] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Manage Team &amp; Territories →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {team.map((m) => (
              <div key={m._id} className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-4 text-xs">
                <div className="font-semibold text-[#1A1917]">{m.name}</div>
                <div className="mt-0.5 text-[#5B5CE6] uppercase">{m.role}</div>
                <div className="mt-2 text-[#6E6B66]">{m.territory}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: USAGE */}
      {tab === "usage" && (
        <div className="max-w-3xl space-y-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1917]">
              <Database className="h-4 w-4 text-[#5B5CE6]" /> MongoDB Collections (`{dbName}`)
            </div>
            <button
              onClick={downloadBackup}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-3 py-1.5 font-semibold text-white hover:bg-[#1F1E1C]"
            >
              <Download className="h-3.5 w-3.5" /> Full JSON Backup
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.entries(counts).map(([col, cnt]) => (
              <div
                key={col}
                className="flex items-center justify-between rounded-lg border border-[#E2E0DC] bg-white px-3.5 py-2.5"
              >
                <span className="font-mono text-[#3F3D39]">{col}</span>
                <span className="font-semibold tabular-nums text-[#5B5CE6]">
                  {cnt.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
