"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TeamMember } from "@/lib/types";

interface TeamMemberStats extends TeamMember {
  assignedLeads: number;
  wonDeals: number;
  outreachCount: number;
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMemberStats[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState<"admin" | "sales" | "caller" | "developer">("caller");
  const [territory, setTerritory] = useState("Ambattur Industrial Estate");
  const [categories, setCategories] = useState("Manufacturer, Engineering");
  const [dailyTarget, setDailyTarget] = useState(35);

  async function load() {
    const res = await fetch("/api/team");
    if (res.ok) {
      const d = await res.json();
      setMembers(d.items || []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, role, territory, categories, dailyTarget }),
    });
    if (res.ok) {
      setName("");
      void load();
    }
  }

  async function remove(id: string) {
    await fetch(`/api/team?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    void load();
  }

  return (
    <AppShell
      title="Team Roles & Territories"
      subtitle="Assign regions/categories and track daily caller & developer scorecards"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={addMember}
          className="space-y-3 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 text-xs lg:col-span-4"
        >
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1A1917]">
            <Plus className="h-4 w-4 text-[#16A34A]" /> Add Team Member
          </h2>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as TeamMember["role"])}
            className="w-full rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          >
            <option value="caller">Caller / SDR</option>
            <option value="sales">Sales Closer</option>
            <option value="developer">Web Developer</option>
            <option value="admin">Admin</option>
          </select>
          <input
            value={territory}
            onChange={(e) => setTerritory(e.target.value)}
            placeholder="Assigned Territory"
            className="w-full rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />
          <input
            value={categories}
            onChange={(e) => setCategories(e.target.value)}
            placeholder="Assigned Categories (comma separated)"
            className="w-full rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />
          <input
            type="number"
            value={dailyTarget}
            onChange={(e) => setDailyTarget(Number(e.target.value))}
            placeholder="Daily Target"
            className="w-full rounded border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-[#363330] py-2 font-semibold text-white hover:bg-[#1F1E1C]"
          >
            Add Member
          </button>
        </form>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-8">
          {members.map((m) => (
            <div
              key={m._id}
              className="rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 text-xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#5B5CE6]" />
                    <span className="text-sm font-bold text-[#1A1917]">{m.name}</span>
                  </div>
                  <span className="mt-1 inline-block rounded bg-[#DCFCE7] px-2 py-0.5 text-[10px] uppercase text-[#166534]">
                    {m.role}
                  </span>
                </div>
                <button
                  onClick={() => m._id && remove(m._id)}
                  className="p-1 text-[#7A7670] hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-3 text-[#6E6B66]">
                Territory: <span className="text-[#1F1E1C]">{m.territory}</span>
              </div>
              <div className="text-[#6E6B66]">
                Focus: <span className="text-[#1F1E1C]">{(m.categories || []).join(", ")}</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E2E0DC] pt-3 text-center">
                <div>
                  <div className="text-lg font-bold text-[#1A1917]">{m.assignedLeads}</div>
                  <div className="text-[10px] text-[#6E6B66]">Assigned</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-[#5B5CE6]">{m.outreachCount}</div>
                  <div className="text-[10px] text-[#6E6B66]">Outreach</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-[#166534]">{m.wonDeals}</div>
                  <div className="text-[10px] text-[#6E6B66]">Won</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
