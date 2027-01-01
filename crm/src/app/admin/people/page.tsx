"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownUp,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Filter,
  GitBranch,
  Info,
  ListPlus,
  Lock,
  Phone,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { Lead, LeadList, Sequence } from "@/lib/types";

interface SavedSearch {
  _id: string;
  name: string;
  kind: "saved" | "recent";
  filters: Record<string, string | boolean | number>;
}

const STAGE_LABELS: Record<string, string> = {
  scraped: "Cold",
  qualified: "Qualified",
  outreach_sent: "Contacted",
  replied: "Replied",
  proposal_sent: "Proposal",
  won: "Won",
  lost: "Lost",
};

function PeopleContent() {
  const sp = useSearchParams();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [topCategories, setTopCategories] = useState<string[]>([]);

  // Filters
  const [showFilters, setShowFilters] = useState(true);
  const [q, setQ] = useState(sp.get("q") || "");
  const [stage, setStage] = useState(sp.get("stage") || "all");
  const [area, setArea] = useState(sp.get("area") || "all");
  const [category, setCategory] = useState("all");
  const [websiteStatus, setWebsiteStatus] = useState("all");
  const [minScore, setMinScore] = useState(0);
  const [noWebsiteOnly, setNoWebsiteOnly] = useState(sp.get("noWebsiteOnly") === "true");
  const [whatsappReady, setWhatsappReady] = useState(sp.get("whatsappReady") === "true");
  const [sortBy, setSortBy] = useState("score");
  const [titleMode, setTitleMode] = useState<"simple" | "advanced">("simple");
  const [includeSimilar, setIncludeSimilar] = useState(true);
  const [excludeTerm, setExcludeTerm] = useState("");
  const [aiSearchMode, setAiSearchMode] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [recentTab, setRecentTab] = useState<"searched" | "saved">("searched");
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);

  // Filter accordion & advanced modal
  const [openSec, setOpenSec] = useState<Record<string, boolean>>({
    titles: true,
    location: true,
    stage: true,
  });
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState<{ score: boolean; rating: boolean }>({
    score: false,
    rating: false,
  });

  // Selection + Auditing state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [auditingId, setAuditingId] = useState<string | null>(null);
  const [auditResultMap, setAuditResultMap] = useState<Record<string, string>>({});
  const [showOnboardingTip, setShowOnboardingTip] = useState(sp.get("tip") === "1");

  // Import/Export modals
  const [importMenuOpen, setImportMenuOpen] = useState(false);
  const [importCsvModal, setImportCsvModal] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportScope, setExportScope] = useState<"all" | "verified">("all");
  const [exportDone, setExportDone] = useState(false);

  // Saved search modal
  const [saveSearchModal, setSaveSearchModal] = useState(false);
  const [saveSearchName, setSaveSearchName] = useState("");

  // Add to list / Sequence pickers
  const [lists, setLists] = useState<LeadList[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [listPickerOpen, setListPickerOpen] = useState(false);
  const [seqPickerOpen, setSeqPickerOpen] = useState(false);
  const [actionBanner, setActionBanner] = useState("");

  const [globalTotals, setGlobalTotals] = useState({ total: 3783, netNew: 2408, saved: 0 });

  const notify = (msg: string) => {
    setActionBanner(msg);
    setTimeout(() => setActionBanner(""), 3500);
  };

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "25");
      params.set("sort", sortBy);
      if (q.trim()) params.set("q", q.trim());
      if (stage !== "all") params.set("stage", stage);
      if (area !== "all") params.set("area", area);
      if (category !== "all") params.set("category", category);
      if (noWebsiteOnly) params.set("noWebsiteOnly", "true");
      else if (websiteStatus !== "all") params.set("websiteStatus", websiteStatus);
      if (whatsappReady) params.set("whatsappReady", "true");
      if (minScore > 0) params.set("minScore", String(minScore));

      const res = await fetch(`/api/leads?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.items || []);
        setTotal(data.total || 0);
        if (Array.isArray(data.topCategories)) setTopCategories(data.topCategories);
      }
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, q, stage, area, category, noWebsiteOnly, websiteStatus, whatsappReady, minScore]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const loadAux = useCallback(() => {
    fetch("/api/analytics")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.kpis) {
          setGlobalTotals({
            total: d.kpis.totalLeads || 0,
            netNew: d.kpis.noWebsiteCount || 0,
            saved: Math.max(0, (d.kpis.totalLeads || 0) - (d.kpis.noWebsiteCount || 0)),
          });
        }
      })
      .catch(() => {});

    fetch("/api/lists")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setLists(d.items))
      .catch(() => {});

    fetch("/api/sequences")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.sequences && setSequences(d.sequences))
      .catch(() => {});

    fetch("/api/searches")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setSavedSearches(d.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAux();
  }, [loadAux]);

  const allOnPageSelected =
    leads.length > 0 && leads.every((l) => l._id && selectedIds.includes(l._id));

  const toggleAll = () => {
    if (allOnPageSelected) setSelectedIds([]);
    else setSelectedIds(leads.map((l) => l._id!).filter(Boolean));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  /**
   * Real MongoDB + live URL audit & email discovery (zero dummy fabrication)
   */
  const auditLeadEmail = async (lead: Lead) => {
    if (!lead._id) return;
    setShowOnboardingTip(false);

    if (!lead.website) {
      setAuditResultMap((prev) => ({
        ...prev,
        [lead._id!]: "No website listed — add in Profile",
      }));
      return;
    }

    setAuditingId(lead._id);
    try {
      const res = await fetch("/api/leads/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [lead._id] }),
      });
      if (res.ok) {
        await fetchLeads();
        setAuditResultMap((prev) => ({
          ...prev,
          [lead._id!]: "Audited website in MongoDB",
        }));
      }
    } finally {
      setAuditingId(null);
    }
  };

  const applySavedSearch = (s: SavedSearch) => {
    setQ(typeof s.filters.q === "string" ? s.filters.q : "");
    setArea(typeof s.filters.area === "string" ? s.filters.area : "all");
    setNoWebsiteOnly(Boolean(s.filters.noWebsiteOnly));
    setWhatsappReady(Boolean(s.filters.whatsappReady));
    setAiSearchMode(false);
    setPage(1);
    notify(`Applied saved view: ${s.name}`);
  };

  const persistSavedSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveSearchName.trim()) return;
    const res = await fetch("/api/searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: saveSearchName.trim(),
        kind: "saved",
        filters: { q, stage, area, category, noWebsiteOnly, whatsappReady, minScore },
      }),
    });
    if (res.ok) {
      setSaveSearchModal(false);
      setSaveSearchName("");
      notify("Saved search to MongoDB.");
      loadAux();
    }
  };

  const handleAiPromptSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = aiPrompt.trim();
    const lower = raw.toLowerCase();
    const nextNoSite = lower.includes("no website") || lower.includes("without website");
    const nextWa = lower.includes("whatsapp") || lower.includes("mobile");
    const nextArea = lower.includes("600058") || lower.includes("estate") ? "estate_only" : "all";
    const cleanQ = raw
      .replace(/without a website|without website|no website|whatsapp|600058|ambattur industrial estate|ambattur|in/gi, "")
      .trim();

    setNoWebsiteOnly(nextNoSite);
    setWhatsappReady(nextWa);
    setArea(nextArea);
    setQ(cleanQ);
    setAiSearchMode(false);
    setPage(1);

    if (raw) {
      fetch("/api/searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: raw,
          kind: "recent",
          filters: { q: cleanQ, area: nextArea, noWebsiteOnly: nextNoSite, whatsappReady: nextWa },
        }),
      }).then(() => loadAux());
    }
  };

  const uploadCsvImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", csvFile);
      const res = await fetch("/api/leads/import", { method: "POST", body: fd });
      const d = await res.json();
      setImportCsvModal(false);
      setCsvFile(null);
      notify(`Imported ${d.inserted ?? 0} new / updated ${d.updated ?? 0} leads in MongoDB.`);
      await fetchLeads();
      loadAux();
    } finally {
      setImporting(false);
    }
  };

  const addSelectedToList = async (listId: string) => {
    if (selectedIds.length === 0) return;
    await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_leads", listId, leadIds: selectedIds }),
    });
    setListPickerOpen(false);
    notify(`Added ${selectedIds.length} lead(s) to list.`);
  };

  const enrollSelectedInSequence = async (sequenceId: string) => {
    if (selectedIds.length === 0) return;
    const res = await fetch("/api/sequences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "enroll", sequenceId, leadIds: selectedIds }),
    });
    const d = await res.json();
    setSeqPickerOpen(false);
    notify(`Enrolled ${d.enrolled ?? selectedIds.length} lead(s) in sequence.`);
  };

  const buildCsvUrl = () => {
    const params = new URLSearchParams();
    params.set("format", "csv");
    if (q.trim()) params.set("q", q.trim());
    if (stage !== "all") params.set("stage", stage);
    if (area !== "all") params.set("area", area);
    if (category !== "all") params.set("category", category);
    if (noWebsiteOnly) params.set("noWebsiteOnly", "true");
    if (whatsappReady || exportScope === "verified") params.set("whatsappReady", "true");
    return `/api/leads?${params.toString()}`;
  };

  const activeFilterCount =
    (stage !== "all" ? 1 : 0) +
    (area !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (noWebsiteOnly ? 1 : 0) +
    (whatsappReady ? 1 : 0) +
    (minScore > 0 ? 1 : 0);

  const visibleLeads = excludeTerm.trim()
    ? leads.filter(
        (l) =>
          !l.title.toLowerCase().includes(excludeTerm.trim().toLowerCase()) &&
          !l.category.toLowerCase().includes(excludeTerm.trim().toLowerCase())
      )
    : leads;

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col bg-white text-[#18181B]">
      {/* Top Page Title & Action Toolbar */}
      <div className="border-b border-[#E6E6E3] px-5 pt-3.5 pb-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-[17px] font-semibold tracking-tight">Find people</h1>
            {actionBanner && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF9F2] px-2.5 py-0.5 text-[11px] font-medium text-[#178A52]">
                <CheckCircle2 className="h-3 w-3" /> {actionBanner}
              </span>
            )}
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOnboardingTip((v) => !v)}
              className="rounded-md px-2.5 py-1 text-[11.5px] text-[#787873] hover:bg-[#F5F5F3]"
            >
              Tip
            </button>
            <button
              type="button"
              onClick={() => setImportMenuOpen((v) => !v)}
              className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px]"
            >
              Import <ChevronDown className="h-3.5 w-3.5 text-[#787873]" />
            </button>
            {importMenuOpen && (
              <div className="absolute right-0 top-8 z-40 w-44 rounded-lg border border-[#E6E6E3] bg-white p-1 shadow-xl text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setImportMenuOpen(false);
                    setImportCsvModal(true);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left hover:bg-[#F5F5F3]"
                >
                  <Upload className="h-3.5 w-3.5" /> Import CSV to MongoDB
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImportMenuOpen(false);
                    setExportDone(false);
                    setExportModalOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left hover:bg-[#F5F5F3]"
                >
                  <Download className="h-3.5 w-3.5" /> Export Leads to CSV
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search & Toolbar Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value=""
              onChange={(e) => {
                const found = savedSearches.find((s) => s._id === e.target.value);
                if (found) applySavedSearch(found);
              }}
              className="rounded-md border border-[#E2E2DF] bg-white px-2.5 py-1 text-[12px] font-medium outline-none"
            >
              <option value="">
                {noWebsiteOnly ? "Ambattur no-website view" : "Default view"}
              </option>
              {savedSearches.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px]"
            >
              <Filter className="h-3.5 w-3.5 text-[#52524E]" />
              <span>{showFilters ? "Hide Filters" : "Show Filters"}</span>
              {activeFilterCount > 0 && (
                <span className="rounded bg-[#EFEFEC] px-1.5 py-0.2 text-[10.5px] apollo-tabular">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#787873]" />
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search people or businesses"
                className="w-52 rounded-md border border-[#D4D4CF] bg-white py-1 pl-8 pr-3 text-[12px] outline-none focus:border-[#18181B]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAiSearchMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium transition ${
                aiSearchMode
                  ? "border-[#18181B] bg-[#EFEFEC]"
                  : "border-[#D4D4CF] bg-white hover:bg-[#F7F7F6]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#52524E]" />
              Research with AI
              <ChevronDown className="h-3 w-3 text-[#787873]" />
            </button>

            <Link
              href="/admin/workflows"
              className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px]"
            >
              <Zap className="h-3.5 w-3.5 text-[#52524E]" />
              Create workflow
            </Link>

            <button
              type="button"
              onClick={() => setSaveSearchModal(true)}
              className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px]"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#52524E]" />
              Save as new search
            </button>

            <div className="inline-flex items-center gap-1 rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1 text-[12px]">
              <ArrowDownUp className="h-3.5 w-3.5 text-[#787873]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-[12px] outline-none"
              >
                <option value="score">Relevance (Score)</option>
                <option value="reviews">Reviews</option>
                <option value="recent">Recent</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setAdvancedOpen(true)}
              className="rounded-md border border-[#D4D4CF] p-1.5 text-[#52524E] hover:bg-[#F5F5F3]"
              title="Advanced Filter Drawer"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Filter Sidebar */}
        {showFilters && (
          <aside className="apollo-scroll flex w-[238px] shrink-0 flex-col border-r border-[#E6E6E3] bg-white overflow-y-auto">
            <div className="grid grid-cols-3 gap-1 border-b border-[#EFEFED] p-2.5 text-center">
              <button
                type="button"
                onClick={() => {
                  setNoWebsiteOnly(false);
                  setPage(1);
                }}
                className={`rounded-md py-1.5 border transition ${
                  !noWebsiteOnly
                    ? "border-[#D4D4CF] bg-[#EEF3FA]"
                    : "border-transparent hover:bg-[#F7F7F6]"
                }`}
              >
                <div className="text-[10.5px] font-medium text-[#2C65C4]">Total</div>
                <div className="text-[11px] font-semibold apollo-tabular">
                  {globalTotals.total.toLocaleString()}
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNoWebsiteOnly(true);
                  setPage(1);
                }}
                className={`rounded-md py-1.5 border transition ${
                  noWebsiteOnly
                    ? "border-[#D4D4CF] bg-[#EEF3FA]"
                    : "border-transparent hover:bg-[#F7F7F6]"
                }`}
              >
                <div className="text-[10.5px] font-medium text-[#52524E]">Net New</div>
                <div className="text-[11px] font-semibold apollo-tabular">
                  {globalTotals.netNew.toLocaleString()}
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setWhatsappReady((v) => !v);
                  setPage(1);
                }}
                className={`rounded-md py-1.5 border transition ${
                  whatsappReady
                    ? "border-[#D4D4CF] bg-[#EEF9F2]"
                    : "border-transparent hover:bg-[#F7F7F6]"
                }`}
              >
                <div className="text-[10.5px] font-medium text-[#52524E]">WhatsApp</div>
                <div className="text-[11px] font-semibold apollo-tabular">
                  {globalTotals.saved.toLocaleString()}
                </div>
              </button>
            </div>

            <div className="flex-1 divide-y divide-[#EFEFED] text-[12px]">
              <div className="p-3">
                <button
                  type="button"
                  onClick={() => setOpenSec((p) => ({ ...p, titles: !p.titles }))}
                  className="flex w-full items-center justify-between font-medium text-[#18181B]"
                >
                  <span>Category &amp; Specialty</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#787873]" />
                </button>
                {openSec.titles && (
                  <div className="mt-2.5 space-y-2.5">
                    <div className="grid grid-cols-2 rounded-md bg-[#F4F4F1] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setTitleMode("simple")}
                        className={`rounded py-1 font-medium ${
                          titleMode === "simple" ? "bg-[#262522] text-white" : "text-[#52524E]"
                        }`}
                      >
                        Simple
                      </button>
                      <button
                        type="button"
                        onClick={() => setTitleMode("advanced")}
                        className={`rounded py-1 font-medium ${
                          titleMode === "advanced" ? "bg-[#262522] text-white" : "text-[#52524E]"
                        }`}
                      >
                        Advanced
                      </button>
                    </div>

                    <div>
                      <div className="text-[11px] text-[#52524E]">Include</div>
                      <select
                        value={category}
                        onChange={(e) => {
                          setCategory(e.target.value);
                          setPage(1);
                        }}
                        className="mt-1 w-full rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1.5 text-[11.5px] outline-none"
                      >
                        <option value="all">All business categories</option>
                        {topCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="flex items-center gap-1.5 text-[11px] text-[#18181B]">
                      <input
                        type="checkbox"
                        checked={includeSimilar}
                        onChange={(e) => setIncludeSimilar(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-[#262522]"
                      />
                      Include similar categories
                    </label>

                    <div>
                      <div className="text-[11px] text-[#52524E]">Exclude</div>
                      <input
                        value={excludeTerm}
                        onChange={(e) => setExcludeTerm(e.target.value)}
                        placeholder="Enter keywords to exclude"
                        className="mt-1 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5 text-[11.5px] outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3">
                <button
                  type="button"
                  onClick={() => setOpenSec((p) => ({ ...p, location: !p.location }))}
                  className="flex w-full items-center justify-between font-medium text-[#18181B]"
                >
                  <span>Location</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#787873]" />
                </button>
                {openSec.location && (
                  <div className="mt-2">
                    <select
                      value={area}
                      onChange={(e) => {
                        setArea(e.target.value);
                        setPage(1);
                      }}
                      className="w-full rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1.5 text-[11.5px] outline-none"
                    >
                      <option value="all">All Ambattur BBox</option>
                      <option value="estate_only">Estate 600058 Only</option>
                      <option value="Ambattur">Ambattur Core</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="p-3 space-y-2">
                <div className="font-medium text-[#18181B]">Website &amp; Contact</div>
                <label className="flex items-center gap-2 text-[11.5px] text-[#52524E]">
                  <input
                    type="checkbox"
                    checked={noWebsiteOnly}
                    onChange={(e) => {
                      setNoWebsiteOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="h-3.5 w-3.5 accent-[#262522]"
                  />
                  No website only
                </label>
                <label className="flex items-center gap-2 text-[11.5px] text-[#52524E]">
                  <input
                    type="checkbox"
                    checked={whatsappReady}
                    onChange={(e) => {
                      setWhatsappReady(e.target.checked);
                      setPage(1);
                    }}
                    className="h-3.5 w-3.5 accent-[#262522]"
                  />
                  WhatsApp mobile verified
                </label>
              </div>

              <div className="p-3">
                <button
                  type="button"
                  onClick={() => setOpenSec((p) => ({ ...p, stage: !p.stage }))}
                  className="flex w-full items-center justify-between font-medium text-[#18181B]"
                >
                  <span className="flex items-center gap-1.5">
                    {stage !== "all" && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2C65C4]" />
                    )}
                    Stage
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#787873]" />
                </button>
                {openSec.stage && (
                  <div className="mt-2 space-y-2">
                    <select
                      value={stage}
                      onChange={(e) => {
                        setStage(e.target.value);
                        setPage(1);
                      }}
                      className="w-full rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1.5 text-[11.5px] outline-none"
                    >
                      <option value="all">All Stages</option>
                      <option value="scraped">Cold (Scraped)</option>
                      <option value="qualified">Qualified</option>
                      <option value="outreach_sent">Outreach Sent</option>
                      <option value="replied">Replied</option>
                      <option value="proposal_sent">Proposal Sent</option>
                      <option value="won">Won</option>
                    </select>
                    {stage !== "all" && (
                      <button
                        type="button"
                        onClick={() => setStage("all")}
                        className="inline-flex items-center gap-1 rounded bg-[#EFEFEC] px-2 py-0.5 text-[11px] text-[#18181B]"
                      >
                        Contact Stage: {STAGE_LABELS[stage] || stage} <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#EFEFED] p-2.5 text-[11.5px]">
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setStage("all");
                  setArea("all");
                  setCategory("all");
                  setWebsiteStatus("all");
                  setMinScore(0);
                  setNoWebsiteOnly(false);
                  setWhatsappReady(false);
                  setExcludeTerm("");
                  setPage(1);
                }}
                className="text-[#52524E] hover:text-[#18181B]"
              >
                Clear all {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => setAdvancedOpen(true)}
                className="apollo-btn-outline rounded px-2.5 py-1 text-[11px]"
              >
                More Filters
              </button>
            </div>
          </aside>
        )}

        {/* Right Workspace */}
        <section className="flex min-w-0 flex-1 flex-col bg-white overflow-hidden">
          {aiSearchMode || (!loading && visibleLeads.length === 0) ? (
            <div className="flex-1 overflow-y-auto px-6 py-8">
              <div className="mx-auto max-w-[660px] space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-medium text-[#18181B]">
                    Use Nizhal AI to find the right prospects
                  </h2>
                  {aiSearchMode && (
                    <button
                      type="button"
                      onClick={() => setAiSearchMode(false)}
                      className="text-xs text-[#2C65C4] hover:underline"
                    >
                      Back to results table
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleAiPromptSearch}
                  className="apollo-card flex items-center gap-2.5 px-3.5 py-2.5"
                >
                  <Sparkles className="h-4 w-4 text-[#787873]" />
                  <input
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Example: Manufacturers in Ambattur 600058 without a website"
                    className="flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-[#787873]"
                  />
                  <button type="submit" className="apollo-btn-lime rounded px-3 py-1 text-xs">
                    Search
                  </button>
                </form>

                <div className="apollo-card p-3.5">
                  <div className="inline-flex rounded-md bg-[#F4F4F1] p-0.5 text-[11.5px]">
                    <button
                      type="button"
                      onClick={() => setRecentTab("searched")}
                      className={`rounded px-2.5 py-1 font-medium ${
                        recentTab === "searched"
                          ? "bg-[#262522] text-white"
                          : "text-[#52524E]"
                      }`}
                    >
                      Recently searched
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecentTab("saved")}
                      className={`rounded px-2.5 py-1 font-medium ${
                        recentTab === "saved" ? "bg-[#262522] text-white" : "text-[#52524E]"
                      }`}
                    >
                      Recently saved
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {savedSearches
                      .filter((s) =>
                        recentTab === "saved" ? s.kind === "saved" : s.kind === "recent"
                      )
                      .map((s) => (
                        <button
                          key={s._id}
                          type="button"
                          onClick={() => applySavedSearch(s)}
                          className="flex w-full items-center justify-between rounded-lg border border-[#E6E6E3] px-3 py-2 text-left text-[12px] hover:bg-[#F7F7F6]"
                        >
                          <div>
                            <div className="font-medium text-[#18181B]">{s.name}</div>
                            <div className="text-[11px] text-[#787873]">
                              Saved filter preset in MongoDB
                            </div>
                          </div>
                          <span>&rarr;</span>
                        </button>
                      ))}
                  </div>
                </div>

                <div className="apollo-card p-4">
                  <div className="text-[12.5px] font-semibold">Quick filters</div>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11.5px]">
                    <div>
                      <div className="text-[#787873] mb-1.5">Locations</div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setArea("estate_only");
                            setAiSearchMode(false);
                          }}
                          className="rounded-md border border-[#E6E6E3] px-2.5 py-1 hover:bg-[#F5F5F3]"
                        >
                          Estate 600058
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setArea("Ambattur");
                            setAiSearchMode(false);
                          }}
                          className="rounded-md border border-[#E6E6E3] px-2.5 py-1 hover:bg-[#F5F5F3]"
                        >
                          Ambattur Chennai
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="text-[#787873] mb-1.5">Website &amp; Contact</div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setNoWebsiteOnly(true);
                            setAiSearchMode(false);
                          }}
                          className="rounded-md border border-[#E6E6E3] px-2.5 py-1 hover:bg-[#F5F5F3]"
                        >
                          No Website
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setWhatsappReady(true);
                            setAiSearchMode(false);
                          }}
                          className="rounded-md border border-[#E6E6E3] px-2.5 py-1 hover:bg-[#F5F5F3]"
                        >
                          WhatsApp Verified
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {selectedIds.length > 0 && (
                <div className="flex items-center gap-2 border-b border-[#E6E6E3] bg-[#FAF7F4] px-4 py-2 text-[12px]">
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="rounded px-2 py-1 font-medium text-[#18181B] hover:bg-[#EFEBE5]"
                  >
                    Clear {selectedIds.length} selected
                  </button>
                  <div className="h-4 w-px bg-[#DFDFDA]" />
                  <button
                    type="button"
                    onClick={() => setSeqPickerOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded border border-[#D4D4CF] bg-white px-2.5 py-1 font-medium hover:bg-[#F5F5F3]"
                  >
                    <Send className="h-3 w-3" /> Add to sequence
                  </button>
                  <button
                    type="button"
                    onClick={() => setListPickerOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded border border-[#D4D4CF] bg-white px-2.5 py-1 font-medium hover:bg-[#F5F5F3]"
                  >
                    <ListPlus className="h-3 w-3" /> Add to list
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportDone(false);
                      setExportModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#D4D4CF] bg-white px-2.5 py-1 font-medium hover:bg-[#F5F5F3]"
                  >
                    <Download className="h-3 w-3" /> Export CSV
                  </button>
                  <Link
                    href="/admin/workflows"
                    className="inline-flex items-center gap-1 rounded border border-[#D4D4CF] bg-white px-2.5 py-1 font-medium hover:bg-[#F5F5F3]"
                  >
                    <GitBranch className="h-3 w-3" /> Workflow
                  </Link>
                </div>
              )}

              {seqPickerOpen && (
                <div className="border-b border-[#E6E6E3] bg-[#FBFBF9] px-4 py-2 text-xs flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-[#52524E]">Select Sequence:</span>
                  {sequences.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => enrollSelectedInSequence(s._id!)}
                      className="apollo-btn-outline rounded px-2.5 py-1 text-[11px]"
                    >
                      {s.name}
                    </button>
                  ))}
                  <button onClick={() => setSeqPickerOpen(false)} className="ml-auto text-[#787873]">
                    Cancel
                  </button>
                </div>
              )}

              {listPickerOpen && (
                <div className="border-b border-[#E6E6E3] bg-[#FBFBF9] px-4 py-2 text-xs flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-[#52524E]">Add to List:</span>
                  {lists.map((lst) => (
                    <button
                      key={lst._id}
                      type="button"
                      onClick={() => addSelectedToList(lst._id!)}
                      className="apollo-btn-outline rounded px-2.5 py-1 text-[11px]"
                    >
                      {lst.name}
                    </button>
                  ))}
                  <button onClick={() => setListPickerOpen(false)} className="ml-auto text-[#787873]">
                    Cancel
                  </button>
                </div>
              )}

              <div className="apollo-scroll flex-1 overflow-auto relative">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead className="sticky top-0 z-10 border-b border-[#E6E6E3] bg-white text-[11px] font-medium uppercase tracking-wide text-[#787873]">
                    <tr>
                      <th className="w-10 px-4 py-2.5">
                        <input
                          type="checkbox"
                          checked={allOnPageSelected}
                          onChange={toggleAll}
                          className="h-3.5 w-3.5 rounded accent-[#262522]"
                        />
                      </th>
                      <th className="px-3 py-2.5">Business / Contact</th>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5">Area</th>
                      <th className="px-3 py-2.5">Email / Audit</th>
                      <th className="px-3 py-2.5">Phone</th>
                      <th className="px-3 py-2.5">Stage</th>
                      {visibleCols.score && <th className="px-3 py-2.5">Score</th>}
                      {visibleCols.rating && <th className="px-3 py-2.5">Rating</th>}
                      <th className="relative px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setColumnsMenuOpen((v) => !v)}
                          className="hover:text-[#18181B]"
                        >
                          + Add column
                        </button>
                        {columnsMenuOpen && (
                          <div className="absolute right-3 top-8 z-30 w-40 rounded-lg border border-[#E6E6E3] bg-white p-2 text-left text-xs font-normal normal-case shadow-lg text-[#18181B]">
                            <label className="flex items-center gap-2 py-1">
                              <input
                                type="checkbox"
                                checked={visibleCols.score}
                                onChange={(e) =>
                                  setVisibleCols((p) => ({ ...p, score: e.target.checked }))
                                }
                              />
                              Lead Score
                            </label>
                            <label className="flex items-center gap-2 py-1">
                              <input
                                type="checkbox"
                                checked={visibleCols.rating}
                                onChange={(e) =>
                                  setVisibleCols((p) => ({ ...p, rating: e.target.checked }))
                                }
                              />
                              Google Rating
                            </label>
                          </div>
                        )}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEFED]">
                    {loading ? (
                      <tr>
                        <td colSpan={9} className="px-6 py-12 text-center text-xs text-[#787873]">
                          Loading Ambattur leads from MongoDB...
                        </td>
                      </tr>
                    ) : (
                      visibleLeads.map((lead, idx) => {
                        const isChecked = Boolean(lead._id && selectedIds.includes(lead._id));
                        const auditNote = lead._id ? auditResultMap[lead._id] : "";
                        return (
                          <tr
                            key={lead._id || idx}
                            className={`transition ${
                              isChecked ? "bg-[#FAF7F4]" : "hover:bg-[#FAFAFA]"
                            }`}
                          >
                            <td className="px-4 py-2.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => lead._id && toggleOne(lead._id)}
                                className="h-3.5 w-3.5 rounded accent-[#262522]"
                              />
                            </td>
                            <td className="px-3 py-2.5 font-medium text-[#18181B]">
                              <Link
                                href={`/admin/people/${lead._id}`}
                                className="hover:underline inline-flex items-center gap-1.5"
                              >
                                <span className="truncate max-w-[210px]">{lead.title}</span>
                              </Link>
                            </td>
                            <td className="px-3 py-2.5 text-[#52524E]">
                              <span className="truncate block max-w-[175px]">
                                {lead.category || "Business Owner"}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-[#52524E]">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#EFEFEC] text-[9px] font-semibold">
                                  {(lead.title || "N")[0]}
                                </span>
                                <span className="truncate max-w-[140px]">
                                  {lead.area || "Ambattur"}
                                </span>
                              </span>
                            </td>
                            <td className="relative px-3 py-2.5">
                              {lead.emails && lead.emails[0] ? (
                                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#18181B]">
                                  <ShieldCheck className="h-3.5 w-3.5 text-[#178A52]" />
                                  <span>{lead.emails[0]}</span>
                                </span>
                              ) : auditNote ? (
                                <Link
                                  href={`/admin/people/${lead._id}`}
                                  className="text-[11px] text-[#787873] underline"
                                >
                                  {auditNote}
                                </Link>
                              ) : (
                                <button
                                  type="button"
                                  disabled={auditingId === lead._id}
                                  onClick={() => auditLeadEmail(lead)}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#D4E7DC] bg-[#F3FBF6] px-2.5 py-1 text-[11.5px] font-medium text-[#178A52] hover:bg-[#E7F6ED]"
                                >
                                  <ShieldCheck className="h-3 w-3" />
                                  {auditingId === lead._id ? "Auditing..." : "Audit & Email"}
                                </button>
                              )}

                              {showOnboardingTip && idx === 0 && (
                                <div className="absolute right-full top-1 mr-3 z-30 w-64 rounded-xl border border-[#E6E6E3] bg-white p-3.5 shadow-xl">
                                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#18181B]">
                                    <Sparkles className="h-3.5 w-3.5 text-[#178A52]" />
                                    Onboarding tip
                                  </div>
                                  <p className="mt-1.5 text-[11.5px] text-[#52524E]">
                                    Click <strong className="text-[#18181B]">Audit &amp; Email</strong>{" "}
                                    to scan the business website or open the profile to add a contact email.
                                  </p>
                                  <div className="mt-3 flex justify-end">
                                    <button
                                      type="button"
                                      onClick={() => setShowOnboardingTip(false)}
                                      className="apollo-btn-lime rounded px-3 py-1 text-[11px]"
                                    >
                                      Got it
                                    </button>
                                  </div>
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2.5 apollo-tabular text-[#52524E]">
                              {lead.normalizedPhone || lead.phone ? (
                                <span className="inline-flex items-center gap-1.5 text-[12px]">
                                  <Phone className="h-3 w-3 text-[#787873]" />
                                  {lead.normalizedPhone || lead.phone}
                                </span>
                              ) : (
                                <Link
                                  href={`/admin/people/${lead._id}`}
                                  className="text-[11.5px] text-[#2C65C4] hover:underline"
                                >
                                  Add phone
                                </Link>
                              )}
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="rounded-full bg-[#EFEFEC] px-2 py-0.5 text-[11px] font-medium text-[#52524E]">
                                {STAGE_LABELS[lead.stage] || lead.stage}
                              </span>
                            </td>
                            {visibleCols.score && (
                              <td className="px-3 py-2.5 apollo-tabular font-medium">
                                {lead.score}/100
                              </td>
                            )}
                            {visibleCols.rating && (
                              <td className="px-3 py-2.5 apollo-tabular text-[#52524E]">
                                {lead.reviewRating || "-"} ★ ({lead.reviewCount || 0})
                              </td>
                            )}
                            <td className="px-3 py-2.5 text-right">
                              <Link
                                href={`/admin/people/${lead._id}`}
                                className="inline-flex items-center gap-1 text-[11.5px] text-[#52524E] hover:text-[#18181B]"
                              >
                                Profile <ExternalLink className="h-3 w-3" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer with right clearance for ? Help button */}
              <div className="flex items-center justify-between border-t border-[#E6E6E3] bg-white pl-4 pr-24 py-2 text-[12px] text-[#52524E] apollo-tabular">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded border border-[#E6E6E3] p-1 disabled:opacity-40 hover:bg-[#F5F5F3]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="rounded border border-[#D4D4CF] px-2 py-0.5 text-[11.5px] font-medium">
                    {page}
                  </span>
                  <button
                    type="button"
                    disabled={page * 25 >= total}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded border border-[#E6E6E3] p-1 disabled:opacity-40 hover:bg-[#F5F5F3]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <span className="ml-1 text-[11.5px] text-[#787873]">
                    {total === 0
                      ? "0"
                      : `${(page - 1) * 25 + 1} - ${Math.min(page * 25, total)} of ${total.toLocaleString()}`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setExportDone(false);
                    setExportModalOpen(true);
                  }}
                  className="text-[11.5px] font-medium text-[#2C65C4] hover:underline"
                >
                  Export {total.toLocaleString()} records as CSV
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Advanced Filters Modal */}
      {advancedOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-[420px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl text-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Advanced Lead Filters</h2>
              <button onClick={() => setAdvancedOpen(false)} className="text-[#787873]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block font-medium text-[#52524E]">Website Status</label>
              <select
                value={websiteStatus}
                onChange={(e) => {
                  setWebsiteStatus(e.target.value);
                  setNoWebsiteOnly(false);
                }}
                className="mt-1 w-full rounded-md border border-[#D4D4CF] bg-white px-3 py-1.5"
              >
                <option value="all">All Website Statuses</option>
                <option value="none">No Website</option>
                <option value="social_only">Social Media Only</option>
                <option value="broken">Broken Website</option>
                <option value="live">Live Website</option>
                <option value="unchecked">Unchecked</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#52524E]">
                Minimum Opportunity Score: {minScore}
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#18181B]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setWebsiteStatus("all");
                  setMinScore(0);
                }}
                className="apollo-btn-outline rounded px-3 py-1.5"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setAdvancedOpen(false);
                }}
                className="apollo-btn-lime rounded px-3.5 py-1.5"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Search Modal */}
      {saveSearchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={persistSavedSearch}
            className="w-full max-w-[380px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl text-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Save Search to MongoDB</h2>
              <button
                type="button"
                onClick={() => setSaveSearchModal(false)}
                className="text-[#787873]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              autoFocus
              value={saveSearchName}
              onChange={(e) => setSaveSearchName(e.target.value)}
              placeholder="e.g., Ambattur Fabrication No-Website"
              className="w-full rounded-md border border-[#D4D4CF] px-3 py-2 outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSaveSearchModal(false)}
                className="apollo-btn-outline rounded px-3 py-1.5"
              >
                Cancel
              </button>
              <button type="submit" className="apollo-btn-lime rounded px-3.5 py-1.5">
                Save Search
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Import CSV Modal */}
      {importCsvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={uploadCsvImport}
            className="w-full max-w-[420px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl text-xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Import Google Maps CSV to MongoDB</h2>
              <button
                type="button"
                onClick={() => setImportCsvModal(false)}
                className="text-[#787873]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              className="w-full rounded-md border border-[#D4D4CF] p-2"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportCsvModal(false)}
                className="apollo-btn-outline rounded px-3 py-1.5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!csvFile || importing}
                className="apollo-btn-lime rounded px-3.5 py-1.5"
              >
                {importing ? "Importing..." : "Upload & Import"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Export to CSV Dialog -> Completed Dialog */}
      {exportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          {!exportDone ? (
            <div className="w-full max-w-[490px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">Export to CSV</h2>
                <button
                  type="button"
                  onClick={() => setExportModalOpen(false)}
                  className="text-[#787873] hover:text-[#18181B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2.5 text-[12px] text-[#52524E]">
                Please click below to export{" "}
                {selectedIds.length > 0 ? `${selectedIds.length} selected` : total.toLocaleString()}{" "}
                filtered record(s) from MongoDB.
              </p>

              <div className="mt-3 space-y-1.5 text-[12px]">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={exportScope === "all"}
                    onChange={() => setExportScope("all")}
                    className="accent-[#18181B]"
                  />
                  Export all matching leads &amp; emails
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={exportScope === "verified"}
                    onChange={() => setExportScope("verified")}
                    className="accent-[#18181B]"
                  />
                  Export WhatsApp / mobile-verified leads only
                </label>
              </div>

              <div className="mt-3.5 flex gap-2.5 rounded-lg bg-[#EEF3FD] p-3 text-[11.5px] text-[#1E3A6E]">
                <Info className="h-4 w-4 shrink-0 text-[#2C65C4] mt-0.5" />
                <span>
                  Exports directly from your MongoDB nizhal_crm database with full phone, category,
                  and website audit columns.
                </span>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setExportModalOpen(false)}
                  className="apollo-btn-outline rounded-md px-3.5 py-1.5 text-[12px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setExportDone(true)}
                  className="apollo-btn-lime rounded-md px-3.5 py-1.5 text-[12px]"
                >
                  Export records
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[430px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">CSV Export</h2>
                <button
                  type="button"
                  onClick={() => setExportModalOpen(false)}
                  className="text-[#787873] hover:text-[#18181B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 h-1.5 w-full rounded-full bg-[#178A52]" />

              <p className="mt-4 text-[12px] leading-relaxed text-[#52524E]">
                Your CSV export query is ready. Click Download below to save the file directly.
              </p>

              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setExportDone(false)}
                  className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px]"
                >
                  Back to options
                </button>
                <a
                  href={buildCsvUrl()}
                  download
                  onClick={() => setTimeout(() => setExportModalOpen(false), 600)}
                  className="apollo-btn-lime inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[12px]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminPeoplePage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-[#787873]">Loading People...</div>}>
      <PeopleContent />
    </Suspense>
  );
}
