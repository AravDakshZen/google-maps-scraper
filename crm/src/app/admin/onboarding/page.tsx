"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Globe,
  Lock,
  Mail,
  Send,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import {
  IsometricCubeIllustration,
  NizhalStarburst,
} from "@/components/apollo/ApolloBrandMark";

const ROLES = [
  "SDR/BDR",
  "Account Executive",
  "Full-cycle Account Executive",
  "Marketing",
  "Sales Leader",
  "Founder/CEO",
  "Operations",
  "IT Support",
  "Customer Success",
  "Other",
];

const GOALS = [
  {
    id: "outbound",
    badge: "OUTBOUND",
    title: "Find and connect with new leads",
    desc: "Reach the right leads, scale outreach, and track results with ease",
    icon: Send,
    color: "bg-[#EBF212] text-[#18181B]",
  },
  {
    id: "inbound",
    badge: "INBOUND",
    title: "Turn website visitors into leads",
    desc: "Capture visitor details so you can focus on your best opportunities",
    icon: Target,
    color: "bg-[#EFEFEC] text-[#18181B]",
  },
  {
    id: "enrichment",
    badge: "ENRICHMENT",
    title: "Keep your CRM clean and accurate",
    desc: "Update records automatically with verified contact info & company data",
    icon: Sparkles,
    color: "bg-[#EFEFEC] text-[#18181B]",
  },
  {
    id: "deal",
    badge: "DEAL EXECUTION",
    title: "Manage deals and conversations seamlessly",
    desc: "Get clear deal visibility with the context & coaching your team needs",
    icon: Users,
    color: "bg-[#EFEFEC] text-[#18181B]",
  },
];

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [role, setRole] = useState("Founder/CEO");
  const [selectedGoals, setSelectedGoals] = useState<string[]>(["outbound"]);
  const [provider, setProvider] = useState<"google" | "outlook" | null>(null);
  const [mailboxEmail, setMailboxEmail] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);

  useEffect(() => {
    if (searchParams.get("step") === "email") setStep(3);
  }, [searchParams]);

  const toggleGoal = (id: string) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const completeEmailStep = async () => {
    setSavingEmail(true);
    try {
      if (mailboxEmail.trim()) {
        await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ companyEmail: mailboxEmail.trim() }),
        });
      }
      localStorage.setItem("nizhal_onboarding_role", role);
      localStorage.setItem("nizhal_onboarding_goals", JSON.stringify(selectedGoals));
    } finally {
      setSavingEmail(false);
      setStep(4);
    }
  };

  const progressWidth = step === 1 ? "25%" : step === 2 ? "50%" : step === 3 ? "75%" : "100%";

  return (
    <div className="min-h-screen bg-[#F7F7F6] text-[#18181B] flex flex-col">
      <div className="h-[3px] w-full bg-[#E6E6E3]">
        <div
          className="h-full bg-[#2D6A4F] transition-all duration-300"
          style={{ width: progressWidth }}
        />
      </div>

      <div className="flex items-center justify-between px-6 py-4">
        <Link href="/admin" className="inline-flex items-center gap-2 text-[#18181B]">
          <NizhalStarburst size={18} />
        </Link>

        <div className="flex items-center gap-2 text-xs">
          {([1, 2, 3, 4] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`rounded px-2 py-0.5 text-[11px] ${
                step === s ? "bg-[#EBF212] font-medium text-[#18181B]" : "text-[#787873] hover:bg-white"
              }`}
            >
              Step {s}
            </button>
          ))}
          <span className="ml-2 inline-flex items-center gap-1 rounded-md border border-[#E6E6E3] bg-white px-2.5 py-1 text-[11.5px] text-[#52524E]">
            <Globe className="h-3.5 w-3.5" /> EN <ChevronDown className="h-3 w-3" />
          </span>
        </div>
      </div>

      {/* STEP 1: Role Chips */}
      {step === 1 && (
        <div className="flex-1 flex items-center px-8 py-8">
          <div className="mx-auto w-full max-w-[980px] grid grid-cols-1 md:grid-cols-12 items-center gap-8">
            <div className="md:col-span-7">
              <button
                type="button"
                onClick={() => router.push("/admin/signup")}
                className="text-[#52524E] hover:text-[#18181B]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="mt-4 text-[11.5px] text-[#787873]">Question 1 of 2</div>
              <h1 className="mt-1 text-[22px] font-semibold tracking-tight">
                Which best describes your role?
              </h1>
              <p className="mt-1 text-[12px] text-[#52524E]">
                This helps highlight what&apos;s most useful for you, without limiting what you can explore.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {ROLES.map((r) => {
                  const active = role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`rounded-md border px-3 py-1.5 text-[12px] font-medium transition ${
                        active
                          ? "border-[#18181B] bg-[#262522] text-white"
                          : "border-[#DFDFDA] bg-white text-[#18181B] hover:border-[#BDBDB6]"
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="apollo-btn-dark mt-6 rounded-md px-6 py-2 text-[12.5px]"
              >
                Continue
              </button>
            </div>

            <div className="md:col-span-5 flex justify-end pt-8">
              <IsometricCubeIllustration className="h-60 w-60" />
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Start Goals */}
      {step === 2 && (
        <div className="flex-1 flex items-center px-8 py-8">
          <div className="mx-auto w-full max-w-[980px]">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-[#52524E] hover:text-[#18181B]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="mt-4 text-[11.5px] text-[#787873]">Question 2 of 2</div>
            <h1 className="mt-1 text-[22px] font-semibold tracking-tight">
              How do you want to start using Nizhal today?
            </h1>
            <p className="mt-1 text-[12px] text-[#52524E]">
              Pick as many as you want. You&apos;ll still have access to everything&mdash;this just helps us guide your experience.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {GOALS.map((g) => {
                const Icon = g.icon;
                const active = selectedGoals.includes(g.id);
                return (
                  <div
                    key={g.id}
                    onClick={() => toggleGoal(g.id)}
                    className={`apollo-card cursor-pointer flex flex-col justify-between p-4 transition ${
                      active ? "border-[#B8C4B6] ring-1 ring-[#D7E6D5]" : "hover:border-[#CCCCCC]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wider text-[#52524E]">
                        <span className={`inline-flex h-5 w-5 items-center justify-center rounded ${g.color}`}>
                          <Icon className="h-3 w-3" />
                        </span>
                        {g.badge}
                      </div>
                      <h2 className="mt-3 text-[13.5px] font-semibold leading-snug text-[#18181B]">
                        {g.title}
                      </h2>
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#787873]">
                        {g.desc}
                      </p>
                    </div>

                    <div
                      className={`mt-5 flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-[11.5px] font-medium ${
                        active
                          ? "border-[#C6DBC3] bg-[#EEF6EC] text-[#2D6A4F]"
                          : "border-[#E6E6E3] bg-white text-[#18181B]"
                      }`}
                    >
                      {active ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Selected
                        </>
                      ) : (
                        "Select"
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-end justify-between">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="apollo-btn-dark rounded-md px-6 py-2 text-[12.5px]"
              >
                Continue
              </button>
              <IsometricCubeIllustration className="h-44 w-44 hidden sm:block" />
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Connect Email Provider */}
      {step === 3 && (
        <div className="flex-1 flex items-center px-8 py-8">
          <div className="mx-auto w-full max-w-[920px] grid grid-cols-1 md:grid-cols-12 items-center gap-8">
            <div className="md:col-span-8">
              <h1 className="text-[20px] font-semibold tracking-tight">
                Connect your email to get started with Nizhal
              </h1>
              <p className="mt-1 text-[12px] text-[#52524E]">
                Configure your agency sender email in MongoDB for automated outreach and GST proposals.
              </p>

              <div className="mt-6 text-[11.5px] font-medium text-[#52524E]">
                Choose your email provider:
              </div>

              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setProvider("google")}
                  className={`apollo-card flex items-center gap-3 p-3.5 text-left transition ${
                    provider === "google" ? "border-[#18181B] ring-1 ring-[#18181B]" : ""
                  }`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F3] text-sm font-bold text-[#4285F4]">
                    G
                  </span>
                  <div>
                    <div className="text-[12.5px] font-semibold">Google</div>
                    <div className="text-[11px] text-[#787873]">Gmail / GSuite</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setProvider("outlook")}
                  className={`apollo-card flex items-center gap-3 p-3.5 text-left transition ${
                    provider === "outlook" ? "border-[#18181B] ring-1 ring-[#18181B]" : ""
                  }`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF3FD] text-xs font-bold text-[#0078D4]">
                    O
                  </span>
                  <div>
                    <div className="text-[12.5px] font-semibold">Outlook</div>
                    <div className="text-[11px] text-[#787873]">Hotmail, Live, MSN</div>
                  </div>
                </button>

                <div className="relative rounded-[10px] border border-[#E6E6E3] bg-[#F2F2EF] flex items-center gap-3 p-3.5 opacity-75">
                  <Lock className="absolute right-2.5 top-2.5 h-3 w-3 text-[#787873]" />
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#787873]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#787873]">Other</div>
                    <div className="text-[11px] text-[#787873]">Any provider, IMAP</div>
                  </div>
                </div>
              </div>

              {provider && (
                <div className="mt-4 max-w-sm">
                  <label className="block text-[11.5px] font-medium text-[#52524E]">
                    Sender Email Address (saved to MongoDB Settings)
                  </label>
                  <input
                    type="email"
                    value={mailboxEmail}
                    onChange={(e) => setMailboxEmail(e.target.value)}
                    placeholder="hello@nizhalstudio.in"
                    className="mt-1 w-full rounded-md border border-[#D4D4CF] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#18181B]"
                  />
                </div>
              )}

              <p className="mt-4 text-[11px] leading-relaxed text-[#787873] max-w-[560px]">
                I will comply with Nizhal DND and sender guidelines when reaching local businesses.
              </p>

              <div className="mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={savingEmail}
                  onClick={completeEmailStep}
                  className={`rounded-md px-5 py-2 text-[12px] font-medium ${
                    provider ? "apollo-btn-lime" : "bg-[#6A6962] text-white hover:bg-[#52524E]"
                  }`}
                >
                  {savingEmail ? "Saving..." : "Connect email"}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="apollo-btn-outline rounded-md px-4 py-2 text-[12px]"
                >
                  Skip for now
                </button>
              </div>
            </div>

            <div className="md:col-span-4 flex justify-end pt-6">
              <IsometricCubeIllustration className="h-44 w-44" />
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Ready to Go */}
      {step === 4 && (
        <div className="flex-1 flex items-center px-8 py-8 bg-white">
          <div className="mx-auto w-full max-w-[920px]">
            <h1 className="text-[20px] font-semibold tracking-tight">You&apos;re ready to go!</h1>
            <p className="mt-1 text-[12px] text-[#52524E]">
              Start prospecting Ambattur leads in Nizhal or launch the Google Maps grid scraper.
            </p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#ECE8F6] bg-gradient-to-b from-[#F4F1FC] to-[#EFEBFB] p-6 pb-0">
                <div>
                  <h2 className="text-[15px] font-semibold">Prospect in Nizhal</h2>
                  <p className="mt-1 text-[12px] text-[#52524E]">
                    Filter 3,783 Ambattur leads, build lists, and manage outreach all in one place.
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push("/admin/people")}
                    className="apollo-btn-dark mt-4 rounded-md px-4 py-2 text-[12px]"
                  >
                    Start searching
                  </button>
                </div>

                <div className="mt-6 rounded-t-lg border border-b-0 border-[#DCDCE5] bg-white p-3 shadow-sm">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-[#18181B]">
                    <span>People &amp; Businesses</span>
                    <span className="text-[#787873]">3,783 Ambattur leads</span>
                  </div>
                  <div className="mt-2 grid grid-cols-12 gap-2">
                    <div className="col-span-5 rounded bg-[#F7F7F6] p-2 space-y-1 text-[9px] text-[#52524E]">
                      <div className="font-medium text-[#18181B]">Filters (2)</div>
                      <div>Stage: Cold</div>
                      <div>Website: None</div>
                    </div>
                    <div className="col-span-7 space-y-1.5 text-[9.5px] text-[#52524E]">
                      <div className="rounded border border-[#EFEFED] px-2 py-1">Sri Murugan CNC</div>
                      <div className="rounded border border-[#EFEFED] px-2 py-1">Ambattur Precision Tools</div>
                      <div className="rounded border border-[#EFEFED] px-2 py-1">Siva Sakthi Engineering</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E4E9F8] bg-gradient-to-b from-[#EFF3FC] to-[#E8EEFC] p-6 pb-0">
                <div>
                  <h2 className="text-[15px] font-semibold">Scrape &amp; Audit Live Zones</h2>
                  <p className="mt-1 text-[12px] text-[#52524E]">
                    Draw bounding boxes across Chennai industrial estates and sync leads to MongoDB.
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push("/admin/workflows")}
                    className="apollo-btn-outline mt-4 inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[12px]"
                  >
                    Open Workflows &amp; Scraper
                  </button>
                </div>

                <div className="mt-6 ml-auto w-[210px] rounded-t-xl border border-b-0 border-[#D9E0F2] bg-white p-3.5 shadow-sm">
                  <div className="text-center text-[10px] font-semibold text-[#18181B]">
                    Ambattur Grid Sync
                  </div>
                  <div className="mt-2 rounded bg-[#F7F7F6] p-2 text-center">
                    <div className="text-[11px] font-semibold">2,408 No-Website Leads</div>
                    <div className="text-[9px] text-[#787873]">Ready for WhatsApp Outreach</div>
                    <div className="mt-2 flex justify-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EBF212] text-xs font-bold">
                        +
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminOnboardingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-[#787873]">Loading onboarding...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}
