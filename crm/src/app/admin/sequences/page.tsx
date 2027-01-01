"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Pause, Play, Plus, Send, Users } from "lucide-react";
import { Sequence, SequenceEnrollment } from "@/lib/types";

export default function AdminSequencesPage() {
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [enrollments, setEnrollments] = useState<SequenceEnrollment[]>([]);
  const [name, setName] = useState("");
  const [stepTitle, setStepTitle] = useState("Day 0 WhatsApp No-Website Intro");
  const [creating, setCreating] = useState(false);

  const load = async () => {
    const res = await fetch("/api/sequences");
    if (res.ok) {
      const d = await res.json();
      setSequences(d.sequences || []);
      setEnrollments(d.enrollments || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createSequence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      await fetch("/api/sequences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: "Automated Ambattur multi-channel sequence",
          steps: [{ dayOffset: 0, channel: "whatsapp", title: stepTitle }],
        }),
      });
      setName("");
      await load();
    } finally {
      setCreating(false);
    }
  };

  const toggleEnrollment = async (id: string, current: string) => {
    await fetch("/api/sequences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "set_enrollment_status",
        enrollmentId: id,
        status: current === "active" ? "paused" : "active",
      }),
    });
    await load();
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Sequences</h1>
          <p className="text-[12px] text-[#787873]">
            Automated WhatsApp, Call &amp; Email follow-up cadences backed by MongoDB
          </p>
        </div>
        <Link href="/admin/people" className="apollo-btn-lime rounded-md px-3 py-1.5 text-xs">
          + Enroll leads from People
        </Link>
      </div>

      {/* Create Quick Sequence Bar */}
      <form
        onSubmit={createSequence}
        className="apollo-card mt-4 flex flex-wrap items-center gap-2 p-3.5 text-xs"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New sequence name (e.g., Ambattur 600058 Sprint)"
          className="flex-1 min-w-[200px] rounded-md border border-[#D4D4CF] px-3 py-1.5 outline-none"
        />
        <input
          value={stepTitle}
          onChange={(e) => setStepTitle(e.target.value)}
          placeholder="Step 1 title"
          className="w-60 rounded-md border border-[#D4D4CF] px-3 py-1.5 outline-none"
        />
        <button
          type="submit"
          disabled={creating}
          className="apollo-btn-dark inline-flex items-center gap-1 rounded-md px-3.5 py-1.5"
        >
          <Plus className="h-3.5 w-3.5" /> Create sequence
        </button>
      </form>

      {/* Sequences List */}
      <div className="apollo-card mt-4 overflow-hidden">
        <div className="border-b border-[#EFEFED] px-4 py-3 text-[13px] font-semibold">
          Active Sequences ({sequences.length})
        </div>
        <div className="divide-y divide-[#EFEFED]">
          {sequences.map((s) => (
            <div key={s._id} className="flex items-center justify-between px-4 py-3 text-xs">
              <div>
                <div className="flex items-center gap-2 font-semibold">
                  <Send className="h-3.5 w-3.5 text-[#52524E]" />
                  <span>{s.name}</span>
                  <span className="rounded-full bg-[#EEF9F2] px-2 py-0.5 text-[10px] text-[#178A52]">
                    {s.active ? "Active" : "Paused"}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-[#787873]">
                  {s.steps?.length || 1} step(s) · {s.description}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {(s.steps || []).map((st) => (
                  <span
                    key={st.stepNumber}
                    className="rounded bg-[#F4F4F1] px-2 py-0.5 text-[10.5px] text-[#52524E]"
                  >
                    Day {st.dayOffset} · {st.channel}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Enrollments */}
      <div className="apollo-card mt-4 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#EFEFED] px-4 py-3 text-[13px] font-semibold">
          <Users className="h-4 w-4 text-[#787873]" />
          <span>Enrolled Contacts ({enrollments.length})</span>
        </div>
        {enrollments.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#787873]">
            No contacts enrolled yet. Select leads in{" "}
            <Link href="/admin/people" className="text-[#2C65C4] underline">
              Find people
            </Link>{" "}
            and click &ldquo;Add to sequence&rdquo;.
          </div>
        ) : (
          <div className="divide-y divide-[#EFEFED] text-xs">
            {enrollments.map((en) => (
              <div key={en._id} className="flex items-center justify-between px-4 py-2.5">
                <div>
                  <Link
                    href={`/admin/people/${en.leadId}`}
                    className="font-medium hover:underline"
                  >
                    {en.leadTitle}
                  </Link>
                  <div className="text-[11px] text-[#787873]">
                    {en.sequenceName} · Step {en.currentStep} · {en.leadPhone}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleEnrollment(en._id!, en.status)}
                  className="apollo-btn-outline inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px]"
                >
                  {en.status === "active" ? (
                    <>
                      <Pause className="h-3 w-3" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" /> Resume
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
