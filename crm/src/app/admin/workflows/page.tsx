"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Download,
  GitBranch,
  Globe,
  Play,
  RefreshCw,
  Square,
  Trash2,
} from "lucide-react";
import { EnrichmentJob, ScrapeJobRecord } from "@/lib/types";

interface GoWebJob {
  ID: string;
  Name: string;
  Date: string;
  Status: string;
  Data?: {
    keywords?: string[];
    depth?: number;
    email?: boolean;
    fast_mode?: boolean;
    zoom?: number;
    radius?: number;
  };
}

const CITY_PRESETS = [
  { name: "Bengaluru (Peenya & Koramangala)", bbox: "12.9100,77.5200,13.0500,77.6600", lat: "12.9716", lon: "77.5946" },
  { name: "Chennai (Guindy & OMR)", bbox: "12.9800,80.2000,13.0500,80.2600", lat: "13.0102", lon: "80.2157" },
  { name: "Mumbai (Andheri & MIDC)", bbox: "19.1000,72.8300,19.1400,72.8900", lat: "19.1136", lon: "72.8697" },
  { name: "Hyderabad (Balanagar & HITEC)", bbox: "17.4300,78.3700,17.4900,78.4600", lat: "17.4486", lon: "78.3908" },
  { name: "Pune (Pimpri-Chinchwad)", bbox: "18.6100,73.7900,18.6700,73.8600", lat: "18.6298", lon: "73.7997" },
  { name: "Delhi NCR (Okhla & Noida)", bbox: "28.5200,77.2600,28.5800,77.3300", lat: "28.5355", lon: "77.3100" },
];

export default function AdminWorkflowsPage() {
  const [jobs, setJobs] = useState<ScrapeJobRecord[]>([]);
  const [goJobs, setGoJobs] = useState<GoWebJob[]>([]);
  const [csvFiles, setCsvFiles] = useState<Array<{ name: string; rows: number; sizeKb: number }>>([]);
  const [enrichJobs, setEnrichJobs] = useState<EnrichmentJob[]>([]);
  const [online, setOnline] = useState(false);

  // Scraper Mode: grid vs Go webrunner
  const [mode, setMode] = useState<"grid" | "webrunner">("grid");
  const [jobName, setJobName] = useState("India B2B Lead Scrape");
  const [cityPreset, setCityPreset] = useState(CITY_PRESETS[0].name);
  const [keywords, setKeywords] = useState("CNC machining\nFabrication works\nPrinting press");
  const [bbox, setBbox] = useState(CITY_PRESETS[0].bbox);
  const [lat, setLat] = useState(CITY_PRESETS[0].lat);
  const [lon, setLon] = useState(CITY_PRESETS[0].lon);
  const [depth, setDepth] = useState(4);
  const [zoom, setZoom] = useState(15);
  const [radius, setRadius] = useState(10000);
  const [lang, setLang] = useState("en");
  const [fastMode, setFastMode] = useState(true);
  const [extractEmail, setExtractEmail] = useState(true);
  const [extraReviews, setExtraReviews] = useState(false);
  const [proxies, setProxies] = useState("");
  const [toast, setToast] = useState("");

  const load = async () => {
    const [sRes, eRes] = await Promise.all([fetch("/api/scraper"), fetch("/api/enrichment")]);
    if (sRes.ok) {
      const s = await sRes.json();
      setJobs(s.jobs || []);
      setGoJobs(s.webrunnerJobs || []);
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
        mode,
        name: jobName.trim() || `India Scrape ${new Date().toLocaleTimeString()}`,
        bbox,
        lat,
        lon,
        cellKm: 1.0,
        depth,
        zoom,
        radius,
        lang,
        fastMode,
        email: extractEmail,
        extraReviews,
        proxies: proxies
          .split(/\r?\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        concurrency: 4,
        keywords: keywords.split("\n").map((k) => k.trim()).filter(Boolean),
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setToast(
        mode === "webrunner"
          ? "Go Webrunner job queued on :8080!"
          : "Grid scrape launched & auto-syncing to MongoDB."
      );
      await load();
    } else {
      setToast(d.error || "Failed to launch job.");
    }
  };

  const stopGridJob = async (id: string) => {
    await fetch(`/api/scraper?id=${id}`, { method: "DELETE" });
    await load();
  };

  const deleteGoJob = async (goId: string) => {
    await fetch(`/api/scraper?goId=${goId}`, { method: "DELETE" });
    await load();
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
          <h1 className="text-[17px] font-semibold tracking-tight">
            Workflows &amp; Google Maps Scraper Engine
          </h1>
          <p className="text-[12px] text-[#787873]">
            Full google-maps-scraper controls (Grid BBox + Go Webrunner :8080, email extraction, fast mode &amp; proxies)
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
            <Globe className="h-3.5 w-3.5" />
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
        {/* Complete Scraper Configuration Form */}
        <form onSubmit={launchScrape} className="apollo-card lg:col-span-6 p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[13px] font-semibold">
              <GitBranch className="h-4 w-4 text-[#52524E]" /> Launch Google Maps Scrape
            </div>
            <div className="flex rounded-md bg-[#F4F4F1] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setMode("grid")}
                className={`rounded px-2.5 py-1 font-medium ${
                  mode === "grid" ? "bg-[#262522] text-white" : "text-[#52524E]"
                }`}
              >
                Grid BBox
              </button>
              <button
                type="button"
                onClick={() => setMode("webrunner")}
                className={`rounded px-2.5 py-1 font-medium ${
                  mode === "webrunner" ? "bg-[#262522] text-white" : "text-[#52524E]"
                }`}
              >
                Go Webrunner (:8080)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#787873]">Indian City Preset</label>
              <select
                value={cityPreset}
                onChange={(e) => {
                  const found = CITY_PRESETS.find((c) => c.name === e.target.value);
                  if (found) {
                    setCityPreset(found.name);
                    setBbox(found.bbox);
                    setLat(found.lat);
                    setLon(found.lon);
                  }
                }}
                className="mt-1 w-full rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1.5"
              >
                {CITY_PRESETS.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#787873]">Job Name</label>
              <input
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5 outline-none"
              />
            </div>
          </div>

          {mode === "grid" ? (
            <div>
              <label className="block text-[11px] text-[#787873]">
                Bounding Box (minLat,minLon,maxLat,maxLon)
              </label>
              <input
                value={bbox}
                onChange={(e) => setBbox(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-1.5 outline-none"
              />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-[#787873]">Latitude</label>
                <input
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#787873]">Longitude</label>
                <input
                  value={lon}
                  onChange={(e) => setLon(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#787873]">Radius (m)</label>
                <input
                  type="number"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] text-[#787873]">Keywords (one per line)</label>
            <textarea
              rows={3}
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D4D4CF] p-2.5 outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-[#787873]">Depth</label>
              <input
                type="number"
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#787873]">Zoom</label>
              <input
                type="number"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#787873]">Language</label>
              <input
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={extractEmail}
                onChange={(e) => setExtractEmail(e.target.checked)}
              />
              Extract Emails
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={fastMode}
                onChange={(e) => setFastMode(e.target.checked)}
              />
              Fast Mode
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={extraReviews}
                onChange={(e) => setExtraReviews(e.target.checked)}
              />
              Extra Reviews
            </label>
          </div>

          {mode === "webrunner" && (
            <div>
              <label className="block text-[11px] text-[#787873]">
                Proxies (optional, one per line)
              </label>
              <textarea
                rows={2}
                value={proxies}
                onChange={(e) => setProxies(e.target.value)}
                placeholder="http://user:pass@host:port"
                className="mt-1 w-full rounded-md border border-[#D4D4CF] p-2 outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            className="apollo-btn-lime inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 font-medium"
          >
            <Play className="h-3.5 w-3.5" />
            {mode === "webrunner" ? "Queue Go Webrunner Job" : "Run Grid Scrape"}
          </button>
        </form>

        {/* Go Webrunner Queue + CSV Outputs */}
        <div className="space-y-4 lg:col-span-6">
          <div className="apollo-card p-4 space-y-2.5 text-xs">
            <div className="text-[13px] font-semibold">
              Go Webrunner Queue (:8080) ({goJobs.length})
            </div>
            {goJobs.length === 0 ? (
              <div className="text-[#787873]">
                No jobs queued in Go web runner yet. Switch mode to &ldquo;Go Webrunner (:8080)&rdquo; to launch one.
              </div>
            ) : (
              <div className="divide-y divide-[#EFEFED]">
                {goJobs.map((gj) => (
                  <div key={gj.ID} className="flex items-center justify-between py-2">
                    <div>
                      <div className="font-medium">{gj.Name}</div>
                      <div className="text-[11px] text-[#787873]">
                        Status: {gj.Status} · Keywords: {(gj.Data?.keywords || []).join(", ")}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {gj.Status === "ok" && (
                        <a
                          href={`/api/scraper?downloadId=${gj.ID}`}
                          className="apollo-btn-outline inline-flex items-center gap-1 rounded px-2 py-1 text-[11px]"
                        >
                          <Download className="h-3 w-3" /> CSV
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteGoJob(gj.ID)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="apollo-card p-4 space-y-3 text-xs">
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
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="apollo-card p-4 text-xs">
          <div className="text-[13px] font-semibold mb-2">Recent Grid Scrape Jobs ({jobs.length})</div>
          {jobs.length === 0 ? (
            <div className="text-[#787873]">No grid scrape jobs launched from UI yet.</div>
          ) : (
            <div className="divide-y divide-[#EFEFED]">
              {jobs.slice(0, 6).map((j) => (
                <div key={j._id} className="flex items-center justify-between py-2">
                  <span>{j.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="apollo-tabular text-[#787873]">
                      {j.rowsScraped} rows · {j.status}
                    </span>
                    {j.status === "running" && (
                      <button
                        type="button"
                        onClick={() => stopGridJob(j._id!)}
                        className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[10px] text-white"
                      >
                        <Square className="h-2.5 w-2.5" /> Stop
                      </button>
                    )}
                  </div>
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
