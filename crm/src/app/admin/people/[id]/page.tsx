"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Edit3,
  ExternalLink,
  Flag,
  Globe,
  ListPlus,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  Activity,
  Lead,
  LeadList,
  OutreachLog,
  PitchTemplate,
  Sequence,
} from "@/lib/types";

export default function AdminPersonDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [outreachLogs, setOutreachLogs] = useState<OutreachLog[]>([]);
  const [similarLeads, setSimilarLeads] = useState<Lead[]>([]);
  const [lists, setLists] = useState<LeadList[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [templates, setTemplates] = useState<PitchTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    "prospect" | "activities" | "sequences" | "conversations" | "all_fields"
  >("all_fields");
  const [fieldsSubTab, setFieldsSubTab] = useState<"person" | "company">("person");
  const [insightTab, setInsightTab] = useState<
    "Overview" | "Technologies" | "Funding" | "Website visitors"
  >("Overview");
  const [fieldQuery, setFieldQuery] = useState("");

  // Popovers & Modals
  const [emailHover, setEmailHover] = useState(false);
  const [auditing, setAuditing] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [listDropdown, setListDropdown] = useState(false);
  const [seqDropdown, setSeqDropdown] = useState(false);

  // Full Edit Modal + Inline Field Popover
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    category: "",
    phone: "",
    emailsText: "",
    website: "",
    area: "",
    address: "",
    dealValue: 15000,
    notes: "",
  });

  const [editingField, setEditingField] = useState<
    "title" | "category" | "stage" | "phone" | "website" | "emails" | "notes" | null
  >(null);
  const [editValue, setEditValue] = useState("");

  // Outreach Composer inside Conversations/Activities
  const [outreachChannel, setOutreachChannel] = useState<"whatsapp" | "email" | "call">(
    "whatsapp"
  );
  const [outreachMsg, setOutreachMsg] = useState("");

  // Flag Inaccurate Data Modal -> Thank You Modal
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [companyBad, setCompanyBad] = useState(false);
  const [correctCompany, setCorrectCompany] = useState("");
  const [titleBad, setTitleBad] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState("");

  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leads/${id}`);
      if (res.ok) {
        const d = await res.json();
        setLead(d.lead);
        setActivities(d.activities || []);
        setOutreachLogs(d.outreachLogs || []);
        if (d.lead) {
          setEditForm({
            title: d.lead.title || "",
            category: d.lead.category || "",
            phone: d.lead.normalizedPhone || d.lead.phone || "",
            emailsText: (d.lead.emails || []).join(", "),
            website: d.lead.website || "",
            area: d.lead.area || "",
            address: d.lead.address || "",
            dealValue: d.lead.dealValue || 15000,
            notes: d.lead.notes || "",
          });
        }
      }
      const simRes = await fetch("/api/leads?limit=5&noWebsiteOnly=true");
      if (simRes.ok) {
        const s = await simRes.json();
        setSimilarLeads((s.items || []).filter((x: Lead) => x._id !== id).slice(0, 4));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
    fetch("/api/lists")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setLists(d.items))
      .catch(() => {});
    fetch("/api/sequences")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.sequences && setSequences(d.sequences))
      .catch(() => {});
    fetch("/api/templates")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setTemplates(d.items))
      .catch(() => {});
  }, [loadData]);

  const patchLead = async (payload: Record<string, unknown>, msg?: string) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await loadData();
      if (msg) notify(msg);
    }
  };

  const runLiveAudit = async () => {
    setAuditing(true);
    try {
      const res = await fetch("/api/leads/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      });
      if (res.ok) {
        await loadData();
        notify("Live URL & email audit saved to MongoDB.");
      }
    } finally {
      setAuditing(false);
    }
  };

  const submitInlineEdit = async () => {
    if (!editingField) return;
    if (editingField === "emails") {
      const emails = editValue
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await patchLead({ emails }, "Updated emails in MongoDB");
    } else {
      await patchLead({ [editingField]: editValue }, `Updated ${editingField}`);
    }
    setEditingField(null);
  };

  const saveFullEditModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const emails = editForm.emailsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await patchLead(
      {
        title: editForm.title,
        category: editForm.category,
        phone: editForm.phone,
        emails,
        website: editForm.website,
        area: editForm.area,
        address: editForm.address,
        dealValue: Number(editForm.dealValue) || 0,
        notes: editForm.notes,
      },
      "Saved full profile to MongoDB"
    );
    setEditModalOpen(false);
  };

  const sendOutreach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!outreachMsg.trim() || !lead) return;
    await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: id,
        channel: outreachChannel,
        status: "sent",
        message: outreachMsg.trim(),
      }),
    });
    if (outreachChannel === "whatsapp" && lead.normalizedPhone) {
      window.open(
        `https://wa.me/${lead.normalizedPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
          outreachMsg.trim()
        )}`,
        "_blank"
      );
    }
    setOutreachMsg("");
    await loadData();
    notify(`Logged ${outreachChannel} outreach to MongoDB`);
  };

  const submitFeedback = async () => {
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: id,
        leadTitle: lead?.title || "",
        companyInaccurate: companyBad,
        correctCompany,
        jobTitleInaccurate: titleBad,
        notes: feedbackNote,
      }),
    });
    setFlagModalOpen(false);
    setThankYouOpen(true);
  };

  const deleteLead = async () => {
    if (!confirm("Delete this lead permanently from MongoDB?")) return;
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/admin/people");
  };

  if (loading || !lead) {
    return (
      <div className="p-8 text-xs text-[#787873]">
        {loading ? "Loading contact profile..." : "Lead not found."}
      </div>
    );
  }

  const primaryEmail = lead.emails && lead.emails.length > 0 ? lead.emails[0] : "";

  const rawFieldRows: Array<{
    label: string;
    value: string;
    editable?: "title" | "category" | "stage" | "phone" | "website" | "emails" | "notes";
  }> = [
    { label: "Name", value: lead.title, editable: "title" },
    { label: "Category / Specialty", value: lead.category || "Business Owner", editable: "category" },
    {
      label: "Phone numbers",
      value: lead.normalizedPhone || lead.phone || "Add phone number",
      editable: "phone",
    },
    {
      label: "Emails",
      value: primaryEmail || "No email saved — click pencil to add or audit URL",
      editable: "emails",
    },
    { label: "Website", value: lead.website || "No website listed", editable: "website" },
    { label: "Location", value: lead.address || lead.area || "India, Chennai" },
    { label: "Stage", value: lead.stage, editable: "stage" },
    { label: "Notes", value: lead.notes || "Click to add internal notes", editable: "notes" },
    { label: "Source", value: lead.sourceFile || "India Scraper" },
    { label: "Score", value: `${lead.score ?? 0} / 100` },
  ];

  const allFieldRows = rawFieldRows.filter((r) =>
    fieldQuery.trim()
      ? r.label.toLowerCase().includes(fieldQuery.toLowerCase()) ||
        r.value.toLowerCase().includes(fieldQuery.toLowerCase())
      : true
  );

  const companyRows = [
    { label: "Company Name", value: lead.title },
    { label: "Website Status", value: lead.websiteStatus },
    { label: "Website URL", value: lead.website || "None" },
    { label: "Google Maps Rating", value: `${lead.reviewRating || 0} ★ (${lead.reviewCount || 0} reviews)` },
    { label: "Open Hours", value: lead.openHours || "Not available" },
    { label: "Area", value: lead.area || "India" },
    { label: "Coordinates", value: lead.latitude ? `${lead.latitude}, ${lead.longitude}` : "Not pinned" },
  ];

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col bg-white text-[#18181B]">
      {/* Breadcrumb & Profile Top Bar */}
      <div className="border-b border-[#E6E6E3] px-5 py-3">
        <div className="flex items-center justify-between text-[11.5px] text-[#787873]">
          <div>
            <Link href="/admin/people" className="hover:text-[#18181B]">
              People
            </Link>{" "}
            &rsaquo; <span className="text-[#18181B]">{lead.title}</span>
          </div>
          {toast && (
            <span className="rounded-full bg-[#EEF9F2] px-2.5 py-0.5 text-[11px] font-medium text-[#178A52]">
              {toast}
            </span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFEFEC] text-sm font-semibold text-[#52524E]">
              {(lead.title || "N")[0]}
            </div>
            <div>
              <h1 className="text-[16px] font-semibold tracking-tight">{lead.title}</h1>
              <div className="flex items-center gap-1.5 text-[12px] text-[#52524E]">
                <Building2 className="h-3.5 w-3.5 text-[#787873]" />
                <span>
                  {lead.category || "Manufacturer"} at{" "}
                  <strong className="font-medium text-[#18181B]">{lead.area || "India"}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="relative flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="apollo-btn-outline rounded-md p-1.5"
              title="More actions"
            >
              <MoreHorizontal className="h-4 w-4 text-[#52524E]" />
            </button>

            {moreOpen && (
              <div className="absolute left-0 top-9 z-40 w-60 rounded-xl border border-[#E6E6E3] bg-white py-1.5 shadow-xl text-[12px]">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    setEditModalOpen(true);
                  }}
                  className="block w-full px-3.5 py-1.5 text-left hover:bg-[#F5F5F3]"
                >
                  Edit full contact info
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    runLiveAudit();
                  }}
                  className="block w-full px-3.5 py-1.5 text-left hover:bg-[#F5F5F3]"
                >
                  Run live URL &amp; email audit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    setFlagModalOpen(true);
                  }}
                  className="block w-full px-3.5 py-1.5 text-left hover:bg-[#F5F5F3]"
                >
                  Flag data as inaccurate
                </button>
                <div className="my-1 border-t border-[#EFEFED]" />
                <Link
                  href={`/demo/${id}`}
                  target="_blank"
                  className="block w-full px-3.5 py-1.5 text-left text-[#2C65C4] hover:bg-[#F5F5F3]"
                >
                  Open Sample Website Demo
                </Link>
                {lead.link && (
                  <a
                    href={lead.link}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full px-3.5 py-1.5 text-left text-[#52524E] hover:bg-[#F5F5F3]"
                  >
                    Open Google Maps Listing
                  </a>
                )}
                <div className="my-1 border-t border-[#EFEFED]" />
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    deleteLead();
                  }}
                  className="flex w-full items-center gap-1.5 px-3.5 py-1.5 text-left text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete lead
                </button>
              </div>
            )}

            {lead.normalizedPhone && (
              <a
                href={`tel:${lead.normalizedPhone}`}
                className="apollo-btn-outline rounded-md p-1.5"
                title="Call Contact"
              >
                <Phone className="h-4 w-4 text-[#52524E]" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("conversations")}
              className="apollo-btn-outline rounded-md p-1.5"
              title="Log WhatsApp / Email"
            >
              <Mail className="h-4 w-4 text-[#52524E]" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setListDropdown((v) => !v)}
                className="apollo-btn-outline inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px]"
              >
                <ListPlus className="h-3.5 w-3.5" /> Add to list
              </button>
              {listDropdown && (
                <div className="absolute right-0 top-9 z-40 w-56 rounded-lg border border-[#E6E6E3] bg-white p-1.5 shadow-lg text-xs">
                  {lists.map((lst) => (
                    <button
                      key={lst._id}
                      type="button"
                      onClick={async () => {
                        await fetch("/api/lists", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "add_leads",
                            listId: lst._id,
                            leadIds: [id],
                          }),
                        });
                        setListDropdown(false);
                        notify(`Added to ${lst.name}`);
                      }}
                      className="block w-full rounded px-2.5 py-1.5 text-left hover:bg-[#F5F5F3]"
                    >
                      {lst.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setSeqDropdown((v) => !v)}
                className="apollo-btn-lime inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[12px]"
              >
                <Send className="h-3.5 w-3.5" /> Add to sequence
              </button>
              {seqDropdown && (
                <div className="absolute right-0 top-9 z-40 w-60 rounded-lg border border-[#E6E6E3] bg-white p-1.5 shadow-lg text-xs">
                  {sequences.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={async () => {
                        await fetch("/api/sequences", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "enroll",
                            sequenceId: s._id,
                            leadIds: [id],
                          }),
                        });
                        setSeqDropdown(false);
                        notify(`Enrolled in ${s.name}`);
                      }}
                      className="block w-full rounded px-2.5 py-1.5 text-left hover:bg-[#F5F5F3]"
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="apollo-btn-outline inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px]"
            >
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* Two-Pane Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Contact Info & Record Details Column */}
        <aside className="apollo-scroll w-[310px] shrink-0 border-r border-[#E6E6E3] bg-white p-4 space-y-4 overflow-y-auto text-[12px]">
          <div className="rounded-lg border border-[#E6E6E3] p-3.5">
            <div className="flex items-center justify-between font-semibold text-[#18181B]">
              <span>Contact information</span>
              <button
                type="button"
                onClick={() => setEditModalOpen(true)}
                className="text-[#787873] hover:text-[#18181B]"
                title="Edit contact details"
              >
                +
              </button>
            </div>

            <div className="mt-3 space-y-3">
              <div>
                <div className="text-[11px] text-[#787873]">Emails</div>
                <div
                  onMouseEnter={() => setEmailHover(true)}
                  onMouseLeave={() => setEmailHover(false)}
                  className="mt-1 flex flex-wrap items-center justify-between gap-1.5 rounded-md p-1.5 hover:bg-[#F7F7F6]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#178A52]" />
                    <span className="font-medium break-all">
                      {primaryEmail || "No email extracted"}
                    </span>
                    {primaryEmail && (
                      <span className="shrink-0 rounded bg-[#EFEFEC] px-1.5 py-0.2 text-[10px] text-[#52524E]">
                        Primary
                      </span>
                    )}
                  </div>

                  {!primaryEmail ? (
                    <button
                      type="button"
                      disabled={auditing}
                      onClick={() => {
                        if (lead.website) runLiveAudit();
                        else {
                          setActiveTab("all_fields");
                          setEditingField("emails");
                          setEditValue("");
                        }
                      }}
                      className="shrink-0 rounded border border-[#D4D4CF] px-2 py-0.5 text-[10.5px] font-medium hover:bg-[#F5F5F3]"
                    >
                      {auditing ? "Auditing..." : lead.website ? "Audit URL" : "+ Add email"}
                    </button>
                  ) : emailHover ? (
                    <button
                      type="button"
                      onClick={() => setFlagModalOpen(true)}
                      className="shrink-0 text-[#787873] hover:text-rose-600"
                      title="Flag data as inaccurate"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
                <div className="pl-1.5 text-[10.5px] text-[#787873]">
                  Business · Source: Nizhal CRM
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[#787873]">Phone</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="apollo-tabular font-medium">
                    {lead.normalizedPhone || lead.phone || "No number stored"}
                  </span>
                  {lead.normalizedPhone && (
                    <a
                      href={`https://wa.me/${lead.normalizedPhone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded border border-[#D4D4CF] px-2 py-0.5 text-[10.5px] font-medium text-[#178A52] hover:bg-[#EEF9F2]"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Scores & Live Audit Card */}
          <div className="rounded-lg border border-[#E6E6E3] p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#18181B]">Scores &amp; Audit</span>
              <button
                type="button"
                disabled={auditing}
                onClick={runLiveAudit}
                className="inline-flex items-center gap-1 text-[11px] text-[#2C65C4] hover:underline"
              >
                <RefreshCw className={`h-3 w-3 ${auditing ? "animate-spin" : ""}`} /> Re-audit
              </button>
            </div>
            <div className="mt-2.5 flex items-center justify-between rounded-md bg-[#F7F7F6] p-2.5">
              <div>
                <div className="text-[11px] text-[#787873]">Lead Opportunity</div>
                <div className="text-base font-semibold apollo-tabular">{lead.score} / 100</div>
              </div>
              <span className="rounded bg-[#EBF212] px-2 py-0.5 text-[10.5px] font-medium">
                {lead.websiteStatus === "none" ? "No Website" : lead.websiteStatus}
              </span>
            </div>
          </div>

          {/* Local Time & Rating */}
          <div className="space-y-2 px-1 text-[11.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#787873]">Local Time</span>
              <span className="inline-flex items-center gap-1 font-medium">
                <Clock className="h-3 w-3 text-[#787873]" /> Asia/Kolkata (IST)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#787873]">Google Rating</span>
              <span>
                {lead.reviewRating || 0} ★ ({lead.reviewCount || 0} reviews)
              </span>
            </div>
          </div>

          {/* Collapsible Peach Warning Callout (Do Not Call DNC) */}
          <button
            type="button"
            onClick={() =>
              patchLead(
                { dnd: !lead.dnd },
                !lead.dnd ? "DNC / DND suppression enabled" : "DNC suppression disabled"
              )
            }
            className="flex w-full items-center justify-between rounded-lg border border-[#F2DEC6] bg-[#FDF4EA] px-3 py-2.5 text-left text-[11.5px] font-medium text-[#7A4D1E] hover:bg-[#FAECD9] transition"
          >
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {lead.dnd ? "Do Not Call (DND) is enabled" : "Do Not Call (DNC) is not enabled"}
            </span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {/* Record Details */}
          <div className="rounded-lg border border-[#E6E6E3] p-3.5 space-y-2">
            <div className="font-semibold text-[#18181B]">Record details</div>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-[#787873]">Stage</span>
              <select
                value={lead.stage}
                onChange={(e) => patchLead({ stage: e.target.value }, `Moved to ${e.target.value}`)}
                className="rounded-full bg-[#EFEFEC] px-2 py-0.5 text-[11px] font-medium outline-none"
              >
                {["scraped", "qualified", "outreach_sent", "replied", "proposal_sent", "won", "lost"].map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-[#787873]">Deal Value</span>
              <span className="apollo-tabular font-medium">
                ₹{(lead.dealValue || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-[#787873]">Sample Demo</span>
              <Link
                href={`/demo/${id}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-[#2C65C4] hover:underline"
              >
                Preview <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Tabs Workspace */}
        <section className="apollo-scroll flex-1 overflow-y-auto p-5 bg-white">
          <div className="flex items-center gap-2 border-b border-[#EFEFED] pb-3 text-[12.5px]">
            {(
              [
                { id: "prospect", label: "Prospect" },
                { id: "activities", label: `Activities (${activities.length})` },
                { id: "sequences", label: "Sequences" },
                { id: "conversations", label: `Conversations (${outreachLogs.length})` },
                { id: "all_fields", label: "All Fields" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  activeTab === t.id
                    ? "bg-[#262522] text-white"
                    : "text-[#52524E] hover:bg-[#F5F5F3]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB: ALL FIELDS */}
          {activeTab === "all_fields" && (
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#787873]" />
                  <input
                    value={fieldQuery}
                    onChange={(e) => setFieldQuery(e.target.value)}
                    placeholder="Search fields"
                    className="w-full rounded-md border border-[#D4D4CF] py-1.5 pl-8 pr-3 text-xs outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFlagModalOpen(true)}
                  className="apollo-btn-outline rounded-md px-3 py-1.5 text-xs"
                >
                  Flag inaccuracy
                </button>
              </div>

              <div className="flex gap-4 border-b border-[#EFEFED] text-xs">
                <button
                  type="button"
                  onClick={() => setFieldsSubTab("person")}
                  className={`border-b-2 pb-2 font-medium ${
                    fieldsSubTab === "person"
                      ? "border-[#18181B] text-[#18181B]"
                      : "border-transparent text-[#787873]"
                  }`}
                >
                  Person / Contact
                </button>
                <button
                  type="button"
                  onClick={() => setFieldsSubTab("company")}
                  className={`border-b-2 pb-2 font-medium ${
                    fieldsSubTab === "company"
                      ? "border-[#18181B] text-[#18181B]"
                      : "border-transparent text-[#787873]"
                  }`}
                >
                  Company &amp; Audit
                </button>
              </div>

              {fieldsSubTab === "person" ? (
                <div className="apollo-card p-4 space-y-2.5">
                  <div className="text-[12.5px] font-semibold">Basic information</div>
                  <div className="divide-y divide-[#EFEFED]">
                    {allFieldRows.map((row) => (
                      <div
                        key={row.label}
                        className="relative grid grid-cols-12 items-center py-2.5 text-[12px]"
                      >
                        <div className="col-span-4 text-[#787873]">{row.label}</div>
                        <div className="col-span-8 flex items-center justify-between gap-2">
                          <span className="font-medium text-[#18181B] break-words">{row.value}</span>
                          {row.editable && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingField(row.editable!);
                                setEditValue(
                                  row.editable === "title"
                                    ? lead.title
                                    : row.editable === "category"
                                      ? lead.category || ""
                                      : row.editable === "stage"
                                        ? lead.stage
                                        : row.editable === "website"
                                          ? lead.website || ""
                                          : row.editable === "emails"
                                            ? (lead.emails || []).join(", ")
                                            : row.editable === "notes"
                                              ? lead.notes || ""
                                              : lead.normalizedPhone || lead.phone || ""
                                );
                              }}
                              className="rounded p-1 text-[#787873] hover:bg-[#F5F5F3] hover:text-[#18181B]"
                              title={`Edit ${row.label}`}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {editingField && editingField === row.editable && (
                          <div className="absolute left-1/3 top-9 z-30 w-72 rounded-xl border border-[#D4D4CF] bg-white p-3.5 shadow-xl">
                            <label className="block text-[11.5px] font-medium text-[#52524E]">
                              {row.label}
                            </label>
                            {editingField === "stage" ? (
                              <select
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="mt-1.5 w-full rounded-md border border-[#2C65C4] bg-white px-2.5 py-1.5 text-xs outline-none"
                              >
                                {[
                                  "scraped",
                                  "qualified",
                                  "outreach_sent",
                                  "replied",
                                  "proposal_sent",
                                  "won",
                                  "lost",
                                ].map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="mt-1.5 w-full rounded-md border border-[#2C65C4] px-2.5 py-1.5 text-xs outline-none"
                              />
                            )}
                            <div className="mt-3 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={submitInlineEdit}
                                className="apollo-btn-lime rounded px-3 py-1 text-xs"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingField(null)}
                                className="apollo-btn-outline rounded px-3 py-1 text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="apollo-card p-4 divide-y divide-[#EFEFED] text-xs">
                  {companyRows.map((c) => (
                    <div key={c.label} className="grid grid-cols-12 py-2.5">
                      <span className="col-span-4 text-[#787873]">{c.label}</span>
                      <span className="col-span-8 font-medium">{c.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: PROSPECT & COMPANY INSIGHTS */}
          {activeTab === "prospect" && (
            <div className="mt-4 space-y-4">
              <div className="apollo-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold">Company insights</span>
                  <Globe className="h-4 w-4 text-[#787873]" />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-4 border-b border-[#EFEFED] text-[12px]">
                  {(["Overview", "Technologies", "Funding", "Website visitors"] as const).map(
                    (sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setInsightTab(sub)}
                        className={`border-b-2 pb-2 font-medium ${
                          insightTab === sub
                            ? "border-[#18181B] text-[#18181B]"
                            : "border-transparent text-[#787873]"
                        }`}
                      >
                        {sub}
                      </button>
                    )
                  )}
                </div>

                {insightTab === "Overview" && (
                  <div className="mt-3 space-y-2 text-[12px]">
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[#787873]">Address</span>
                      <span className="col-span-2">{lead.address || "India, Chennai"}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[#787873]">Google Maps Link</span>
                      <span className="col-span-2">
                        {lead.link ? (
                          <a
                            href={lead.link}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#2C65C4] underline"
                          >
                            View on Google Maps
                          </a>
                        ) : (
                          "N/A"
                        )}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[#787873]">Open Hours</span>
                      <span className="col-span-2">{lead.openHours || "Not listed"}</span>
                    </div>
                  </div>
                )}

                {insightTab === "Technologies" && (
                  <div className="mt-3 space-y-2 text-[12px]">
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[#787873]">Website Status</span>
                      <span className="col-span-2 font-medium">{lead.websiteStatus}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[#787873]">HTTP / SSL Audit</span>
                      <span className="col-span-2">
                        {lead.auditDetails
                          ? `HTTP ${lead.auditDetails.httpStatus ?? "N/A"} · SSL: ${lead.auditDetails.hasSsl ? "Yes" : "No"} · ${lead.auditDetails.responseTimeMs ?? 0}ms`
                          : "Not yet live audited"}
                      </span>
                    </div>
                  </div>
                )}

                {insightTab === "Funding" && (
                  <div className="mt-3 space-y-2 text-[12px]">
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[#787873]">Estimated Deal Value</span>
                      <span className="col-span-2 font-semibold apollo-tabular">
                        ₹{(lead.dealValue || 15000).toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[#787873]">Opportunity Score</span>
                      <span className="col-span-2 apollo-tabular">{lead.score} / 100</span>
                    </div>
                  </div>
                )}

                {insightTab === "Website visitors" && (
                  <div className="mt-3 flex items-center justify-between text-[12px]">
                    <span>Custom Nizhal Demo Preview generated for {lead.title}</span>
                    <Link
                      href={`/demo/${id}`}
                      target="_blank"
                      className="apollo-btn-lime rounded px-3 py-1 text-xs"
                    >
                      Open /demo Preview &rarr;
                    </Link>
                  </div>
                )}
              </div>

              <div className="apollo-card p-4">
                <div className="text-[13px] font-semibold">About &amp; Engagement</div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
                  <span className="text-[#787873]">Stage</span>
                  <span className="col-span-2">{lead.stage}</span>
                  <span className="text-[#787873]">Engagement</span>
                  <span className="col-span-2">0 Inbound · {outreachLogs.length} Outbound</span>
                  <span className="text-[#787873]">Engagement graph</span>
                  <div className="col-span-2 flex items-end gap-1 h-5">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-1.5 rounded-xs ${
                          i < outreachLogs.length ? "h-4 bg-[#2D6A4F]" : "h-3 bg-[#E0E0DC]"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="apollo-card p-4">
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  <span>Similar businesses</span>
                  <span className="inline-flex items-center gap-1 rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[10px] font-normal">
                    <Sparkles className="h-3 w-3" /> Nizhal AI
                  </span>
                </div>
                <div className="mt-3 divide-y divide-[#EFEFED] text-[12px]">
                  {similarLeads.map((sl) => (
                    <div key={sl._id} className="flex items-center justify-between py-2">
                      <div>
                        <Link
                          href={`/admin/people/${sl._id}`}
                          className="font-medium hover:underline"
                        >
                          {sl.title}
                        </Link>
                        <div className="text-[11px] text-[#787873]">
                          {sl.category} · {sl.area}
                        </div>
                      </div>
                      <Link
                        href={`/admin/people/${sl._id}`}
                        className="apollo-btn-outline rounded px-2.5 py-1 text-[11px]"
                      >
                        View
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: ACTIVITIES / SEQUENCES / CONVERSATIONS (Real Outreach Logger) */}
          {(activeTab === "activities" ||
            activeTab === "sequences" ||
            activeTab === "conversations") && (
            <div className="mt-4 space-y-4">
              {/* Live Log Outreach / Send WhatsApp Composer */}
              <form onSubmit={sendOutreach} className="apollo-card p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[13px]">
                    Send &amp; Log Outreach to MongoDB
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await fetch("/api/ai/generate-copy", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ leadId: id }),
                        });
                        if (r.ok) {
                          const d = await r.json();
                          setOutreachMsg(d.copy || "");
                          notify(`Generated personalized hook (${d.provider})`);
                        }
                      }}
                      className="apollo-btn-outline inline-flex items-center gap-1 rounded px-2 py-1 text-[10.5px]"
                    >
                      <Sparkles className="h-3 w-3 text-[#2C65C4]" /> Generate AI Hook
                    </button>
                    {(["whatsapp", "call", "email"] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setOutreachChannel(ch)}
                        className={`rounded px-2.5 py-1 uppercase text-[10.5px] font-medium ${
                          outreachChannel === ch ? "bg-[#EBF212]" : "bg-[#F4F4F1] text-[#52524E]"
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {templates.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {templates.slice(0, 3).map((t) => (
                      <button
                        key={t._id}
                        type="button"
                        onClick={() =>
                          setOutreachMsg(
                            t.body
                              .replace(/\{\{business_name\}\}/g, lead.title)
                              .replace(/\{\{category\}\}/g, lead.category || "business")
                              .replace(/\{\{area\}\}/g, lead.area || "India")
                              .replace(/\{\{rating\}\}/g, String(lead.reviewRating || 4.5))
                              .replace(/\{\{review_count\}\}/g, String(lead.reviewCount || 10))
                              .replace(
                                /\{\{demo_url\}\}/g,
                                `${window.location.origin}/demo/${id}`
                              )
                          )
                        }
                        className="apollo-btn-outline rounded px-2 py-1 text-[11px]"
                      >
                        Insert: {t.name}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  rows={3}
                  value={outreachMsg}
                  onChange={(e) => setOutreachMsg(e.target.value)}
                  placeholder="Write WhatsApp pitch, call summary, or email note..."
                  className="w-full rounded-md border border-[#D4D4CF] p-2.5 outline-none"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="apollo-btn-lime inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {outreachChannel === "whatsapp" ? "Open WhatsApp & Log" : "Log Activity"}
                  </button>
                </div>
              </form>

              <div className="apollo-card p-4">
                <div className="text-[13px] font-semibold">Timeline History</div>
                <div className="mt-3 divide-y divide-[#EFEFED] text-xs">
                  {activities.length === 0 && outreachLogs.length === 0 ? (
                    <div className="py-6 text-center text-[#787873]">
                      No recorded outreach or activities yet.
                    </div>
                  ) : (
                    <>
                      {outreachLogs.map((o) => (
                        <div key={o._id} className="py-2.5 flex justify-between gap-4">
                          <span>
                            <strong>{o.channel.toUpperCase()}</strong>: {o.message}
                          </span>
                          <span className="shrink-0 text-[#787873]">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                      {activities.map((a) => (
                        <div key={a._id} className="py-2.5 flex justify-between gap-4">
                          <span>{a.summary}</span>
                          <span className="shrink-0 text-[#787873]">
                            {new Date(a.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Full Edit Profile Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={saveFullEditModal}
            className="w-full max-w-[500px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl text-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Edit Full Record</h2>
              <button type="button" onClick={() => setEditModalOpen(false)}>
                <X className="h-4 w-4 text-[#787873]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#52524E]">Business / Contact Name</label>
                <input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="mt-1 w-full rounded border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Category</label>
                <input
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="mt-1 w-full rounded border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Phone</label>
                <input
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="mt-1 w-full rounded border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Emails (comma separated)</label>
                <input
                  value={editForm.emailsText}
                  onChange={(e) => setEditForm({ ...editForm, emailsText: e.target.value })}
                  className="mt-1 w-full rounded border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Website</label>
                <input
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  className="mt-1 w-full rounded border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[#52524E]">Deal Value (₹)</label>
                <input
                  type="number"
                  value={editForm.dealValue}
                  onChange={(e) =>
                    setEditForm({ ...editForm, dealValue: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded border border-[#D4D4CF] px-2.5 py-1.5"
                />
              </div>
            </div>
            <div>
              <label className="block text-[#52524E]">Notes</label>
              <textarea
                rows={2}
                value={editForm.notes}
                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                className="mt-1 w-full rounded border border-[#D4D4CF] p-2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="apollo-btn-outline rounded px-3 py-1.5"
              >
                Cancel
              </button>
              <button type="submit" className="apollo-btn-lime rounded px-3.5 py-1.5">
                Save to MongoDB
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Flag Inaccurate Data Modal */}
      {flagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-[460px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">What were the main issues?</h2>
              <button
                type="button"
                onClick={() => setFlagModalOpen(false)}
                className="text-[#787873]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[12px]">
              <div className="rounded-lg border border-[#E6E6E3] p-3">
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={companyBad}
                    onChange={(e) => setCompanyBad(e.target.checked)}
                    className="accent-[#18181B]"
                  />
                  Company is inaccurate
                </label>
                {companyBad && (
                  <input
                    value={correctCompany}
                    onChange={(e) => setCorrectCompany(e.target.value)}
                    placeholder="Enter corrected company name..."
                    className="mt-2 w-full rounded-md border border-[#D4D4CF] px-2.5 py-1.5 text-xs outline-none"
                  />
                )}
              </div>

              <div className="rounded-lg border border-[#E6E6E3] p-3">
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={titleBad}
                    onChange={(e) => setTitleBad(e.target.checked)}
                    className="accent-[#18181B]"
                  />
                  Job title / Category is inaccurate
                </label>
              </div>

              <div>
                <div className="text-[11.5px] font-medium text-[#18181B]">What else is wrong?</div>
                <textarea
                  rows={3}
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                  placeholder="Please add more information here"
                  className="mt-1.5 w-full rounded-md border border-[#D4D4CF] p-2.5 text-xs outline-none focus:border-[#18181B]"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFlagModalOpen(false)}
                className="apollo-btn-outline rounded-md px-3.5 py-1.5 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={submitFeedback}
                className="apollo-btn-lime rounded-md px-3.5 py-1.5 text-xs"
              >
                Submit feedback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thank You Success Dialog */}
      {thankYouOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-[400px] rounded-xl border border-[#E6E6E3] bg-white p-6 text-center shadow-2xl relative">
            <button
              type="button"
              onClick={() => setThankYouOpen(false)}
              className="absolute right-4 top-4 text-[#787873]"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#178A52] text-white">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-[15px] font-semibold">Thank you!</h2>
            <p className="mt-1 text-[12px] text-[#52524E]">
              Feedback saved to MongoDB for quality review.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setThankYouOpen(false)}
                className="apollo-btn-lime rounded-md px-4 py-1.5 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
