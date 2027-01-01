"use client";

import { useEffect, useState } from "react";
import { Download, MapPin, Play, RefreshCw, Square, Upload } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BboxMap } from "@/components/BboxMap";
import { ScrapeJobRecord } from "@/lib/types";

const AREA_PRESETS = [
  {
    name: "Ambattur Industrial Estate (Chennai)",
    bbox: "13.0830,80.1500,13.1130,80.1800",
  },
  {
    name: "Guindy Industrial Estate (Chennai)",
    bbox: "13.0000,80.2000,13.0220,80.2250",
  },
  {
    name: "Thirumudivakkam SIDCO (Chennai)",
    bbox: "12.9480,80.0750,12.9720,80.1050",
  },
  {
    name: "Maraimalai Nagar Industrial Estate",
    bbox: "12.7750,80.0050,12.8150,80.0450",
  },
];

const CATEGORY_PACKS: Record<string, string[]> = {
  "Industrial & B2B": [
    "industries",
    "manufacturer",
    "engineering",
    "factory",
    "workshop",
    "fabrication",
    "plastics",
    "packaging",
    "steel",
    "tools",
  ],
  "Retail & Local Stores": [
    "shop",
    "store",
    "hardware",
    "electrical",
    "printing",
    "wholesaler",
    "supplier",
    "dealer",
  ],
  "Food & Healthcare": ["restaurant", "hotel", "clinic", "pharmacy", "hospital", "bakery"],
};

export default function ScraperPage() {
  const [name, setName] = useState("Ambattur Grid Scrape");
  const [bbox, setBbox] = useState("13.0830,80.1500,13.1130,80.1800");
  const [cellKm, setCellKm] = useState(1.0);
  const [depth, setDepth] = useState(4);
  const [concurrency, setConcurrency] = useState(4);
  const [keywords, setKeywords] = useState(CATEGORY_PACKS["Industrial & B2B"].join("\n"));
  const [jobs, setJobs] = useState<ScrapeJobRecord[]>([]);
  const [csvFiles, setCsvFiles] = useState<Array<{ name: string; rows: number; sizeKb: number }>>([]);
  const [webrunnerOnline, setWebrunnerOnline] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/scraper");
    if (res.ok) {
      const data = await res.json();
      setJobs(data.jobs || []);
      setCsvFiles(data.csvFiles || []);
      setWebrunnerOnline(Boolean(data.webrunnerOnline));
    }
  }

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 5000);
    return () => clearInterval(timer);
  }, []);

  async function launchScrape(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/scraper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bbox, cellKm, depth, concurrency, keywords }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Failed to launch");
      } else {
        setStatusMsg(`Started grid scrape "${name}" (PID ${data.pid}). Results auto-import to MongoDB on completion.`);
        void load();
      }
    } finally {
      setBusy(false);
    }
  }

  async function stopJob(id: string) {
    await fetch(`/api/scraper?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setStatusMsg("Stopped job and imported collected rows to MongoDB.");
    void load();
  }

  async function importCsv(fileName: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/leads/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMsg(
          `Imported ${fileName}: ${data.inserted} new leads, ${data.updated} updated (deduplicated).`
        );
      } else {
        setStatusMsg(data.error || "Import failed");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell
      title="Interactive Grid Scraper"
      subtitle="Draw area bounds, choose business categories, run fast grid scraping, and auto-sync into MongoDB"
      actions={
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              webrunnerOnline
                ? "bg-[#DCFCE7] text-[#166534]"
                : "bg-[#E7E5E0] text-[#6E6B66]"
            }`}
          >
            Go Webrunner (:8080): {webrunnerOnline ? "Online" : "Offline"}
          </span>
          <button
            onClick={load}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCDAD5] px-3 py-1.5 text-xs text-[#1F1E1C] hover:bg-[#EFEEEC]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      }
    >
      {statusMsg && (
        <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-xs text-[#166534]">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form + Map */}
        <form
          onSubmit={launchScrape}
          className="space-y-4 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 lg:col-span-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1A1917]">
              <MapPin className="h-4 w-4 text-[#16A34A]" /> Configure Grid Scrape
            </h2>
            <select
              onChange={(e) => {
                if (e.target.value) setBbox(e.target.value);
              }}
              className="rounded-lg border border-[#DCDAD5] bg-white px-2.5 py-1 text-xs text-[#1F1E1C]"
            >
              <option value="">Area Presets...</option>
              {AREA_PRESETS.map((p) => (
                <option key={p.name} value={p.bbox}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <BboxMap bbox={bbox} onChange={setBbox} />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block truncate text-xs text-[#6E6B66]">Job Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-xs text-[#1A1917]"
              />
            </div>
            <div>
              <label className="block truncate text-xs text-[#6E6B66]" title="Bounding Box (minLat,minLon,maxLat,maxLon)">
                Bounding Box (lat/lon)
              </label>
              <input
                value={bbox}
                onChange={(e) => setBbox(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-xs text-[#1A1917]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[#6E6B66]">Grid Cell (km)</label>
              <input
                type="number"
                step="0.2"
                value={cellKm}
                onChange={(e) => setCellKm(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-xs text-[#1A1917]"
              />
            </div>
            <div>
              <label className="text-xs text-[#6E6B66]">Depth</label>
              <input
                type="number"
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-xs text-[#1A1917]"
              />
            </div>
            <div>
              <label className="text-xs text-[#6E6B66]">Concurrency (-c)</label>
              <input
                type="number"
                min={1}
                max={6}
                value={concurrency}
                onChange={(e) => setConcurrency(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-1.5 text-xs text-[#1A1917]"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs text-[#6E6B66]">Category Keywords (one per line)</label>
              <div className="flex flex-wrap gap-1">
                {Object.entries(CATEGORY_PACKS).map(([packName, list]) => (
                  <button
                    key={packName}
                    type="button"
                    onClick={() => setKeywords(list.join("\n"))}
                    className="rounded border border-[#DCDAD5] bg-[#F2F1EE] px-2 py-0.5 text-[11px] text-[#5B5CE6] hover:bg-[#E7E5E0]"
                  >
                    + {packName}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={5}
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full rounded-lg border border-[#DCDAD5] bg-white p-3 text-xs text-[#1A1917]"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#363330] py-2.5 text-sm font-semibold text-white hover:bg-[#1F1E1C] disabled:opacity-50"
          >
            <Play className="h-4 w-4" /> Start Grid Scrape & Sync to MongoDB
          </button>
        </form>

        {/* Jobs + CSV Importer */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-3 text-sm font-semibold text-[#1A1917]">Scraper Job History</h2>
            {jobs.length === 0 ? (
              <p className="text-xs text-[#7A7670]">
                No CRM-launched scrape jobs yet. Existing Ambattur CSVs can be imported below.
              </p>
            ) : (
              <div className="space-y-2.5">
                {jobs.map((j) => (
                  <div
                    key={j._id}
                    className="flex items-center justify-between rounded-lg border border-[#DCDAD5] bg-[#F2F1EE] p-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#1A1917]">{j.name}</div>
                      <div className="text-[11px] text-[#6E6B66]">
                        {j.keywords?.length || 0} keywords • {j.rowsScraped} rows •{" "}
                        {j.importedCount} imported
                      </div>
                      {j.error && <div className="mt-0.5 text-[11px] text-rose-600">{j.error}</div>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          j.status === "running"
                            ? "bg-amber-100 text-amber-700"
                            : j.status === "completed"
                              ? "bg-[#DCFCE7] text-[#166534]"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {j.status}
                      </span>
                      {j.status === "running" && j._id && (
                        <button
                          onClick={() => stopJob(j._id!)}
                          className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-1 text-[11px] text-white"
                        >
                          <Square className="h-3 w-3" /> Stop
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1A1917]">
              <Upload className="h-4 w-4 text-[#5B5CE6]" /> Local Output CSVs (gmaps-output/)
            </h2>
            <div className="space-y-2">
              {csvFiles.map((f) => (
                <div
                  key={f.name}
                  className="flex items-center justify-between rounded-lg border border-[#DCDAD5] bg-[#F2F1EE] px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-medium text-[#1F1E1C]">{f.name}</div>
                    <div className="text-[11px] text-[#7A7670]">
                      {f.rows.toLocaleString()} rows • {f.sizeKb} KB
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => importCsv(f.name)}
                      disabled={busy}
                      className="inline-flex items-center gap-1 rounded bg-[#5B5CE6] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#4748D4]"
                    >
                      <Download className="h-3 w-3" /> Sync to MongoDB
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
