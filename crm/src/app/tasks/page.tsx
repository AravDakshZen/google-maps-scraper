"use client";

import { useEffect, useState } from "react";
import { CheckSquare, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CrmTask } from "@/lib/types";

export default function TasksPage() {
  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [statusFilter, setStatusFilter] = useState<"open" | "done" | "all">("open");
  const [title, setTitle] = useState("");
  const [relatedName, setRelatedName] = useState("");
  const [dueAt, setDueAt] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  async function load() {
    const res = await fetch(`/api/tasks?status=${statusFilter}`);
    if (res.ok) {
      const d = await res.json();
      setTasks(d.items || []);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, relatedName, dueAt, priority }),
    });
    if (res.ok) {
      setTitle("");
      setRelatedName("");
      void load();
    }
  }

  async function toggle(t: CrmTask) {
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t._id, completed: !t.completed }),
    });
    void load();
  }

  async function remove(id: string) {
    await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    void load();
  }

  return (
    <AppShell
      title="Tasks & Follow-Up Reminders"
      subtitle="Daily callback schedule and deliverable tasks"
      actions={
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "open" | "done" | "all")}
          className="rounded-lg border border-[#DCDAD5] bg-[#F8F7F5] px-3 py-1.5 text-xs text-[#1A1917]"
        >
          <option value="open">Open Tasks</option>
          <option value="done">Completed</option>
          <option value="all">All</option>
        </select>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={addTask}
          className="space-y-3 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 text-xs lg:col-span-4"
        >
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1A1917]">
            <Plus className="h-4 w-4 text-[#16A34A]" /> Schedule Task
          </h2>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task (e.g. Call SNP Manufacturing owner)"
            className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />
          <input
            value={relatedName}
            onChange={(e) => setRelatedName(e.target.value)}
            placeholder="Business / Client Name"
            className="w-full rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
              className="rounded-lg border border-[#DCDAD5] bg-white px-3 py-2 text-[#1A1917]"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#363330] py-2 font-semibold text-white hover:bg-[#1F1E1C]"
          >
            Add Task
          </button>
        </form>

        <div className="space-y-2 rounded-xl border border-[#E2E0DC] bg-[#F8F7F5] p-5 lg:col-span-8">
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-[#1A1917]">
            <CheckSquare className="h-4 w-4 text-[#5B5CE6]" /> Tasks ({tasks.length})
          </h2>
          {tasks.length === 0 ? (
            <p className="text-xs text-[#7A7670]">No tasks in this view.</p>
          ) : (
            tasks.map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between rounded-lg border border-[#DCDAD5] bg-white px-4 py-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggle(t)}
                  />
                  <div>
                    <div
                      className={`font-semibold ${
                        t.completed ? "line-through text-[#7A7670]" : "text-[#1A1917]"
                      }`}
                    >
                      {t.title}
                    </div>
                    <div className="text-[11px] text-[#6E6B66]">
                      {t.relatedName ? `${t.relatedName} • ` : ""}
                      Due {t.dueAt.slice(0, 10)} • {t.priority}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => t._id && remove(t._id)}
                  className="p-1 text-[#7A7670] hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
