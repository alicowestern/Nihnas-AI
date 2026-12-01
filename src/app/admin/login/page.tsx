"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogoMark } from "@/components/layout/LogoPlaceholder";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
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
            <StateNotice
              variant="info"
              title="Supabase Setup Required"
              description="Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to .env.local, run the SQL migrations in supabase/migrations/, and provision the initial Founder with `node scripts/bootstrap-founder.mjs`."
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error ? (
                <StateNotice variant="error" title="Sign In Failed" description={error} />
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

              <Button type="submit" variant="primary" size="lg" className="w-full">
                {loading ? "Signing In..." : "Sign In to Dashboard"}
              </Button>
            </form>
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link href="/" className="text-xs font-medium text-teal-700 hover:underline">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
