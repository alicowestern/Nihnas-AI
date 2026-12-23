"use client";

import { useCallback, useEffect, useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { canEditExistingContent, canSetContentStatus, hasCapability, type AdminRole, type ContentStatus } from "@/lib/auth/permissions";
import { getPublicStorageUrl } from "@/lib/supabase/env";
import { readApiResponse } from "@/lib/api/response";

export type CrudEntityKind =
  | "pages"
  | "programs"
  | "announcements"
  | "team"
  | "resources"
  | "gallery"
  | "partners";

type RecordRow = Record<string, unknown> & { id: string; status: ContentStatus };

interface ContentCrudClientProps {
  entity: CrudEntityKind;
  adminRole: AdminRole;
  initialItems?: RecordRow[];
}

const STATUS_OPTIONS: ContentStatus[] = [
  "draft",
  "pending_review",
  "published",
  "archived",
];

function slugify(value: string): string {
  const clean = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean.length >= 2 ? clean : `item-${Date.now().toString(36)}`;
}

export function ContentCrudClient({
  entity,
  adminRole,
  initialItems,
}: ContentCrudClientProps) {
  const canPublish = hasCapability(adminRole, "publish_content");
  const canArchive = hasCapability(adminRole, "archive_or_delete_content");
  const defaultStatus: ContentStatus = canPublish ? "published" : "draft";

  const [items, setItems] = useState<RecordRow[]>(initialItems ?? []);
  const [loading, setLoading] = useState(initialItems === undefined);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<ContentStatus>(defaultStatus);

  // Shared / entity-specific form fields
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [eyebrowOrTheme, setEyebrowOrTheme] = useState("Theme 01");
  const [summary, setSummary] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [categoryOrType, setCategoryOrType] = useState(
    entity === "partners" ? "" : "Pilot Update"
  );
  const [audience, setAudience] = useState("Grade 9–12 Students");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [filePath, setFilePath] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [location, setLocation] = useState("Mekelle, Tigray");
  const [activityDate, setActivityDate] = useState("");
  const [listItemsText, setListItemsText] = useState("");
  const [socialLinksText, setSocialLinksText] = useState("");
  const [mediaType, setMediaType] = useState<"photo" | "video">("photo");

  const loadItems = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/content?entity=${entity}`);
      const data = await readApiResponse<{ error?: string; items?: RecordRow[] }>(res);
      if (!res.ok) {
        setError(data.error || "Unable to load items.");
      } else {
        setItems(data.items ?? []);
      }
    } catch {
      setError("Network error while loading records.");
    } finally {
      setLoading(false);
    }
  }, [entity]);

  useEffect(() => {
    if (initialItems !== undefined) return;
    let active = true;
    fetch(`/api/admin/content?entity=${entity}`)
      .then((res) =>
        readApiResponse<{ error?: string; items?: RecordRow[] }>(res).then((data) => ({
          ok: res.ok,
          data,
        }))
      )
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) setError(data.error || "Unable to load items.");
        else setItems(data.items ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [entity, initialItems]);

  function resetForm() {
    setEditingId(null);
    setStatus(defaultStatus);
    setTitle("");
    setSlug("");
    setEyebrowOrTheme(entity === "programs" ? "Theme 01" : "");
    setSummary("");
    setBodyText("");
    setCategoryOrType(
      entity === "resources"
        ? "Guide"
        : entity === "announcements"
          ? "Pilot Update"
          : ""
    );
    setAudience("Grade 9–12 Students");
    setDisplayOrder(1);
    setImagePath(null);
    setFilePath(null);
    setFileName(null);
    setExternalUrl("");
    setLocation("Mekelle, Tigray");
    setActivityDate("");
    setListItemsText("");
    setSocialLinksText("");
    setMediaType("photo");
  }

  function startEdit(row: RecordRow) {
    setEditingId(row.id);
    setStatus(row.status);
    setNotice(null);
    setError(null);

    if (entity === "pages") {
      setTitle(String(row.title ?? ""));
      setSlug(String(row.slug ?? ""));
      setEyebrowOrTheme(String(row.eyebrow ?? ""));
      setSummary(String(row.summary ?? ""));
      const sections = Array.isArray(row.body_sections) ? row.body_sections : [];
      setBodyText(
        sections
          .map((s: { heading?: string; body?: string }) => `${s.heading ?? ""}\n${s.body ?? ""}`)
          .join("\n---\n")
      );
    } else if (entity === "programs") {
      setTitle(String(row.title ?? ""));
      setSlug(String(row.slug ?? ""));
      setEyebrowOrTheme(String(row.theme_label ?? "Theme 01"));
      setSummary(String(row.summary ?? ""));
      setAudience(String(row.audience ?? "Grade 9–12 High-School Students"));
      setDisplayOrder(Number(row.display_order ?? 1));
      setImagePath((row.image_path as string | null) ?? null);
      setListItemsText(
        Array.isArray(row.outcomes) ? (row.outcomes as string[]).join("\n") : ""
      );
    } else if (entity === "announcements") {
      setTitle(String(row.title ?? ""));
      setSlug(String(row.slug ?? ""));
      setSummary(String(row.summary ?? ""));
      setBodyText(String(row.body ?? ""));
      setCategoryOrType(String(row.category ?? "Pilot Update"));
      setImagePath((row.image_path as string | null) ?? null);
      setFilePath((row.attachment_path as string | null) ?? null);
      setFileName((row.attachment_name as string | null) ?? null);
      setLocation(String(row.location ?? ""));
      setExternalUrl(String(row.registration_link ?? ""));
    } else if (entity === "team") {
      setTitle(String(row.full_name ?? ""));
      setEyebrowOrTheme(String(row.role_title ?? ""));
      setSummary(String(row.short_bio ?? ""));
      setImagePath((row.photo_path as string | null) ?? null);
      setDisplayOrder(Number(row.display_order ?? 1));
      setListItemsText(
        Array.isArray(row.skills) ? (row.skills as string[]).join(", ") : ""
      );
      setSocialLinksText(
        Array.isArray(row.social_links)
          ? (row.social_links as { platform: string; url: string }[])
              .map((s) => `${s.platform}|${s.url}`)
              .join("\n")
          : ""
      );
    } else if (entity === "resources") {
      setTitle(String(row.title ?? ""));
      setSummary(String(row.description ?? ""));
      setEyebrowOrTheme(String(row.theme_category ?? "Discovering AI and the Digital Era"));
      setCategoryOrType(String(row.resource_type ?? "Guide"));
      setAudience(String(row.audience ?? "Grade 9–12 Students"));
      setFilePath((row.file_path as string | null) ?? null);
      setExternalUrl(String(row.external_url ?? ""));
    } else if (entity === "gallery") {
      setTitle(String(row.title ?? ""));
      setSummary(String(row.caption ?? ""));
      setMediaType((row.media_type as "photo" | "video") ?? "photo");
      setImagePath((row.media_path as string | null) ?? null);
      setExternalUrl(String(row.external_video_url ?? ""));
      setActivityDate(String(row.activity_date ?? ""));
      setLocation(String(row.location ?? ""));
    } else if (entity === "partners") {
      setTitle(String(row.name ?? ""));
      setCategoryOrType(String(row.partner_type ?? ""));
      setSummary(String(row.description ?? ""));
      setExternalUrl(String(row.website_url ?? ""));
      setImagePath((row.logo_path as string | null) ?? null);
      setDisplayOrder(Number(row.display_order ?? 1));
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    let dataPayload: Record<string, unknown> = {};

    if (entity === "pages") {
      const sections = bodyText
        .split(/\n---\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block) => {
          const [heading, ...rest] = block.split("\n");
          return { heading: heading?.trim() || "Section", body: rest.join("\n").trim() };
        });

      dataPayload = {
        ...(editingId ? { id: editingId } : {}),
        slug: slug || slugify(title),
        title,
        eyebrow: eyebrowOrTheme || null,
        summary,
        bodySections: sections,
        status,
      };
    } else if (entity === "programs") {
      dataPayload = {
        ...(editingId ? { id: editingId } : {}),
        slug: slug || slugify(title),
        themeLabel: eyebrowOrTheme || "Theme",
        title,
        summary,
        audience,
        outcomes: listItemsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        imagePath,
        displayOrder: Number(displayOrder) || 1,
        status,
      };
    } else if (entity === "announcements") {
      dataPayload = {
        ...(editingId ? { id: editingId } : {}),
        slug: slug || slugify(title),
        title,
        summary,
        body: bodyText,
        category: categoryOrType || "Update",
        imagePath,
        attachmentPath: filePath,
        attachmentName: fileName,
        location: location || null,
        registrationLink: externalUrl || null,
        status,
      };
    } else if (entity === "team") {
      const parsedLinks = socialLinksText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [platform, url] = line.split("|").map((p) => p.trim());
          return {
            platform: (["LinkedIn", "GitHub", "X", "Website"].includes(platform)
              ? platform
              : "Website") as "LinkedIn" | "GitHub" | "X" | "Website",
            url: url || "",
          };
        })
        .filter((s) => Boolean(s.url));

      dataPayload = {
        ...(editingId ? { id: editingId } : {}),
        fullName: title,
        roleTitle: eyebrowOrTheme,
        shortBio: summary,
        photoPath: imagePath,
        skills: listItemsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        socialLinks: parsedLinks,
        displayOrder: Number(displayOrder) || 1,
        status,
      };
    } else if (entity === "resources") {
      dataPayload = {
        ...(editingId ? { id: editingId } : {}),
        title,
        description: summary,
        themeCategory: eyebrowOrTheme || "Discovering AI and the Digital Era",
        resourceType: categoryOrType || "Guide",
        audience,
        filePath,
        externalUrl: externalUrl || null,
        status,
      };
    } else if (entity === "gallery") {
      dataPayload = {
        ...(editingId ? { id: editingId } : {}),
        title,
        caption: summary,
        mediaType,
        mediaPath: imagePath,
        externalVideoUrl: externalUrl || null,
        activityDate: activityDate || null,
        location: location || null,
        status,
      };
    } else if (entity === "partners") {
      dataPayload = {
        ...(editingId ? { id: editingId } : {}),
        name: title,
        partnerType: categoryOrType,
        description: summary || null,
        websiteUrl: externalUrl || null,
        logoPath: imagePath,
        displayOrder: Number(displayOrder) || 1,
        status,
      };
    }

    try {
      const res = await fetch("/api/admin/content", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, data: dataPayload }),
      });
      const resData = await readApiResponse<{ error?: string }>(res);
      if (!res.ok) {
        setError(resData.error || "Unable to save record.");
      } else {
        setNotice(editingId ? "Changes saved." : "Record created.");
        resetForm();
        await loadItems();
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(row: RecordRow, nextStatus: ContentStatus) {
    setError(null);
    setNotice(null);

    if (nextStatus === "archived") {
      const res = await fetch(
        `/api/admin/content?entity=${entity}&id=${row.id}`,
        { method: "DELETE" }
      );
      const data = await readApiResponse<{ error?: string }>(res);
      if (!res.ok) {
        setError(data.error || "Unable to archive record.");
      } else {
        setNotice("Record archived.");
        await loadItems();
      }
      return;
    }

    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity,
        quickStatus: { id: row.id, status: nextStatus },
      }),
    });
    const data = await readApiResponse<{ error?: string }>(res);
    if (!res.ok) {
      setError(data.error || "Unable to update status.");
    } else {
      setNotice(nextStatus === "published" ? "Published to the website." : `Status updated to ${nextStatus}.`);
      await loadItems();
    }
  }

  async function handlePermanentDelete(row: RecordRow) {
    const label = String(row.title ?? row.full_name ?? row.name ?? "this item");
    if (!window.confirm(`Permanently delete "${label}"? This cannot be undone.`)) return;
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/content?entity=${entity}&id=${row.id}&hard=true`,
        { method: "DELETE" }
      );
      const data = await readApiResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(data.error || "Unable to permanently delete record.");
        return;
      }
      setNotice("Record permanently deleted.");
      await loadItems();
    } catch {
      setError("Network error while deleting record.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">
              {editingId ? "Edit Item" : "Create New Item"}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                + New instead
              </button>
            ) : null}
          </div>

          {error ? <StateNotice variant="error" title="Error" description={error} /> : null}
          {notice ? <StateNotice variant="info" title="Saved" description={notice} /> : null}

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              {entity === "team" ? "Full Name" : entity === "partners" ? "Partner Name" : "Title"} *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {entity === "pages" || entity === "programs" || entity === "announcements" ? (
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                URL Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="lowercase-hyphen-slug"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          {entity === "team" ? (
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Role / Title *
              </label>
              <input
                type="text"
                required
                value={eyebrowOrTheme}
                onChange={(e) => setEyebrowOrTheme(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          {entity === "programs" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Theme Label *
                </label>
                <input
                  type="text"
                  required
                  value={eyebrowOrTheme}
                  onChange={(e) => setEyebrowOrTheme(e.target.value)}
                  placeholder="Theme 01"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Display Order
                </label>
                <input
                  type="number"
                  min={1}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : null}

          {entity === "partners" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Partner Type *
                </label>
                <input
                  type="text"
                  required
                  value={categoryOrType}
                  onChange={(e) => setCategoryOrType(e.target.value)}
                  placeholder="High School, NGO, University..."
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Display Order
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : null}

          {entity === "announcements" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  value={categoryOrType}
                  onChange={(e) => setCategoryOrType(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : null}

          {entity === "resources" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Resource Type *
                </label>
                <select
                  value={categoryOrType}
                  onChange={(e) => setCategoryOrType(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Guide">Guide</option>
                  <option value="Worksheet">Worksheet</option>
                  <option value="Video">Video</option>
                  <option value="Presentation">Presentation</option>
                  <option value="External Link">External Link</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Theme Category *
                </label>
                <input
                  type="text"
                  required
                  value={eyebrowOrTheme}
                  onChange={(e) => setEyebrowOrTheme(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : null}

          {entity === "gallery" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Media Type *
                </label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as "photo" | "video")}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="photo">Photo</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Activity Date
                </label>
                <input
                  type="date"
                  value={activityDate}
                  onChange={(e) => setActivityDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              {entity === "team"
                ? "Short Biography *"
                : entity === "gallery"
                  ? "Caption *"
                  : entity === "partners"
                    ? "Description (Optional)"
                    : "Summary / Description *"}
            </label>
            <textarea
              required={entity !== "partners"}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {entity === "announcements" || entity === "pages" ? (
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                {entity === "pages"
                  ? "Sections (Heading + Body separated by ---)"
                  : "Full Announcement Body *"}
              </label>
              <textarea
                required={entity === "announcements"}
                rows={4}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          {entity === "programs" ? (
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Student Outcomes (one per line)
              </label>
              <textarea
                rows={3}
                value={listItemsText}
                onChange={(e) => setListItemsText(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          {entity === "team" ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Skills / Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={listItemsText}
                    onChange={(e) => setListItemsText(e.target.value)}
                    placeholder="AI Literacy, Youth Mentorship"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Display Order (1–5)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Social Links (one per line: Platform|https://...)
                </label>
                <textarea
                  rows={2}
                  value={socialLinksText}
                  onChange={(e) => setSocialLinksText(e.target.value)}
                  placeholder="LinkedIn|https://linkedin.com/in/..."
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </>
          ) : null}

          {entity === "programs" ||
          entity === "announcements" ||
          entity === "team" ||
          entity === "gallery" ||
          entity === "partners" ? (
            <FileUploadField
              label={
                entity === "team"
                  ? "Profile Photo"
                  : entity === "partners"
                    ? "Partner Logo"
                    : "Image / Media File"
              }
              bucket="public-media"
              folder={entity}
              accept={
                entity === "gallery"
                  ? "image/jpeg,image/png,image/webp,video/mp4,video/webm"
                  : "image/jpeg,image/png,image/webp"
              }
              currentPath={imagePath}
              onUploaded={(path) => setImagePath(path)}
            />
          ) : null}

          {entity === "announcements" || entity === "resources" ? (
            <FileUploadField
              label="Document / PDF Attachment"
              bucket="public-media"
              folder={`${entity}-files`}
              accept="application/pdf,image/jpeg,image/png"
              currentPath={filePath}
              onUploaded={(path, name) => {
                setFilePath(path);
                setFileName(name);
              }}
            />
          ) : null}

          {entity === "announcements" ||
          entity === "resources" ||
          entity === "gallery" ||
          entity === "partners" ? (
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                {entity === "announcements"
                  ? "Optional Registration / Related Event URL"
                  : entity === "partners"
                    ? "Website (Optional)"
                    : "External URL (Optional)"}
              </label>
              <input
                type="text"
                inputMode="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://... or /events/..."
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Publication Workflow Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              {STATUS_OPTIONS.map((opt) => {
                const allowed = canSetContentStatus(adminRole, opt);
                return (
                  <option key={opt} value={opt} disabled={!allowed}>
                    {opt.replace("_", " ")} {!allowed ? "(Admin/Founder only)" : ""}
                  </option>
                );
              })}
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={saving}
            className="w-full"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Item"
                : canPublish
                  ? "Save Item"
                  : "Save Draft / Submit for Review"}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-navy-900">
            Existing Records ({items.length})
          </h2>

          <div className="mt-4 space-y-3">
            {loading ? null : items.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No items created yet"
                description="Use the form on the left to add your first item."
              />
            ) : (
              items.map((row) => {
                const previewUrl =
                  entity === "gallery" && row.media_type === "photo"
                    ? getPublicStorageUrl("public-media", row.media_path as string | null)
                    : null;

                return (
                  <div
                    key={row.id}
                    className="flex flex-col justify-between gap-3 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewUrl}
                          alt={String(row.title ?? "Preview")}
                          className="h-12 w-16 shrink-0 rounded border border-slate-200 bg-slate-100 object-cover"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              row.status === "published"
                                ? "teal"
                                : row.status === "pending_review"
                                  ? "amber"
                                  : "neutral"
                            }
                          >
                            {row.status}
                          </Badge>
                          <span className="truncate font-semibold text-navy-900">
                            {String(row.title ?? row.full_name ?? row.name ?? "Untitled")}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {String(
                            row.summary ?? row.description ?? row.short_bio ?? row.caption ?? ""
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {canPublish && row.status !== "published" ? (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(row, "published")}
                          className="rounded border border-teal-700/30 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                        >
                          Publish
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => startEdit(row)}
                        disabled={!canEditExistingContent(adminRole, row.status)}
                        className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Edit
                      </button>
                      {canArchive && row.status !== "archived" ? (
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(row, "archived")}
                          className="rounded border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Archive
                        </button>
                      ) : null}
                      {canArchive ? (
                        <button
                          type="button"
                          onClick={() => void handlePermanentDelete(row)}
                          className="rounded border border-red-300 px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-50"
                        >
                          Delete permanently
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
