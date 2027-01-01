"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Send, Sparkles } from "lucide-react";
import { Lead } from "@/lib/types";

const PROMPTS = [
  "Find manufacturers in Ambattur 600058 without a website",
  "Find CNC or engineering workshops",
  "Show WhatsApp verified prospects without a website",
  "List top rated clinics or restaurants in Ambattur",
];

interface AiMessage {
  role: "user" | "assistant";
  text: string;
  leads?: Lead[];
  link?: string;
}

export default function AdminAiAssistantPage() {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      role: "assistant",
      text: "Ask me to query your live MongoDB Ambattur dataset — I will fetch real businesses, phone numbers, and website status.",
    },
  ]);

  const sendPrompt = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", text: clean }]);
    setInput("");

    try {
      const lower = clean.toLowerCase();
      const params = new URLSearchParams({ limit: "6", sort: "score" });
      if (lower.includes("without a website") || lower.includes("no website")) {
        params.set("noWebsiteOnly", "true");
      }
      if (lower.includes("whatsapp") || lower.includes("mobile")) {
        params.set("whatsappReady", "true");
      }
      if (lower.includes("600058") || lower.includes("estate")) {
        params.set("area", "estate_only");
      }

      const keywordMatch = lower.match(/(cnc|manufactur|workshop|engineering|clinic|restaurant|hotel|printing|packaging)/i);
      if (keywordMatch) params.set("q", keywordMatch[1]);

      const res = await fetch(`/api/leads?${params.toString()}`);
      const d = res.ok ? await res.json() : { items: [], total: 0 };
      const items: Lead[] = d.items || [];
      const total = d.total || 0;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Found ${total.toLocaleString()} matching businesses in MongoDB. Here are the top ${items.length}:`,
          leads: items,
          link: `/admin/people?${params.toString()}`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-6 text-[#18181B]">
      <div className="mx-auto max-w-[780px] space-y-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#262522] text-[#EBF212]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h1 className="text-[18px] font-semibold tracking-tight">Nizhal AI Assistant</h1>
            <p className="text-[12px] text-[#787873]">
              Live MongoDB prospect query assistant for Ambattur Industrial Estate
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendPrompt(p)}
              className="apollo-card p-3 text-left text-[12px] text-[#52524E] hover:border-[#BDBDB6] hover:text-[#18181B]"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="apollo-card p-4 space-y-3 min-h-[260px]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-lg p-3 text-[12.5px] ${
                m.role === "user"
                  ? "ml-auto max-w-[80%] bg-[#262522] text-white"
                  : "bg-[#F7F7F6] text-[#18181B]"
              }`}
            >
              <div>{m.text}</div>
              {m.leads && m.leads.length > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  {m.leads.map((l) => (
                    <div
                      key={l._id}
                      className="flex items-center justify-between rounded bg-white px-2.5 py-1.5 text-xs border border-[#E6E6E3]"
                    >
                      <div>
                        <Link
                          href={`/admin/people/${l._id}`}
                          className="font-semibold hover:underline"
                        >
                          {l.title}
                        </Link>
                        <div className="text-[11px] text-[#787873]">
                          {l.category} · {l.normalizedPhone || l.phone || "No phone"} · Site:{" "}
                          {l.websiteStatus}
                        </div>
                      </div>
                      <Link
                        href={`/admin/people/${l._id}`}
                        className="inline-flex items-center gap-1 text-[11px] text-[#2C65C4]"
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
              {m.link && (
                <Link
                  href="/admin/people"
                  className="mt-2.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#2C65C4] hover:underline"
                >
                  Explore all matches in Find people <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="apollo-card flex items-center gap-2 p-2.5"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Query Ambattur leads (e.g. 'Find CNC workshops without a website')..."
            className="flex-1 px-2 text-[12.5px] outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="apollo-btn-lime inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs"
          >
            <Send className="h-3.5 w-3.5" /> {busy ? "Querying..." : "Search"}
          </button>
        </form>
      </div>
    </div>
  );
}
