"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  PlaySquare,
  Radio,
  Search,
  Share2,
  Sparkles,
  Tv,
  Users,
} from "lucide-react";
import {
  ExtensionPromoPanel,
  IsometricCubeIllustration,
  NizhalStarburst,
  VerifyEnvelopeIllustration,
} from "@/components/apollo/ApolloBrandMark";

const HEARD_OPTIONS = [
  { label: "Content / Review site", icon: Globe },
  { label: "Referral", icon: Users },
  { label: "Search engine", icon: Search },
  { label: "Reddit", icon: MessageCircle },
  { label: "YouTube", icon: PlaySquare },
  { label: "TV", icon: Tv },
  { label: "Influencer", icon: Sparkles },
  { label: "Facebook", icon: Share2 },
  { label: "LinkedIn", icon: Linkedin },
  { label: "AI Search", icon: Sparkles },
  { label: "Podcast", icon: Radio },
  { label: "Other", icon: Mail },
];

export default function AdminSignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [fullName, setFullName] = useState("Aravindhan");
  const [password, setPassword] = useState("NizhalAdmin#2026");
  const [repeatPassword, setRepeatPassword] = useState("NizhalAdmin#2026");
  const [showPw, setShowPw] = useState(false);

  const [companyName, setCompanyName] = useState("Nizhal Web Studio");
  const [companyWebsite, setCompanyWebsite] = useState("nizhalstudio.in");
  const [noWebsite, setNoWebsite] = useState(false);
  const [savingCompany, setSavingCompany] = useState(false);

  const [heardSource, setHeardSource] = useState<string>("");

  const saveCompanyProfile = async () => {
    setSavingCompany(true);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: companyName.trim() || "Nizhal Web Studio",
        }),
      });
    } finally {
      setSavingCompany(false);
      setStep(3);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#18181B] flex flex-col">
      {/* Top Navigation & Step Preview Switcher */}
      <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin" className="inline-flex items-center gap-2 text-[#18181B]">
          <NizhalStarburst size={18} />
          <span className="text-[15px] font-semibold tracking-tight">Nizhal</span>
        </Link>

        <div className="flex items-center gap-2 text-[11.5px]">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`rounded-md px-2.5 py-1 ${step === 1 ? "bg-[#EBF212] font-medium" : "bg-[#F4F4F1] text-[#52524E]"}`}
          >
            1. Set Password
          </button>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`rounded-md px-2.5 py-1 ${step === 2 ? "bg-[#EBF212] font-medium" : "bg-[#F4F4F1] text-[#52524E]"}`}
          >
            2. Company Info
          </button>
          <button
            type="button"
            onClick={() => setStep(3)}
            className={`rounded-md px-2.5 py-1 ${step === 3 ? "bg-[#EBF212] font-medium" : "bg-[#F4F4F1] text-[#52524E]"}`}
          >
            3. Verify Email
          </button>
          <div className="ml-2 inline-flex items-center gap-1 rounded-md border border-[#E6E6E3] px-2.5 py-1 text-[#52524E]">
            <Globe className="h-3.5 w-3.5" /> EN <ChevronDown className="h-3 w-3" />
          </div>
        </div>
      </div>

      {/* STEP 1: Set Name & Password */}
      {step === 1 && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center px-6 pb-8 gap-8 max-w-[1160px] w-full mx-auto">
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[330px]">
              <h1 className="text-center text-[17px] font-semibold">Set Name &amp; Password</h1>
              <p className="mt-1.5 text-center text-[11.5px] leading-relaxed text-[#52524E]">
                Password must be at least 10 characters long and include at least one number.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(2);
                }}
                className="mt-6 space-y-3.5"
              >
                <div>
                  <label htmlFor="signup-name" className="block text-[11.5px] font-medium">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    name="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-2 text-[12.5px] outline-none focus:border-[#18181B]"
                  />
                </div>
                <div>
                  <label htmlFor="signup-pw" className="block text-[11.5px] font-medium">
                    Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="signup-pw"
                      name="password"
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-md border border-[#D4D4CF] px-3 py-2 pr-9 text-[12.5px] outline-none focus:border-[#18181B]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-[#787873]"
                    >
                      {showPw ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="signup-pw2" className="block text-[11.5px] font-medium">
                    Repeat Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="signup-pw2"
                      name="repeatPassword"
                      type={showPw ? "text" : "password"}
                      value={repeatPassword}
                      onChange={(e) => setRepeatPassword(e.target.value)}
                      className="w-full rounded-md border border-[#4285F4] px-3 py-2 pr-9 text-[12.5px] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-[#787873]"
                    >
                      {showPw ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="apollo-btn-lime w-full rounded-md py-2 text-[12.5px]"
                >
                  Confirm Password
                </button>
              </form>

              <p className="mt-14 text-center text-[11px] leading-relaxed text-[#787873]">
                2026 Nizhal Web Studio.
                <br />
                Privacy and Terms.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 h-[520px] hidden lg:block">
            <ExtensionPromoPanel />
          </div>
        </div>
      )}

      {/* STEP 2: Welcome to Nizhal */}
      {step === 2 && (
        <div className="relative flex-1 bg-[#F7F7F6] px-8 py-12 flex items-center">
          <div className="mx-auto w-full max-w-[1000px] grid grid-cols-1 md:grid-cols-12 items-center gap-8">
            <div className="md:col-span-6 max-w-[340px]">
              <h1 className="text-[20px] font-semibold tracking-tight">Welcome to Nizhal</h1>
              <p className="mt-1 text-[12px] text-[#52524E]">
                You&apos;re setting up workspace as {fullName || "Admin"}
              </p>

              <div className="mt-6 space-y-3.5">
                <div>
                  <label className="block text-[11.5px] text-[#52524E]">Full name</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#DCDCD7] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[#18181B]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] text-[#52524E]">
                    Company name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Nizhal Web Studio"
                    className="mt-1 w-full rounded-md border border-[#DCDCD7] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[#18181B]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] text-[#52524E]">Company website</label>
                  <input
                    disabled={noWebsite}
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="e.g., nizhalstudio.in"
                    className="mt-1 w-full rounded-md border border-[#DCDCD7] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[#18181B] disabled:bg-[#EFEFED]"
                  />
                  <p className="mt-1 text-[11px] text-[#787873]">
                    Saves directly to your MongoDB CRM settings.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 text-[12px] text-[#52524E]">
                  <input
                    type="checkbox"
                    checked={noWebsite}
                    onChange={(e) => setNoWebsite(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#18181B]"
                  />
                  No company website
                </label>

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={savingCompany}
                    onClick={saveCompanyProfile}
                    className="apollo-btn-dark rounded-md px-7 py-2 text-[12.5px]"
                  >
                    {savingCompany ? "Saving..." : "Continue"}
                  </button>
                </div>
              </div>
            </div>

            <div className="md:col-span-6 flex justify-end pt-6">
              <IsometricCubeIllustration className="h-64 w-64" />
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Email Verification & Source Survey */}
      {step === 3 && (
        <div className="flex-1 flex flex-col justify-between bg-white px-6 pt-6">
          <div className="mx-auto w-full max-w-[820px] text-center">
            <VerifyEnvelopeIllustration />
            <h1 className="mt-2 text-[24px] font-semibold tracking-tight text-[#18181B]">
              You&apos;re in. Verify your email to get started.
            </h1>
            <p className="mt-1.5 text-[12.5px] text-[#52524E]">
              Check your inbox or continue directly into your self-hosted Nizhal CRM setup.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-[#787873]">
              <span className="text-[#18181B]">★★★★★</span>
              <span>MongoDB nizhal_crm Connected | DND Suppression Ready</span>
            </div>

            <div className="mt-8">
              <div className="text-[13.5px] font-medium text-[#18181B]">
                How did you hear about Nizhal?
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-left">
                {HEARD_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = heardSource === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setHeardSource(opt.label)}
                      className={`flex items-center gap-2 rounded-md border px-3 py-2 text-[11.5px] transition ${
                        active
                          ? "border-[#18181B] bg-[#F7F7F6] font-medium text-[#18181B]"
                          : "border-[#E6E6E3] bg-white text-[#52524E] hover:border-[#C8C8C2]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#52524E]" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => router.push("/admin/onboarding")}
                className="apollo-btn-lime rounded-md px-5 py-2 text-[12.5px]"
              >
                Continue to Role Setup &rarr;
              </button>
              <Link
                href="/admin"
                className="apollo-btn-outline rounded-md px-4 py-2 text-[12.5px]"
              >
                Go to Workspace
              </Link>
            </div>
          </div>

          <div className="mt-10 border-t border-[#EFEFED] bg-[#F3F3F1] py-4 px-6">
            <div className="mx-auto flex max-w-[820px] flex-wrap items-center justify-between gap-4 text-[12.5px] font-semibold tracking-wide text-[#52524E] opacity-80">
              <span>AMBATTUR ESTATE</span>
              <span>SIDCO 600058</span>
              <span>GUINDY</span>
              <span>PERUNGUDI</span>
              <span>SRI PERUMBUDUR</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
