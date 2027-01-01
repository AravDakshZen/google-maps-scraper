"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, GitBranch, Play, RefreshCw } from "lucide-react";
import { EnrichmentJob, ScrapeJobRecord } from "@/lib/types";

export default function AdminWorkflowsPage() {
  const [jobs, setJobs] = useState<ScrapeJobRecord[]>([]);
  const [csvFiles, setCsvFiles] = useState<Array<{ name: string; rows: number; sizeKb: number }>>([]);
  const [enrichJobs, setEnrichJobs] = useState<EnrichmentJob[]>([]);
  const [online, setOnline] = useState(false);
  const [keywords, setKeywords] = useState("CNC machining\nFabrication works");
  const [bbox, setBbox] = useState("13.0830,80.1500,13.1130,80.1800");
  const [toast, setToast] = useState("");

  const load = async () => {
    const [sRes, eRes] = await Promise.all([fetch("/api/scraper"), fetch("/api/enrichment")]);
    if (sRes.ok) {
      const s = await sRes.json();
      setJobs(s.jobs || []);
      setCsvFiles(s.csvFiles || []);
      setOnline(Boolean(s.webrunnerOnline));
    }
    if (eRes.ok) {
      const e = await eRes.json();
      setEnrichJobs(e.jobs || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const launchScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/scraper", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `Ambattur Grid Scrape ${new Date().toLocaleTimeString()}`,
        bbox,
        cellKm: 1.0,
        depth: 4,
        concurrency: 4,
        keywords: keywords.split("\n").filter(Boolean),
      }),
    });
    if (res.ok) {
      setToast("Grid scrape job launched & queued to import into MongoDB.");
      await load();
    }
  };

  const syncCsv = async (filename: string) => {
    const res = await fetch("/api/scraper", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename }),
    });
    if (res.ok) {
      setToast(`Synced ${filename} into MongoDB leads collection.`);
      await load();
    }
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Workflows &amp; Grid Scraper</h1>
          <p className="text-[12px] text-[#787873]">
            Automated Google Maps scraping workflows &amp; scheduled enrichment triggers
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              online
                ? "border-[#C6DBC3] bg-[#EEF9F2] text-[#178A52]"
                : "border-[#E6E6E3] bg-white text-[#787873]"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${online ? "bg-[#178A52]" : "bg-[#9CA3AF]"}`} />
            Go Scraper (:8080) {online ? "Online" : "Offline"}
          </span>
          <button onClick={load} className="apollo-btn-outline rounded-md p-1.5">
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="mt-3 rounded-lg border border-[#C6DBC3] bg-[#EEF9F2] px-3.5 py-2 text-xs text-[#178A52]">
          {toast}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <form onSubmit={launchScrape} className="apollo-card lg:col-span-6 p-4 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <GitBranch className="h-4 w-4 text-[#52524E]" /> Launch Google Maps Grid Workflow
          </div>
          <div>
            <label className="block text-[11px] text-[#787873]">Bounding Box (lat/lon)</label>
            <input
              value={bbox}
              onChange={(e) => setBbox(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-1.5 outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#787873]">Keywords (one per line)</label>
            <textarea
              rows={3}
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D4D4CF] p-2.5 outline-none"
            />
          </div>
          <button
            type="submit"
            className="apollo-btn-lime inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 font-medium"
          >
            <Play className="h-3.5 w-3.5" /> Run Grid Scrape
          </button>
        </form>

        <div className="apollo-card lg:col-span-6 p-4 space-y-3 text-xs">
          <div className="text-[13px] font-semibold">Local Output CSVs (gmaps-output/)</div>
          <div className="divide-y divide-[#EFEFED]">
            {csvFiles.map((f) => (
              <div key={f.name} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium">{f.name}</div>
                  <div className="text-[11px] text-[#787873] apollo-tabular">
                    {f.rows.toLocaleString()} rows · {f.sizeKb} KB
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => syncCsv(f.name)}
                  className="apollo-btn-outline inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px]"
                >
                  <Download className="h-3 w-3" /> Sync to MongoDB
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="apollo-card p-4 text-xs">
          <div className="text-[13px] font-semibold mb-2">Recent Scrape Jobs ({jobs.length})</div>
          {jobs.length === 0 ? (
            <div className="text-[#787873]">No scrape jobs triggered from UI yet.</div>
          ) : (
            <div className="divide-y divide-[#EFEFED]">
              {jobs.slice(0, 6).map((j) => (
                <div key={j._id} className="flex justify-between py-2">
                  <span>{j.name}</span>
                  <span className="apollo-tabular text-[#787873]">
                    {j.rowsScraped} rows · {j.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="apollo-card p-4 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] font-semibold">
              Scheduled Enrichment Workflows ({enrichJobs.length})
            </span>
            <Link href="/admin/enrichment" className="text-[#2C65C4] hover:underline">
              Open Enrichment &rarr;
            </Link>
          </div>
          {enrichJobs.length === 0 ? (
            <div className="text-[#787873]">No enrichment schedules created yet.</div>
          ) : (
            <div className="divide-y divide-[#EFEFED]">
              {enrichJobs.map((e) => (
                <div key={e._id} className="flex justify-between py-2">
                  <span className="font-medium">{e.name}</span>
                  <span className="text-[#787873]">
                    {e.frequency} · {e.recordLimit} records
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
