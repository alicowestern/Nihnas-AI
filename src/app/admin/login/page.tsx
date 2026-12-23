"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BrandLogoMark } from "@/components/layout/LogoPlaceholder";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const authRedirectError =
    searchParams.get("reason") === "admin_access"
      ? "Your Supabase sign-in was accepted, but this account is missing an active admin profile. Ask the Founder to check the admin_users record."
      : searchParams.get("reason") === "session"
        ? "Your session could not be verified. Please sign in again."
        : null;
  const signInRequired = searchParams.get("reason") === "signin";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      setLoading(false);
      return;
    }

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.replace("/admin");
    } catch {
      setError("The sign-in service did not respond. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError(null);
    setResetNotice(null);
    const address = email.trim().toLowerCase();
    if (!address) {
      setError("Enter your email address first, then choose “Forgot password?”.");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(address, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (resetError) setError(resetError.message);
      else {
        setResetNotice(
          "If this address has an admin account, a reset link is on its way. Open it in this browser."
        );
      }
    } catch {
      setError("The sign-in service did not respond. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <div className="border-b border-slate-100 pb-5">
          <div className="mb-3 flex items-center gap-3">
            <BrandLogoMark alt="ንሕናስ AI official logo" sizeClass="h-12 w-12" />
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Authorized Personnel Only
            </p>
          </div>
          <h1 className="text-2xl font-bold text-navy-900">
            ንሕናስ AI Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Admin accounts are provisioned by the Founder or via the initial CLI
            bootstrap. Public sign-up is disabled.
          </p>
        </div>

        <div className="mt-6">
          {!configured ? (
            <section className="rounded-xl border border-accent-500/40 bg-accent-50 p-5" aria-labelledby="admin-setup-title">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-700">Setup needed</p>
              <h2 id="admin-setup-title" className="mt-2 text-lg font-bold text-navy-950">Connect the admin portal</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                This portal uses your private Supabase project. There is no default password; you create one when you set up the first Founder account.
              </p>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                <li className="flex gap-3"><span className="font-bold text-teal-800">1</span><span>Copy <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env.example</code> to <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env.local</code> and add your Supabase project URL and keys. Keep the service role key private.</span></li>
                <li className="flex gap-3"><span className="font-bold text-teal-800">2</span><span>Run the SQL files in <code className="rounded bg-white px-1.5 py-0.5 text-xs">supabase/migrations/</code> in order.</span></li>
                <li className="flex gap-3"><span className="font-bold text-teal-800">3</span><span>Run <code className="rounded bg-white px-1.5 py-0.5 text-xs">node scripts/bootstrap-founder.mjs</code> and set your Founder email and password (12 characters minimum).</span></li>
              </ol>
              <p className="mt-4 border-t border-accent-500/25 pt-3 text-xs text-slate-600">Restart the dev server after configuring <code>.env.local</code>, then sign in with the Founder email and password you created.</p>
            </section>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error || authRedirectError ? (
                <StateNotice
                  variant="error"
                  title="Sign In Failed"
                  description={error ?? authRedirectError ?? "Sign in failed."}
                />
              ) : signInRequired && !resetNotice ? (
                <StateNotice
                  variant="info"
                  title="Please sign in to continue"
                  description="Use your admin email and password."
                />
              ) : null}
              {resetNotice ? (
                <StateNotice variant="info" title="Check Your Email" description={resetNotice} />
              ) : null}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-navy-900"
                >
                  Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nihnas-ai.org"
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-navy-900"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="w-full"
              >
                {loading ? "Signing In..." : "Sign In to Dashboard"}
              </Button>
              <button
                type="button"
                onClick={() => void handleForgotPassword()}
                disabled={loading}
                className="brand-link w-full text-center text-sm font-medium underline"
              >
                Forgot password?
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link href="/" className="brand-link text-xs font-medium underline">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-100" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
