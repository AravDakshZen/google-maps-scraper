"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import {
  ExtensionPromoPanel,
  NizhalStarburst,
} from "@/components/apollo/ApolloBrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [keepSigned, setKeepSigned] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasUsers, setHasUsers] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setHasUsers(Boolean(d.hasRegisteredUsers));
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password");
        return;
      }
      router.push("/admin");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#18181B] flex flex-col">
      <div className="px-6 py-4 flex items-center justify-between">
        <Link href="/admin" className="inline-flex items-center gap-2 text-[#18181B]">
          <NizhalStarburst size={18} />
          <span className="text-[15px] font-semibold tracking-tight">Nizhal</span>
        </Link>
        <Link href="/" className="text-xs text-[#787873] hover:text-[#18181B]">
          Public Homepage &rarr;
        </Link>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center px-6 pb-8 gap-8 max-w-[1160px] w-full mx-auto">
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[330px]">
            <div className="grid grid-cols-2 rounded-lg bg-[#F4F4F1] p-1 text-xs font-medium">
              <button type="button" className="rounded-md bg-[#262522] py-2 text-white shadow-sm">
                Log In
              </button>
              <Link
                href="/admin/signup"
                className="rounded-md py-2 text-center text-[#52524E] hover:text-[#18181B] transition"
              >
                Sign Up
              </Link>
            </div>

            {!hasUsers && (
              <div className="mt-4 rounded-lg border border-[#DCE4F5] bg-[#EEF3FD] p-3 text-[11.5px] text-[#1E3A6E]">
                No admin account registered in MongoDB yet.{" "}
                <Link href="/admin/signup" className="font-semibold underline">
                  Sign Up
                </Link>{" "}
                to create your first workspace user.
              </div>
            )}

            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-center gap-2 rounded-md border border-[#E6E6E3] bg-[#FBFBF9] py-2 text-[12px] text-[#52524E]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#178A52]" />
                <span>MongoDB Authenticated Workspace</span>
              </div>
              <Link
                href="/admin/signup"
                className="apollo-btn-outline flex w-full items-center justify-center gap-2 rounded-md py-2 text-[12.5px]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#52524E]" />
                <span>Create a New Admin Account</span>
              </Link>
            </div>

            <div className="my-4 flex items-center gap-3 text-[11px] text-[#787873]">
              <div className="h-px flex-1 bg-[#E6E6E3]" />
              <span>Sign in with Email</span>
              <div className="h-px flex-1 bg-[#E6E6E3]" />
            </div>

            <form onSubmit={handleLogin} className="space-y-3">
              {error && (
                <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-[11.5px] font-medium text-[#18181B]">
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  autoComplete="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.in"
                  className="mt-1 w-full rounded-md border border-[#D4D4CF] px-3 py-2 text-[12.5px] outline-none focus:border-[#18181B]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-[11.5px] font-medium text-[#18181B]">
                  Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="login-password"
                    name="password"
                    autoComplete="current-password"
                    type={showPw ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-md border border-[#D4D4CF] px-3 py-2 pr-9 text-[12.5px] outline-none focus:border-[#18181B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-2.5 top-2.5 text-[#787873] hover:text-[#18181B]"
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="apollo-btn-lime w-full rounded-md py-2 text-[12.5px]"
              >
                {busy ? "Signing in..." : "Log In"}
              </button>

              <div className="flex items-center justify-between pt-1 text-[11.5px]">
                <label className="inline-flex items-center gap-1.5 text-[#52524E]">
                  <input
                    type="checkbox"
                    checked={keepSigned}
                    onChange={(e) => setKeepSigned(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#18181B]"
                  />
                  Keep me signed in
                </label>
                <Link href="/admin/signup" className="text-[#2C65C4] hover:underline">
                  Create account
                </Link>
              </div>
            </form>

            <p className="mt-10 text-center text-[11px] leading-relaxed text-[#787873]">
              2027 Nizhal Web Studio · India
              <br />
              Self-Hosted MongoDB Lead Engine
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 h-[520px] hidden lg:block">
          <ExtensionPromoPanel />
        </div>
      </div>
    </div>
  );
}
