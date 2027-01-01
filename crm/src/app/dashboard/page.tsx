"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  DollarSign,
  Flag,
  Globe,
  Info,
  Package,
  TrendingUp,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CrmTask } from "@/lib/types";

interface AnalyticsData {
  kpis: {
    totalLeads: number;
    noWebsiteCount: number;
    socialOnlyCount: number;
    brokenCount: number;
    opportunityCount: number;
    whatsappReadyOpportunity: number;
    totalClients: number;
    totalClientRevenue: number;
    totalBalanceDue: number;
    monthlyRetainerTotal: number;
    openTasks: number;
    outreachTotal: number;
  };
  stages: Array<{ stage: string; count: number; value: number }>;
  topCategories: Array<{ category: string; total: number; noWebsite: number }>;
  upcomingRenewals: Array<{
    clientId: string;
    businessName: string;
    itemName: string;
    type: string;
    expiresAt: string;
    daysLeft: number;
    amount: number;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [webrunnerOnline, setWebrunnerOnline] = useState<boolean | null>(null);
  const [scope, setScope] = useState<"all" | "estate">("all");
  const [estateCount, setEstateCount] = useState<number | null>(null);
  const [skippedTeam, setSkippedTeam] = useState(false);
  const [auditBusy, setAuditBusy] = useState(false);
  const [auditMsg, setAuditMsg] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [aRes, tRes, sRes, eRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/tasks?status=open"),
        fetch("/api/scraper"),
        fetch("/api/leads?area=estate_only&noWebsiteOnly=true&limit=1"),
      ]);
      if (aRes.ok) setData(await aRes.json());
      if (tRes.ok) {
        const td = await tRes.json();
        setTasks((td.items || []).slice(0, 5));
      }
      if (sRes.ok) {
        const sd = await sRes.json();
        setWebrunnerOnline(Boolean(sd.webrunnerOnline));
      }
      if (eRes.ok) {
        const ed = await eRes.json();
        setEstateCount(ed.total ?? null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function completeTask(id: string) {
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed: true }),
    });
    void load();
  }

  async function runQuickAudit() {
    setAuditBusy(true);
    setAuditMsg("");
    try {
      const res = await fetch("/api/leads/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: 15 }),
      });
      const d = await res.json();
      setAuditMsg(`Audited ${d.auditedCount} website URLs and updated lead scores in MongoDB.`);
      void load();
    } finally {
      setAuditBusy(false);
    }
  }

  const k = data?.kpis;
  const repliedCount =
    (data?.stages || []).find((s) => s.stage === "replied")?.count ?? 0;
  const replyRate =
    k && k.outreachTotal > 0 ? Math.round((repliedCount / k.outreachTotal) * 100) : 0;

  return (
    <AppShell
      title="Dashboard"
      subtitle="This is your Nizhal scraping & CRM control center."
    >
      {auditMsg && (
        <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-2.5 text-xs font-medium text-[#166534]">
          {auditMsg}
        </div>
      )}

      {loading && !data ? (
        <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-8 text-center text-sm text-[#6E6B66]">
          Connecting to MongoDB and syncing Ambattur leads...
        </div>
      ) : (
        <div className="space-y-8">
          {/* GET STARTED (3) — AutoSend Checklist Cards */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E6B66]">
              <Flag className="h-3.5 w-3.5" />
              <span>GET STARTED ({skippedTeam ? 2 : 3})</span>
            </div>

            <div className="space-y-2.5">
              {/* Card 1 */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] px-4 py-3.5 transition hover:border-[#D0CDC6] hover:bg-white">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[#5B5CE6] ring-1 ring-[#E0E2FF]">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1A1917]">
                      <span>google-maps-scraper (:8080)</span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${
                          webrunnerOnline ? "text-[#16A34A]" : "text-[#DC2626]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            webrunnerOnline ? "bg-[#22C55E]" : "bg-[#EF4444]"
                          }`}
                        />
                        {webrunnerOnline ? "ONLINE" : "OFFLINE"}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E6B66]">
                      Draw a bounding box to scrape businesses across Ambattur, Guindy, or any Chennai zone.
                    </p>
                  </div>
                </div>
                <Link
                  href="/scraper"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B5CE6] hover:text-[#4344C7]"
                >
                  OPEN SCRAPER <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Card 2 */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] px-4 py-3.5 transition hover:border-[#D0CDC6] hover:bg-white">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[#5B5CE6] ring-1 ring-[#E0E2FF]">
                    <DollarSign className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1A1917]">
                      <span>Scraping &amp; Audit Pipeline</span>
                      <span className="rounded bg-[#DCFCE7] px-1.5 py-0.5 text-[10px] font-semibold text-[#166534]">
                        {(k?.opportunityCount ?? 0).toLocaleString()} NO-SITE LEADS
                      </span>
                    </div>
                    <p className="text-xs text-[#6E6B66]">
                      Audit live business URLs, choose outreach quotas, or start calling WhatsApp-ready leads.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={runQuickAudit}
                    disabled={auditBusy}
                    className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6B66] hover:text-[#1A1917] disabled:opacity-50"
                  >
                    {auditBusy ? "AUDITING..." : "AUDIT 15 URLS"}
                  </button>
                  <Link
                    href="/settings?tab=quotas"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B5CE6] hover:text-[#4344C7]"
                  >
                    CHOOSE QUOTA <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Card 3 */}
              {!skippedTeam && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] px-4 py-3.5 transition hover:border-[#D0CDC6] hover:bg-white">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[#5B5CE6] ring-1 ring-[#E0E2FF]">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[13px] font-semibold text-[#1A1917]">
                        Bring your team
                      </div>
                      <p className="text-xs text-[#6E6B66]">
                        Assign Ambattur categories &amp; daily calling targets across your sales and dev team.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setSkippedTeam(true)}
                      className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6B66] hover:text-[#1A1917]"
                    >
                      SKIP
                    </button>
                    <Link
                      href="/team"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B5CE6] hover:text-[#4344C7]"
                    >
                      INVITE TEAM <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* SCRAPING & CRM ANALYTICS — Exact AutoSend 4x2 divided metrics grid */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E6B66]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>SCRAPING &amp; CRM ANALYTICS</span>
            </div>

            <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] text-[#3F3D39]">
                  Keep track of your overall scraping, auditing &amp; outreach activity.
                </p>
                <div className="relative">
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value as "all" | "estate")}
                    className="appearance-none rounded-lg border border-[#E2E0DC] bg-white py-1.5 pl-3 pr-7 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#363330]"
                  >
                    <option value="all">ALL AMBATTUR BBOX</option>
                    <option value="estate">ESTATE 600058 ONLY</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-2 h-3.5 w-3.5 text-[#6E6B66]" />
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#E2E0DC] bg-[#F5F4F1]">
                <div className="grid grid-cols-1 divide-y divide-[#E2E0DC] sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
                  {/* Cell 1 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#363330]" />
                        TOTAL SCRAPED
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      {(k?.totalLeads ?? 0).toLocaleString()}
                    </div>
                  </div>

                  {/* Cell 2 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rotate-45 border border-[#7A7670]" />
                        NO WEBSITE
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      {scope === "estate" && estateCount !== null
                        ? estateCount.toLocaleString()
                        : (k?.noWebsiteCount ?? 0).toLocaleString()}
                    </div>
                  </div>

                  {/* Cell 3 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#5B5CE6]" />
                        WHATSAPP READY
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      {(k?.whatsappReadyOpportunity ?? 0).toLocaleString()}
                    </div>
                  </div>

                  {/* Cell 4 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#84CC16]" />
                        SOCIAL / BROKEN
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      {((k?.socialOnlyCount ?? 0) + (k?.brokenCount ?? 0)).toLocaleString()}
                    </div>
                  </div>

                  {/* Cell 5 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
                        OUTREACH SENT
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      {(k?.outreachTotal ?? 0).toLocaleString()}
                    </div>
                  </div>

                  {/* Cell 6 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                        REPLY RATE
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      {replyRate}% <span className="text-sm font-normal text-[#8D8982]">{repliedCount}</span>
                    </div>
                  </div>

                  {/* Cell 7 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                        WON CLIENTS
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      {(k?.totalClients ?? 0).toLocaleString()}
                    </div>
                  </div>

                  {/* Cell 8 */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C5954]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#EC4899]" />
                        REVENUE (₹)
                      </span>
                      <Info className="h-3.5 w-3.5 text-[#9A968F]" />
                    </div>
                    <div className="mt-2.5 text-xl font-semibold tabular-nums text-[#1A1917]">
                      ₹{(k?.totalClientRevenue ?? 0).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <Link
                  href="/leads?noWebsiteOnly=true"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E0DC] bg-white px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#363330] shadow-xs hover:bg-[#F2F1EE]"
                >
                  VIEW LEADS &amp; FILTER NO-WEBSITE <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>

          {/* NEW ON NIZHAL + ACTION QUEUES */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E6B66]">
              <Package className="h-3.5 w-3.5" />
              <span>OPERATIONS &amp; TOP AMBATTUR SEGMENTS</span>
            </div>

            <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E0DC] pb-3.5">
                <span className="text-[13px] font-medium text-[#1A1917]">
                  High-opportunity Ambattur categories &amp; active follow-up queues
                </span>
                <div className="flex gap-2">
                  <Link
                    href="/dialer"
                    className="rounded-lg border border-[#E2E0DC] bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#363330] hover:bg-[#F2F1EE]"
                  >
                    POWER DIALER →
                  </Link>
                  <Link
                    href="/analytics"
                    className="rounded-lg border border-[#E2E0DC] bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#363330] hover:bg-[#F2F1EE]"
                  >
                    ANALYTICS
                  </Link>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Categories */}
                <div className="space-y-2.5 lg:col-span-2">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6B66]">
                    Top Categories Without Websites
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(data?.topCategories || []).slice(0, 6).map((c) => {
                      const pct = c.total > 0 ? Math.round((c.noWebsite / c.total) * 100) : 0;
                      return (
                        <Link
                          key={c.category}
                          href={`/leads?category=${encodeURIComponent(c.category)}&opportunityOnly=true`}
                          className="rounded-lg border border-[#E2E0DC] bg-white p-3 transition hover:border-[#5B5CE6]/50"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#1A1917]">{c.category}</span>
                            <span className="font-semibold text-[#5B5CE6]">
                              {c.noWebsite}/{c.total} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EFEEEC]">
                            <div
                              className="h-full rounded-full bg-[#5B5CE6]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Open Tasks & Renewals */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6B66]">
                    <span>Open Follow-Ups ({k?.openTasks ?? 0})</span>
                    <Link href="/tasks" className="text-[#5B5CE6] hover:underline">
                      VIEW ALL
                    </Link>
                  </div>
                  {tasks.length === 0 ? (
                    <div className="rounded-lg border border-[#E2E0DC] bg-white p-3 text-xs text-[#6E6B66]">
                      No pending follow-ups. Start calling in Power Dialer to schedule callbacks.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {tasks.map((t) => (
                        <div
                          key={t._id}
                          className="flex items-center justify-between rounded-lg border border-[#E2E0DC] bg-white px-3 py-2 text-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="truncate font-medium text-[#1A1917]">{t.title}</div>
                            <div className="text-[11px] text-[#7A7670]">
                              {new Date(t.dueAt).toLocaleDateString()} • {t.priority}
                            </div>
                          </div>
                          <button
                            onClick={() => t._id && completeTask(t._id)}
                            className="rounded border border-[#DCDAD5] px-2 py-0.5 text-[11px] font-medium text-[#16A34A] hover:bg-[#DCFCE7]"
                          >
                            Done
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {(data?.upcomingRenewals || []).length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs">
                      <div className="mb-1 flex items-center gap-1 font-semibold text-amber-800">
                        <AlertTriangle className="h-3.5 w-3.5" /> Renewals Due Soon
                      </div>
                      {data?.upcomingRenewals.slice(0, 3).map((r, i) => (
                        <div key={i} className="flex justify-between text-[11px] text-amber-900">
                          <span>{r.businessName}</span>
                          <span>{r.daysLeft <= 0 ? "Overdue" : `${r.daysLeft}d left`}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
