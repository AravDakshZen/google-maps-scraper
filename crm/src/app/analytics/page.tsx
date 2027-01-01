"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";

const COLORS = ["#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#8b5cf6"];

export default function AnalyticsPage() {
  const [data, setData] = useState<{
    stages: Array<{ stage: string; count: number; value: number }>;
    websiteBreakdown: Array<{ status: string; count: number }>;
    topCategories: Array<{ category: string; total: number; noWebsite: number }>;
    topAreas: Array<{ area: string; total: number; noWebsite: number }>;
  } | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/analytics");
      if (res.ok) setData(await res.json());
    })();
  }, []);

  return (
    <AppShell
      title="Conversion & Market Analytics"
      subtitle="Website opportunity breakdown across Ambattur categories, areas, and pipeline stages"
    >
      {!data ? (
        <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-8 text-center text-sm text-[#6E6B66]">
          Loading charts...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-4 text-sm font-semibold text-[#1A1917]">
              Top Categories: Total vs No-Website Opportunity
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topCategories.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E0DC" />
                  <XAxis dataKey="category" stroke="#6E6B66" fontSize={10} />
                  <YAxis stroke="#6E6B66" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderColor: "#E2E0DC",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="total" fill="#D6D3CD" name="Total Scraped" />
                  <Bar dataKey="noWebsite" fill="#5B5CE6" name="No/Poor Website" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-4 text-sm font-semibold text-[#1A1917]">Website Status Distribution</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.websiteBreakdown}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {data.websiteBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderColor: "#E2E0DC",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-4 text-sm font-semibold text-[#1A1917]">Top Areas Without Websites</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topAreas} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E0DC" />
                  <XAxis type="number" stroke="#6E6B66" fontSize={10} />
                  <YAxis type="category" dataKey="area" width={140} stroke="#6E6B66" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderColor: "#E2E0DC",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="noWebsite" fill="#363330" name="Opportunity Leads" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5">
            <h2 className="mb-4 text-sm font-semibold text-[#1A1917]">Pipeline Stage Breakdown</h2>
            <div className="space-y-2 text-xs">
              {data.stages.map((s) => (
                <div
                  key={s.stage}
                  className="flex items-center justify-between rounded-lg border border-[#DCDAD5] bg-white px-4 py-2.5"
                >
                  <span className="font-semibold capitalize text-[#1A1917]">
                    {s.stage.replace("_", " ")}
                  </span>
                  <span className="text-[#3F3D39]">
                    {s.count.toLocaleString()} leads •{" "}
                    <strong className="text-[#166534]">
                      ₹{s.value.toLocaleString("en-IN")}
                    </strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
