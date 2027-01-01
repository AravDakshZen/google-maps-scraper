"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { OutreachLog } from "@/lib/types";

export default function AdminConversationsPage() {
  const [items, setItems] = useState<OutreachLog[]>([]);

  useEffect(() => {
    fetch("/api/outreach")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items && setItems(d.items))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Conversations</h1>
          <p className="text-[12px] text-[#787873]">
            Unified WhatsApp, Call &amp; Email replies synced in MongoDB
          </p>
        </div>
        <Link href="/admin/people" className="apollo-btn-lime rounded-md px-3 py-1.5 text-xs">
          Start new outreach
        </Link>
      </div>

      <div className="apollo-card mt-4 divide-y divide-[#EFEFED]">
        {items.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#787873]">
            <MessageSquare className="mx-auto h-6 w-6 text-[#787873]" />
            <div className="mt-2 font-medium text-[#18181B]">No conversations logged yet</div>
            <p className="mt-1">
              Call or WhatsApp any lead in Find people to track replies here.
            </p>
          </div>
        ) : (
          items.map((c) => (
            <div key={c._id} className="flex items-center justify-between px-4 py-3 text-xs">
              <div>
                <Link
                  href={`/admin/people/${c.leadId}`}
                  className="font-semibold hover:underline"
                >
                  {c.leadTitle}
                </Link>
                <div className="mt-0.5 text-[#52524E]">{c.message}</div>
              </div>
              <span className="rounded-full bg-[#EFEFEC] px-2 py-0.5 text-[10.5px] uppercase">
                {c.channel} · {c.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
