"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [linkState, setLinkState] = useState<"checking" | "valid" | "invalid">("checking");

  useEffect(() => {
    let active = true;
    async function checkLink() {
      const supabase = createSupabaseBrowserClient();
      // The browser client exchanges the emailed code for a session while it starts.
      const result = await supabase?.auth.getSession().catch(() => null);
      if (active) setLinkState(result?.data.session ? "valid" : "invalid");
    }
    void checkLink();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-navy-900">Choose a New Password</h1>
        {linkState === "checking" ? (
          <StateNotice variant="loading" title="Checking your link..." description="One moment." />
        ) : linkState === "valid" ? (
          <ChangePasswordForm onChanged={() => router.replace("/admin")} />
        ) : (
          <StateNotice
            variant="error"
            title="This link is invalid or expired"
            description="Request a new link, then open it in the same browser you requested it from."
            action={<Button href="/admin/login">Back to Sign In</Button>}
          />
        )}
      </div>
    </div>
  );
}
