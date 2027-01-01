"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import {
  ExtensionPromoPanel,
  NizhalStarburst,
} from "@/components/apollo/ApolloBrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("hello@nizhalstudio.in");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [keepSigned, setKeepSigned] = useState(true);
  const [resetNote, setResetNote] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("nizhal_admin_user", email || "hello@nizhalstudio.in");
    } catch {
      // ignore
    }
    router.push("/admin");
  };

  return (
    <div className="min-h-screen bg-white text-[#18181B] flex flex-col">
      {/* Top Bar Brand */}
      <div className="px-6 py-4 flex items-center justify-between">
        <Link href="/admin" className="inline-flex items-center gap-2 text-[#18181B]">
          <NizhalStarburst size={18} />
          <span className="text-[15px] font-semibold tracking-tight">Nizhal</span>
        </Link>
        <Link href="/admin" className="text-xs text-[#787873] hover:text-[#18181B]">
          Back to Workspace &rarr;
        </Link>
      </div>

      {/* Main Split Container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center px-6 pb-8 gap-8 max-w-[1160px] w-full mx-auto">
        {/* Left Auth Column */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[330px]">
            {/* Segmented Log In / Sign Up Switcher (unambiguous active indicator) */}
            <div className="grid grid-cols-2 rounded-lg bg-[#F4F4F1] p-1 text-xs font-medium">
              <button
                type="button"
                className="rounded-md bg-[#262522] py-2 text-white shadow-sm"
              >
                Log In
              </button>
              <Link
                href="/admin/signup"
                className="rounded-md py-2 text-center text-[#52524E] hover:text-[#18181B] transition"
              >
                Sign Up
              </Link>
            </div>

            {/* SSO Options */}
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="apollo-btn-outline flex w-full items-center justify-center gap-2 rounded-md py-2 text-[12.5px]"
              >
                <span className="font-bold text-[#4285F4]">G</span>
                <span>Log In with Google</span>
              </button>
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="apollo-btn-outline flex w-full items-center justify-center gap-2 rounded-md py-2 text-[12.5px]"
              >
                <span className="grid grid-cols-2 gap-0.5 w-3 h-3">
                  <span className="bg-[#F25022]" />
                  <span className="bg-[#7FBA00]" />
                  <span className="bg-[#00A4EF]" />
                  <span className="bg-[#FFB900]" />
                </span>
                <span>Log In with Microsoft</span>
              </button>
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="apollo-btn-outline flex w-full items-center justify-center gap-2 rounded-md py-2 text-[12.5px]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#52524E]" />
                <span>Log In with Nizhal SSO</span>
              </button>
            </div>

            <div className="my-4 flex items-center gap-3 text-[11px] text-[#787873]">
              <div className="h-px flex-1 bg-[#E6E6E3]" />
              <span>Or</span>
              <div className="h-px flex-1 bg-[#E6E6E3]" />
            </div>

            {/* Email / Password Form */}
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label htmlFor="login-email" className="block text-[11.5px] font-medium text-[#18181B]">
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  autoComplete="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Work Email"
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
                className="apollo-btn-lime w-full rounded-md py-2 text-[12.5px]"
              >
                Log In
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
                <button
                  type="button"
                  onClick={() =>
                    setResetNote("Self-hosted workspace: enter your email and click Log In.")
                  }
                  className="text-[#2C65C4] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              {resetNote && (
                <p className="rounded bg-[#EEF3FD] p-2 text-[11px] text-[#2C65C4]">{resetNote}</p>
              )}
            </form>

            <p className="mt-10 text-center text-[11px] leading-relaxed text-[#787873]">
              2026 Nizhal Web Studio.
              <br />
              Self-Hosted Ambattur CRM Workspace.
            </p>
          </div>
        </div>

        {/* Right Extension Promo Card */}
        <div className="lg:col-span-7 h-[520px] hidden lg:block">
          <ExtensionPromoPanel />
        </div>
      </div>
    </div>
  );
}
