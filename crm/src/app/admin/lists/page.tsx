"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  ChevronDown,
  Filter,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { LeadList } from "@/lib/types";

function ListsContent() {
  const router = useRouter();
  const sp = useSearchParams();

  const [lists, setLists] = useState<LeadList[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [peopleOpen, setPeopleOpen] = useState(true);
  const [companiesOpen, setCompaniesOpen] = useState(true);

  // New List Modal (Screen #25)
  const [modalOpen, setModalOpen] = useState(sp.get("new") === "1");
  const [newType, setNewType] = useState<"people" | "companies">("people");
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/lists");
      if (res.ok) {
        const d = await res.json();
        setLists(d.items || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), type: newType }),
      });
      if (res.ok) {
        const d = await res.json();
        setModalOpen(false);
        setNewName("");
        router.push(`/admin/lists/${d.item._id}?created=1`);
      }
    } finally {
      setSaving(false);
    }
  };

  const filtered = lists.filter((l) =>
    q.trim() ? l.name.toLowerCase().includes(q.toLowerCase()) : true
  );
  const peopleLists = filtered.filter((l) => l.type === "people");
  const companyLists = filtered.filter((l) => l.type === "companies");

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <h1 className="text-[17px] font-semibold tracking-tight">My lists</h1>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="apollo-btn-lime inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px]"
        >
          <Plus className="h-3.5 w-3.5" /> Create a list
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="apollo-btn-outline inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px]"
          >
            <Filter className="h-3.5 w-3.5 text-[#787873]" /> Show Filters
          </button>
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#787873]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search lists"
              className="w-56 rounded-md border border-[#D4D4CF] bg-white py-1 pl-8 pr-3 text-[12px] outline-none"
            />
          </div>
        </div>

        <div className="inline-flex items-center gap-1 rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1 text-[12px] text-[#52524E]">
          Last Modified <ChevronDown className="h-3.5 w-3.5 text-[#787873]" />
        </div>
      </div>

      {/* People Section (Screens #8 & #14) */}
      <div className="apollo-card mt-4 overflow-hidden">
        <button
          type="button"
          onClick={() => setPeopleOpen((v) => !v)}
          className="flex w-full items-center justify-between border-b border-[#EFEFED] px-4 py-3 text-left"
        >
          <span className="flex items-center gap-2 text-[13px] font-semibold">
            People
            <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[11px] font-medium text-[#52524E] apollo-tabular">
              {peopleLists.length}
            </span>
          </span>
          <ChevronDown className="h-4 w-4 text-[#787873]" />
        </button>

        {peopleOpen && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="border-b border-[#EFEFED] bg-[#FBFBFA] text-[10.5px] uppercase tracking-wide text-[#787873]">
                <tr>
                  <th className="w-10 px-4 py-2.5">
                    <input type="checkbox" className="h-3.5 w-3.5 rounded" />
                  </th>
                  <th className="px-3 py-2.5">List Name</th>
                  <th className="px-3 py-2.5"># Of Records</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">Created By</th>
                  <th className="px-3 py-2.5">Last Modified</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFED]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-[#787873]">
                      Loading lists...
                    </td>
                  </tr>
                ) : peopleLists.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-[#787873]">
                      No people lists yet.
                    </td>
                  </tr>
                ) : (
                  peopleLists.map((lst) => (
                    <tr key={lst._id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-2.5">
                        <input type="checkbox" className="h-3.5 w-3.5 rounded" />
                      </td>
                      <td className="px-3 py-2.5 font-medium">
                        <Link
                          href={`/admin/lists/${lst._id}`}
                          className="underline decoration-[#D0D0CB] hover:decoration-[#18181B]"
                        >
                          {lst.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 apollo-tabular">
                        {(lst.leadIds || []).length}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex items-center gap-1 rounded bg-[#EBF2FD] px-2 py-0.5 text-[11px] font-medium text-[#2C65C4]">
                          <Users className="h-3 w-3" /> People
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[#52524E]">{lst.createdBy}</td>
                      <td className="px-3 py-2.5 text-[#787873]">
                        {new Date(lst.updatedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Companies Section (Screen #8 & #14 Empty State) */}
      <div className="apollo-card mt-4 overflow-hidden">
        <button
          type="button"
          onClick={() => setCompaniesOpen((v) => !v)}
          className="flex w-full items-center justify-between border-b border-[#EFEFED] px-4 py-3 text-left"
        >
          <span className="flex items-center gap-2 text-[13px] font-semibold">
            Companies
            <span className="rounded bg-[#EFEFEC] px-1.5 py-0.5 text-[11px] font-medium text-[#52524E] apollo-tabular">
              {companyLists.length}
            </span>
          </span>
          <ChevronDown className="h-4 w-4 text-[#787873]" />
        </button>

        {companiesOpen && (
          <div className="p-6">
            {companyLists.length === 0 ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF3FD] text-[#2C65C4]">
                  <Search className="h-5 w-5" />
                </div>
                <div className="mt-3 text-[13px] font-semibold">No lists match your criteria</div>
                <p className="mt-1 text-[11.5px] text-[#787873]">
                  Try adjusting your search, filters or create a new Companies list.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EFEFED] text-xs">
                {companyLists.map((lst) => (
                  <div key={lst._id} className="flex items-center justify-between py-2.5">
                    <Link href={`/admin/lists/${lst._id}`} className="font-medium underline">
                      {lst.name}
                    </Link>
                    <span className="text-[#787873]">{(lst.leadIds || []).length} companies</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New List Modal (Screen #25) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={createList}
            className="w-full max-w-[440px] rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">New list</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#787873] hover:text-[#18181B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-[11.5px] font-medium text-[#52524E]">Select an object</div>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setNewType("people")}
                  className={`flex flex-col items-center justify-center rounded-lg border py-5 transition ${
                    newType === "people"
                      ? "border-[#C8C1B8] bg-[#FAF6F2]"
                      : "border-[#E6E6E3] bg-white hover:bg-[#F7F7F6]"
                  }`}
                >
                  <Users className="h-5 w-5 text-[#18181B]" />
                  <span className="mt-2 text-[12px] font-medium">People</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewType("companies")}
                  className={`flex flex-col items-center justify-center rounded-lg border py-5 transition ${
                    newType === "companies"
                      ? "border-[#C8C1B8] bg-[#FAF6F2]"
                      : "border-[#E6E6E3] bg-white hover:bg-[#F7F7F6]"
                  }`}
                >
                  <Building2 className="h-5 w-5 text-[#18181B]" />
                  <span className="mt-2 text-[12px] font-medium">Companies</span>
                </button>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-[11.5px] font-medium text-[#52524E]">List name</label>
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Ambattur precision machining prospects"
                className="mt-1.5 w-full rounded-md border border-[#2C65C4] px-3 py-2 text-[12.5px] outline-none"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="apollo-btn-outline rounded-md px-3.5 py-1.5 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="apollo-btn-lime rounded-md px-3.5 py-1.5 text-[12px]"
              >
                {saving ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminListsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-[#787873]">Loading lists...</div>}>
      <ListsContent />
    </Suspense>
  );
}
