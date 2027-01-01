"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  GitBranch,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Lead, LeadList } from "@/lib/types";

function ListDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const sp = useSearchParams();

  const [list, setList] = useState<LeadList | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [q, setQ] = useState("");
  const [toastOpen, setToastOpen] = useState(sp.get("created") === "1");

  const load = useCallback(() => {
    fetch(`/api/lists/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.list) setList(d.list);
        if (d?.leads) setLeads(d.leads);
      })
      .catch(() => {});
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const removeLead = async (leadId: string) => {
    await fetch(`/api/lists/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ removeLeadIds: [leadId] }),
    });
    load();
  };

  const deleteList = async () => {
    if (!confirm("Delete this list from MongoDB?")) return;
    await fetch(`/api/lists/${params.id}`, { method: "DELETE" });
    router.push("/admin/lists");
  };

  const filtered = leads.filter((l) =>
    q.trim()
      ? l.title.toLowerCase().includes(q.toLowerCase()) ||
        l.category.toLowerCase().includes(q.toLowerCase())
      : true
  );

  return (
    <div className="relative min-h-[calc(100vh-48px)] bg-white p-5 text-[#18181B]">
      {toastOpen && (
        <div className="fixed right-6 top-16 z-40 flex w-72 items-start justify-between rounded-xl border border-[#C6DBC3] bg-[#EEF9F2] p-3.5 shadow-lg">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#178A52] mt-0.5 shrink-0" />
            <div>
              <div className="text-[12.5px] font-semibold text-[#18181B]">Success</div>
              <div className="text-[11.5px] text-[#52524E]">List saved in MongoDB</div>
            </div>
          </div>
          <button type="button" onClick={() => setToastOpen(false)} className="text-[#787873]">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="text-[11.5px] text-[#787873]">
        <Link href="/admin/lists" className="hover:text-[#18181B]">
          Lists
        </Link>{" "}
        &rsaquo; <span>{list?.name || "List"}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[17px] font-semibold tracking-tight">{list?.name || "List"}</h1>
            <span className="inline-flex items-center gap-1 rounded bg-[#EBF2FD] px-2 py-0.5 text-[11px] font-medium text-[#2C65C4]">
              <Users className="h-3 w-3" /> {list?.type === "companies" ? "Companies" : "People"}
            </span>
          </div>
          <div className="mt-0.5 text-[11.5px] text-[#787873] apollo-tabular">
            {leads.length} records
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={deleteList}
            className="apollo-btn-outline inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[12px] text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete list
          </button>
          <Link
            href="/admin/people"
            className="apollo-btn-lime inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[12px]"
          >
            <Plus className="h-3.5 w-3.5" /> Add records to list <ChevronDown className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFED] pb-3 text-[12px]">
        <div className="relative">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#787873]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search list members"
            className="rounded-md border border-[#D4D4CF] py-1 pl-8 pr-3 text-xs outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <div className="text-[14px] font-semibold">No records</div>
          <p className="mt-1 text-[12px] text-[#787873]">
            Add leads from Find people or import via CSV to populate this list.
          </p>

          <div className="mx-auto mt-6 grid max-w-[540px] grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <Link
              href="/admin/people"
              className="apollo-card p-4 hover:border-[#C8C8C2] transition"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F4F4F1]">
                <Users className="h-3.5 w-3.5" />
              </div>
              <div className="mt-3 text-[12.5px] font-semibold">Find people</div>
              <p className="mt-1 text-[11px] text-[#787873]">
                Search Ambattur leads to add to this list
              </p>
            </Link>

            <Link
              href="/admin/workflows"
              className="apollo-card p-4 hover:border-[#C8C8C2] transition"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F4F4F1]">
                <Download className="h-3.5 w-3.5" />
              </div>
              <div className="mt-3 text-[12.5px] font-semibold">Import by CSV</div>
              <p className="mt-1 text-[11px] text-[#787873]">
                Sync Google Maps CSV exports into MongoDB
              </p>
            </Link>

            <Link
              href="/admin/enrichment"
              className="apollo-card p-4 hover:border-[#C8C8C2] transition"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F4F4F1]">
                <GitBranch className="h-3.5 w-3.5" />
              </div>
              <div className="mt-3 text-[12.5px] font-semibold">Automate audit</div>
              <p className="mt-1 text-[11px] text-[#787873]">
                Schedule weekly URL &amp; email enrichment
              </p>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead className="border-b border-[#EFEFED] text-[11px] uppercase text-[#787873]">
              <tr>
                <th className="py-2.5 px-3">Business / Contact</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3">Stage</th>
                <th className="py-2.5 px-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFED]">
              {filtered.map((l) => (
                <tr key={l._id} className="hover:bg-[#FAFAFA]">
                  <td className="py-2.5 px-3 font-medium">
                    <Link href={`/admin/people/${l._id}`} className="hover:underline">
                      {l.title}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 text-[#52524E]">{l.category}</td>
                  <td className="py-2.5 px-3 apollo-tabular">{l.normalizedPhone || l.phone}</td>
                  <td className="py-2.5 px-3">{l.stage}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeLead(l._id!)}
                      className="text-xs text-[#787873] hover:text-rose-600"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminListDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-[#787873]">Loading list...</div>}>
      <ListDetailContent />
    </Suspense>
  );
}
