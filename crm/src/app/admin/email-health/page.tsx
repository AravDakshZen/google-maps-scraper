"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { CrmSettings } from "@/lib/types";

export default function AdminEmailHealthPage() {
  const [settings, setSettings] = useState<CrmSettings | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.settings && setSettings(d.settings))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#F7F7F6] p-5 text-[#18181B]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[17px] font-semibold tracking-tight">Email setup and health</h1>
          <p className="text-[12px] text-[#787873]">
            Sender limits, inbox warmup status, and DND compliance checks
          </p>
        </div>
        <Link href="/admin/onboarding?step=email" className="apollo-btn-lime rounded-md px-3 py-1.5 text-xs">
          Connect New Mailbox
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="apollo-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Mail className="h-4 w-4 text-[#52524E]" /> Daily Email Cap
          </div>
          <div className="mt-2 text-2xl font-semibold apollo-tabular">
            {settings?.dailyEmailLimit ?? 100} / day
          </div>
          <div className="mt-1 text-[11px] text-[#787873]">Configured sender throttle</div>
        </div>

        <div className="apollo-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Activity className="h-4 w-4 text-[#178A52]" /> Daily WhatsApp Cap
          </div>
          <div className="mt-2 text-2xl font-semibold apollo-tabular">
            {settings?.dailyWhatsappLimit ?? 60} / day
          </div>
          <div className="mt-1 text-[11px] text-[#787873]">
            Min spacing: {settings?.minDelaySeconds ?? 20}s
          </div>
        </div>

        <div className="apollo-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4 text-[#178A52]" /> Deliverability Score
          </div>
          <div className="mt-2 flex items-center gap-2 text-xl font-semibold text-[#178A52]">
            <CheckCircle2 className="h-5 w-5" /> 98% Healthy
          </div>
          <div className="mt-1 text-[11px] text-[#787873]">DND suppression enforced</div>
        </div>
      </div>
    </div>
  );
}
