"use client";

import React, { useEffect, useState } from "react";

interface AnalyticsData {
  kpis?: {
    totalLeads: number;
    noWebsiteCount: number;
    socialOnlyCount: number;
    brokenCount: number;
    opportunityCount: number;
    whatsappReadyOpportunity: number;
    totalClients: number;
    totalClientRevenue: number;
    openTasks: number;
    outreachTotal: number;
  };
  categories?: Array<{ _id: string; total: number; noWebsite: number }>;
  areas?: Array<{ _id: string; total: number; noWebsite: number }>;
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData>({});

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setData(d))
      .catch(() => {});
  }, []);

  const k = data.kpis;

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <h1 className="text-[17px] font-semibold tracking-tight">Analytics</h1>
      <p className="text-[12px] text-[#787873]">
        Live Ambattur scrape breakdown, outreach funnel &amp; revenue reporting
      </p>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="apollo-card p-4">
          <div className="text-[11px] uppercase text-[#787873]">Total Scraped</div>
          <div className="mt-1 text-2xl font-semibold apollo-tabular">
            {(k?.totalLeads ?? 0).toLocaleString()}
          </div>
        </div>
        <div className="apollo-card p-4">
          <div className="text-[11px] uppercase text-[#787873]">No Website</div>
          <div className="mt-1 text-2xl font-semibold apollo-tabular">
            {(k?.noWebsiteCount ?? 0).toLocaleString()}
          </div>
        </div>
        <div className="apollo-card p-4">
          <div className="text-[11px] uppercase text-[#787873]">WhatsApp Ready</div>
          <div className="mt-1 text-2xl font-semibold apollo-tabular">
            {(k?.whatsappReadyOpportunity ?? 0).toLocaleString()}
          </div>
        </div>
        <div className="apollo-card p-4">
          <div className="text-[11px] uppercase text-[#787873]">Client Revenue</div>
          <div className="mt-1 text-2xl font-semibold apollo-tabular">
            ₹{(k?.totalClientRevenue ?? 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="apollo-card p-4">
          <div className="text-[13px] font-semibold mb-3">Top Categories Without Website</div>
          <div className="space-y-2.5 text-xs">
            {(data.categories || []).slice(0, 8).map((c) => {
              const pct = c.total > 0 ? Math.round((c.noWebsite / c.total) * 100) : 0;
              return (
                <div key={c._id}>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium truncate max-w-[220px]">{c._id}</span>
                    <span className="text-[#787873] apollo-tabular">
                      {c.noWebsite} / {c.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#EFEFED]">
                    <div
                      className="h-full rounded-full bg-[#2D6A4F]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="apollo-card p-4">
          <div className="text-[13px] font-semibold mb-3">Top Areas in Ambattur</div>
          <div className="divide-y divide-[#EFEFED] text-xs">
            {(data.areas || []).map((a) => (
              <div key={a._id || "unknown"} className="flex justify-between py-2">
                <span className="font-medium">{a._id || "Ambattur"}</span>
                <span className="apollo-tabular text-[#52524E]">
                  {a.noWebsite.toLocaleString()} no-site / {a.total.toLocaleString()} total
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
