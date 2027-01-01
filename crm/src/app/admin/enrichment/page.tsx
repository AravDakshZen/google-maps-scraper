"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Contact,
  DatabaseZap,
  Download,
  Flag,
  Info,
  Mail,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  UserCheck,
  X,
} from "lucide-react";
import { DataIssueReport, EnrichmentJob, Lead } from "@/lib/types";

interface EnrichmentStats {
  totalLeads: number;
  withEmail: number;
  missingEmails: number;
  withPhone: number;
  auditedCount: number;
  uncheckedCount: number;
  noWebsiteCount: number;
}

export default function AdminEnrichmentPage() {
  const [stats, setStats] = useState<EnrichmentStats>({
    totalLeads: 3783,
    withEmail: 0,
    missingEmails: 3783,
    withPhone: 1438,
    auditedCount: 2445,
    uncheckedCount: 1338,
    noWebsiteCount: 2408,
  });
  const [jobs, setJobs] = useState<EnrichmentJob[]>([]);
  const [feedbackItems, setFeedbackItems] = useState<DataIssueReport[]>([]);
  const [auditedLeads, setAuditedLeads] = useState<Lead[]>([]);
  const [csvFiles, setCsvFiles] = useState<Array<{ name: string; rows: number; sizeKb: number }>>(
    []
  );
  const [activeTab, setActiveTab] = useState<
    "health" | "crm" | "csv" | "alerts" | "forms"
  >("health");
  const [showTour, setShowTour] = useState(true);
  const [auditing, setAuditing] = useState(false);
  const [auditMsg, setAuditMsg] = useState("");

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"workflow" | "settings">("workflow");
  const [subView, setSubView] = useState<"canvas" | "object" | "action" | "cadence">("canvas");

  const [jobActive, setJobActive] = useState(true);
  const [objectType, setObjectType] = useState<"Contacts" | "Companies" | null>(null);
  const [enrichmentType, setEnrichmentType] = useState<"job_changes" | "missing_emails" | null>(
    null
  );
  const [waterfall, setWaterfall] = useState(true);
  const [frequency, setFrequency] = useState<"Daily" | "Weekly" | "Monthly">("Weekly");
  const [recordLimit, setRecordLimit] = useState(100);
  const [cadenceSaved, setCadenceSaved] = useState(false);
  const [jobName, setJobName] = useState("India weekly audit & email refresh");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [eRes, sRes, lRes, fRes] = await Promise.all([
      fetch("/api/enrichment"),
      fetch("/api/scraper"),
      fetch("/api/leads?websiteStatus=live&limit=15"),
      fetch("/api/feedback"),
    ]);
    if (eRes.ok) {
      const d = await eRes.json();
      if (d.stats) setStats(d.stats);
      if (Array.isArray(d.jobs)) setJobs(d.jobs);
    }
    if (sRes.ok) {
      const s = await sRes.json();
      setCsvFiles(s.csvFiles || []);
    }
    if (lRes.ok) {
      const l = await lRes.json();
      setAuditedLeads(l.items || []);
    }
    if (fRes.ok) {
      const f = await fRes.json();
      setFeedbackItems(f.items || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runLiveAudit = async (limit = 10) => {
    setAuditing(true);
    setAuditMsg("");
    try {
      const res = await fetch("/api/leads/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit }),
      });
      const d = await res.json();
      setAuditMsg(
        `Audited ${d.audited ?? 0} live business URLs and saved extracted emails to MongoDB.`
      );
      await load();
    } finally {
      setAuditing(false);
    }
  };

  const syncCsv = async (filename: string) => {
    setAuditMsg(`Syncing ${filename}...`);
    const res = await fetch("/api/scraper", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename }),
    });
    if (res.ok) {
      setAuditMsg(`Successfully imported ${filename} into MongoDB.`);
      await load();
    }
  };

  const toggleJob = async (job: EnrichmentJob) => {
    await fetch("/api/enrichment", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: job._id, active: !job.active }),
    });
    await load();
  };

  const openNewDrawer = () => {
    setDrawerOpen(true);
    setDrawerTab("workflow");
    setSubView("canvas");
  };

  const saveEnrichmentJob = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/enrichment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: jobName,
          objectType: objectType || "Contacts",
          enrichmentType: enrichmentType || "missing_emails",
          waterfall,
          frequency,
          recordLimit,
        }),
      });
      if (res.ok) {
        setDrawerOpen(false);
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const emailPct =
    stats.totalLeads > 0 ? Math.round((stats.withEmail / stats.totalLeads) * 100) : 0;
  const auditedPct =
    stats.totalLeads > 0 ? Math.round((stats.auditedCount / stats.totalLeads) * 100) : 0;

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Data enrichment</h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-4 border-b border-[#E6E6E3] text-[12px]">
            {[
              { id: "health", label: "Data health center" },
              { id: "crm", label: "CRM Website Audits", badge: "Live" },
              { id: "csv", label: "CSV Sync" },
              { id: "alerts", label: "Scheduled jobs" },
              { id: "forms", label: "Flagged reports" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`inline-flex items-center gap-1.5 border-b-2 pb-2 font-medium transition ${
                  activeTab === t.id
                    ? "border-[#18181B] text-[#18181B]"
                    : "border-transparent text-[#787873] hover:text-[#18181B]"
                }`}
              >
                {t.label}
                {t.badge && (
                  <span className="rounded bg-[#E7F6ED] px-1.5 py-0.2 text-[10px] font-semibold text-[#178A52]">
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              setAuditing(true);
              try {
                const r = await fetch("/api/leads/qualify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ limit: 200 }),
                });
                const d = await r.json();
                setAuditMsg(
                  `Qualified ${d.processed ?? 0} leads for GBP weaknesses (${d.qualifiedCount ?? 0} high-opportunity).`
                );
              } finally {
                setAuditing(false);
              }
            }}
            disabled={auditing}
            className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px]"
          >
            Detect GBP Weaknesses
          </button>
          <button
            type="button"
            onClick={() => runLiveAudit(10)}
            disabled={auditing}
            className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${auditing ? "animate-spin" : ""}`} />
            {auditing ? "Auditing 10 URLs..." : "Audit 10 Unchecked URLs"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("alerts")}
            className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px]"
          >
            View scheduled jobs
            <span className="rounded bg-[#EFEFEC] px-1.5 py-0.2 text-[11px] apollo-tabular">
              {jobs.length}
            </span>
          </button>
          <button
            type="button"
            onClick={openNewDrawer}
            className="apollo-btn-lime inline-flex items-center gap-1 rounded-md px-3.5 py-1.5 text-[12px]"
          >
            Automate Enrichment <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {auditMsg && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#C6DBC3] bg-[#EEF9F2] px-3.5 py-2 text-xs text-[#178A52]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{auditMsg}</span>
        </div>
      )}

      {/* TAB: DATA HEALTH CENTER */}
      {activeTab === "health" && (
        <>
          {showTour && (
            <div className="mt-4 flex items-center justify-between rounded-lg border border-[#DCE4F5] bg-[#EEF3FD] px-4 py-2.5 text-[12px] text-[#1E3A6E]">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-[#2C65C4]" />
                <span>
                  Automate URL auditing and email discovery across all{" "}
                  {stats.totalLeads.toLocaleString()} India businesses in MongoDB.
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={openNewDrawer}
                  className="font-medium underline hover:text-[#18181B]"
                >
                  Create schedule
                </button>
                <button type="button" onClick={() => setShowTour(false)} className="text-[#52524E]">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="apollo-card mt-4 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EFEFED]">
            <div className="p-4">
              <div className="text-[11.5px] text-[#52524E]">Contact emails enriched</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[20px] font-semibold apollo-tabular">{stats.withEmail}</span>
                <span className="text-[11px] text-[#787873]">from live homepage audit</span>
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11.5px] text-[#52524E]">Contact mobile numbers enriched</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[20px] font-semibold apollo-tabular">
                  {stats.withPhone.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#787873]">Indian mobile numbers verified</span>
              </div>
            </div>
          </div>

          {/* 3 Donut Chart Cards */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="apollo-card p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  Website URL Audit
                  <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[10px] font-normal text-[#52524E]">
                    CRM &amp; Nizhal data
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <div
                    className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
                    style={{ background: `conic-gradient(#3B6FD8 ${auditedPct}%, #E5E7EB 0)` }}
                  >
                    <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-white text-center">
                      <span className="text-[13px] font-semibold apollo-tabular">
                        {auditedPct}%
                      </span>
                      <span className="text-[10px] text-[#787873]">Audited</span>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-[11.5px] text-[#52524E]">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#3B6FD8]" />
                      <span>{auditedPct}% URLs classified</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#D4D4CF]" />
                      <span>{stats.uncheckedCount.toLocaleString()} unchecked URLs</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <Link
                  href="/admin/people"
                  className="apollo-btn-outline rounded-md px-2.5 py-1 text-[11.5px]"
                >
                  View contacts
                </Link>
                <button
                  type="button"
                  onClick={() => runLiveAudit(10)}
                  className="apollo-btn-outline rounded-md px-2.5 py-1 text-[11.5px]"
                >
                  Audit 10 Now
                </button>
              </div>
            </div>

            <div className="apollo-card p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  Records Processed
                  <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[10px] font-normal text-[#52524E]">
                    Self-hosted
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <div
                    className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
                    style={{ background: "conic-gradient(#3B6FD8 75%, #E5E7EB 0)" }}
                  >
                    <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-white text-center px-1">
                      <span className="text-[12px] font-semibold apollo-tabular">
                        {stats.auditedCount.toLocaleString()}
                      </span>
                      <span className="text-[9px] text-[#787873]">Audited</span>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-[11.5px] text-[#52524E]">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#3B6FD8]" />
                      <span>Local Go scraper + HTTP crawler</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#D4D4CF]" />
                      <span>₹0 external API fees</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <Link
                  href="/admin/settings?tab=usage"
                  className="apollo-btn-outline rounded-md px-2.5 py-1 text-[11.5px]"
                >
                  View MongoDB usage
                </Link>
              </div>
            </div>

            <div className="apollo-card p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  Missing emails
                  <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[10px] font-normal text-[#52524E]">
                    CRM &amp; Nizhal data
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <div
                    className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
                    style={{ background: `conic-gradient(#3B6FD8 ${emailPct}%, #E5E7EB 0)` }}
                  >
                    <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-white text-center">
                      <span className="text-[13px] font-semibold apollo-tabular">{emailPct}%</span>
                      <span className="text-[10px] text-[#787873]">Found</span>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-[11.5px] text-[#52524E]">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#3B6FD8]" />
                      <span>{stats.withEmail} emails discovered</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#D4D4CF]" />
                      <span>{stats.missingEmails.toLocaleString()} awaiting audit</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <Link
                  href="/admin/people?noWebsiteOnly=true"
                  className="apollo-btn-outline rounded-md px-2.5 py-1 text-[11.5px]"
                >
                  View contacts
                </Link>
                <button
                  type="button"
                  onClick={openNewDrawer}
                  className="apollo-btn-outline rounded-md px-2.5 py-1 text-[11.5px]"
                >
                  Schedule
                </button>
              </div>
            </div>
          </div>

          {/* Bottom 2-Column Activity + CRM Status */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="apollo-card lg:col-span-7 p-5">
              <div className="flex items-center gap-2 text-[13px] font-semibold">
                Enrichment job activity
                <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[10px] font-normal text-[#52524E]">
                  CRM &amp; Nizhal data
                </span>
              </div>

              {jobs.length === 0 ? (
                <div className="py-10 text-center">
                  {/* Minimal S-curve node workflow graphic */}
                  <div className="mx-auto flex items-center justify-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]">
                      <DatabaseZap className="h-4 w-4" />
                    </span>
                    <div className="h-0.5 w-12 bg-gradient-to-r from-[#8B5CF6] to-[#178A52]" />
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#ECFDF5] text-[#178A52]">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="mt-4 text-[13px] font-semibold">No enrichment activities yet</div>
                  <p className="mt-1 text-[11.5px] text-[#787873]">
                    Schedule enrichment jobs to audit live URLs and monitor their progress.
                  </p>
                  <button
                    type="button"
                    onClick={openNewDrawer}
                    className="apollo-btn-lime mt-4 rounded-md px-4 py-1.5 text-[12px]"
                  >
                    Create scheduled enrichment
                  </button>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {jobs.map((j) => (
                    <div
                      key={j._id}
                      className="flex items-center justify-between rounded-lg border border-[#EFEFED] px-3.5 py-2.5 text-[12px]"
                    >
                      <div>
                        <div className="font-medium text-[#18181B]">
                          {j.createdBy} created &ldquo;{j.name}&rdquo;
                        </div>
                        <div className="text-[11px] text-[#787873]">
                          {j.objectType} · {j.enrichmentType} · {j.frequency} (limit {j.recordLimit})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => runLiveAudit(Math.min(20, j.recordLimit))}
                        className="apollo-btn-outline rounded px-2.5 py-1 text-[11px]"
                      >
                        Run batch now
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="apollo-card lg:col-span-5 p-5 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-[13px] font-semibold">
                CRM status
                <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[10px] font-normal text-[#52524E]">
                  MongoDB
                </span>
              </div>

              <div className="py-6 text-center">
                <div className="mx-auto flex items-end justify-center gap-1.5 h-10">
                  <span className="w-2.5 h-4 rounded-sm bg-[#D9F99D]" />
                  <span className="w-2.5 h-7 rounded-sm bg-[#84CC16]" />
                  <span className="w-2.5 h-10 rounded-sm bg-[#2D6A4F]" />
                </div>
                <div className="mt-3 text-[13px] font-semibold">MongoDB nizhal_crm Live</div>
                <p className="mx-auto mt-1 max-w-[270px] text-[11.5px] text-[#787873]">
                  {stats.totalLeads.toLocaleString()} records indexed. Export backups or configure
                  webhooks anytime.
                </p>
                <Link
                  href="/admin/settings"
                  className="apollo-btn-lime mt-4 inline-flex items-center gap-1 rounded-md px-4 py-1.5 text-[12px]"
                >
                  Open Settings <ChevronDown className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB: CRM WEBSITE AUDITS */}
      {activeTab === "crm" && (
        <div className="apollo-card mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EFEFED] px-4 py-3 text-xs">
            <span className="font-semibold">Recent Live Audited Business Websites</span>
            <button
              type="button"
              onClick={() => runLiveAudit(15)}
              disabled={auditing}
              className="apollo-btn-lime rounded px-3 py-1"
            >
              {auditing ? "Auditing..." : "Audit 15 Unchecked Websites"}
            </button>
          </div>
          <div className="divide-y divide-[#EFEFED] text-xs">
            {auditedLeads.map((l) => (
              <div key={l._id} className="flex items-center justify-between px-4 py-2.5">
                <div>
                  <Link href={`/admin/people/${l._id}`} className="font-medium hover:underline">
                    {l.title}
                  </Link>
                  <div className="text-[11px] text-[#787873]">{l.website}</div>
                </div>
                <div className="text-right">
                  <span className="rounded bg-[#EEF9F2] px-2 py-0.5 text-[10.5px] text-[#178A52]">
                    {l.auditDetails?.httpStatus || "LIVE"}
                  </span>
                  {l.emails?.length > 0 && (
                    <div className="mt-0.5 text-[11px] text-[#52524E]">{l.emails[0]}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CSV SYNC */}
      {activeTab === "csv" && (
        <div className="apollo-card mt-4 p-4 space-y-2 text-xs">
          <div className="text-[13px] font-semibold">gmaps-output/ CSV Datasets</div>
          {csvFiles.map((f) => (
            <div
              key={f.name}
              className="flex items-center justify-between rounded-lg border border-[#EFEFED] px-3.5 py-2.5"
            >
              <div>
                <div className="font-medium">{f.name}</div>
                <div className="text-[11px] text-[#787873] apollo-tabular">
                  {f.rows.toLocaleString()} rows · {f.sizeKb} KB
                </div>
              </div>
              <button
                type="button"
                onClick={() => syncCsv(f.name)}
                className="apollo-btn-lime inline-flex items-center gap-1 rounded px-3 py-1 text-[11.5px]"
              >
                <Download className="h-3 w-3" /> Sync into MongoDB
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB: SCHEDULED JOBS */}
      {activeTab === "alerts" && (
        <div className="apollo-card mt-4 p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold">Scheduled Enrichment Jobs ({jobs.length})</span>
            <button onClick={openNewDrawer} className="apollo-btn-lime rounded px-3 py-1">
              + New Job
            </button>
          </div>
          {jobs.length === 0 ? (
            <div className="py-6 text-center text-[#787873]">No scheduled jobs yet.</div>
          ) : (
            jobs.map((j) => (
              <div
                key={j._id}
                className="flex items-center justify-between rounded-lg border border-[#EFEFED] px-3.5 py-2.5"
              >
                <div>
                  <div className="font-semibold">{j.name}</div>
                  <div className="text-[11px] text-[#787873]">
                    {j.objectType} · {j.enrichmentType} · {j.frequency} (limit {j.recordLimit})
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => runLiveAudit(Math.min(15, j.recordLimit))}
                    className="apollo-btn-outline rounded px-2.5 py-1 text-[11px]"
                  >
                    Run Batch Now
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleJob(j)}
                    className="apollo-btn-outline inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px]"
                  >
                    {j.active ? (
                      <>
                        <Pause className="h-3 w-3" /> Active
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" /> Paused
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: FLAGGED DATA FEEDBACK REPORTS */}
      {activeTab === "forms" && (
        <div className="apollo-card mt-4 p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <Flag className="h-4 w-4 text-[#787873]" /> Flagged Data Issue Reports (
            {feedbackItems.length})
          </div>
          {feedbackItems.length === 0 ? (
            <div className="py-6 text-center text-[#787873]">
              No inaccurate contact feedback reported yet.
            </div>
          ) : (
            feedbackItems.map((fb) => (
              <div key={fb._id} className="rounded-lg border border-[#EFEFED] p-3">
                <div className="font-semibold">{fb.leadTitle}</div>
                <div className="text-[11px] text-[#52524E]">
                  {fb.companyInaccurate ? `Company correction: ${fb.correctCompany || "flagged"} · ` : ""}
                  {fb.jobTitleInaccurate ? "Category flagged · " : ""}
                  {fb.notes}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SLIDE-OVER SCHEDULED ENRICHMENT DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/25">
          <div className="flex h-full w-full max-w-[440px] flex-col border-l border-[#E6E6E3] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFEFED] px-4 py-3">
              {subView === "canvas" ? (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setJobActive((v) => !v)}
                    className={`h-5 w-9 rounded-full p-0.5 transition ${
                      jobActive ? "bg-[#178A52]" : "bg-[#D4D4CF]"
                    }`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white transition ${
                        jobActive ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                  <span className="text-[13px] font-semibold">New enrichment job</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSubView("canvas")}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {subView === "object"
                    ? "Define object to enrich"
                    : subView === "action"
                      ? "Select enrichment type"
                      : "Cadence"}
                </button>
              )}

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="text-[#787873] hover:text-[#18181B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {subView === "canvas" && (
              <div className="flex gap-5 border-b border-[#EFEFED] px-4 text-[12px]">
                <button
                  type="button"
                  onClick={() => setDrawerTab("workflow")}
                  className={`border-b-2 py-2.5 font-medium ${
                    drawerTab === "workflow"
                      ? "border-[#18181B] text-[#18181B]"
                      : "border-transparent text-[#787873]"
                  }`}
                >
                  ① Workflow
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab("settings")}
                  className={`border-b-2 py-2.5 font-medium ${
                    drawerTab === "settings"
                      ? "border-[#18181B] text-[#18181B]"
                      : "border-transparent text-[#787873]"
                  }`}
                >
                  ② Settings
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto">
              {subView === "canvas" && drawerTab === "workflow" && (
                <div
                  className="h-full p-5 space-y-3"
                  style={{
                    backgroundImage: "radial-gradient(#D8D8D2 1px, transparent 1px)",
                    backgroundSize: "14px 14px",
                  }}
                >
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE6FC] px-2.5 py-0.5 text-[11px] font-medium text-[#2C65C4]">
                    When this happens
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubView("object")}
                    className="apollo-card flex w-full items-center justify-between p-3.5 text-left hover:border-[#BDBDB6]"
                  >
                    {objectType ? (
                      <div className="flex items-center gap-2 text-[12.5px]">
                        <Contact className="h-4 w-4 text-[#787873]" />
                        <span>Object is</span>
                        <span className="rounded bg-[#FCE7F3] px-2 py-0.5 text-[11px] font-medium text-[#9D174D]">
                          {objectType}
                        </span>
                      </div>
                    ) : (
                      <span className="mx-auto flex items-center gap-1.5 text-[12.5px] font-medium text-[#18181B]">
                        <Plus className="h-3.5 w-3.5" /> Define object to enrich
                      </span>
                    )}
                  </button>

                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE6FC] px-2.5 py-0.5 text-[11px] font-medium text-[#2C65C4]">
                    Then do this action
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubView("action")}
                    className="apollo-card flex w-full items-center gap-3 p-3.5 text-left hover:border-[#BDBDB6]"
                  >
                    {enrichmentType ? (
                      <>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EDE9FE] text-[#6D28D9]">
                          <DatabaseZap className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-[12.5px] font-semibold">
                            {enrichmentType === "missing_emails"
                              ? "Enrich missing emails"
                              : "Track job & website changes"}
                          </div>
                          <div className="text-[11px] text-[#787873]">
                            Source: Nizhal{waterfall ? " + Waterfall" : ""}
                          </div>
                        </div>
                      </>
                    ) : (
                      <span className="mx-auto flex items-center gap-1.5 text-[12.5px] font-medium text-[#787873]">
                        <Plus className="h-3.5 w-3.5" /> Select enrichment type
                      </span>
                    )}
                  </button>

                  <div className="apollo-card flex w-full items-center justify-center gap-1.5 p-3.5 text-[12.5px] text-[#787873]">
                    <SlidersHorizontal className="h-3.5 w-3.5" /> Set filters (Optional)
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubView("cadence")}
                    className="apollo-card flex w-full items-center gap-3 p-3.5 text-left hover:border-[#BDBDB6]"
                  >
                    {cadenceSaved ? (
                      <>
                        <CalendarClock className="h-4 w-4 text-[#52524E]" />
                        <div>
                          <div className="text-[12.5px] font-semibold">Cadence</div>
                          <div className="text-[11px] text-[#787873]">
                            Scan {frequency.toLowerCase()} with a limit of {recordLimit} records.
                          </div>
                        </div>
                      </>
                    ) : (
                      <span className="mx-auto flex items-center gap-1.5 text-[12.5px] font-medium text-[#787873]">
                        <Plus className="h-3.5 w-3.5" /> Set cadence
                      </span>
                    )}
                  </button>
                </div>
              )}

              {subView === "object" && (
                <div className="p-5 space-y-3">
                  <div className="text-[12px] font-medium text-[#52524E]">
                    Select object to enrich
                  </div>
                  {(["Contacts", "Companies"] as const).map((obj) => (
                    <button
                      key={obj}
                      type="button"
                      onClick={() => setObjectType(obj)}
                      className={`flex w-full items-center justify-between rounded-lg border p-3.5 text-left transition ${
                        (objectType || "Contacts") === obj
                          ? "border-[#C8C1B8] bg-[#FAF6F2]"
                          : "border-[#E6E6E3] bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-[12.5px] font-medium">
                        <input
                          type="radio"
                          checked={(objectType || "Contacts") === obj}
                          readOnly
                          className="accent-[#18181B]"
                        />
                        {obj}
                      </span>
                      <Contact className="h-4 w-4 text-[#9D174D]" />
                    </button>
                  ))}
                </div>
              )}

              {subView === "action" && (
                <div className="p-5 space-y-4">
                  <div>
                    <div className="text-[12px] font-medium text-[#52524E]">Enrichment type</div>
                    <div className="mt-2 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setEnrichmentType("job_changes")}
                        className={`flex w-full items-start justify-between rounded-lg border p-3.5 text-left ${
                          enrichmentType === "job_changes"
                            ? "border-[#C8C1B8] bg-[#FAF6F2]"
                            : "border-[#E6E6E3]"
                        }`}
                      >
                        <div>
                          <div className="text-[12.5px] font-semibold">Job &amp; Site changes</div>
                          <div className="text-[11px] text-[#787873]">
                            Re-audit saved Nizhal business URLs for changes
                          </div>
                        </div>
                        <UserCheck className="h-4 w-4 text-[#2C65C4]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEnrichmentType("missing_emails")}
                        className={`flex w-full items-start justify-between rounded-lg border p-3.5 text-left ${
                          (enrichmentType || "missing_emails") === "missing_emails"
                            ? "border-[#C8C1B8] bg-[#FAF6F2]"
                            : "border-[#E6E6E3]"
                        }`}
                      >
                        <div>
                          <div className="text-[12.5px] font-semibold">Missing emails</div>
                          <div className="text-[11px] text-[#787873]">
                            Crawl business websites and extract verified emails
                          </div>
                        </div>
                        <Mail className="h-4 w-4 text-[#D97706]" />
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E6E6E3] p-3.5 space-y-3 text-[12px]">
                    <div className="font-semibold">Email enrichment</div>
                    <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                      <div>
                        <div className="text-[#787873]">Data source</div>
                        <div className="font-medium">Nizhal</div>
                      </div>
                      <div>
                        <div className="text-[#787873]">Credit usage</div>
                        <div className="font-medium">Self-hosted</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#EFEFED] pt-2.5">
                      <label className="flex items-center gap-2 text-[11.5px]">
                        <input
                          type="checkbox"
                          checked={waterfall}
                          onChange={(e) => setWaterfall(e.target.checked)}
                          className="accent-[#18181B]"
                        />
                        Crawl contact &amp; about pages
                      </label>
                      <Settings className="h-3.5 w-3.5 text-[#787873]" />
                    </div>
                  </div>
                </div>
              )}

              {subView === "cadence" && (
                <div className="p-5 space-y-4 text-[12px]">
                  <div className="rounded-lg border border-[#E6E6E3] p-3.5 space-y-2">
                    <div className="font-semibold">Frequency</div>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value as typeof frequency)}
                      className="w-full rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="Weekly">Weekly</option>
                      <option value="Daily">Daily</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>

                  <div className="rounded-lg border border-[#E6E6E3] p-3.5 space-y-2">
                    <div className="font-semibold">Set a record limit</div>
                    <input
                      type="number"
                      max={6000}
                      min={10}
                      value={recordLimit}
                      onChange={(e) => setRecordLimit(Number(e.target.value))}
                      className="w-full rounded-md border border-[#2C65C4] px-2.5 py-1.5 text-xs apollo-tabular outline-none"
                    />
                    <div className="text-[11px] text-[#787873]">Max records: 6000</div>
                  </div>
                </div>
              )}

              {subView === "canvas" && drawerTab === "settings" && (
                <div className="p-5">
                  <div className="rounded-lg border border-[#E6E6E3] p-4 space-y-2">
                    <div className="text-[13px] font-semibold">Basic info</div>
                    <label className="block text-[11.5px] text-[#52524E]">
                      Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={jobName}
                      onChange={(e) => setJobName(e.target.value)}
                      className="w-full rounded-md border border-[#2C65C4] px-3 py-1.5 text-xs outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#EFEFED] px-4 py-3">
              {subView === "object" && (
                <>
                  <button
                    type="button"
                    onClick={() => setSubView("canvas")}
                    className="apollo-btn-outline rounded-md px-3 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!objectType) setObjectType("Contacts");
                      setSubView("canvas");
                    }}
                    className="apollo-btn-lime rounded-md px-3 py-1.5 text-xs"
                  >
                    Save object
                  </button>
                </>
              )}

              {subView === "action" && (
                <>
                  <button
                    type="button"
                    onClick={() => setSubView("canvas")}
                    className="apollo-btn-outline rounded-md px-3 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!enrichmentType) setEnrichmentType("missing_emails");
                      setSubView("canvas");
                    }}
                    className="apollo-btn-lime rounded-md px-3 py-1.5 text-xs"
                  >
                    Save action
                  </button>
                </>
              )}

              {subView === "cadence" && (
                <>
                  <button
                    type="button"
                    onClick={() => setSubView("canvas")}
                    className="apollo-btn-outline rounded-md px-3 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCadenceSaved(true);
                      setSubView("canvas");
                    }}
                    className="apollo-btn-lime rounded-md px-3 py-1.5 text-xs"
                  >
                    Save cadence
                  </button>
                </>
              )}

              {subView === "canvas" && drawerTab === "workflow" && (
                <button
                  type="button"
                  onClick={() => setDrawerTab("settings")}
                  className="apollo-btn-lime rounded-md px-3.5 py-1.5 text-xs"
                >
                  Next: Settings
                </button>
              )}

              {subView === "canvas" && drawerTab === "settings" && (
                <>
                  <button
                    type="button"
                    onClick={() => setDrawerTab("workflow")}
                    className="apollo-btn-outline rounded-md px-3 py-1.5 text-xs"
                  >
                    Back to workflow
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveEnrichmentJob}
                    className="apollo-btn-lime rounded-md px-3.5 py-1.5 text-xs"
                  >
                    {saving ? "Saving..." : "Save enrichment job"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
