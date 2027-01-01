"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Coins,
  DatabaseZap,
  Eye,
  GitBranch,
  HelpCircle,
  Home,
  Inbox,
  ListChecks,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Send,
  Settings,
  Sparkles,
  Users,
  Video,
  X,
} from "lucide-react";
import { NizhalStarburst } from "./ApolloBrandMark";

const STANDALONE_PATHS = ["/admin/login", "/admin/signup", "/admin/onboarding"];

interface NavGroup {
  id: string;
  label: string;
  items: Array<{ label: string; href: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "prospect",
    label: "Prospect and enrich",
    items: [
      { label: "People", href: "/admin/people", icon: Users },
      { label: "Companies", href: "/admin/companies", icon: Building2 },
      { label: "Lists", href: "/admin/lists", icon: ListChecks },
      { label: "Data enrichment", href: "/admin/enrichment", icon: DatabaseZap },
    ],
  },
  {
    id: "engage",
    label: "Engage",
    items: [
      { label: "Sequences", href: "/admin/sequences", icon: Send },
      { label: "Emails", href: "/admin/emails", icon: Mail },
      { label: "Calls", href: "/admin/calls", icon: Phone },
      { label: "Tasks", href: "/admin/tasks", icon: CheckCircle2 },
    ],
  },
  {
    id: "win",
    label: "Win deals",
    items: [
      { label: "Meetings", href: "/admin/meetings", icon: Video },
      { label: "Conversations", href: "/admin/conversations", icon: MessageSquare },
      { label: "Deals", href: "/admin/deals", icon: Briefcase },
    ],
  },
  {
    id: "tools",
    label: "Tools and automation",
    items: [
      { label: "Workflows", href: "/admin/workflows", icon: GitBranch },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    id: "inbound",
    label: "Inbound",
    items: [{ label: "Website visitors", href: "/admin/visitors", icon: Eye }],
  },
];

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export function ApolloShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    prospect: true,
    engage: true,
    win: true,
    tools: true,
    inbound: true,
  });
  const [showOnboardingHub, setShowOnboardingHub] = useState(true);
  const [onboardingPct, setOnboardingPct] = useState(4);
  const [credits, setCredits] = useState(75);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const isStandalone = STANDALONE_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    const syncChecklist = () => {
      try {
        const saved = localStorage.getItem("nizhal_apollo_checklist");
        if (saved) {
          const parsed = JSON.parse(saved) as Record<string, boolean>;
          const totalTasks = 14;
          const done = Object.values(parsed).filter(Boolean).length;
          setOnboardingPct(Math.round((done / totalTasks) * 100));
          setCredits(75 + done * 5);
        }
      } catch {
        // ignore storage errors
      }
    };
    syncChecklist();
    window.addEventListener("nizhal-checklist-updated", syncChecklist);
    return () => window.removeEventListener("nizhal-checklist-updated", syncChecklist);
  }, [pathname]);

  useEffect(() => {
    if (isStandalone) return;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.authenticated && d.user) {
          setAuthUser(d.user);
        } else if (d?.hasRegisteredUsers) {
          router.replace("/admin/login");
        }
      })
      .finally(() => setAuthChecked(true));
  }, [isStandalone, pathname, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (isStandalone) {
    return <div className="apollo-root min-h-screen">{children}</div>;
  }

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthUser(null);
    setUserMenuOpen(false);
    router.push("/admin/login");
  };

  const initials = authUser?.name
    ? authUser.name
        .split(" ")
        .map((s) => s[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "NS";

  const quickNavLinks = [
    { label: "Home — Get started with Nizhal", href: "/admin" },
    { label: "Find people (Pan-India Business Leads)", href: "/admin/people" },
    { label: "Companies & Website Audit", href: "/admin/companies" },
    { label: "My lists", href: "/admin/lists" },
    { label: "Data enrichment health center", href: "/admin/enrichment" },
    { label: "Sequences & Outreach", href: "/admin/sequences" },
    { label: "Deals & Proposals Pipeline", href: "/admin/deals" },
    { label: "Workflows & Google Maps Scraper", href: "/admin/workflows" },
    { label: "Analytics", href: "/admin/analytics" },
    { label: "Email setup and health", href: "/admin/email-health" },
    { label: "Admin Settings", href: "/admin/settings" },
    { label: "Onboarding Flow", href: "/admin/onboarding" },
    { label: "Login Screen", href: "/admin/login" },
    { label: "Signup Screen", href: "/admin/signup" },
  ].filter((x) => x.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  return (
    <div className="apollo-root flex min-h-screen bg-[#F7F7F6] text-[#18181B]">
      {/* Left Navigation Sidebar */}
      <aside
        className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-[#E6E6E3] bg-white transition-all duration-150 ${
          collapsed ? "w-[58px]" : "w-[214px]"
        }`}
      >
        <div className="flex h-12 items-center justify-between px-3">
          <Link href="/admin" className="flex items-center gap-2 text-[#18181B]">
            <NizhalStarburst size={19} />
            {!collapsed && (
              <span className="text-[14px] font-semibold tracking-tight">Nizhal</span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded p-1 text-[#787873] hover:bg-[#F5F5F3] hover:text-[#18181B]"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronsRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronsLeft className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <nav className="apollo-scroll flex-1 space-y-1 overflow-y-auto px-2 py-1 text-[13px]">
          <div className="flex items-center gap-1">
            <Link
              href="/admin"
              className={`flex flex-1 items-center gap-2.5 rounded-md px-2.5 py-1.5 font-medium transition ${
                pathname === "/admin"
                  ? "bg-[#EFEFEC] text-[#18181B]"
                  : "text-[#52524E] hover:bg-[#F5F5F3] hover:text-[#18181B]"
              }`}
            >
              <Home className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Home</span>}
            </Link>
            {!collapsed && (
              <Link
                href="/admin/calls"
                title="Open Quick Dialer"
                className="rounded-md p-1.5 text-[#787873] hover:bg-[#F5F5F3] hover:text-[#18181B]"
              >
                <Phone className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          <Link
            href="/admin/ai-assistant"
            className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 font-medium transition ${
              pathname.startsWith("/admin/ai-assistant")
                ? "bg-[#EFEFEC] text-[#18181B]"
                : "text-[#52524E] hover:bg-[#F5F5F3] hover:text-[#18181B]"
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            {!collapsed && <span>AI Assistant</span>}
          </Link>

          <div className="my-2 border-t border-[#EFEFED]" />

          {NAV_GROUPS.map((group) => {
            const isOpen = openGroups[group.id] ?? true;
            return (
              <div key={group.id} className="pt-1">
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="flex w-full items-center justify-between rounded px-2 py-1 text-[12px] font-medium text-[#52524E] hover:bg-[#F5F5F3]"
                  >
                    <span className="truncate">{group.label}</span>
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 text-[#787873]" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-[#787873]" />
                    )}
                  </button>
                )}
                {(isOpen || collapsed) && (
                  <div className="mt-0.5 space-y-0.5">
                    {group.items.map((item) => {
                      const active =
                        pathname === item.href || pathname.startsWith(item.href + "/");
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          title={item.label}
                          className={`flex items-center gap-2.5 rounded-md py-1.5 transition ${
                            collapsed ? "justify-center px-2" : "pl-6 pr-2.5"
                          } ${
                            active
                              ? "bg-[#EFEFEC] font-medium text-[#18181B]"
                              : "text-[#52524E] hover:bg-[#F5F5F3] hover:text-[#18181B]"
                          }`}
                        >
                          {collapsed && <Icon className="h-4 w-4 shrink-0" />}
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[#EFEFED] bg-white p-2.5 space-y-2">
          {!collapsed && (
            <>
              <Link
                href="/admin/settings?tab=billing"
                className="apollo-btn-lime block w-full rounded-md py-1.5 text-center text-[12.5px] font-medium"
              >
                Upgrade
              </Link>

              {showOnboardingHub && (
                <div className="rounded-lg border border-[#E6E6E3] bg-[#FBFBF9] p-2.5">
                  <div className="flex items-center justify-between text-[11.5px] font-medium text-[#52524E]">
                    <Link href="/admin" className="hover:text-[#18181B]">
                      Onboarding hub
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowOnboardingHub(false)}
                      className="text-[#787873] hover:text-[#18181B]"
                      aria-label="Dismiss onboarding hub"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E6E6E3]">
                    <div
                      className="h-full rounded-full bg-[#2D6A4F] transition-all"
                      style={{ width: `${Math.max(4, onboardingPct)}%` }}
                    />
                  </div>
                  <div className="mt-1 text-[11px] text-[#787873] apollo-tabular">
                    {onboardingPct}% Completed
                  </div>
                </div>
              )}
            </>
          )}

          <div className="space-y-0.5 text-[12.5px]">
            <Link
              href="/admin/email-health"
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 transition ${
                pathname.startsWith("/admin/email-health")
                  ? "bg-[#EFEFEC] font-medium text-[#18181B]"
                  : "text-[#52524E] hover:bg-[#F5F5F3]"
              }`}
            >
              <Activity className="h-3.5 w-3.5 shrink-0 text-[#787873]" />
              {!collapsed && <span className="truncate">Email setup and health</span>}
            </Link>
            <Link
              href="/admin/settings"
              className={`flex items-center justify-between rounded-md px-2 py-1.5 transition ${
                pathname.startsWith("/admin/settings")
                  ? "bg-[#EFEFEC] font-medium text-[#18181B]"
                  : "text-[#52524E] hover:bg-[#F5F5F3]"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Settings className="h-3.5 w-3.5 shrink-0 text-[#787873]" />
                {!collapsed && <span>Admin Settings</span>}
              </span>
              {!collapsed && <ChevronRight className="h-3.5 w-3.5 text-[#787873]" />}
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between border-b border-[#E6E6E3] bg-white px-4">
          <div className="w-24 hidden lg:block">
            {authChecked && !authUser && (
              <Link
                href="/admin/signup"
                className="text-[11px] font-medium text-[#2C65C4] hover:underline"
              >
                Create Admin Account
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="flex w-full max-w-[360px] items-center justify-between rounded-md border border-[#E2E2DF] bg-[#F8F8F6] px-3 py-1.5 text-[12.5px] text-[#787873] hover:border-[#D0D0CB] hover:bg-white transition"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 text-[#787873]" />
              <span className="truncate">Search or ask a question in Nizhal</span>
            </span>
            <span className="ml-2 shrink-0 text-[11px] font-medium text-[#787873]">⌘ K</span>
          </button>

          <div className="relative flex items-center gap-2">
            <Link
              href="/admin/settings?tab=usage"
              className="inline-flex items-center gap-1 rounded-md border border-[#E2E2DF] bg-white px-2.5 py-1 text-[12px] font-medium text-[#18181B] hover:bg-[#F7F7F6] apollo-tabular"
            >
              <Coins className="h-3 w-3 text-[#787873]" />
              {credits} credits
            </Link>

            <Link
              href="/admin/ai-assistant"
              className="apollo-btn-dark inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px]"
            >
              <Sparkles className="h-3 w-3 text-[#EBF212]" />
              AI Assistant
            </Link>

            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setUserMenuOpen(false);
              }}
              className="rounded-md p-1.5 text-[#52524E] hover:bg-[#F5F5F3]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#DCE6C8] text-[11px] font-semibold text-[#2E3B1F] ring-1 ring-[#C6D4AD]"
              title={authUser ? `${authUser.name} (${authUser.email})` : "Account"}
            >
              {initials}
            </button>

            {notifOpen && (
              <div className="absolute right-8 top-10 z-50 w-72 rounded-xl border border-[#E6E6E3] bg-white p-3 shadow-lg">
                <div className="flex items-center justify-between border-b border-[#EFEFED] pb-2">
                  <span className="text-xs font-semibold">Notifications</span>
                  <span className="rounded-full bg-[#EFEFEC] px-2 py-0.5 text-[10px] text-[#52524E]">
                    India CRM Sync
                  </span>
                </div>
                <div className="mt-2 space-y-2 text-xs text-[#52524E]">
                  <div className="rounded-md bg-[#F7F7F6] p-2">
                    <div className="font-medium text-[#18181B]">MongoDB Lead Index Live</div>
                    <div className="text-[11px] text-[#787873]">
                      Scrape any Indian city under Workflows &amp; sync straight into People.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {userMenuOpen && (
              <div className="absolute right-0 top-10 z-50 w-60 rounded-xl border border-[#E6E6E3] bg-white p-1.5 shadow-lg text-xs">
                <div className="border-b border-[#EFEFED] px-2.5 py-2">
                  <div className="font-semibold text-[#18181B]">
                    {authUser?.name || "Nizhal Web Studio"}
                  </div>
                  <div className="text-[11px] text-[#787873]">
                    {authUser?.email || "Not signed in"}
                  </div>
                </div>
                <div className="py-1 space-y-0.5">
                  <Link
                    href="/admin/onboarding"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded-md px-2.5 py-1.5 text-[#52524E] hover:bg-[#F5F5F3] hover:text-[#18181B]"
                  >
                    Launch Onboarding Wizard
                  </Link>
                  <Link
                    href="/admin/signup"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded-md px-2.5 py-1.5 text-[#52524E] hover:bg-[#F5F5F3] hover:text-[#18181B]"
                  >
                    Create Account / Sign Up
                  </Link>
                  <Link
                    href="/admin/login"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded-md px-2.5 py-1.5 text-[#52524E] hover:bg-[#F5F5F3] hover:text-[#18181B]"
                  >
                    Switch Account / Login
                  </Link>
                  <div className="my-1 border-t border-[#EFEFED]" />
                  <Link
                    href="/"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded-md px-2.5 py-1.5 text-[#52524E] hover:bg-[#F5F5F3] hover:text-[#18181B]"
                  >
                    Public Homepage (/)
                  </Link>
                  {authUser && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-1.5 rounded-md px-2.5 py-1.5 text-left text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign out
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>

      <button
        type="button"
        onClick={() => setHelpOpen((v) => !v)}
        className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-[#DCDCD7] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] shadow-sm hover:bg-[#F7F7F6]"
      >
        <HelpCircle className="h-3.5 w-3.5 text-[#52524E]" />
        Help
      </button>

      {helpOpen && (
        <div className="fixed bottom-14 right-4 z-40 w-72 rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-xl text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#18181B]">Nizhal Workspace Help</span>
            <button onClick={() => setHelpOpen(false)} className="text-[#787873]">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-[#52524E] leading-relaxed">
            Pan-India Google Maps lead scraper + MongoDB CRM with real authentication, URL auditing, and WhatsApp outreach.
          </p>
          <div className="mt-3 space-y-1.5">
            <Link
              href="/admin/people?tip=1"
              onClick={() => setHelpOpen(false)}
              className="block rounded-md border border-[#E6E6E3] px-2.5 py-1.5 hover:bg-[#F5F5F3]"
            >
              Show Find People Onboarding Tip
            </Link>
            <Link
              href="/admin/workflows"
              onClick={() => setHelpOpen(false)}
              className="block rounded-md border border-[#E6E6E3] px-2.5 py-1.5 hover:bg-[#F5F5F3]"
            >
              Open Google Maps Scraper
            </Link>
          </div>
        </div>
      )}

      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/25 pt-20 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#E6E6E3] bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center border-b border-[#EFEFED] px-3.5 py-2.5">
              <Search className="h-4 w-4 text-[#787873]" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && quickNavLinks[0]) {
                    router.push(quickNavLinks[0].href);
                    setCmdOpen(false);
                  }
                }}
                placeholder="Jump to any Nizhal screen or search..."
                className="ml-2.5 flex-1 bg-transparent text-sm text-[#18181B] outline-none placeholder:text-[#787873]"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded border border-[#E6E6E3] px-1.5 py-0.5 text-[10px] text-[#787873]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {quickNavLinks.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    router.push(item.href);
                    setCmdOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs text-[#18181B] hover:bg-[#F5F5F3]"
                >
                  <span>{item.label}</span>
                  <span className="text-[11px] text-[#787873]">{item.href}</span>
                </button>
              ))}
              {cmdQuery.trim().length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    router.push(`/admin/people?q=${encodeURIComponent(cmdQuery.trim())}`);
                    setCmdOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md bg-[#FAF7F4] px-3 py-2 text-left text-xs font-medium text-[#18181B] hover:bg-[#F3EFE8]"
                >
                  <Inbox className="h-3.5 w-3.5" />
                  Search leads for &ldquo;{cmdQuery.trim()}&rdquo;
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
