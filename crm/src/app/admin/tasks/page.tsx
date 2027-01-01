"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Circle, Plus } from "lucide-react";
import { CrmTask } from "@/lib/types";

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<CrmTask["type"]>("call");

  const load = async () => {
    const res = await fetch("/api/tasks");
    if (res.ok) {
      const d = await res.json();
      setTasks(d.items || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        relatedName: "Ambattur Pipeline",
        type,
        priority: "medium",
        dueAt: new Date().toISOString(),
      }),
    });
    setTitle("");
    await load();
  };

  const toggle = async (t: CrmTask) => {
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t._id, completed: !t.completed }),
    });
    await load();
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <h1 className="text-[17px] font-semibold tracking-tight">Tasks</h1>
      <p className="text-[12px] text-[#787873]">Follow-up tasks, callbacks &amp; client deliverables</p>

      <form onSubmit={addTask} className="apollo-card mt-4 flex flex-wrap gap-2 p-3.5 text-xs">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a follow-up task..."
          className="flex-1 min-w-[200px] rounded-md border border-[#D4D4CF] px-3 py-1.5 outline-none"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as CrmTask["type"])}
          className="rounded-md border border-[#D4D4CF] bg-white px-2.5 py-1.5"
        >
          <option value="call">Call</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="email">Email</option>
          <option value="meeting">Meeting</option>
        </select>
        <button
          type="submit"
          className="apollo-btn-lime inline-flex items-center gap-1 rounded-md px-3.5 py-1.5"
        >
          <Plus className="h-3.5 w-3.5" /> Add Task
        </button>
      </form>

      <div className="apollo-card mt-4 divide-y divide-[#EFEFED]">
        {tasks.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#787873]">No tasks scheduled yet.</div>
        ) : (
          tasks.map((t) => (
            <button
              key={t._id}
              type="button"
              onClick={() => toggle(t)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-xs hover:bg-[#FAFAFA]"
            >
              <span className="flex items-center gap-2.5">
                {t.completed ? (
                  <CheckCircle2 className="h-4 w-4 text-[#178A52]" />
                ) : (
                  <Circle className="h-4 w-4 text-[#787873]" />
                )}
                <span className={t.completed ? "line-through text-[#787873]" : "font-medium"}>
                  {t.title}
                </span>
              </span>
              <span className="rounded-full bg-[#EFEFEC] px-2 py-0.5 text-[10.5px] uppercase text-[#52524E]">
                {t.type}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
