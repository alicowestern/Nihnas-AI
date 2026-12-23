"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export const MIN_PASSWORD_LENGTH = 12;

const INPUT_CLASS =
  "mt-1.5 w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none";

interface ChangePasswordFormProps {
  /** Set for a signed-in admin, who must confirm the current password first. */
  email?: string;
  onChanged?: () => void;
}

export function ChangePasswordForm({ email, onChanged }: ChangePasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmation) {
      setError("The new passwords do not match.");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    setSaving(true);
    try {
      if (email) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password: currentPassword,
        });
        if (signInError) {
          setError(
            signInError.code === "invalid_credentials"
              ? "Your current password is incorrect."
              : signInError.message
          );
          return;
        }
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      // Anyone still signed in with the old password must sign in again.
      const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
      if (signOutError) console.error("Could not end other sessions:", signOutError.message);

      setCurrentPassword("");
      setPassword("");
      setConfirmation("");
      setSaved(true);
      onChanged?.();
    } catch {
      setError("The sign-in service did not respond. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <StateNotice variant="error" title="Password Not Changed" description={error} />
      ) : null}
      {saved ? (
        <StateNotice
          variant="info"
          title="Password Changed"
          description="Use your new password the next time you sign in."
        />
      ) : null}
      {email ? (
        <div>
          <label htmlFor="current-password" className="block text-sm font-medium text-navy-900">
            Current Password
          </label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      ) : null}
      <div>
        <label htmlFor="new-password" className="block text-sm font-medium text-navy-900">
          New Password (at least {MIN_PASSWORD_LENGTH} characters)
        </label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label htmlFor="confirm-password" className="block text-sm font-medium text-navy-900">
          Confirm New Password
        </label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          required
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Change Password"}
      </Button>
    </form>
  );
}
