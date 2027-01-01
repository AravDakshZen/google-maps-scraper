"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, ExternalLink, Globe, MapPin, Search, Star } from "lucide-react";
import { Lead } from "@/lib/types";

export default function AdminCompaniesPage() {
  const [items, setItems] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [websiteFilter, setWebsiteFilter] = useState<"all" | "none" | "live">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "30" });
    if (q.trim()) params.set("q", q.trim());
    if (websiteFilter === "none") params.set("noWebsiteOnly", "true");
    if (websiteFilter === "live") params.set("websiteStatus", "live");

    fetch(`/api/leads?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setItems(d.items || []);
          setTotal(d.total || 0);
        }
      })
      .finally(() => setLoading(false));
  }, [q, websiteFilter]);

  return (
    <div className="min-h-[calc(100vh-48px)] bg-white p-5 text-[#18181B]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFED] pb-3.5">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Companies</h1>
          <p className="text-[12px] text-[#787873]">
            {total.toLocaleString()} scraped Ambattur businesses tracked in MongoDB
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#787873]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search companies..."
              className="w-56 rounded-md border border-[#D4D4CF] py-1 pl-8 pr-3 text-xs outline-none"
            />
          </div>
          {(["all", "none", "live"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setWebsiteFilter(f)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium ${
                websiteFilter === f
                  ? "bg-[#EBF212] text-[#18181B]"
                  : "border border-[#E6E6E3] bg-white text-[#52524E]"
              }`}
            >
              {f === "all" ? "All Companies" : f === "none" ? "No Website" : "Live Website"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-[12.5px]">
          <thead className="border-b border-[#EFEFED] text-[11px] uppercase tracking-wide text-[#787873]">
            <tr>
              <th className="px-3 py-2.5">Company</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Area</th>
              <th className="px-3 py-2.5">Rating</th>
              <th className="px-3 py-2.5">Website Status</th>
              <th className="px-3 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFED]">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs text-[#787873]">
                  Loading companies...
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c._id} className="hover:bg-[#FAFAFA]">
                  <td className="px-3 py-2.5 font-medium">
                    <Link
                      href={`/admin/people/${c._id}`}
                      className="inline-flex items-center gap-2 hover:underline"
                    >
                      <Building2 className="h-3.5 w-3.5 text-[#787873]" />
                      <span>{c.title}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 text-[#52524E]">{c.category}</td>
                  <td className="px-3 py-2.5 text-[#52524E]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#787873]" /> {c.area}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 apollo-tabular">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-amber-500" /> {c.reviewRating || "-"} (
                      {c.reviewCount || 0})
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        c.websiteStatus === "none"
                          ? "bg-[#FDF4EA] text-[#7A4D1E]"
                          : "bg-[#EEF9F2] text-[#178A52]"
                      }`}
                    >
                      <Globe className="h-3 w-3" /> {c.websiteStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/admin/people/${c._id}`}
                      className="inline-flex items-center gap-1 text-xs text-[#2C65C4] hover:underline"
                    >
                      Inspect <ExternalLink className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
