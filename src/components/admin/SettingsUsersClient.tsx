"use client";

import { useCallback, useEffect, useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { ROLE_LABELS, type AdminRole } from "@/lib/auth/permissions";
import { readApiResponse } from "@/lib/api/response";

interface AdminUserRow {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
}

interface ContactMessageRow {
  id: string;
  sender_name: string;
  contact_info: string;
  organization: string | null;
  inquiry_type: string;
  message: string;
  status: "new" | "reviewed" | "archived";
  created_at: string;
}

interface SettingsBundle {
  error?: string;
  settings: Record<string, string | null> | null;
  adminUsers: AdminUserRow[];
  messages: ContactMessageRow[];
  canManageUsers: boolean;
  canEditSettings: boolean;
}

export function SettingsUsersClient({
  adminRole,
  initialData,
}: {
  adminRole: AdminRole;
  initialData?: SettingsBundle;
}) {
  const [loading, setLoading] = useState(initialData === undefined);
  const [savingSettings, setSavingSettings] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [canManageUsers, setCanManageUsers] = useState(initialData?.canManageUsers ?? false);
  const [canEditSettings, setCanEditSettings] = useState(initialData?.canEditSettings ?? false);
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>(initialData?.adminUsers ?? []);
  const [messages, setMessages] = useState<ContactMessageRow[]>(initialData?.messages ?? []);

  // Site settings state
  const [organizationName, setOrganizationName] = useState(
    initialData?.settings?.organization_name ?? "ንሕናስ AI"
  );
  const [tagline, setTagline] = useState(initialData?.settings?.tagline ?? "");
  const [subtitle, setSubtitle] = useState(initialData?.settings?.subtitle ?? "");
  const [location, setLocation] = useState(initialData?.settings?.location ?? "");
  const [expansionNote, setExpansionNote] = useState(initialData?.settings?.expansion_note ?? "");
  const [educationalNotice, setEducationalNotice] = useState(
    initialData?.settings?.educational_notice ?? ""
  );
  const [officialEmail, setOfficialEmail] = useState(initialData?.settings?.official_email ?? "");
  const [officialPhone, setOfficialPhone] = useState(initialData?.settings?.official_phone ?? "");
  const [logoPath, setLogoPath] = useState<string | null>(initialData?.settings?.logo_path ?? null);
  const [heroEyebrow, setHeroEyebrow] = useState(initialData?.settings?.hero_eyebrow ?? "");
  const [heroHeadline, setHeroHeadline] = useState(initialData?.settings?.hero_headline ?? "");
  const [heroSupportingText, setHeroSupportingText] = useState(
    initialData?.settings?.hero_supporting_text ?? ""
  );
  const [heroImagePath, setHeroImagePath] = useState<string | null>(
    initialData?.settings?.hero_image_path ?? null
  );

  // New user state (Founder only)
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"administrator" | "content_editor">(
    "content_editor"
  );
  const [newPassword, setNewPassword] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await readApiResponse<SettingsBundle>(res);
      if (res.ok) {
        setCanManageUsers(Boolean(data.canManageUsers));
        setCanEditSettings(Boolean(data.canEditSettings));
        setAdminUsers(data.adminUsers ?? []);
        if (data.settings) {
          setOrganizationName(data.settings.organization_name ?? "ንሕናስ AI");
          setTagline(data.settings.tagline ?? "");
          setSubtitle(data.settings.subtitle ?? "");
          setLocation(data.settings.location ?? "");
          setExpansionNote(data.settings.expansion_note ?? "");
          setEducationalNotice(data.settings.educational_notice ?? "");
          setOfficialEmail(data.settings.official_email ?? "");
          setOfficialPhone(data.settings.official_phone ?? "");
          setLogoPath(data.settings.logo_path ?? null);
          setHeroEyebrow(data.settings.hero_eyebrow ?? "");
          setHeroHeadline(data.settings.hero_headline ?? "");
          setHeroSupportingText(data.settings.hero_supporting_text ?? "");
          setHeroImagePath(data.settings.hero_image_path ?? null);
        }
      }

      if (adminRole !== "content_editor") {
        const msgRes = await fetch("/api/admin/schools-reports?view=messages");
        const msgData = await readApiResponse<{ messages?: ContactMessageRow[] }>(msgRes);
        if (msgRes.ok) {
          setMessages(msgData.messages ?? []);
        }
      }
    } catch {
      setError("Network error while loading settings.");
    } finally {
      setLoading(false);
    }
  }, [adminRole]);

  useEffect(() => {
    if (initialData !== undefined) return;
    let active = true;
    async function init() {
      if (!active) return;
      await loadAll();
    }
    void init();
    return () => {
      active = false;
    };
  }, [initialData, loadAll]);

  async function handleSaveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingSettings(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "site_settings",
          data: {
            organizationName,
            tagline,
            subtitle,
            location,
            expansionNote,
            educationalNotice,
            officialEmail,
            officialPhone: officialPhone || null,
            logoPath,
            heroEyebrow,
            heroHeadline,
            heroSupportingText,
            heroImagePath,
          },
        }),
      });
      const data = await readApiResponse<{ error?: string }>(res);
      if (!res.ok) setError(data.error || "Unable to save settings.");
      else setNotice("Website settings updated.");
    } catch {
      setError("Network error while updating website settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleCreateUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingUser(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newEmail,
          fullName: newName,
          role: newRole,
          temporaryPassword: newPassword,
        }),
      });
      const data = await readApiResponse<{
        error?: string;
        user?: Pick<AdminUserRow, "email">;
      }>(res);
      if (!res.ok) setError(data.error || "Unable to create admin user.");
      else {
        setNotice(`Admin account created for ${data.user?.email ?? newEmail}.`);
        setNewEmail("");
        setNewName("");
        setNewPassword("");
        await loadAll();
      }
    } catch {
      setError("Network error while creating admin user.");
    } finally {
      setCreatingUser(false);
    }
  }

  async function toggleUserActive(user: AdminUserRow) {
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "admin_user",
          data: { id: user.id, isActive: !user.is_active },
        }),
      });
      const data = await readApiResponse<{ error?: string }>(res);
      if (!res.ok) setError(data.error || "Action blocked.");
      else await loadAll();
    } catch {
      setError("Network error while updating admin account.");
    }
  }

  async function updateMessageStatus(id: string, status: "reviewed" | "archived") {
    setError(null);
    try {
      const res = await fetch("/api/admin/schools-reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "contact_message", data: { id, status } }),
      });
      const data = await readApiResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(data.error || "Unable to update inquiry status.");
        return;
      }
      await loadAll();
    } catch {
      setError("Network error while updating inquiry status.");
    }
  }

  if (loading) {
    return null;
  }

  if (initialData?.error) {
    return (
      <StateNotice
        variant="error"
        title="Unable to load admin settings"
        description={initialData.error}
      />
    );
  }

  return (
    <div className="space-y-8">
      {error ? <StateNotice variant="error" title="Error" description={error} /> : null}
      {notice ? <StateNotice variant="info" title="Updated" description={notice} /> : null}

      {canEditSettings ? (
        <form
          onSubmit={handleSaveSettings}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <h2 className="text-base font-bold text-navy-900">
            Branding, Hero &amp; Contact Settings
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Organization Name
              </label>
              <input
                type="text"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Official Slogan
              </label>
              <input
                type="text"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Official Email
              </label>
              <input
                type="email"
                required
                value={officialEmail}
                onChange={(e) => setOfficialEmail(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Official Phone (Optional)
              </label>
              <input
                type="text"
                value={officialPhone}
                onChange={(e) => setOfficialPhone(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FileUploadField
              label="Official ንሕናስ AI Logo File"
              bucket="public-media"
              folder="brand"
              accept="image/svg+xml,image/png,image/jpeg,image/webp"
              currentPath={logoPath}
              onUploaded={(path) => setLogoPath(path)}
            />
            <FileUploadField
              label="Homepage Hero Photograph"
              bucket="public-media"
              folder="brand"
              accept="image/jpeg,image/png,image/webp"
              currentPath={heroImagePath}
              onUploaded={(path) => setHeroImagePath(path)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Hero Headline
            </label>
            <input
              type="text"
              required
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Hero Supporting Text
            </label>
            <textarea
              required
              rows={2}
              value={heroSupportingText}
              onChange={(e) => setHeroSupportingText(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <Button type="submit" variant="primary" size="md" disabled={savingSettings}>
            {savingSettings ? "Saving..." : "Save Website Settings"}
          </Button>
        </form>
      ) : (
        <StateNotice
          variant="info"
          title="Settings Restricted"
          description="Website-wide settings and admin user management require Administrator or Founder permissions."
        />
      )}

      {canManageUsers ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateUser}
            className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <h2 className="text-base font-bold text-navy-900">
              Add Administrator or Content Editor (Founder Only)
            </h2>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Full Name *</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Email *</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Role *</label>
              <select
                value={newRole}
                onChange={(e) =>
                  setNewRole(e.target.value as "administrator" | "content_editor")
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="administrator">Administrator</option>
                <option value="content_editor">Content Editor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Temporary Password (min 12 chars) *
              </label>
              <input
                type="password"
                required
                minLength={12}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit" variant="secondary" size="md" disabled={creatingUser} className="w-full">
              {creatingUser ? "Creating..." : "Create Admin Account"}
            </Button>
          </form>

          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-base font-bold text-navy-900">
              Admin Accounts ({adminUsers.length})
            </h2>
            <div className="mt-4 space-y-3">
              {adminUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={u.role === "founder" ? "amber" : "teal"}>
                        {ROLE_LABELS[u.role]}
                      </Badge>
                      <span className="font-semibold text-navy-900">{u.full_name}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {u.email} · {u.is_active ? "Active" : "Deactivated"}
                    </p>
                  </div>
                  {u.role !== "founder" ? (
                    <button
                      type="button"
                      onClick={() => void toggleUserActive(u)}
                      className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      {u.is_active ? "Deactivate" : "Reactivate"}
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-slate-400">
                      Protected Founder
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {adminRole !== "content_editor" ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-navy-900">
            Contact &amp; Partnership Inquiries ({messages.length})
          </h2>
          <div className="mt-4 space-y-3">
            {messages.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No inquiries received yet"
                description="Submissions from the public Contact page appear here."
              />
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-3 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={m.status === "new" ? "amber" : "neutral"}>
                        {m.status}
                      </Badge>
                      <span className="font-semibold text-navy-900">{m.sender_name}</span>
                      <span className="text-xs text-slate-500">
                        {m.contact_info} {m.organization ? `· ${m.organization}` : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">{m.message}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => void updateMessageStatus(m.id, "reviewed")}
                      className="rounded border border-teal-700/30 px-2.5 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateMessageStatus(m.id, "archived")}
                      className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Archive
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
