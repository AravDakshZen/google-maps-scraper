import React from "react";
import { Building2, ListPlus, Mail, Phone, Send, User } from "lucide-react";

/**
 * Nizhal radial starburst brand mark matching the crisp geometric proportions of Apollo's mark.
 */
export function NizhalStarburst({
  size = 20,
  className = "",
  badge = false,
}: {
  size?: number;
  className?: string;
  badge?: boolean;
}) {
  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label="Nizhal"
    >
      <g stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
        <line x1="12" y1="2.2" x2="12" y2="7.4" />
        <line x1="12" y1="16.6" x2="12" y2="21.8" />
        <line x1="2.2" y1="12" x2="7.4" y2="12" />
        <line x1="16.6" y1="12" x2="21.8" y2="12" />
        <line x1="5.07" y1="5.07" x2="8.75" y2="8.75" />
        <line x1="15.25" y1="15.25" x2="18.93" y2="18.93" />
        <line x1="18.93" y1="5.07" x2="15.25" y2="8.75" />
        <line x1="8.75" y1="15.25" x2="5.07" y2="18.93" />
        <line x1="8.15" y1="2.98" x2="10.22" y2="7.84" />
        <line x1="13.78" y1="16.16" x2="15.85" y2="21.02" />
        <line x1="2.98" y1="15.85" x2="7.84" y2="13.78" />
        <line x1="16.16" y1="10.22" x2="21.02" y2="8.15" />
      </g>
    </svg>
  );

  if (!badge) return mark;

  return (
    <span
      className="inline-flex items-center justify-center rounded-lg bg-[#EBF212] text-[#18181B]"
      style={{ width: size + 12, height: size + 12 }}
    >
      {mark}
    </span>
  );
}

/**
 * Studio-grade generated isometric cube spot illustration (Screens #27, #33, #38)
 */
export function IsometricCubeIllustration({ className = "w-52 h-52" }: { className?: string }) {
  return (
    <img
      src="/images/apollo/onboarding-cube.jpg"
      alt="Nizhal isometric onboarding artwork"
      className={`${className} object-contain mix-blend-multiply select-none pointer-events-none`}
    />
  );
}

/**
 * Studio-grade generated email verification spot illustration (Screen #6)
 */
export function VerifyEnvelopeIllustration() {
  return (
    <img
      src="/images/apollo/verify-envelope.jpg"
      alt="Verify your email illustration"
      className="mx-auto h-36 w-36 object-contain select-none pointer-events-none"
    />
  );
}

/**
 * Right-pane extension promo visual matching Apollo Screens #3 & #23
 */
export function ExtensionPromoPanel() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-8">
      {/* Angled periwinkle polygonal facet background matching Apollo screenshots */}
      <div
        className="pointer-events-none absolute inset-4 rounded-2xl bg-gradient-to-br from-[#DCE2FB] via-[#DFE4FA] to-[#CDD5F8]"
        style={{
          clipPath: "polygon(6% 0%, 100% 0%, 100% 100%, 4% 100%, 0% 58%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center">
        <div className="relative flex items-center">
          {/* Peeking Browser Wireframe Behind */}
          <div className="hidden sm:block -mr-6 h-36 w-28 rounded-lg border border-[#D4D8EE] bg-white/90 p-2 shadow-sm">
            <div className="flex gap-1 border-b border-[#EFEFED] pb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4D4CF]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4D4CF]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4D4CF]" />
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="h-2 w-16 rounded bg-[#E6E6E3]" />
              <div className="h-1.5 w-12 rounded bg-[#EFEFED]" />
              <div className="mt-3 h-7 w-full rounded bg-[#F5F5F3]" />
            </div>
          </div>

          {/* Floating Nizhal Extension Drawer Card */}
          <div className="relative w-[228px] rounded-xl border border-[#D4D8EE] bg-white p-3.5 shadow-[0_14px_34px_rgba(30,41,89,0.11)]">
            <div className="absolute -left-4 top-8 flex h-8 w-8 items-center justify-center rounded-lg bg-[#EBF212] text-[#18181B] shadow-md">
              <NizhalStarburst size={16} />
            </div>

            <div className="flex items-center justify-between border-b border-[#EFEFED] pb-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#18181B]">
                <NizhalStarburst size={11} /> Nizhal
              </span>
              <span className="text-[11px] text-[#787873]">×</span>
            </div>

            <div className="mt-2 grid grid-cols-2 rounded-md bg-[#F4F4F1] p-0.5 text-[10px] font-medium">
              <div className="flex items-center justify-center gap-1 rounded bg-white py-1 text-[#18181B] shadow-sm">
                <User className="h-2.5 w-2.5" /> Person
              </div>
              <div className="flex items-center justify-center gap-1 py-1 text-[#787873]">
                <Building2 className="h-2.5 w-2.5" /> Company
              </div>
            </div>

            <div className="mt-3">
              <div className="text-[13px] font-semibold tracking-tight text-[#18181B]">
                Karthik Subramanian
              </div>
              <div className="text-[10.5px] text-[#52524E]">
                Proprietor · Ambattur CNC Works
              </div>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-[#E7F6ED] px-1.5 py-0.5 text-[9.5px] font-medium text-[#178A52]">
                95 · Excellent match
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 border-y border-[#EFEFED] py-2 text-center text-[9px] text-[#52524E]">
              <div className="flex flex-col items-center gap-1 py-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E6E6E3]">
                  <ListPlus className="h-3 w-3" />
                </span>
                <span>Add to list</span>
              </div>
              <div className="flex flex-col items-center gap-1 py-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E6E6E3]">
                  <Send className="h-3 w-3" />
                </span>
                <span>Sequence</span>
              </div>
              <div className="flex flex-col items-center gap-1 py-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E6E6E3]">
                  <Mail className="h-3 w-3" />
                </span>
                <span>Compose</span>
              </div>
            </div>

            <div className="mt-2.5 space-y-1.5 text-[10px] text-[#52524E]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-2.5 w-2.5 text-[#178A52]" /> karthik@ambatturcnc.in
                </span>
              </div>
              <div className="flex items-center justify-between apollo-tabular">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-2.5 w-2.5 text-[#787873]" /> +91 98401 44210
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 text-center">
          <div className="text-[19px] font-semibold tracking-tight text-[#18181B]">
            3,783+ Ambattur Leads
          </div>
          <p className="mt-1 max-w-[270px] text-[11.5px] leading-relaxed text-[#4A4E68]">
            Prospect local manufacturers, verify WhatsApp numbers, and send sample websites faster with Nizhal.
          </p>
          <a
            href="/admin/workflows"
            className="mt-3.5 inline-block rounded-md border border-[#D4D6E4] bg-white px-3.5 py-1.5 text-[11.5px] font-medium text-[#18181B] shadow-sm hover:bg-[#F8F8FA]"
          >
            Launch Grid Scraper
          </a>
        </div>
      </div>
    </div>
  );
}
