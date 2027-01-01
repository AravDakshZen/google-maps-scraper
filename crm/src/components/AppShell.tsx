"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Briefcase,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  FileText,
  Kanban,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  PhoneCall,
  Plus,
  Send,
  Settings,
  ShieldBan,
  Users,
  Zap,
} from "lucide-react";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/scraper", label: "Grid Scraper", icon: MapPin, badge: "LIVE" },
  { href: "/leads", label: "Leads Vault", icon: Database },
  { href: "/dialer", label: "Power Dialer", icon: PhoneCall },
  { href: "/pipeline", label: "Deal Pipeline", icon: Kanban },
];

const OUTREACH_NAV = [
  { href: "/outreach", label: "Outreach & Sequences", icon: Send },
  { href: "/proposals", label: "Proposals & Quotes", icon: FileText },
  { href: "/suppressions", label: "DND Suppressions", icon: ShieldBan },
];

const OPERATIONS_NAV = [
  { href: "/clients", label: "Clients & Renewals", icon: Briefcase },
  { href: "/tasks", label: "Tasks & Follow-Ups", icon: CheckSquare },
  { href: "/team", label: "Team & Territories", icon: Users },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [newOpen, setNewOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(true);

  const renderLink = (item: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }) => {
    const Icon = item.icon;
    const active =
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
          active
            ? "bg-[#E4E2DD] text-[#1A1917]"
            : "text-[#5C5954] hover:bg-[#E7E5E0] hover:text-[#1A1917]"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#1A1917]" : "text-[#7A7670]"}`} />
          <span>{item.label}</span>
        </span>
        {item.badge && (
          <span className="rounded bg-[#DCFCE7] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#166534]">
            {item.badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#EFEEEC] text-[#1F1E1C]">
      {/* AutoSend-style light stone left sidebar */}
      <aside className="no-print hidden w-60 shrink-0 flex-col border-r border-[#E2E0DC] bg-[#F2F1EE] lg:flex">
        <div className="px-4 pt-5 pb-3">
          <Link href="/dashboard" className="flex items-center gap-2 text-[#1A1917]">
            <Zap className="h-5 w-5 text-[#1A1917]" />
            <span className="text-[15px] font-bold tracking-[0.14em]">NIZHAL</span>
          </Link>

          <Link
            href="/scraper"
            className="mt-4 flex items-center justify-between rounded-lg border border-[#E2E0DC] bg-[#F8F7F5] px-2.5 py-1.5 text-xs font-medium text-[#1F1E1C] hover:bg-white"
          >
            <span className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#15803D] text-[10px] font-bold text-white">
                N
              </span>
              <span>India Workspace</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#7A7670]" />
          </Link>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
          <div className="space-y-0.5">
            <Link
              href="/analytics"
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[#5C5954] hover:bg-[#E7E5E0] hover:text-[#1A1917]"
            >
              <Activity className="h-4 w-4 text-[#7A7670]" />
              <span>Scrape Activity</span>
            </Link>
          </div>

          <div className="space-y-0.5 border-t border-[#E5E3DF] pt-3">
            {PRIMARY_NAV.map(renderLink)}
          </div>

          <div className="space-y-0.5 border-t border-[#E5E3DF] pt-3">
            {OUTREACH_NAV.map(renderLink)}
          </div>

          <div className="border-t border-[#E5E3DF] pt-3">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="mb-1 flex w-full items-center justify-between px-2.5 py-1 text-[12px] font-medium text-[#7A7670] hover:text-[#1A1917]"
            >
              <span>Workspace</span>
              {moreOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            {moreOpen && <div className="space-y-0.5">{OPERATIONS_NAV.map(renderLink)}</div>}
          </div>
        </nav>

        <div className="space-y-1 border-t border-[#E2E0DC] px-3 py-3 text-[13px]">
          <Link
            href="/"
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 font-medium text-[#5C5954] hover:bg-[#E7E5E0] hover:text-[#1A1917]"
          >
            <span className="flex items-center gap-2.5">
              <ExternalLink className="h-4 w-4 text-[#7A7670]" />
              <span>Public Homepage</span>
            </span>
          </Link>
          <a
            href="http://localhost:8080"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 font-medium text-[#5C5954] hover:bg-[#E7E5E0] hover:text-[#1A1917]"
          >
            <span className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              <span>Go Engine (:8080)</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-[#7A7670]" />
          </a>
          <Link
            href="/settings"
            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 font-medium ${
              pathname.startsWith("/settings")
                ? "bg-[#E4E2DD] text-[#1A1917]"
                : "text-[#5C5954] hover:bg-[#E7E5E0] hover:text-[#1A1917]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Settings className="h-4 w-4 text-[#7A7670]" />
              <span>Account Settings</span>
            </span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print mx-auto flex w-full max-w-6xl flex-wrap items-start justify-between gap-4 px-6 pt-7 pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-[#1A1917]">{title}</h1>
            {subtitle && <p className="mt-0.5 text-[13px] text-[#6E6B66]">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile quick links */}
            <div className="flex flex-wrap gap-1 lg:hidden">
              {PRIMARY_NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="rounded-md border border-[#DCDAD5] bg-[#F8F7F5] px-2 py-1 text-xs text-[#363330]"
                >
                  {n.label}
                </Link>
              ))}
            </div>
            {actions ?? (
              <div className="relative">
                <button
                  onClick={() => setNewOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#363330] px-3.5 py-2 text-xs font-semibold tracking-wider text-white shadow-sm hover:bg-[#242220]"
                >
                  <Plus className="h-3.5 w-3.5" /> NEW
                  <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                </button>
                {newOpen && (
                  <div
                    onMouseLeave={() => setNewOpen(false)}
                    className="absolute right-0 z-30 mt-1.5 w-48 rounded-xl border border-[#E2E0DC] bg-white p-1.5 text-xs shadow-lg"
                  >
                    <Link
                      href="/scraper"
                      className="block rounded-lg px-3 py-2 font-medium text-[#1F1E1C] hover:bg-[#F2F1EE]"
                    >
                      New Grid Scrape
                    </Link>
                    <Link
                      href="/leads"
                      className="block rounded-lg px-3 py-2 font-medium text-[#1F1E1C] hover:bg-[#F2F1EE]"
                    >
                      Browse / Add Leads
                    </Link>
                    <Link
                      href="/proposals"
                      className="block rounded-lg px-3 py-2 font-medium text-[#1F1E1C] hover:bg-[#F2F1EE]"
                    >
                      Create Proposal
                    </Link>
                    <Link
                      href="/clients"
                      className="block rounded-lg px-3 py-2 font-medium text-[#1F1E1C] hover:bg-[#F2F1EE]"
                    >
                      Onboard Client
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-14">{children}</main>
      </div>

      {/* AutoSend-style bottom-right floating quick action button */}
      <Link
        href="/dialer"
        title="Open Power Dialer Queue"
        className="no-print fixed bottom-5 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#363330] text-white shadow-lg transition hover:scale-105 hover:bg-[#1F1E1C]"
      >
        <MessageCircle className="h-5 w-5" />
      </Link>
    </div>
  );
}
