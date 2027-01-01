"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Coins,
  DatabaseZap,
  ExternalLink,
  Search,
  Send,
  Sparkles,
} from "lucide-react";

interface TaskItem {
  id: string;
  labelPrefix: string;
  labelRest: string;
  cta: string;
  href: string;
  primary?: boolean;
}

interface TaskGroup {
  id: string;
  title: string;
  reward: string;
  subtitle: string;
  items: TaskItem[];
}

const GROUPS: TaskGroup[] = [
  {
    id: "prospects",
    title: "Start reaching the right prospects",
    reward: "Earn 30 credits",
    subtitle: "Find people and companies that match your ideal customer profile",
    items: [
      {
        id: "t1",
        labelPrefix: "Save a contact",
        labelRest: "to start building your pipeline",
        cta: "Save a prospect",
        href: "/admin/people",
        primary: true,
      },
      {
        id: "t2",
        labelPrefix: "Save a mobile number",
        labelRest: "to reach people by phone or WhatsApp",
        cta: "Find numbers",
        href: "/admin/people?whatsappReady=true",
      },
      {
        id: "t3",
        labelPrefix: "Create a list",
        labelRest: "to keep your prospects organized",
        cta: "Create a list",
        href: "/admin/lists?new=1",
      },
      {
        id: "t4",
        labelPrefix: "Save target companies",
        labelRest: "to find decision makers inside Ambattur Industrial Estate",
        cta: "Save a company",
        href: "/admin/companies",
      },
      {
        id: "t5",
        labelPrefix: "Save your search",
        labelRest: "and schedule weekly data enrichment alerts",
        cta: "Set up alert",
        href: "/admin/enrichment",
      },
      {
        id: "t6",
        labelPrefix: "Configure workspace & role",
        labelRest: "to customize Ambattur lead scoring and outreach targets",
        cta: "Run setup",
        href: "/admin/onboarding",
      },
    ],
  },
  {
    id: "inbox",
    title: "Get your inbox ready to send",
    reward: "Earn 15 credits",
    subtitle: "Make sure your emails and WhatsApp pitches land reliably",
    items: [
      {
        id: "t7",
        labelPrefix: "Connect your email",
        labelRest: "to send, track and manage outreach",
        cta: "Connect inbox",
        href: "/admin/onboarding?step=email",
        primary: true,
      },
      {
        id: "t8",
        labelPrefix: "Review sender limits",
        labelRest: "and verify DND suppression health",
        cta: "Check health",
        href: "/admin/email-health",
      },
      {
        id: "t9",
        labelPrefix: "Review your company profile",
        labelRest: "to personalize GST proposals and templates",
        cta: "Start setup",
        href: "/admin/settings",
      },
    ],
  },
  {
    id: "scale",
    title: "Scale your outreach",
    reward: "Earn 15 credits",
    subtitle: "Send personalized multi-touch pitches at scale",
    items: [
      {
        id: "t10",
        labelPrefix: "Create a sequence",
        labelRest: "to automate multi-touch follow ups",
        cta: "Create sequence",
        href: "/admin/sequences",
        primary: true,
      },
      {
        id: "t11",
        labelPrefix: "Explore no-website leads",
        labelRest: "ready for website demo outreach",
        cta: "Open People",
        href: "/admin/people?noWebsiteOnly=true",
      },
      {
        id: "t12",
        labelPrefix: "Run live URL auditor",
        labelRest: "to classify unchecked websites and extract emails",
        cta: "Run audit",
        href: "/admin/enrichment",
      },
    ],
  },
  {
    id: "meetings",
    title: "Turn activity into meetings",
    reward: "Earn 10 credits",
    subtitle: "Make it easy for prospects to approve proposals",
    items: [
      {
        id: "t13",
        labelPrefix: "Manage deals pipeline",
        labelRest: "with GST proposals & advance tracking",
        cta: "View Deals",
        href: "/admin/deals",
        primary: true,
      },
      {
        id: "t14",
        labelPrefix: "Schedule your next demo call",
        labelRest: "with a qualified lead",
        cta: "Open Meetings",
        href: "/admin/meetings",
      },
    ],
  },
];

export default function AdminHomePage() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({
    prospects: true,
    inbox: true,
    scale: false,
    meetings: false,
  });
  const [viewMode, setViewMode] = useState<"checklist" | "metrics">("checklist");
  const [liveCount, setLiveCount] = useState<{
    totalLeads: number;
    noWebsite: number;
    whatsappReady: number;
    outreachTotal: number;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nizhal_apollo_checklist");
      if (saved) setChecked(JSON.parse(saved));
    } catch {
      // ignore
    }
    fetch("/api/analytics")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.kpis) {
          setLiveCount({
            totalLeads: d.kpis.totalLeads || 0,
            noWebsite: d.kpis.noWebsiteCount || 0,
            whatsappReady: d.kpis.whatsappReadyOpportunity || 0,
            outreachTotal: d.kpis.outreachTotal || 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  const toggleItem = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem("nizhal_apollo_checklist", JSON.stringify(next));
        window.dispatchEvent(new Event("nizhal-checklist-updated"));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const totalItems = GROUPS.reduce((acc, g) => acc + g.items.length, 0);
  const completedCount = Object.values(checked).filter(Boolean).length;
  const pct = Math.max(2, Math.round((completedCount / totalItems) * 100));

  return (
    <div className="min-h-full bg-[#F7F7F6] px-6 py-7">
      <div className="mx-auto max-w-[800px]">
        {/* Header Row — exact 1-row Apollo alignment */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[19px] font-semibold tracking-tight text-[#18181B]">
              Get started with Nizhal
            </h1>
            <p className="mt-1 text-[12.5px] text-[#52524E]">
              Complete these tasks in your first 14 days to{" "}
              <strong className="font-semibold text-[#18181B]">earn up to 70 credits</strong> and
              start reaching prospects and booking meetings
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setViewMode((v) => (v === "checklist" ? "metrics" : "checklist"))
            }
            className="apollo-btn-outline shrink-0 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-[12px]"
          >
            <span>{viewMode === "checklist" ? "Getting started" : "Live Ambattur KPIs"}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#787873]" />
          </button>
        </div>

        {/* Slim Green Top Progress Track */}
        <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-[#E0E0DC]">
          <div
            className="h-full rounded-full bg-[#2D6A4F] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Optional Live MongoDB KPI Strip */}
        {viewMode === "metrics" && liveCount && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="apollo-card p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#787873]">Total Scraped</div>
              <div className="mt-1 text-xl font-semibold apollo-tabular">
                {liveCount.totalLeads.toLocaleString()}
              </div>
            </div>
            <div className="apollo-card p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#787873]">No Website</div>
              <div className="mt-1 text-xl font-semibold apollo-tabular">
                {liveCount.noWebsite.toLocaleString()}
              </div>
            </div>
            <div className="apollo-card p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#787873]">WhatsApp Ready</div>
              <div className="mt-1 text-xl font-semibold apollo-tabular">
                {liveCount.whatsappReady.toLocaleString()}
              </div>
            </div>
            <div className="apollo-card p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#787873]">Outreach Sent</div>
              <div className="mt-1 text-xl font-semibold apollo-tabular">
                {liveCount.outreachTotal.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* Task Group Cards */}
        <div className="mt-5 space-y-3.5">
          {GROUPS.map((group) => {
            const isOpen = open[group.id] ?? false;
            const groupDone = group.items.filter((it) => checked[it.id]).length;
            return (
              <div key={group.id} className="apollo-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen((p) => ({ ...p, [group.id]: !isOpen }))}
                  className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-[#FBFBF9] transition"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold text-[#18181B]">
                        {group.title}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECECE9] px-2.5 py-0.5 text-[11px] font-medium text-[#4A4A47]">
                        <Coins className="h-3 w-3 text-[#787873]" />
                        {group.reward}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#787873]">{group.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-2 text-[12px] text-[#52524E] apollo-tabular shrink-0">
                    <span>
                      {groupDone} of {group.items.length} completed
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-[#787873]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#787873]" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="divide-y divide-[#EFEFED] border-t border-[#EFEFED]">
                    {group.items.map((item) => {
                      const isChecked = Boolean(checked[item.id]);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#FBFBF9] transition"
                        >
                          <label className="flex cursor-pointer items-center gap-3 text-[13px]">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleItem(item.id)}
                              className="h-4 w-4 rounded border-[#C8C8C2] accent-[#2D6A4F]"
                            />
                            <span className={isChecked ? "line-through text-[#787873]" : ""}>
                              <strong className="font-semibold text-[#18181B]">
                                {item.labelPrefix}
                              </strong>{" "}
                              <span className="text-[#52524E]">{item.labelRest}</span>
                            </span>
                          </label>

                          <Link
                            href={item.href}
                            className={`shrink-0 rounded-md px-3 py-1.5 text-[12px] font-medium ${
                              item.primary ? "apollo-btn-lime" : "apollo-btn-outline"
                            }`}
                          >
                            {item.cta}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* More Resources Section */}
        <div className="mt-8 pb-8">
          <h2 className="text-[15px] font-semibold text-[#18181B]">
            More resources to help you master Nizhal
          </h2>
          <p className="mt-0.5 text-[12px] text-[#787873]">
            Launch key workflows to search Ambattur leads, audit URLs, and manage sequences.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <Link
              href="/admin/people"
              className="apollo-card group overflow-hidden p-3.5 transition hover:border-[#D0D0CA]"
            >
              <div className="flex h-24 flex-col justify-between rounded-lg border border-[#EFEFED] bg-[#FBFBF9] p-3">
                <div className="flex items-center justify-between text-[10px] text-[#787873]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#18181B]">
                    <Search className="h-3 w-3" /> Find people
                  </span>
                  <span className="rounded bg-[#EBF212] px-1.5 py-0.5 font-medium text-[#18181B]">
                    {liveCount ? liveCount.noWebsite.toLocaleString() : "2,408"}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2 w-4/5 rounded bg-[#E6E6E3]" />
                  <div className="h-2 w-3/5 rounded bg-[#EFEFED]" />
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-[#18181B]">
                  Search Ambattur leads
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[#787873]" />
              </div>
              <p className="mt-0.5 text-[11px] text-[#787873]">
                Filter Google Maps prospects without websites.
              </p>
            </Link>

            <Link
              href="/admin/enrichment"
              className="apollo-card group overflow-hidden p-3.5 transition hover:border-[#D0D0CA]"
            >
              <div className="flex h-24 flex-col justify-between rounded-lg border border-[#DCE4F5] bg-[#EEF3FD] p-3">
                <div className="flex items-center justify-between text-[10px] text-[#2C65C4]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <DatabaseZap className="h-3 w-3" /> Enrichment
                  </span>
                  <span className="font-semibold">HTTP + SSL</span>
                </div>
                <div className="flex items-end gap-1.5 h-8">
                  <div className="h-4 w-3 rounded-sm bg-[#93B4F2]" />
                  <div className="h-6 w-3 rounded-sm bg-[#5B8BE9]" />
                  <div className="h-8 w-3 rounded-sm bg-[#2C65C4]" />
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-[#18181B]">
                  Automated URL audit
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[#787873]" />
              </div>
              <p className="mt-0.5 text-[11px] text-[#787873]">
                Extract homepage emails &amp; check broken sites.
              </p>
            </Link>

            <Link
              href="/admin/sequences"
              className="apollo-card group overflow-hidden p-3.5 transition hover:border-[#D0D0CA]"
            >
              <div className="flex h-24 flex-col justify-between rounded-lg border border-[#ECEAD9] bg-[#FAF8EC] p-3">
                <div className="flex items-center justify-between text-[10px] text-[#52524E]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#18181B]">
                    <Send className="h-3 w-3" /> Sequences
                  </span>
                  <Sparkles className="h-3 w-3 text-[#2D6A4F]" />
                </div>
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span className="rounded bg-white px-1.5 py-0.5 border border-[#E6E6E3]">WA</span>
                  <span className="text-[#787873]">&rarr;</span>
                  <span className="rounded bg-white px-1.5 py-0.5 border border-[#E6E6E3]">Call</span>
                  <span className="text-[#787873]">&rarr;</span>
                  <span className="rounded bg-[#EBF212] px-1.5 py-0.5 font-medium">Deal</span>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-[#18181B]">
                  Multi-step outreach
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[#787873]" />
              </div>
              <p className="mt-0.5 text-[11px] text-[#787873]">
                Automate WhatsApp, call &amp; email follow ups.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
