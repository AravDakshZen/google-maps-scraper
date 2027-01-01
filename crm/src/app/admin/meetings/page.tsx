"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Video } from "lucide-react";
import { CrmTask } from "@/lib/types";

export default function AdminMeetingsPage() {
  const [meetings, setMeetings] = useState<CrmTask[]>([]);

  useEffect(() => {
    fetch("/api/tasks")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) {
          setMeetings(d.items.filter((t: CrmTask) => t.type === "meeting"));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Meetings</h1>
          <p className="text-[12px] text-[#787873]">
            Scheduled website demo walkthroughs &amp; discovery calls
          </p>
        </div>
        <Link href="/admin/tasks" className="apollo-btn-lime rounded-md px-3 py-1.5 text-xs">
          + Schedule meeting task
        </Link>
      </div>

      <div className="apollo-card mt-4 p-6">
        {meetings.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFEFEC]">
              <Video className="h-5 w-5 text-[#52524E]" />
            </div>
            <div className="mt-3 text-[13px] font-semibold">No upcoming meetings</div>
            <p className="mt-1 text-xs text-[#787873]">
              Book a demo call from any Ambattur contact profile or create a meeting task.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EFEFED] text-xs">
            {meetings.map((m) => (
              <div key={m._id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-[#52524E]" />
                  <span className="font-medium">{m.title}</span>
                </div>
                <span className="text-[#787873]">
                  {new Date(m.dueAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
